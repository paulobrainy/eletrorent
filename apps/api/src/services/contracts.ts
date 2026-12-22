import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import {
  contractNumber,
  customerAddressLine,
  extraHourChargeCents,
  formatDateTimeBR,
  meetsMinimumMonths,
  normalizeName,
  onlyDigits,
  rentalDays,
  zonedDateTimeMs,
  SIGNATURE_WINDOW_MINUTES,
  signatureTimeoutReason,
  type ContractInput,
  type SignatureInput,
} from "@eletrorent/shared";
import { env, signingUrl } from "../env";
import { AppError, dateToIso, emptyToNull, parseDate } from "../lib/http";
import { prisma } from "../lib/prisma";
import { renderContractText } from "./contractText";
import { ensureDefaultRentalPlans } from "./plans";
import { getStoreProfile, profileIsComplete } from "./store";
import { sendWhatsappText } from "./whatsapp";

export const contractInclude = {
  customer: true,
  motorcycle: true,
  createdBy: { select: { id: true, name: true } },
  signature: true,
  messages: { orderBy: { createdAt: "desc" as const } },
  package: { select: { extraHourCents: true } },
  rentalPlan: { select: { id: true, name: true, slug: true } },
  charges: { orderBy: { sortOrder: "asc" as const } },
  items: { orderBy: { sortOrder: "asc" as const }, include: { motorcycle: true } },
} satisfies Prisma.ContractInclude;

function contractBikes<T extends { id: string }>(contract: {
  motorcycle: T;
  items?: { motorcycleId: string; motorcycle: T }[];
}) {
  const bikes = (contract.items ?? []).map((item) => item.motorcycle);
  if (!bikes.some((bike) => bike.id === contract.motorcycle.id)) bikes.unshift(contract.motorcycle);
  return bikes;
}

function heldMotorcycleIds(contract: { motorcycleId: string; items?: { motorcycleId: string }[] }) {
  const ids = (contract.items ?? []).map((item) => item.motorcycleId);
  if (!ids.includes(contract.motorcycleId)) ids.unshift(contract.motorcycleId);
  return [...new Set(ids)];
}

async function releaseMotorcycles(
  tx: Prisma.TransactionClient,
  contractId: string,
  ids: string[],
  statuses: Array<"RESERVED" | "RENTED">,
) {
  for (const motorcycleId of ids) {
    const stillHolding = await tx.contract.count({
      where: {
        id: { not: contractId },
        status: { in: ["DRAFT", "AWAITING_SIGNATURE", "ACTIVE"] },
        OR: [{ motorcycleId }, { items: { some: { motorcycleId } } }],
      },
    });
    if (stillHolding > 0) continue;
    await tx.motorcycle.updateMany({
      where: { id: motorcycleId, status: { in: statuses } },
      data: { status: "AVAILABLE" },
    });
  }
}

export type ContractRecord = Prisma.ContractGetPayload<{ include: typeof contractInclude }>;

