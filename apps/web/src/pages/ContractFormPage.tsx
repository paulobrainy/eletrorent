import { addHours, addMonthsIso, calculateAge, centsToInput, contractRentalCents, contractSchema, dailyBracket, formatBRL, formatDateBR, isAddressProofRecent, maskBRLInput, meetsMinimumMonths, monthlyContractBillingPeriods, monthlyContractTotalCents, planBillingCycleLabel, rentalDays, reaisToCents, todayIsoInTimeZone, weeklyPaymentText, type PlanBillingCycle } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { readAddressProofFile } from "../lib/files";
import { useAddressProofValidation } from "../lib/addressProofValidation";
import { FilePicker } from "../components/FilePicker";
import { AddressProofValidationCard, type AddressProofAnalysisView } from "../components/AddressProofValidationCard";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Field, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; rg?: string | null; birthDate?: string | null; age?: number | null; cnh: string | null };
type Motorcycle = { id: string; code: string; brand: string; model: string; dailyRateCents: number; assetValueCents: number };
type Package = { id: string; name: string; kind: "HOURS" | "DAILY"; hours: number; dayBracket: number | null; priceCents: number };
type RentalPlan = {
  id: string;
  slug: string;
  name: string;
  billingCycle: PlanBillingCycle;
  priceCents: number;
  includedKm: number;
  extraKmCents: number;
  depositCents: number;
  batteriesCount: number;
  minMonths: number;
  earlyTerminationFeePct: number;
  includedItems: string;
  active: boolean;
};
type BillingMode = "" | "DAILY" | "HOURS";

type Draft = {
  id: string;
  customerId: string;
  motorcycleId: string;
  billingMode: "DAILY" | "HOURS";
  packageId: string;
  startDate: string;
  expectedEndDate: string;
  startTime: string;
  endTime: string;
  dailyRateCents: number;
  depositCents: number;
  notes: string;
  days: number;
  totalCents: number;
  theftCents: number;
};

const bracketLabel: Record<number, string> = {
  1: "1 Diária",
  2: "2 Diárias",
  3: "3 Diárias ou Mais",
};

