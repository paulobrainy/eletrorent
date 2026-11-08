import crypto from "node:crypto";
import type { Prisma } from "@prisma/client";
import {
  contractNumber,
  formatDateTimeBR,
  normalizeName,
  onlyDigits,
  rentalDays,
  type ContractInput,
  type SignatureInput,
} from "@veltroni/shared";
import { env, signingUrl } from "../env";
import { AppError, dateToIso, emptyToNull, parseDate } from "../lib/http";
import { prisma } from "../lib/prisma";
import { renderContractText } from "./contractText";
import { getStoreProfile, profileIsComplete } from "./store";
import { sendWhatsappText } from "./whatsapp";

export const contractInclude = {
  customer: true,
  motorcycle: true,
  createdBy: { select: { id: true, name: true } },
  signature: true,
  messages: { orderBy: { createdAt: "desc" } },
} satisfies Prisma.ContractInclude;

export type ContractRecord = Prisma.ContractGetPayload<{ include: typeof contractInclude }>;

function hashText(text: string): string {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function messageBody(name: string, tradeName: string, number: number, url: string, expiresAt: Date): string {
  const first = name.trim().split(/\s+/)[0] || name;
  return [
    `Olá, ${first}. A ${tradeName} enviou o contrato ${contractNumber(number)} para assinatura eletrônica: ${url}`,
    `O link fica disponível até ${formatDateTimeBR(expiresAt.toISOString())}.`,
  ].join("\n");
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
  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.findUnique({ where: { id: input.customerId } });
    const motorcycle = await tx.motorcycle.findUnique({ where: { id: input.motorcycleId } });
    if (!customer) throw new AppError(404, "NOT_FOUND", "Cliente não encontrado.");
    if (!motorcycle) throw new AppError(404, "NOT_FOUND", "Motocicleta não encontrada.");
    if (motorcycle.status !== "AVAILABLE") {
      throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");
    }

    rentalDays(input.startDate, input.expectedEndDate);
    const packageId = input.packageId?.trim() || null;
    const selectedPackage = packageId ? await tx.rentalPackage.findUnique({ where: { id: packageId } }) : null;
    if (input.billingMode === "HOURS" && !selectedPackage) {
      throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
    }
    if (packageId && !selectedPackage) {
      throw new AppError(404, "NOT_FOUND", "Pacote não encontrado.");
    }
    if (selectedPackage && selectedPackage.kind !== input.billingMode) {
      throw new AppError(409, "INVALID_PACKAGE", "Este pacote não corresponde ao período escolhido.");
    }
    const reserved = await tx.motorcycle.updateMany({
      where: { id: motorcycle.id, status: "AVAILABLE" },
      data: { status: "RESERVED" },
    });
    if (reserved.count !== 1) throw new AppError(409, "UNAVAILABLE", "Esta motocicleta não está disponível.");

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const contract = await tx.contract.create({
      data: {
        customerId: customer.id,
        motorcycleId: motorcycle.id,
        createdById: employeeId,
        startDate: parseDate(input.startDate),
        expectedEndDate: parseDate(input.expectedEndDate),
        billingMode: input.billingMode,
        packageId: selectedPackage?.id ?? null,
        packageName: selectedPackage?.name ?? "",
        startTime: input.billingMode === "HOURS" ? input.startTime || "" : currentTime,
        endTime: input.billingMode === "HOURS" ? input.endTime || "" : currentTime,
        dailyRateCents: input.dailyRateCents,
        depositCents: input.depositCents,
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

export async function issueContract(id: string, employeeId: string, sendWhatsapp: boolean) {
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
      include: { customer: true, motorcycle: true },
    });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "DRAFT" && contract.status !== "AWAITING_SIGNATURE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não pode receber um novo link.");
    }

    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + env.TOKEN_TTL_HOURS * 60 * 60 * 1000);
    const issuedAt = new Date();
    const startDate = dateToIso(contract.startDate);
    const expectedEndDate = dateToIso(contract.expectedEndDate);
    const terms = renderContractText({
      number: contract.number,
      profile,
      customerName: contract.customer.name,
      customerCpf: contract.customer.cpf,
      customerPhone: contract.customer.phone,
      customerAddress: contract.customer.address,
      cnh: contract.customer.cnh,
      cnhExpiry: contract.customer.cnhExpiry,
      motorcycle: contract.motorcycle,
      startDate,
      expectedEndDate,
      billingMode: contract.billingMode,
      packageName: contract.packageName,
      startTime: contract.startTime,
      endTime: contract.endTime,
      dailyRateCents: contract.dailyRateCents,
      depositCents: contract.depositCents,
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
      },
      include: contractInclude,
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.issued", entity: "Contract", entityId: id },
    });
    return { contract: updated, token, expiresAt };
  });

  let delivery = null;
  if (sendWhatsapp) {
    const body = messageBody(
      issued.contract.lesseeName,
      profile.tradeName,
      issued.contract.number,
      signingUrl(issued.token),
      issued.expiresAt,
    );
    delivery = await recordSend(issued.contract.id, issued.contract.customer.phone, body);
    await prisma.auditLog.create({
      data: {
        employeeId,
        action: "contract.whatsapp",
        entity: "Contract",
        entityId: id,
        metadata: { status: delivery.status },
      },
    });
  }

  return { contract: issued.contract, delivery };
}