function hashText(text: string): string {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function messageBody(
  name: string,
  tradeName: string,
  number: number,
  url: string,
  expiresAt: Date,
  signatureDueAt: Date | null,
): string {
  const first = name.trim().split(/\s+/)[0] || name;
  const deadline = signatureDueAt
    ? `Você tem ${SIGNATURE_WINDOW_MINUTES} minutos para assinar, até ${formatDateTimeBR(signatureDueAt.toISOString())}. Sem assinatura nesse prazo, a locação é cancelada.`
    : `O link fica disponível até ${formatDateTimeBR(expiresAt.toISOString())}.`;
  return [
    `Olá, ${first}. A ${tradeName} enviou o contrato ${contractNumber(number)} para assinatura eletrônica: ${url}`,
    deadline,
  ].join("\n");
}

type ContractDb = Prisma.TransactionClient | typeof prisma;

async function expireUnsignedOn(db: ContractDb, now: Date) {
  const due = await db.contract.findMany({
    where: { status: "AWAITING_SIGNATURE", signatureDueAt: { lte: now } },
    select: { id: true, motorcycleId: true, items: { select: { motorcycleId: true } } },
  });
  for (const item of due) {
    const cancelled = await db.contract.updateMany({
      where: { id: item.id, status: "AWAITING_SIGNATURE", signatureDueAt: { lte: now } },
      data: {
        status: "CANCELLED",
        cancelledAt: now,
        cancelReason: signatureTimeoutReason,
      },
    });
    if (cancelled.count !== 1) continue;
    await releaseMotorcycles(db as Prisma.TransactionClient, item.id, heldMotorcycleIds(item), ["RESERVED"]);
    await db.auditLog.create({
      data: { action: "contract.signature_expired", entity: "Contract", entityId: item.id },
    });
  }
}

export async function expireUnsignedContracts(db?: Prisma.TransactionClient) {
  const now = new Date();
  if (db) {
    await expireUnsignedOn(db, now);
    return;
  }
  await prisma.$transaction((tx) => expireUnsignedOn(tx, now));
}

async function recordSend(contractId: string, to: string, body: string) {
  const result = await sendWhatsappText(to, body);
  if (!result.ok && result.code === "NOT_CONFIGURED") {
    return prisma.outboundMessage.create({
      data: {
        contractId,
        to,
        body,
        status: "NOT_CONFIGURED",
        error: "Credenciais da WhatsApp Cloud API não configuradas. Nenhuma mensagem foi enviada.",
      },
    });
  }
  if (!result.ok) {
    return prisma.outboundMessage.create({
      data: {
        contractId,
        to,
        body,
        status: "FAILED",
        error: result.message.slice(0, 500),
      },
    });
  }
  return prisma.outboundMessage.create({
    data: {
      contractId,
      to,
      body,
      status: "SENT",
      providerId: result.id || null,
    },
  });
}

export async function createContract(employeeId: string, input: ContractInput) {
  await expireUnsignedContracts();
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({ where: { id: input.customerId } });
    const motorcycleIds = input.motorcycleIds;
    if (new Set(motorcycleIds).size !== motorcycleIds.length) {
      throw new AppError(422, "VALIDATION", "Esta motocicleta já foi incluída.");
    }
    const motorcycles = await tx.motorcycle.findMany({ where: { id: { in: motorcycleIds } } });
    if (!customer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    if (motorcycles.length !== motorcycleIds.length) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    if (motorcycles.some((motorcycle) => motorcycle.status !== "AVAILABLE")) {
      throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");
    }

    rentalDays(input.startDate, input.expectedEndDate);
    const isMonthly = input.contractType === "MONTHLY";
    let selectedPackage: { id: string; name: string; kind: "HOURS" | "DAILY" } | null = null;
    let selectedPlan: {
      id: string;
      name: string;
      billingCycle: "WEEKLY" | "MONTHLY";
      priceCents: number;
      includedKm: number;
      extraKmCents: number;
      depositCents: number;
      batteriesCount: number;
      minMonths: number;
      earlyTerminationFeePct: number;
      includedItems: string;
      active: boolean;
    } | null = null;

    if (isMonthly) {
      await ensureDefaultRentalPlans(tx);
      const planId = input.rentalPlanId?.trim() || "";
      if (!planId) throw new AppError(422, "VALIDATION", "Selecione o plano mensal.");
      selectedPlan = await tx.rentalPlan.findUnique({ where: { id: planId } });
      if (!selectedPlan) throw new AppError(404, "NOT_FOUND", "Plano não encontrado.");
      if (!selectedPlan.active) throw new AppError(409, "INACTIVE_PLAN", "Este plano está inativo.");
      if (!meetsMinimumMonths(input.startDate, input.expectedEndDate, selectedPlan.minMonths)) {
        throw new AppError(
          422,
          "MIN_MONTHS",
          `O prazo mínimo para o plano ${selectedPlan.name} é de ${selectedPlan.minMonths} meses.`,
        );
      }
    } else {
      const packageId = input.packageId?.trim() || null;
      selectedPackage = packageId ? await tx.rentalPackage.findUnique({ where: { id: packageId } }) : null;
      if (input.billingMode === "HOURS" && !selectedPackage) {
        throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
      }
      if (packageId && !selectedPackage) {
        throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
      }
      if (selectedPackage && selectedPackage.kind !== input.billingMode) {
        throw new AppError(409, "INVALID_PACKAGE", "Este pacote não corresponde ao período escolhido.");
      }
    }

    const reserved = await tx.motorcycle.updateMany({
      where: { id: { in: motorcycleIds }, status: "AVAILABLE" },
      data: { status: "RESERVED" },
    });
    if (reserved.count !== motorcycleIds.length) throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const contract = await tx.contract.create({
      data: {
        contractType: isMonthly ? "MONTHLY" : "STANDARD",
        rentalPlanId: selectedPlan?.id ?? null,
        planNameSnapshot: selectedPlan?.name ?? null,
        planBillingCycle: selectedPlan?.billingCycle ?? null,
        planPriceCents: selectedPlan?.priceCents ?? null,
        planIncludedKm: selectedPlan?.includedKm ?? null,
        planExtraKmCents: selectedPlan?.extraKmCents ?? null,
        planBatteriesCount: selectedPlan?.batteriesCount ?? null,
        planIncludedItems: selectedPlan?.includedItems ?? null,
        planMinMonths: selectedPlan?.minMonths ?? null,
        planDueDay: isMonthly ? (input.planDueDay ?? null) : null,
        planTerminationFeePct: selectedPlan?.earlyTerminationFeePct ?? null,
        customerId: customer.id,
        motorcycleId: motorcycleIds[0],
        items: { create: motorcycleIds.map((motorcycleId, sortOrder) => ({ motorcycleId, sortOrder })) },
        createdById: employeeId,
        startDate: parseDate(input.startDate),
        expectedEndDate: parseDate(input.expectedEndDate),
        billingMode: isMonthly ? "DAILY" : input.billingMode,
        packageId: isMonthly ? null : (selectedPackage?.id ?? null),
        packageName: isMonthly ? (selectedPlan?.name ?? "") : (selectedPackage?.name ?? ""),
        startTime: !isMonthly && input.billingMode === "HOURS" ? input.startTime || "" : currentTime,
        endTime: !isMonthly && input.billingMode === "HOURS" ? input.endTime || "" : currentTime,
        dailyRateCents: isMonthly ? (selectedPlan?.priceCents ?? input.dailyRateCents) : input.dailyRateCents,
        depositCents: isMonthly ? (input.depositCents ?? selectedPlan?.depositCents ?? 0) : input.depositCents,
        notes: emptyToNull(input.notes),
        status: "DRAFT",
      },
      include: contractInclude,
    });

    await tx.auditLog.create({
      data: { employeeId, action: "contract.created", entity: "Contract", entityId: contract.id },
    });
    return contract;
  });
}