function customerSearchKey(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function nowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function monthlyNotice(saved: { profileReady: boolean | null }) {
  return saved.profileReady
    ? "Locação mensal criada e moto reservada. Na próxima tela, envie o contrato por e-mail e clique em Iniciar Contrato para começar a locação."
    : "Locação mensal criada e moto reservada. Cadastre os dados da loja em Configurações para enviar e iniciar o contrato.";
}

function reservationNotice(saved: {
  profileReady: boolean | null;
  delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
  issueError?: string;
}) {
  if (saved.issueError) return `Reserva criada, mas o link não foi enviado. ${saved.issueError}`;
  if (!saved.delivery) {
    return "Reserva criada. Cadastre os dados da loja em Configurações para gerar e enviar o link de assinatura.";
  }
  if (saved.delivery.status === "SENT") {
    return "Reserva criada com sucesso, oriente o cliente a assinar o contrato enviado pelo WhatsApp para finalizar a locação.";
  }
  if (saved.delivery.status === "NOT_CONFIGURED") {
    return "Reserva criada e o link de assinatura foi gerado, mas o WhatsApp não está configurado. Nenhuma mensagem foi enviada.";
  }
  return `Reserva criada e o link foi gerado, mas o WhatsApp recusou o envio. ${saved.delivery.error ?? ""}`.trim();
}

export function ContractFormPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [plans, setPlans] = useState<RentalPlan[]>([]);
  const [contractType, setContractType] = useState<"STANDARD" | "MONTHLY">("STANDARD");
  const [mCustomerId, setMCustomerId] = useState("");
  const [mMotorcycleId, setMMotorcycleId] = useState("");
  const [mPlanId, setMPlanId] = useState("");
  const [mStartDate, setMStartDate] = useState(() => todayIso());
  const [mEndDate, setMEndDate] = useState(() => addMonthsIso(todayIso(), 3));
  const [mDeposit, setMDeposit] = useState("");
  const [mDueDay, setMDueDay] = useState("");
  const [weeklyPreviewDate, setWeeklyPreviewDate] = useState(() => todayIsoInTimeZone());
  useEffect(() => {
    const timer = window.setInterval(() => setWeeklyPreviewDate(todayIsoInTimeZone()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const [mNotes, setMNotes] = useState("");
  const [mFields, setMFields] = useState<Record<string, string>>({});
  const [mProofFile, setMProofFile] = useState<{ fileName: string; mimeType: "application/pdf" | "image/jpeg" | "image/png"; dataBase64: string; sizeBytes: number } | null>(null);
  const [mProofIssuedAt, setMProofIssuedAt] = useState("");
  const [mProofError, setMProofError] = useState("");
  const [mProofAnalysis, setMProofAnalysis] = useState<(AddressProofAnalysisView & { canOverride?: boolean }) | null>(null);
  const [mProofAnalyzing, setMProofAnalyzing] = useState(false);
  const [mProofOverrideReason, setMProofOverrideReason] = useState("");
  const proofAnalysisSeq = useRef(0);
  const { proofValidation, loadProofValidation } = useAddressProofValidation();
  const { employee: sessionEmployee } = useAuth();
  const isAdmin = sessionEmployee?.role === "ADMIN";
  const [lines, setLines] = useState<Draft[]>([]);
  const [editor, setEditor] = useState<{ id: string | null } | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [motorcycleId, setMotorcycleId] = useState("");
  const [billingMode, setBillingMode] = useState<BillingMode>("");
  const [packageId, setPackageId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [expectedEndDate, setExpectedEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deposit, setDeposit] = useState("0,00");
  const [notes, setNotes] = useState("");
  const [customerQuery, setCustomerQuery] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const customerAnchor = useRef<HTMLDivElement>(null);
  const customerInput = useRef<HTMLInputElement>(null);
  const [customerBox, setCustomerBox] = useState<{ top: number; left: number; width: number } | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const notice = useNotice();

  useEffect(() => {
    if (!customerOpen) return;
    function place() {
      const rect = customerAnchor.current?.getBoundingClientRect();
      if (!rect) return;
      setCustomerBox({ top: rect.bottom + 4, left: rect.left, width: rect.width });
    }
    place();
    customerInput.current?.select();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [customerOpen]);

  useEffect(() => {
    Promise.all([
      api<{ items: Customer[] }>("/api/customers"),
      api<{ items: Motorcycle[] }>("/api/motorcycles?status=AVAILABLE"),
      api<{ items: Package[] }>("/api/packages"),
      api<{ items: RentalPlan[] }>("/api/plans?active=1"),
    ])
      .then(([customerData, motorcycleData, packageData, planData]) => {
        setCustomers(customerData.items);
        setMotorcycles(motorcycleData.items);
        setPackages(packageData.items);
        setPlans(planData.items);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar os dados."))
      .finally(() => setLoading(false));
  }, []);

  const preview = useMemo(() => {
    const rate = reaisToCents(dailyRate);
    if (!billingMode || !packageId || !startDate || !expectedEndDate || rate == null) return null;
    try {
      const days = rentalDays(startDate, expectedEndDate);
      return { days, total: contractRentalCents(billingMode, days, rate, 1) };
    } catch {
      return null;
    }
  }, [billingMode, packageId, startDate, expectedEndDate, dailyRate]);

  const selectedCustomer = customers.find((item) => item.id === customerId);
  const customerNeedle = customerSearchKey(customerQuery.trim());
  const selectedCustomerKey = customerSearchKey(selectedCustomer?.name ?? "");
  const visibleCustomers = !customerNeedle || customerNeedle === selectedCustomerKey
    ? customers
    : customers.filter((item) => customerSearchKey(item.name).includes(customerNeedle));
  const selectedPackage = packages.find((item) => item.id === packageId);
  const visiblePackages = useMemo(() => {
    if (!billingMode) return [];
    const kind = billingMode;
    return packages
      .filter((item) => item.kind === kind)
      .sort((left, right) => {
        const size = kind === "HOURS" ? left.hours - right.hours : (left.dayBracket ?? 0) - (right.dayBracket ?? 0);
        if (size !== 0) return size;
        return left.priceCents - right.priceCents || left.name.localeCompare(right.name, "pt-BR");
      });
  }, [packages, billingMode]);
  const takenIds = lines.filter((line) => line.id !== editor?.id).map((line) => line.motorcycleId);
  const moto = motorcycles.find((item) => item.id === motorcycleId);
  const theftCents = moto?.assetValueCents ?? 0;
  const totalCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
  const totalTheftCents = lines.reduce((sum, line) => sum + line.theftCents, 0);
  const summaryModes = new Set(lines.map((line) => line.billingMode));
  const sameDays = lines.length > 0 && lines.every((line) => line.days === lines[0].days);
  const customerLocked = Boolean(editor && lines[0] && editor.id !== lines[0].id);

  function applyPackage(id: string, mode = billingMode, day = startDate, time = startTime) {
    setPackageId(id);
    const pack = packages.find((item) => item.id === id);
    if (!pack) {
      setDailyRate("");
      return;
    }
    if (mode === "DAILY" && day && expectedEndDate) {
      try {
        const days = rentalDays(day, expectedEndDate);
        const matched = packages.find((item) => item.kind === "DAILY" && item.dayBracket === dailyBracket(days));
        if (matched) {
          setPackageId(matched.id);
          setDailyRate(centsToInput(matched.priceCents));
          return;
        }
      } catch {
        setDailyRate(centsToInput(pack.priceCents));
        return;
      }
    }
    setDailyRate(centsToInput(pack.priceCents));
    if (mode !== "HOURS" || pack.kind !== "HOURS") return;
    const startDay = day || todayIso();
    const start = time || nowTime();
    const end = addHours(startDay, start, pack.hours);
    setStartDate(startDay);
    setStartTime(start);
    setExpectedEndDate(end.date);
    setEndTime(end.time);
  }

  function applyDailyBracket(start: string, end: string) {
    if (!packageId) return;
    let days: number;
    try {
      days = rentalDays(start, end);
    } catch {
      return;
    }
    const pack = packages.find((item) => item.kind === "DAILY" && item.dayBracket === dailyBracket(days));
    if (!pack) return;
    setPackageId(pack.id);
    setDailyRate(centsToInput(pack.priceCents));
  }

  function resetForm() {
    setCustomerId("");
    setCustomerQuery("");
    setCustomerOpen(false);
    setMotorcycleId("");
    setBillingMode("");
    setPackageId("");
    setStartDate("");
    setExpectedEndDate("");
    setStartTime("");
    setEndTime("");
    setDailyRate("");
    setDeposit("0,00");
    setNotes("");
    setFields({});
  }

  function openCreate() {
    resetForm();
    if (lines[0]) setCustomerId(lines[0].customerId);
    setError("");
    setEditor({ id: null });
  }

  function openEdit(line: Draft) {
    setCustomerId(line.customerId);
    setMotorcycleId(line.motorcycleId);
    setBillingMode(line.billingMode);
    setPackageId(line.packageId);
    setStartDate(line.startDate);
    setExpectedEndDate(line.expectedEndDate);
    setStartTime(line.startTime);
    setEndTime(line.endTime);
    setDailyRate(centsToInput(line.dailyRateCents));
    setDeposit(centsToInput(line.depositCents));
    setNotes(line.notes);
    setFields({});
    setError("");
    setEditor({ id: line.id });
  }

  function saveLine(event: FormEvent) {
    event.preventDefault();
    if (!editor) return;
    if (!motorcycleId) {
      setFields({ motorcycleIds: "Selecione a motocicleta" });
      setError(reportFormErrors({ motorcycleIds: "Selecione a motocicleta" }));
      return;
    }
    if (takenIds.includes(motorcycleId)) {
      setFields({ motorcycleIds: "Esta motocicleta já foi incluída." });
      setError(reportFormErrors({ motorcycleIds: "Esta motocicleta já foi incluída." }));
      return;
    }
    if (!billingMode) {
      setFields({ billingMode: "Selecione o período" });
      setError(reportFormErrors({ billingMode: "Selecione o período" }));
      return;
    }
    const dailyRateCents = reaisToCents(dailyRate);
    const depositCents = reaisToCents(deposit);
    const leadCustomerId = lines[0] && editor.id !== lines[0].id ? lines[0].customerId : customerId;
    const parsed = contractSchema.safeParse({
      customerId: leadCustomerId,
      motorcycleIds: [motorcycleId],
      startDate,
      expectedEndDate,
      billingMode,
      packageId,
      startTime,
      endTime,
      dailyRateCents: dailyRateCents ?? -1,
      depositCents: depositCents ?? -1,
      notes,
    });
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    const days = rentalDays(parsed.data.startDate, parsed.data.expectedEndDate);
    const next: Draft = {
      id: editor.id ?? crypto.randomUUID(),
      customerId: parsed.data.customerId,
      motorcycleId,
      billingMode: parsed.data.billingMode,
      packageId: parsed.data.packageId ?? "",
      startDate: parsed.data.startDate,
      expectedEndDate: parsed.data.expectedEndDate,
      startTime: parsed.data.startTime ?? "",
      endTime: parsed.data.endTime ?? "",
      dailyRateCents: parsed.data.dailyRateCents,
      depositCents: parsed.data.depositCents,
      notes: parsed.data.notes ?? "",
      days,
      totalCents: contractRentalCents(parsed.data.billingMode, days, parsed.data.dailyRateCents, 1),
      theftCents: motorcycles.find((item) => item.id === motorcycleId)?.assetValueCents ?? 0,
    };
    setLines((current) => {
      const nextLines = editor.id ? current.map((line) => (line.id === editor.id ? next : line)) : [...current, next];
      if (nextLines[0]?.id !== next.id) return nextLines;
      return nextLines.map((line) => ({ ...line, customerId: next.customerId }));
    });
    setEditor(null);
    setError("");
    setFields({});
  }

  async function reserve() {
    if (lines.length === 0 || saving || notice.active) return;
    setSaving(true);
    setError("");
    const first = lines[0];
    try {
      const saved = await api<{
        id: string;
        profileReady: boolean | null;
        delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
        issueError?: string;
      }>("/api/contracts", {
        method: "POST",
        body: JSON.stringify({
          customerId: first.customerId,
          motorcycleIds: lines.map((line) => line.motorcycleId),
          startDate: first.startDate,
          expectedEndDate: first.expectedEndDate,
          billingMode: first.billingMode,
          packageId: first.packageId,
          startTime: first.startTime,
          endTime: first.endTime,
          dailyRateCents: first.dailyRateCents,
          depositCents: first.depositCents,
          notes: first.notes,
        }),
      });
      setSaving(false);
      notice.open(reservationNotice(saved), { then: () => navigate(`/contratos/${saved.id}`) });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else setError("Não foi possível abrir a locação.");
      setSaving(false);
    }
  }

  const selectedPlan = plans.find((p) => p.id === mPlanId) ?? null;
  const selectedMonthlyMoto = motorcycles.find((m) => m.id === mMotorcycleId) ?? null;
  const selectedMonthlyCustomer = customers.find((c) => c.id === mCustomerId) ?? null;
  const selectedCustomerAge = selectedMonthlyCustomer?.birthDate ? calculateAge(selectedMonthlyCustomer.birthDate, mStartDate || todayIso()) : null;
  const monthlyCustomerIssues: string[] = [];
  if (selectedMonthlyCustomer) {
    if (!selectedMonthlyCustomer.rg?.trim()) monthlyCustomerIssues.push("RG não cadastrado");
    if (!selectedMonthlyCustomer.birthDate) monthlyCustomerIssues.push("data de nascimento não cadastrada");
    else if (selectedCustomerAge == null || selectedCustomerAge < 18) monthlyCustomerIssues.push("locatário menor de 18 anos");
  }
  const monthlyMinMonths = selectedPlan?.minMonths ?? 3;
  const monthlyMinEndDate = addMonthsIso(mStartDate || todayIso(), monthlyMinMonths);
  const monthlyPeriodValid = Boolean(mStartDate && mEndDate && meetsMinimumMonths(mStartDate, mEndDate, monthlyMinMonths));
  const monthlyPreview = useMemo(() => {
    if (!selectedPlan || !mStartDate || !mEndDate || !monthlyPeriodValid) return null;
    try {
      const periods = monthlyContractBillingPeriods(mStartDate, mEndDate, selectedPlan.billingCycle);
      const total = monthlyContractTotalCents({
        startDate: mStartDate,
        expectedEndDate: mEndDate,
        billingCycle: selectedPlan.billingCycle,
        planPriceCents: selectedPlan.priceCents,
        itemCount: 1,
      });
      return { periods, total };
    } catch {
      return null;
    }
  }, [selectedPlan, mStartDate, mEndDate, monthlyPeriodValid]);

  function onSelectPlan(planId: string) {
    setMPlanId(planId);
    const found = plans.find((p) => p.id === planId);
    if (!found) return;
    setMDeposit(formatBRL(found.depositCents));
    const baseStart = mStartDate || todayIso();
    setMStartDate(baseStart);
    setMEndDate(addMonthsIso(baseStart, found.minMonths));
  }

  async function analyzeProof(
    file: { fileName: string; mimeType: string; dataBase64: string },
    customerId: string,
    startDate: string,
    issuedAt: string,
  ) {
    const seq = ++proofAnalysisSeq.current;
    try {
      if (!(await loadProofValidation())) return;
    } catch {
      return;
    }
    if (seq !== proofAnalysisSeq.current) return;
    if (!customerId) {
      setMProofAnalysis(null);
      setMProofAnalyzing(false);
      setMProofError("Selecione o cliente para validar o comprovante de endereço.");
      return;
    }
    setMProofAnalyzing(true);
    setMProofAnalysis(null);
    try {
      const result = await api<AddressProofAnalysisView & { canOverride?: boolean }>("/api/address-proof/analyze", {
        method: "POST",
        body: JSON.stringify({
          customerId,
          startDate: startDate || todayIso(),
          fileName: file.fileName,
          mimeType: file.mimeType,
          dataBase64: file.dataBase64,
          issuedAt: issuedAt || "",
        }),
      });
      if (seq !== proofAnalysisSeq.current) return;
      setMProofAnalysis(result);
      if (result.suggestedIssuedAt) setMProofIssuedAt(result.suggestedIssuedAt);
    } catch (err) {
      if (seq !== proofAnalysisSeq.current) return;
      setMProofAnalysis({
        status: "UNAVAILABLE",
        reasons: [err instanceof ApiError ? err.message : "Não foi possível validar o comprovante automaticamente."],
        extracted: null,
      });
    } finally {
      if (seq === proofAnalysisSeq.current) setMProofAnalyzing(false);
    }
  }

  async function onSelectProofFile(file: File | null) {
    setMProofError("");
    setMProofOverrideReason("");
    if (!file) {
      setMProofFile(null);
      setMProofAnalysis(null);
      return;
    }
    try {
      const loaded = await readAddressProofFile(file);
      setMProofFile(loaded);
      await analyzeProof(loaded, mCustomerId, mStartDate, "");
    } catch (err) {
      setMProofFile(null);
      setMProofAnalysis(null);
      setMProofError(err instanceof Error ? err.message : "Arquivo inválido.");
    }
  }

  // Se o cliente ou a data de início mudarem depois do anexo, a decisão é refeita (a leitura da IA vem do cache).
  useEffect(() => {
    if (contractType !== "MONTHLY" || !mProofFile) return;
    void analyzeProof(mProofFile, mCustomerId, mStartDate, mProofIssuedAt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mCustomerId, mStartDate]);

  async function submitMonthly(event: FormEvent) {
    event.preventDefault();
    if (saving || notice.active) return;
    if (monthlyCustomerIssues.length > 0) {
      setError(`Complete o cadastro do cliente antes de gerar o contrato mensal: ${monthlyCustomerIssues.join(", ")}.`);
      return;
    }
    if (!mProofFile) {
      setMProofError("Anexe o comprovante de endereço em nome do titular (PDF, JPG ou PNG até 5 MB).");
      setError("Anexe o comprovante de endereço do titular.");
      return;
    }
    if (!mProofIssuedAt) {
      setMProofError("Informe a data de emissão do comprovante de endereço.");
      setError("Informe a data de emissão do comprovante.");
      return;
    }
    // Se a configuração não puder ser consultada, o servidor decide ao salvar.
    let validationActive = proofValidation;
    if (validationActive === null) {
      try {
        validationActive = await loadProofValidation();
      } catch {
        validationActive = null;
      }
    }
    const proofApproved = mProofAnalysis?.status === "APPROVED";
    const proofOverrideOk = validationActive === true && isAdmin && mProofOverrideReason.trim().length >= 10;
    if (validationActive === true) {
      if (mProofAnalyzing) {
        setError("Aguarde a validação do comprovante de endereço.");
        return;
      }
      if (!proofApproved && !proofOverrideOk) {
        setMProofError(
          isAdmin
            ? "O comprovante não foi aprovado. Troque o arquivo ou libere manualmente informando o motivo (mínimo 10 caracteres)."
            : "O comprovante não foi aprovado. Troque o arquivo ou peça a um administrador para liberar manualmente.",
        );
        setError("O comprovante de endereço precisa estar aprovado ou liberado por um administrador.");
        return;
      }
    } else if (validationActive === false && !isAddressProofRecent(mProofIssuedAt, mStartDate || todayIso(), 3)) {
      setMProofError("O comprovante precisa ter sido emitido nos últimos 3 meses em relação à data de início.");
      setError("Comprovante de endereço fora do prazo de 3 meses.");
      return;
    }
    setMProofError("");
    const plan = selectedPlan;
    const depositCents = reaisToCents(mDeposit);
    const dueDayNum = mDueDay.trim() ? Number(mDueDay.trim()) : null;
    const parsed = contractSchema.safeParse({
      contractType: "MONTHLY",
      rentalPlanId: mPlanId,
      ...(plan?.billingCycle === "MONTHLY" ? { planDueDay: dueDayNum } : {}),
      planMinMonths: plan?.minMonths ?? 3,
      customerId: mCustomerId,
      motorcycleIds: mMotorcycleId ? [mMotorcycleId] : [],
      billingMode: "DAILY",
      startDate: mStartDate,
      expectedEndDate: mEndDate,
      dailyRateCents: plan?.priceCents ?? -1,
      depositCents: depositCents ?? -1,
      notes: mNotes,
      addressProof: {
        kind: "ADDRESS_PROOF" as const,
        fileName: mProofFile.fileName,
        mimeType: mProofFile.mimeType,
        issuedAt: mProofIssuedAt,
        dataBase64: mProofFile.dataBase64,
      },
      ...(!proofApproved && proofOverrideOk ? { addressProofOverrideReason: mProofOverrideReason.trim() } : {}),
    });
    if (!parsed.success) {
      setMFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    setMFields({});
    try {
      const saved = await api<{
        id: string;
        profileReady: boolean | null;
        delivery: { status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "PENDING"; error: string | null } | null;
        issueError?: string;
      }>("/api/contracts", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setSaving(false);
      notice.open(monthlyNotice(saved), { then: () => navigate(`/contratos/${saved.id}`) });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setMFields(err.fields ?? {});
      } else setError("Não foi possível criar o contrato mensal.");
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (!error && (customers.length === 0 || motorcycles.length === 0)) {
    return (
      <div>
        <PageHeader title="Nova locação" />
        <EmptyState
          title="Ainda falta cadastro"
          text={customers.length === 0 ? "Cadastre um cliente antes de abrir o contrato." : "Não há motocicleta disponível no momento."}
          action={customers.length === 0 ? <PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink> : <PrimaryLink to="/motos">Ver frota</PrimaryLink>}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Nova locação"
        description={
          contractType === "MONTHLY"
            ? "A moto fica reservada ao salvar. Depois, envie o contrato por e-mail e inicie a locação na tela do contrato."
            : "A moto fica reservada ao salvar. Com a loja configurada, o link de assinatura é gerado e enviado pelo WhatsApp do cliente."
        }
        action={
          contractType === "STANDARD" ? (
            <button type="button" className="btn-primary" disabled={lines.length >= Math.min(10, motorcycles.length)} onClick={openCreate}>
              Adicionar Item
            </button>
          ) : undefined
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          className={contractType === "STANDARD" ? "btn-primary" : "btn-secondary"}
          onClick={() => {
            setContractType("STANDARD");
            setError("");
          }}
        >
          Padrão (Lazer / Avulso)
        </button>
        <button
          type="button"
          className={contractType === "MONTHLY" ? "btn-primary" : "btn-secondary"}
          onClick={() => {
            setContractType("MONTHLY");
            setError("");
          }}
        >
          Locação Mensal / Profissional (mín. 3 meses)
        </button>
      </div>
      {notice.dialog}
      {error && !editor ? <Banner tone="error">{error}</Banner> : null}
      {contractType === "MONTHLY" ? (
        plans.length === 0 ? (
          <EmptyState
            title="Nenhum plano ativo"
            text="Cadastre ou ative ao menos um plano de locação mensal antes de emitir este tipo de contrato."
            action={<PrimaryLink to="/painel/planos">Gerenciar planos</PrimaryLink>}
          />
        ) : (
          <form onSubmit={submitMonthly} className="card space-y-5 p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Field fieldName="customerId" label="Cliente" error={mFields.customerId}>
                <select className="field" value={mCustomerId} onChange={(e) => setMCustomerId(e.target.value)}>
                  <option value="">Selecione o cliente</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field fieldName="motorcycleIds" label="Motocicleta disponível" error={mFields.motorcycleIds}>
                <select className="field" value={mMotorcycleId} onChange={(e) => setMMotorcycleId(e.target.value)}>
                  <option value="">Selecione a motocicleta</option>
                  {motorcycles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.brand} {item.model}
                    </option>
                  ))}
                </select>
              </Field>
              <Field fieldName="rentalPlanId" label="Plano de locação mensal" error={mFields.rentalPlanId}>
                <select className="field" value={mPlanId} onChange={(e) => onSelectPlan(e.target.value)}>
                  <option value="">Selecione o plano</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {formatBRL(p.priceCents)}/{p.billingCycle === "WEEKLY" ? "semana" : "mês"} · {p.includedKm} km
                    </option>
                  ))}
                </select>
              </Field>
              <Field fieldName="depositCents" label="Caução" error={mFields.depositCents}>
                <input
                  className="field"
                  inputMode="numeric"
                  value={mDeposit}
                  onChange={(e) => setMDeposit(maskBRLInput(e.target.value))}
                  placeholder="R$ 400,00"
                />
              </Field>
              <Field fieldName="startDate" label="Data de início" error={mFields.startDate}>
                <input
                  className="field"
                  type="date"
                  value={mStartDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setMStartDate(nextStart);
                    if (nextStart) {
                      const minEnd = addMonthsIso(nextStart, monthlyMinMonths);
                      if (!mEndDate || mEndDate < minEnd) setMEndDate(minEnd);
                    }
                  }}
                />
              </Field>
              <Field fieldName="expectedEndDate" label={`Data de término mínimo (mín. ${monthlyMinMonths} meses)`} error={mFields.expectedEndDate}>
                <input
                  className="field"
                  type="date"
                  min={monthlyMinEndDate}
                  value={mEndDate}
                  onChange={(e) => setMEndDate(e.target.value)}
                />
              </Field>
              {selectedPlan?.billingCycle === "MONTHLY" ? (
                <Field fieldName="planDueDay" label="Dia de vencimento preferencial (opcional, 1–31)" error={mFields.planDueDay}>
                  <input
                    className="field"
                    type="number"
                    min={1}
                    max={31}
                    value={mDueDay}
                    onChange={(e) => setMDueDay(e.target.value)}
                    placeholder="Ex.: 10"
                  />
                </Field>
              ) : null}
            </div>

            {selectedPlan ? (
              <div className="rounded-xl border border-forest/20 bg-[#F3FAF7] p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-forest">
                    Resumo do plano: {selectedPlan.name} ({planBillingCycleLabel[selectedPlan.billingCycle]})
                  </p>
                  <span className="text-xs font-semibold text-forest">
                    Fidelidade: {selectedPlan.minMonths} meses · Multa: {selectedPlan.earlyTerminationFeePct}% (teto caução)
                  </span>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <p><strong>Valor:</strong> {formatBRL(selectedPlan.priceCents)}/{selectedPlan.billingCycle === "WEEKLY" ? "sem." : "mês"}</p>
                  <p><strong>Franquia:</strong> {selectedPlan.includedKm} km</p>
                  <p><strong>KM excedente:</strong> {formatBRL(selectedPlan.extraKmCents)}/km</p>
                  <p><strong>Baterias:</strong> {selectedPlan.batteriesCount}</p>
                </div>
                {selectedPlan.billingCycle === "WEEKLY" ? (
                  <p className="mt-2 text-xs text-ink/70">
                    <strong>Pagamento:</strong> PIX; {weeklyPaymentText(weeklyPreviewDate)}.
                  </p>
                ) : null}
                {selectedPlan.includedItems ? (
                  <p className="mt-2 text-xs text-ink/70"><strong>Itens inclusos:</strong> {selectedPlan.includedItems}</p>
                ) : null}
              </div>
            ) : null}

            {!monthlyPeriodValid && mStartDate && mEndDate ? (
              <Banner tone="error">
                A data de término precisa cumprir o prazo mínimo de {monthlyMinMonths} meses (a partir de {formatDateBR(monthlyMinEndDate)}).
              </Banner>
            ) : null}

            <Field fieldName="notes" label="Observações" error={mFields.notes}>
              <textarea className="area min-h-20" value={mNotes} onChange={(e) => setMNotes(e.target.value)} />
            </Field>

            {selectedMonthlyCustomer && monthlyCustomerIssues.length > 0 ? (
              <Banner tone="error">
                Requisitos pendentes no cadastro de <strong>{selectedMonthlyCustomer.name}</strong>: {monthlyCustomerIssues.join(", ")}.{" "}
                <Link className="font-semibold underline" to={`/clientes/${selectedMonthlyCustomer.id}`}>Editar cadastro do cliente</Link>
              </Banner>
            ) : null}

            <div className="rounded-xl border border-ink/15 bg-canvas/60 p-4 space-y-3">
              <div>
                <p className="text-sm font-bold">Comprovante de endereço em nome do titular (obrigatório)</p>
                <p className="text-xs text-ink/70">PDF, JPG ou PNG de até 5 MB, emitido nos últimos 3 meses em relação à data de início.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field fieldName="addressProof" label="Arquivo do comprovante" error={mProofError || Object.entries(mFields).find(([key]) => key === "addressProof" || (key.startsWith("addressProof.") && key !== "addressProof.issuedAt"))?.[1]}>
                  <FilePicker accept="application/pdf,image/jpeg,image/png" fileName={mProofFile?.fileName} sizeBytes={mProofFile?.sizeBytes} onSelect={(file) => void onSelectProofFile(file)} />
                </Field>
                <Field fieldName="addressProof.issuedAt" label="Data de emissão do comprovante" error={mFields["addressProof.issuedAt"]}>
                  <input
                    className="field"
                    type="date"
                    value={mProofIssuedAt}
                    onChange={(event) => {
                      setMProofIssuedAt(event.target.value);
                      setMProofError("");
                    }}
                  />
                </Field>
              </div>
              {proofValidation === true && mProofFile && !mCustomerId ? (
                <p className="text-xs font-semibold">Selecione o cliente para validar o comprovante de endereço.</p>
              ) : null}
              {proofValidation === true ? (
              <AddressProofValidationCard
                analysis={mProofAnalysis}
                loading={mProofAnalyzing}
                isAdmin={isAdmin}
                customerName={selectedMonthlyCustomer?.name}
                override={{
                  enabled: true,
                  reason: mProofOverrideReason,
                  onReasonChange: setMProofOverrideReason,
                }}
              />
              ) : null}
            </div>

            <div className="rounded-xl bg-canvas px-4 py-3 text-sm">
              {monthlyPreview && selectedPlan ? (
                <p>
                  <strong>{monthlyPreview.periods}</strong>{" "}
                  {selectedPlan.billingCycle === "WEEKLY"
                    ? monthlyPreview.periods === 1 ? "semana" : "semanas"
                    : monthlyPreview.periods === 1 ? "mês" : "meses"}{" "}
                  · valor previsto do período mínimo <strong>{formatBRL(monthlyPreview.total)}</strong>
                </p>
              ) : (
                <p>Selecione o plano e o período mínimo para ver o valor previsto.</p>
              )}
              {selectedMonthlyMoto ? (
                <p className="mt-1">
                  Indenização em caso de roubo, furto ou perda total: <strong>{formatBRL(selectedMonthlyMoto.assetValueCents)}</strong>
                </p>
              ) : null}
            </div>

            <div>
              <button className="btn-primary" disabled={saving || notice.active}>
                {saving ? "Salvando" : "Reservar e Enviar"}
              </button>
            </div>
          </form>
        )
      ) : null}
      {contractType === "STANDARD" && lines.length > 0 ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
                <tr>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Moto</th>
                  <th className="px-5 py-3 font-semibold">Período</th>
                  <th className="px-5 py-3 font-semibold">Pacote</th>
                  <th className="px-5 py-3 font-semibold">Valor</th>
                  <th className="px-5 py-3 font-semibold"></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => {
                  const customer = customers.find((item) => item.id === line.customerId);
                  const bike = motorcycles.find((item) => item.id === line.motorcycleId);
                  const pack = packages.find((item) => item.id === line.packageId);
                  const period = line.billingMode === "HOURS"
                    ? `${formatDateBR(line.startDate)} ${line.startTime} – ${formatDateBR(line.expectedEndDate)} ${line.endTime}`
                    : `${formatDateBR(line.startDate)} – ${formatDateBR(line.expectedEndDate)}`;
                  return (
                    <tr key={line.id} className="border-b border-ink/5">
                      <td className="px-5 py-4">{customer?.name ?? ""}</td>
                      <td className="px-5 py-4">{bike ? `${bike.code} · ${bike.model}` : ""}</td>
                      <td className="px-5 py-4">{period}</td>
                      <td className="px-5 py-4">{pack?.name ?? ""}</td>
                      <td className="px-5 py-4">{formatBRL(line.totalCents)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="btn-secondary h-9" onClick={() => openEdit(line)}>Editar</button>
                          <button type="button" className="btn-secondary h-9" onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}>Excluir</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="px-5 py-4 font-semibold">Total</td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4"></td>
                  <td className="px-5 py-4 font-semibold">{formatBRL(totalCents)}</td>
                  <td className="px-5 py-4"></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-xl border border-ink/25 bg-canvas px-4 py-3 text-sm">
            <p>
              {summaryModes.size === 1 && lines[0].billingMode === "HOURS" ? "Pacote" : null}
              {summaryModes.size === 1 && lines[0].billingMode === "DAILY" && sameDays ? <><strong>{lines[0].days}</strong> {lines[0].days === 1 ? "diária" : "diárias"}</> : null}
              {(summaryModes.size === 1 && (lines[0].billingMode === "HOURS" || sameDays) ? " · " : "")}
              previsto <strong>{formatBRL(totalCents)}</strong>
            </p>
            <p className="mt-1">Roubo, furto ou perda total <strong>{formatBRL(totalTheftCents)}</strong></p>
            {summaryModes.has("HOURS") ? <p className="mt-1 text-ink/70">A hora final acompanha as horas do pacote escolhido.</p> : null}
            {summaryModes.has("DAILY") ? <p className="mt-1 text-ink/70">A data de devolução não gera diária extra. O valor segue o pacote de 1, 2 ou 3 ou mais diárias.</p> : null}
          </div>
          <div className="mt-4">
            <button type="button" className="btn-primary" disabled={saving || notice.active} onClick={reserve}>{saving ? "Salvando" : "Reservar e Enviar"}</button>
          </div>
        </>
      ) : null}
      {editor ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
          <form onSubmit={saveLine} role="dialog" aria-modal="true" aria-labelledby="item-dialog-title" className="card max-h-[calc(100vh-2rem)] w-full max-w-3xl space-y-4 overflow-y-auto p-6">
            <h2 id="item-dialog-title" className="text-lg font-bold">{editor.id ? "Editar item" : "Adicionar Item"}</h2>
            {error ? <Banner tone="error">{error}</Banner> : null}
            <div className="grid gap-4 md:grid-cols-2">
              <Field fieldName="customerId" label="Cliente" error={fields.customerId}>
                <div className="relative" ref={customerAnchor}>
                  <input
                    ref={customerInput}
                    className="field pr-9"
                    value={customerOpen ? customerQuery : (selectedCustomer?.name ?? "")}
                    disabled={customerLocked}
                    placeholder="Selecione"
                    aria-expanded={customerOpen}
                    onFocus={() => {
                      if (customerLocked) return;
                      setCustomerQuery(selectedCustomer?.name ?? "");
                      setCustomerOpen(true);
                    }}
                    onBlur={() => setCustomerOpen(false)}
                    onChange={(event) => {
                      const next = event.target.value;
                      setCustomerQuery(next);
                      setCustomerOpen(true);
                      if (selectedCustomer && customerSearchKey(selectedCustomer.name) !== customerSearchKey(next.trim())) setCustomerId("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.preventDefault();
                      if (event.key === "Escape") setCustomerOpen(false);
                    }}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-ink/70"
                    aria-label="Abrir lista de clientes"
                    disabled={customerLocked}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      if (customerOpen) {
                        setCustomerOpen(false);
                        return;
                      }
                      setCustomerQuery(selectedCustomer?.name ?? "");
                      setCustomerOpen(true);
                      customerInput.current?.focus();
                    }}
                  >
                    <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
                      <path d="M1 1.5 L6 6.5 L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                {customerOpen && !customerLocked && customerBox
                  ? createPortal(
                      <ul
                        className="fixed z-[60] max-h-48 overflow-auto rounded-xl border border-ink/10 bg-white py-1 shadow-card"
                        style={{ top: customerBox.top, left: customerBox.left, width: customerBox.width }}
                      >
                        {visibleCustomers.map((customer) => (
                          <li key={customer.id}>
                            <button
                              type="button"
                              className="w-full px-3 py-2 text-left text-sm hover:bg-canvas"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setCustomerId(customer.id);
                                setCustomerQuery("");
                                setCustomerOpen(false);
                              }}
                            >
                              {customer.name}
                            </button>
                          </li>
                        ))}
                        {visibleCustomers.length === 0 ? <li className="px-3 py-2 text-sm text-ink/60">Nenhum cliente encontrado</li> : null}
                      </ul>,
                      document.body,
                    )
                  : null}
              </Field>
              <Field fieldName="motorcycleIds" label="Motocicleta disponível" error={fields.motorcycleIds}>
                <select className="field" value={motorcycleId} onChange={(event) => setMotorcycleId(event.target.value)}>
                  <option value="">Selecione</option>
                  {motorcycles.filter((item) => item.id === motorcycleId || !takenIds.includes(item.id)).map((item) => (
                    <option key={item.id} value={item.id}>{item.code} · {item.brand} {item.model}</option>
                  ))}
                </select>
              </Field>
              <Field fieldName="billingMode" label="Período" error={fields.billingMode}>
                <select className="field" value={billingMode} onChange={(event) => {
                  const mode = event.target.value as BillingMode;
                  setBillingMode(mode);
                  if (!mode) {
                    setPackageId("");
                    setDailyRate("");
                    return;
                  }
                  if (mode === "DAILY") {
                    if (startDate && expectedEndDate) applyDailyBracket(startDate, expectedEndDate);
                    return;
                  }
                  const current = packages.find((item) => item.id === packageId);
                  if (current?.kind === "HOURS") applyPackage(packageId, mode);
                  else {
                    setPackageId("");
                    setDailyRate("");
                  }
                }}>
                  <option value="">Selecione</option>
                  <option value="HOURS">Horas</option>
                  <option value="DAILY">Diária</option>
                </select>
              </Field>
              <Field fieldName="packageId" label="Pacote" error={fields.packageId}>
                <select className="field" value={packageId} onChange={(event) => applyPackage(event.target.value)}>
                  <option value="">Selecione</option>
                  {visiblePackages.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.kind === "HOURS" ? `${item.name} · ${item.hours}h` : `${item.name} · ${bracketLabel[item.dayBracket ?? 0] ?? ""}`}
                    </option>
                  ))}
                </select>
              </Field>
              <Field fieldName="startDate" label="Data Retirada" error={fields.startDate}>
                <input className="field" type="date" value={startDate} onChange={(event) => {
                  const day = event.target.value;
                  setStartDate(day);
                  if (billingMode === "HOURS" && selectedPackage?.kind === "HOURS" && startTime) {
                    const end = addHours(day, startTime, selectedPackage.hours);
                    setExpectedEndDate(end.date);
                    setEndTime(end.time);
                  }
                  if (billingMode === "DAILY" && expectedEndDate) applyDailyBracket(day, expectedEndDate);
                }} />
              </Field>
              <Field fieldName="expectedEndDate" label="Data Devolução" error={fields.expectedEndDate}>
                <input className="field" type="date" value={expectedEndDate} readOnly={billingMode === "HOURS"} onChange={(event) => {
                  const day = event.target.value;
                  setExpectedEndDate(day);
                  if (billingMode === "DAILY" && startDate) applyDailyBracket(startDate, day);
                }} />
              </Field>
              {billingMode === "HOURS" ? (
                <>
                  <Field fieldName="startTime" label="Hora inicial" error={fields.startTime}>
                    <input className="field" type="time" value={startTime} onChange={(event) => {
                      const time = event.target.value;
                      setStartTime(time);
                      if (selectedPackage?.kind === "HOURS" && startDate && time) {
                        const end = addHours(startDate, time, selectedPackage.hours);
                        setExpectedEndDate(end.date);
                        setEndTime(end.time);
                      }
                    }} />
                  </Field>
                  <Field fieldName="endTime" label="Hora final" error={fields.endTime}>
                    <input className="field" type="time" value={endTime} readOnly />
                  </Field>
                </>
              ) : null}
              <Field fieldName="dailyRateCents" label={billingMode === "HOURS" ? "Valor Pacote (R$)" : billingMode === "DAILY" ? "Valor Diária (R$)" : "Valor (R$)"} error={fields.dailyRateCents}>
                <input className="field" value={dailyRate} onChange={(event) => setDailyRate(event.target.value)} />
              </Field>
              <Field fieldName="depositCents" label="Caução (R$)" error={fields.depositCents}>
                <input className="field" value={deposit} onChange={(event) => setDeposit(event.target.value)} />
              </Field>
            </div>
            <Field fieldName="notes" label="Observação interna" error={fields.notes}>
              <textarea className="area min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </Field>
            {selectedCustomer && !selectedCustomer.cnh ? <p className="text-sm text-ink/70">Este cliente está sem CNH no cadastro.</p> : null}
            <div className="rounded-xl bg-canvas px-4 py-3 text-sm">
              {preview ? (
                <p>
                  {billingMode === "HOURS" ? "Pacote" : <><strong>{preview.days}</strong> {preview.days === 1 ? "diária" : "diárias"}</>}
                  {" "}· previsto <strong>{formatBRL(preview.total)}</strong>
                </p>
              ) : (
                <p>Informe o período e o valor para ver o total previsto.</p>
              )}
              {motorcycleId ? <p className="mt-1">Roubo, furto ou perda total <strong>{formatBRL(theftCents)}</strong></p> : null}
              <p className="mt-1 text-ink/70">
                {billingMode === "HOURS"
                  ? "A hora final acompanha as horas do pacote escolhido."
                  : billingMode === "DAILY"
                    ? "A data de devolução não gera diária extra. O valor segue o pacote de 1, 2 ou 3 ou mais diárias."
                    : "Selecione o período para continuar."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary btn-ok">OK</button>
              <button type="button" className="btn-secondary" onClick={() => {
                const kept = customerLocked ? lines[0].customerId : "";
                resetForm();
                if (kept) setCustomerId(kept);
                setError("");
              }}>Limpar</button>
              <button type="button" className="btn-secondary" onClick={() => { setEditor(null); setError(""); setFields({}); }}>Cancelar</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