export async function sendContractWhatsapp(id: string, employeeId: string) {
  const [contract, profile] = await Promise.all([
    prisma.contract.findUnique({ where: { id }, include: { customer: true } }),
    getStoreProfile(),
  ]);
  if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
  if (contract.status !== "AWAITING_SIGNATURE" || !contract.publicToken || !contract.tokenExpiresAt) {
    throw new AppError(409, "INVALID_STATE", "Gere o link de assinatura antes de enviar.");
  }
  if (contract.tokenExpiresAt.getTime() < Date.now()) {
    throw new AppError(409, "TOKEN_EXPIRED", "O link expirou. Gere um novo link.");
  }

  const body = messageBody(
    contract.lesseeName,
    profile.tradeName || "VELTRONI",
    contract.number,
    signingUrl(contract.publicToken),
    contract.tokenExpiresAt,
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
    const contract = await tx.contract.findUnique({ where: { id } });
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
    await tx.motorcycle.updateMany({
      where: { id: contract.motorcycleId, status: { in: ["RESERVED", "RENTED"] } },
      data: { status: "AVAILABLE" },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.cancelled", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

export async function completeContract(id: string, employeeId: string) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { id } });
    if (!contract) throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    if (contract.status !== "ACTIVE") {
      throw new AppError(409, "INVALID_STATE", "Só uma locação em andamento pode ser devolvida.");
    }
    const updated = await tx.contract.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() },
      include: contractInclude,
    });
    await tx.motorcycle.update({
      where: { id: contract.motorcycleId },
      data: { status: "AVAILABLE" },
    });
    await tx.auditLog.create({
      data: { employeeId, action: "contract.completed", entity: "Contract", entityId: id },
    });
    return updated;
  });
}

export async function signContract(token: string, input: SignatureInput, meta: { ip: string; userAgent: string }) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUnique({ where: { publicToken: token } });
    if (!contract || !contract.termsSnapshot || !contract.contentHash) {
      throw new AppError(404, "NOT_FOUND", "Contrato não encontrado.");
    }
    if (contract.status === "ACTIVE" || contract.status === "COMPLETED") {
      throw new AppError(409, "ALREADY_SIGNED", "Este contrato já foi assinado.");
    }
    if (contract.status !== "AWAITING_SIGNATURE") {
      throw new AppError(409, "INVALID_STATE", "Este contrato não está disponível para assinatura.");
    }
    if (!contract.tokenExpiresAt || contract.tokenExpiresAt.getTime() < Date.now()) {
      throw new AppError(409, "TOKEN_EXPIRED", "O link de assinatura expirou. Peça um novo link à loja.");
    }
    if (
      onlyDigits(input.signerCpf) !== contract.lesseeCpf ||
      normalizeName(input.signerName) !== normalizeName(contract.lesseeName)
    ) {
      throw new AppError(422, "SIGNER_MISMATCH", "Nome ou CPF não conferem com o contrato.");
    }
    const hash = hashText(contract.termsSnapshot);
    if (hash !== contract.contentHash) {
      throw new AppError(409, "HASH_MISMATCH", "O texto do contrato não confere. Peça um novo link à loja.");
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
    await tx.contract.update({
      where: { id: contract.id },
      data: { status: "ACTIVE", signedAt: new Date(), activatedAt: new Date() },
    });
    await tx.motorcycle.update({
      where: { id: contract.motorcycleId },
      data: { status: "RENTED" },
    });
    await tx.auditLog.create({
      data: { action: "contract.signed", entity: "Contract", entityId: contract.id },
    });
    return tx.contract.findUniqueOrThrow({ where: { id: contract.id }, include: contractInclude });
  });
}

export async function contractPreview(contract: ContractRecord): Promise<string | null> {
  if (contract.termsSnapshot) return null;
  const profile = await getStoreProfile();
  if (!profileIsComplete(profile)) return null;
  return renderContractText({
    number: contract.number,
    profile,
    customerName: contract.customer.name,
    customerCpf: contract.customer.cpf,
    customerPhone: contract.customer.phone,
    customerAddress: contract.customer.address,
    cnh: contract.customer.cnh,
    cnhExpiry: contract.customer.cnhExpiry,
    motorcycle: contract.motorcycle,
    startDate: dateToIso(contract.startDate),
    expectedEndDate: dateToIso(contract.expectedEndDate),
    billingMode: contract.billingMode,
    packageName: contract.packageName,
    startTime: contract.startTime,
    endTime: contract.endTime,
    dailyRateCents: contract.dailyRateCents,
    depositCents: contract.depositCents,
    issuedAt: new Date(),
  });
}