export async function issueContract(id: string, employeeId: string) {
  await expireUnsignedContracts();
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) {
    throw new AppError(
      409,
      "PROFILE_INCOMPLETE",
      "Cadastre os dados da loja em Configurações antes de emitir o contrato.",
    );
  }

  const issued = await prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id },
      include: { customer: true, motorcycle: true, items: { orderBy: { sortOrder: "asc" }, include: { motorcycle: true } } },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status === "CANCELLED" && contract.cancelReason === signatureTimeoutReason) {
      throw new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason);
    }
    if (contract.status !== "DRAFT" && contract.status !== "AWAITING_SIGNATURE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não pode receber um novo link.");
    }

    const token = crypto.randomBytes(32).toString("base64url");
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + env.TOKEN_TTL_HOURS * 60 * 60 * 1000);
    const signatureDueAt = new Date(issuedAt.getTime() + SIGNATURE_WINDOW_MINUTES * 60 * 1000);
    const startDate = dateToIso(contract.startDate);
    const expectedEndDate = dateToIso(contract.expectedEndDate);
    const terms = renderContractText({
      number: contract.number,
      contractType: contract.contractType,
      profile,
      customerName: contract.customer.name,
      customerCpf: contract.customer.cpf,
      customerPhone: contract.customer.phone,
      customerAddress: customerAddressLine(contract.customer),
      cnh: contract.customer.cnh,
      cnhExpiry: contract.customer.cnhExpiry,
      motorcycles: contractBikes(contract),
      startDate,
      expectedEndDate,
      billingMode: contract.billingMode,
      packageName: contract.packageName,
      startTime: contract.startTime,
      endTime: contract.endTime,
      dailyRateCents: contract.dailyRateCents,
      depositCents: contract.depositCents,
      planNameSnapshot: contract.planNameSnapshot,
      planBillingCycle: contract.planBillingCycle,
      planPriceCents: contract.planPriceCents,
      planIncludedKm: contract.planIncludedKm,
      planExtraKmCents: contract.planExtraKmCents,
      planBatteriesCount: contract.planBatteriesCount,
      planIncludedItems: contract.planIncludedItems,
      planMinMonths: contract.planMinMonths,
      planDueDay: contract.planDueDay,
      planTerminationFeePct: contract.planTerminationFeePct,
      issuedAt,
    });

    const updated = await tx.contract.update({
      where: { id },
      data: {
        status: "AWAITING_SIGNATURE",
        lesseeName: contract.customer.name,
        lesseeCpf: contract.customer.cpf,
        termsSnapshot: terms,
        contentHash: hashText(terms),
        publicToken: token,
        tokenExpiresAt: expiresAt,
        signatureDueAt,
      },
      include: contractInclude,
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.issued", entity: "Contract", entityId: id },
    });
    return { contract: updated, token, expiresAt, signatureDueAt };
  });

  const body = messageBody(
    issued.contract.lesseeName,
    profile.tradeName,
    issued.contract.number,
    signingUrl(issued.token),
    issued.expiresAt,
    issued.signatureDueAt,
  );
  const delivery = await recordSend(issued.contract.id, issued.contract.customer.phone, body);
  await prisma.auditLog.create({
    data: {
      employeeId,
      action: "contract.whatsapp",
      entity: "Contract",
      entityId: id,
      metadata: { status: delivery.status },
    },
  });

  return { contract: issued.contract, delivery };
}

