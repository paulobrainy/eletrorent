import {
  contractEquipmentName,
  contractSheetMatchesSnapshot,
  formatBRL,
  formatDateAtTime,
  formatDateBR,
  formatDateTimeBR,
  rentalPackageLabel,
  SIGNATURE_WINDOW_MINUTES,
  formatPhone,
  messageStatusLabel,
  type ContractSheetData,
  type ContractStatus,
  type MessageStatus,
} from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { ContractSheet } from "../components/ContractSheet";
import { useNotice } from "../components/NoticeDialog";
import { Banner, ContractStatusPill, Loading, PageHeader, StatusPill } from "../components/ui";

type Delivery = { status: MessageStatus; error: string | null } | null;

type Contract = {
  id: string;
  number: number;
  code: string;
  status: ContractStatus;
  startDate: string;
  expectedEndDate: string;
  billingMode: "DAILY" | "HOURS";
  packageName: string;
  startTime: string;
  endTime: string;
  days: number;
  dailyRateCents: number;
  depositCents: number;
  totalCents: number;
  notes: string | null;
  lesseeName: string | null;
  lesseeCpf: string | null;
  termsSnapshot: string | null;
  previewTerms: string | null;
  profileReady: boolean | null;
  contentHash: string | null;
  signingUrl: string | null;
  tokenExpiresAt: string | null;
  signatureDueAt: string | null;
  signedAt: string | null;
  completedAt: string | null;
  cancelReason: string | null;
  customer: { name: string; phone: string; cpf: string; address: string | null };
  motorcycle: { code: string; brand: string; model: string; assetValueCents: number };
  createdBy: { name: string };
  signature: { signerName: string; signedAt: string; signaturePng: string; contentHash: string } | null;
  messages: { id: string; status: MessageStatus; error: string | null; createdAt: string }[];
};

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function deliveryNotice(delivery: Delivery) {
  if (!delivery) return { message: "Link gerado. Nenhuma mensagem foi enviada." };
  if (delivery.status === "SENT") return { message: "A API do WhatsApp aceitou a mensagem." };
  if (delivery.status === "NOT_CONFIGURED") {
    return { title: "Atenção", message: "O link existe, mas o WhatsApp não está configurado. Nenhuma mensagem foi enviada." };
  }
  return { title: "Atenção", message: `O WhatsApp recusou o envio. ${delivery.error ?? ""}`.trim() };
}

export function ContractDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState<Contract | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const notice = useNotice();
  const [busy, setBusy] = useState(false);
  const [sendWhatsapp, setSendWhatsapp] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    api<Contract>(`/api/contracts/${id}`)
      .then(setContract)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Contrato não encontrado."))
      .finally(() => setLoading(false));
  }, [id]);

  async function run(action: () => Promise<{ title?: string; message: string; after?: () => void } | void>) {
    if (notice.active) return;
    setBusy(true);
    setError("");
    try {
      const result = await action();
      if (result) notice.open(result.message, { title: result.title, then: result.after });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível concluir a operação.");
    } finally {
      setBusy(false);
    }
  }

  async function issue(event: FormEvent) {
    event.preventDefault();
    await run(async () => {
      const result = await api<{ contract: Contract; delivery: Delivery }>(`/api/contracts/${id}/issue`, {
        method: "POST",
        body: JSON.stringify({ sendWhatsapp }),
      });
      setContract(result.contract);
      return deliveryNotice(result.delivery);
    });
  }

  async function resend() {
    await run(async () => {
      const result = await api<{ delivery: NonNullable<Delivery> }>(`/api/contracts/${id}/whatsapp`, { method: "POST" });
      const fresh = await api<Contract>(`/api/contracts/${id}`);
      setContract(fresh);
      return deliveryNotice(result.delivery);
    });
  }

  async function cancel(event: FormEvent) {
    event.preventDefault();
    await run(async () => {
      const next = await api<Contract>(`/api/contracts/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      setContract(next);
      setConfirmCancel(false);
      return { message: "Contrato cancelado e motocicleta liberada." };
    });
  }

  async function complete() {
    await run(async () => {
      const next = await api<Contract>(`/api/contracts/${id}/complete`, { method: "POST" });
      setContract(next);
      setConfirmReturn(false);
      return {
        message: "Devolução registrada. A motocicleta voltou para disponível.",
        after: () => navigate("/contratos"),
      };
    });
  }

  async function copyLink() {
    if (!contract?.signingUrl) return;
    try {
      await navigator.clipboard.writeText(contract.signingUrl);
      setCopied(true);
    } catch {
      setCopied(false);
      setError("Não foi possível copiar automaticamente. Selecione o link e copie.");
    }
  }

  if (loading) return <Loading />;
  if (!contract) return <Banner tone="error">{error || "Contrato não encontrado."}</Banner>;

  const sheet = sheetData(contract);
  const staleSnapshot = Boolean(contract.termsSnapshot && !contractSheetMatchesSnapshot(contract.termsSnapshot, sheet));
  const late = contract.status === "ACTIVE" && todayIso() > contract.expectedEndDate;
  const canIssue = contract.status === "DRAFT" || contract.status === "AWAITING_SIGNATURE";
  const canOperate = contract.status === "DRAFT" || contract.status === "AWAITING_SIGNATURE" || contract.status === "ACTIVE";

  return (
    <div className="space-y-5">
      {notice.dialog}
      <PageHeader
        eyebrow={contract.code}
        title={contract.customer.name}
        description={`${contract.motorcycle.code} · ${contract.motorcycle.brand} ${contract.motorcycle.model}`}
        action={<ContractStatusPill status={contract.status} />}
      />
      {error ? <Banner tone="error">{error}</Banner> : null}
      {late ? <Banner>A devolução prevista era {formatDateBR(contract.expectedEndDate)}. Nenhuma diária extra foi lançada automaticamente.</Banner> : null}
      {contract.status === "AWAITING_SIGNATURE" && staleSnapshot ? (
        <Banner tone="error">Este link ainda congela o texto anterior. Gere um novo link para que a assinatura use este contrato.</Banner>
      ) : null}
      <ContractSheet data={sheet} signedAt={contract.signature?.signedAt ?? contract.signedAt} />
      {!contract.termsSnapshot ? <p className="text-center text-xs text-ink/60">Prévia. O texto é congelado quando o link é gerado.</p> : null}

      <section className="grid gap-4 md:grid-cols-4">
        <Info label="Início" value={formatDateAtTime(contract.startDate, contract.startTime)} />
        <Info label="Fim" value={formatDateAtTime(contract.expectedEndDate, contract.endTime)} />
        <Info label="Pacote" value={rentalPackageLabel(contract.packageName, contract.billingMode)} />
        <Info label="Previsto" value={contract.billingMode === "HOURS" ? formatBRL(contract.totalCents) : `${contract.days} diária(s) · ${formatBRL(contract.totalCents)}`} />
        <Info label="Caução" value={formatBRL(contract.depositCents)} />
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-bold">Contrato</h2>
        <p className="text-sm text-ink/70">Aberto por {contract.createdBy.name}. WhatsApp do cliente: {formatPhone(contract.customer.phone)}.</p>
        {contract.notes ? <p className="text-sm">Observação interna: {contract.notes}</p> : null}
        {contract.cancelReason ? <p className="text-sm">Motivo do cancelamento: {contract.cancelReason}</p> : null}
        {!contract.profileReady && !contract.termsSnapshot ? (
          <Banner>
            Cadastre os dados da loja antes de emitir o link. <Link className="font-semibold underline" to="/configuracoes">Abrir configurações</Link>
          </Banner>
        ) : null}
        {contract.contentHash ? <p className="break-all text-xs text-ink/50">SHA-256 {contract.contentHash}</p> : null}
      </section>

      {contract.status === "AWAITING_SIGNATURE" && contract.signingUrl ? (
        <section className="card space-y-3 p-5">
          <h2 className="font-bold">Link de assinatura</h2>
          <input className="field" readOnly value={contract.signingUrl} onFocus={(event) => event.currentTarget.select()} />
          <p className="text-sm text-ink/70">
            {contract.signatureDueAt
              ? `O cliente tem ${SIGNATURE_WINDOW_MINUTES} minutos para assinar, até ${formatDateTimeBR(contract.signatureDueAt)}. Se esse tempo acabar sem assinatura, o contrato é cancelado e a moto volta a ficar disponível.`
              : contract.tokenExpiresAt
                ? `Disponível até ${formatDateTimeBR(contract.tokenExpiresAt)}.`
                : null}{" "}
            Gerar outro link invalida o anterior.
          </p>
          <button type="button" className="btn-secondary" onClick={() => void copyLink()}>{copied ? "Link copiado" : "Copiar link"}</button>
        </section>
      ) : null}

      {contract.signature ? (
        <section className="card p-5">
          <h2 className="font-bold">Assinatura</h2>
          <p className="mt-2 text-sm">{contract.signature.signerName} · {formatDateTimeBR(contract.signature.signedAt)}</p>
          <img src={contract.signature.signaturePng} alt="Assinatura do locatário" className="mt-3 max-h-32" />
        </section>
      ) : null}

      {canIssue ? (
        <form onSubmit={issue} className="card space-y-3 p-5">
          <h2 className="font-bold">{contract.status === "DRAFT" ? "Emitir para assinatura" : "Gerar novo link"}</h2>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={sendWhatsapp} onChange={(event) => setSendWhatsapp(event.target.checked)} />
            <span>Pedir envio pelo WhatsApp. O status só fica como enviado se a API da Meta aceitar a mensagem.</span>
          </label>
          <button className="btn-primary" disabled={busy || notice.active}>{busy ? "Processando" : contract.status === "DRAFT" ? "Gerar link" : "Substituir link"}</button>
        </form>
      ) : null}

      {contract.status === "AWAITING_SIGNATURE" ? (
        <div className="card p-5">
          <h2 className="font-bold">Reenviar o link atual</h2>
          <p className="mt-2 text-sm text-ink/70">Usa o mesmo link. Se a integração não estiver configurada, o histórico registra que nada foi enviado.</p>
          <button className="btn-secondary mt-3" disabled={busy || notice.active} onClick={() => void resend()}>Enviar pelo WhatsApp</button>
        </div>
      ) : null}

      {contract.messages.length > 0 ? (
        <section className="card p-5">
          <h2 className="font-bold">Envios</h2>
          <ul className="mt-3 space-y-3">
            {contract.messages.map((message) => (
              <li key={message.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{formatDateTimeBR(message.createdAt)}</span>
                <StatusPill value={message.status} label={messageStatusLabel[message.status]} />
                {message.error ? <span className="w-full text-ink/70">{message.error}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {contract.status === "ACTIVE" ? (
        <section className="card p-5">
          <h2 className="font-bold">Devolução</h2>
          <p className="mt-2 text-sm text-ink/70">Registra o fim da locação e libera a motocicleta.</p>
          {confirmReturn ? (
            <button className="btn-primary mt-3" disabled={busy || notice.active} onClick={() => void complete()}>Confirmar devolução</button>
          ) : (
            <button className="btn-secondary mt-3" onClick={() => setConfirmReturn(true)}>Registrar devolução</button>
          )}
        </section>
      ) : null}

      {canOperate ? (
        <form onSubmit={cancel} className="card space-y-3 p-5">
          <h2 className="font-bold">Cancelar</h2>
          {confirmCancel ? (
            <>
              <textarea className="area min-h-24" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Motivo" />
              <button className="btn-secondary" disabled={busy || notice.active}>Confirmar cancelamento</button>
            </>
          ) : (
            <button type="button" className="btn-secondary" onClick={() => setConfirmCancel(true)}>Cancelar contrato</button>
          )}
        </form>
      ) : null}

      {contract.signedAt ? <p className="text-sm text-ink/60">Assinado em {formatDateTimeBR(contract.signedAt)}.</p> : null}
      {contract.completedAt ? <p className="text-sm text-ink/60">Devolvido em {formatDateTimeBR(contract.completedAt)}.</p> : null}
    </div>
  );
}

function sheetData(contract: Contract): ContractSheetData {
  return {
    number: contract.number,
    lesseeName: contract.lesseeName || contract.customer.name,
    lesseeCpf: contract.lesseeCpf || contract.customer.cpf,
    address: contract.customer.address,
    equipmentName: contractEquipmentName(contract.motorcycle.brand, contract.motorcycle.model),
    totalCents: contract.totalCents,
    packageName: rentalPackageLabel(contract.packageName, contract.billingMode),
    startsAt: formatDateAtTime(contract.startDate, contract.startTime),
    endsAt: formatDateAtTime(contract.expectedEndDate, contract.endTime),
    assetValueCents: contract.motorcycle.assetValueCents,
  };
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <article className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{label}</p>
      <p className="mt-2 text-sm font-semibold">{value}</p>
    </article>
  );
}