export async function sendContractWhatsapp(id: string, employeeId: string) {
  await expireUnsignedContracts();
  const [contract, profile] = await Promise.all([
    prisma.contract.findUnique({ where: { id }, include: { customer: true } }),
    getStoreProfile(),
  ]);
  if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  if (contract.status === "CANCELLED" && contract.cancelReason === signatureTimeoutReason) {
    throw new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason);
  }
  if (contract.status !== "AWAITING_SIGNATURE" || !contract.publicToken || !contract.tokenExpiresAt) {
    throw new AppError(409, "INVALID_STATE", "Gere o link de assinatura antes de enviar.");
  }
  if (contract.tokenExpiresAt.getTime() < Date.now()) {
    throw new AppError(409, "TOKEN_EXPIRED", "O link expirou. Gere um novo link.");
  }

  const body = messageBody(
    contract.lesseeName,
    profile.tradeName || "EletroRent",
    contract.number,
    signingUrl(contract.publicToken),
    contract.tokenExpiresAt,
    contract.signatureDueAt,
  );
  const delivery = await recordSend(contract.id, contract.customer.phone, body);
  await prisma.auditLog.create({
    data: {
      employeeId,
      action: "contract.whatsapp",
      entity: "Contract",
      entityId: id,
      metadata: { status: delivery.status },
    },
  });
  return delivery;
}

export async function cancelContract(id: string, employeeId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { id }, include: { items: { select: { motorcycleId: true } } } });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "DRAFT" && contract.status !== "AWAITING_SIGNATURE" && contract.status !== "ACTIVE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não pode ser cancelado.");
    }
    const updated = await tx.contract.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelReason: reason,
        publicToken: null,
      },
      include: contractInclude,
    });
    await releaseMotorcycles(tx, id, heldMotorcycleIds(contract), ["RESERVED", "RENTED"]);
    await tx.auditLog.create({
      data: { employeeId, action: "contract.cancelled", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

export async function completeContract(id: string, employeeId: string) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { id }, include: { items: { select: { motorcycleId: true } } } });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "ACTIVE") {
      throw new AppError(409, "INVALID_STATE", "Só uma locação em andamento pode ser devolvida.");
    }
    const updated = await tx.contract.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() },
      include: contractInclude,
    });
    await tx.motorcycle.updateMany({
      where: { id: { in: heldMotorcycleIds(contract) }, status: "RENTED" },
      data: { status: "AVAILABLE" },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.completed", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

function delayMinutes(contract: { expectedEndDate: Date; endTime: string; completedAt: Date | null }, now = Date.now()) {
  const due = zonedDateTimeMs(dateToIso(contract.expectedEndDate), contract.endTime || "00:00");
  const end = contract.completedAt ? contract.completedAt.getTime() : now;
  return Math.max(0, Math.floor((end - due) / 60_000));
}

export async function saveContractCharges(
  id: string,
  employeeId: string,
  input: { description: string; discountCents?: number; lines: { reason: "LATE_RETURN" | "PICKUP"; amountCents: number }[] },
) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({
      where: { id },
      include: { package: { select: { extraHourCents: true } } },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "ACTIVE" && contract.status !== "COMPLETED") {
      throw new AppError(409, "INVALID_STATE", "A cobrança fica disponível na locação em andamento ou já devolvida.");
    }
    const minutes = delayMinutes(contract);
    const lines = input.lines.map((line, index) => {
      if (line.reason !== "LATE_RETURN") {
        return { contractId: id, reason: line.reason, amountCents: line.amountCents, sortOrder: index };
      }
      if (contract.package?.extraHourCents == null) {
        throw new AppError(409, "MISSING_EXTRA_HOUR", "Informe a hora adicional do pacote antes de cobrar o atraso.");
      }
      return {
        contractId: id,
        reason: line.reason,
        amountCents: extraHourChargeCents(contract.package.extraHourCents, minutes),
        sortOrder: index,
      };
    });
    await tx.contractCharge.deleteMany({ where: { contractId: id } });
    if (lines.length > 0) await tx.contractCharge.createMany({ data: lines });
    const updated = await tx.contract.update({
      where: { id },
      data: { chargeDescription: input.description, discountCents: input.discountCents ?? 0 },
      include: contractInclude,
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.charges", entity: "Contract", entityId: id, metadata: { lines: lines.length } },
    });
    return updated;
  });
}

export async function signContract(token: string, input: SignatureInput, meta: { ip: string; userAgent: string }) {
  const outcome = await prisma.$transaction(async (tx) => {
    await expireUnsignedContracts(tx);
    const contract = await tx.contract.findUnique({ where: { publicToken: token } });
    if (!contract || !contract.termsSnapshot || !contract.contentHash) {
      return { ok: false as const, error: new AppError(404, "NOT_FOUND", "Contrato não encontrado.") };
    }
    if (contract.status === "ACTIVE" || contract.status === "COMPLETED") {
      return { ok: false as const, error: new AppError(409, "ALREADY_SIGNED", "Este contrato já foi assinado.") };
    }
    if (contract.status !== "AWAITING_SIGNATURE") {
      if (contract.cancelReason === signatureTimeoutReason) {
        return { ok: false as const, error: new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason) };
      }
      return { ok: false as const, error: new AppError(409, "INVALID_STATE", "Este contrato não está disponível para assinatura.") };
    }
    if (!contract.tokenExpiresAt || contract.tokenExpiresAt.getTime() < Date.now()) {
      return { ok: false as const, error: new AppError(409, "TOKEN_EXPIRED", "O link de assinatura expirou. Peça um novo link à loja.") };
    }
    if (
      onlyDigits(input.signerCpf) !== contract.lesseeCpf ||
      normalizeName(input.signerName) !== normalizeName(contract.lesseeName)
    ) {
      return { ok: false as const, error: new AppError(422, "SIGNER_MISMATCH", "Nome ou CPF não conferem com o contrato.") };
    }
    const hash = hashText(contract.termsSnapshot);
    if (hash !== contract.contentHash) {
      return { ok: false as const, error: new AppError(409, "HASH_MISMATCH", "O texto do contrato não confere. Peça um novo link à loja.") };
    }

    const signedAt = new Date();
    const claimed = await tx.contract.updateMany({
      where: {
        id: contract.id,
        status: "AWAITING_SIGNATURE",
        OR: [{ signatureDueAt: null }, { signatureDueAt: { gt: signedAt } }],
      },
      data: { status: "ACTIVE", signedAt, activatedAt: signedAt },
    });
    if (claimed.count !== 1) {
      const current = await tx.contract.findUnique({ where: { id: contract.id } });
      if (current?.status === "ACTIVE" || current?.status === "COMPLETED") {
        return { ok: false as const, error: new AppError(409, "ALREADY_SIGNED", "Este contrato já foi assinado.") };
      }
      return { ok: false as const, error: new AppError(409, "SIGNATURE_WINDOW_EXPIRED", signatureTimeoutReason) };
    }

    await tx.signature.create({
      data: {
        contractId: contract.id,
        signerName: input.signerName.trim(),
        signerCpf: onlyDigits(input.signerCpf),
        signaturePng: input.signaturePng,
        ip: meta.ip || null,
        userAgent: meta.userAgent.slice(0, 300) || null,
        contentHash: hash,
      },
    });
    const signed = await tx.contract.findUniqueOrThrow({
      where: { id: contract.id },
      include: { items: { select: { motorcycleId: true } } },
    });
    await tx.motorcycle.updateMany({
      where: { id: { in: heldMotorcycleIds(signed) } },
      data: { status: "RENTED" },
    });
    await tx.auditLog.create({
      data: { action: "contract.signed", entity: "Contract", entityId: contract.id },
    });
    return { ok: true as const, contract: await tx.contract.findUniqueOrThrow({ where: { id: contract.id }, include: contractInclude }) };
  });
  if (!outcome.ok) {
    if (outcome.error.code === "SIGNATURE_WINDOW_EXPIRED") await expireUnsignedContracts();
    throw outcome.error;
  }
  return outcome.contract;
}

export async function contractPreview(contract: ContractRecord): Promise<string | null> {
  if (contract.termsSnapshot) return null;
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) return null;
  return renderContractText({
    number: contract.number,
    contractType: contract.contractType,
    profile,
    customerName: contract.customer.name,
    customerCpf: contract.customer.cpf,
    customerPhone: contract.customer.phone,
    customerAddress: customerAddressLine(contract.customer),
    cnh: contract.customer.cnh,
    cnhExpiry: contract.customer.cnhExpiry,
    motorcycles: contractBikes(contract),
    startDate: dateToIso(contract.startDate),
    expectedEndDate: dateToIso(contract.expectedEndDate),
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    startTime: contract.startTime,
    endTime: contract.endTime,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    planNameSnapshot: contract.planNameSnapshot,
    planBillingCycle: contract.planBillingCycle,
    planPriceCents: contract.planPriceCents,
    planIncludedKm: contract.planIncludedKm,
    planExtraKmCents: contract.planExtraKmCents,
    planBatteriesCount: contract.planBatteriesCount,
    planIncludedItems: contract.planIncludedItems,
    planMinMonths: contract.planMinMonths,
    planDueDay: contract.planDueDay,
    planTerminationFeePct: contract.planTerminationFeePct,
    issuedAt: new Date(),
  });
}
