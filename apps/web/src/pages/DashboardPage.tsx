import { extraHourChargeCents, formatBRL, formatDateAtTime, formatDateBR, isValidPhone, toWhatsappNumber, type ContractStatus } from "@eletrorent/shared";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { api, ApiError, peek } from "../lib/api";
import { Banner, ContractStatusPill, Loading, PageHeader, PrimaryLink } from "../components/ui";

type OpenContract = {
  id: string;
  code: string;
  status: ContractStatus;
  customerName: string;
  customerPhone: string;
  motorcycle: string;
  plate: string | null;
  packageName: string;
  extraHourCents: number | null;
  startDate: string;
  expectedEndDate: string;
  startTime: string;
  endTime: string;
  signatureDueAt: string | null;
};

type Dashboard = {
  motorcycles: { available: number; reserved: number; rented: number; maintenance: number; inactive: number; total: number };
  contracts: { draft: number; awaiting: number; active: number };
  profileReady: boolean;
  whatsappConfigured: boolean;
  recent: OpenContract[];
};

const statusRank: Record<string, number> = { ACTIVE: 0, AWAITING_SIGNATURE: 1, DRAFT: 2 };

const dashboardPath = "/api/dashboard";

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(peek<Dashboard>(dashboardPath) ?? null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    api<Dashboard>(dashboardPath)
      .then(setData)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar o painel."));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const operations = useMemo(() => {
    if (!data) return [];
    return [...data.recent].sort((left, right) => {
      const lateLeft = left.status === "ACTIVE" && isOverdue(left, now) ? 0 : 1;
      const lateRight = right.status === "ACTIVE" && isOverdue(right, now) ? 0 : 1;
      if (lateLeft !== lateRight) return lateLeft - lateRight;
      const rank = (statusRank[left.status] ?? 9) - (statusRank[right.status] ?? 9);
      if (rank !== 0) return rank;
      return `${left.expectedEndDate}T${left.endTime}`.localeCompare(`${right.expectedEndDate}T${right.endTime}`);
    });
  }, [data, now]);

  if (error) return <Banner tone="error">{error}</Banner>;
  if (!data) return <Loading />;

  const counts = [
    { label: "Disponíveis", value: data.motorcycles.available },
    { label: "Reservadas", value: data.motorcycles.reserved },
    { label: "Locadas", value: data.motorcycles.rented },
    { label: "Manutenção", value: data.motorcycles.maintenance },
    { label: "Inativas", value: data.motorcycles.inactive },
    { label: "Aguardando assinatura", value: data.contracts.awaiting },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="EletroRent" title="Painel" description="O que está locado, reservado ou esperando assinatura agora." />
      {!data.profileReady ? (
        <Banner>
          Os dados da loja ainda não foram cadastrados. Sem razão social, CNPJ, endereço e telefone, o contrato não pode ser emitido.{" "}
          <Link className="font-semibold underline" to="/configuracoes">
            Abrir configurações
          </Link>
        </Banner>
      ) : null}
      {!data.whatsappConfigured ? (
        <Banner>
          A WhatsApp Cloud API não está configurada. Os links de assinatura podem ser copiados, e nenhum envio será marcado como concluído.
        </Banner>
      ) : null}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {counts.map((item) => (
          <article key={item.label} className="card px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{item.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight">{item.value}</p>
          </article>
        ))}
      </section>
      <section className="card overflow-hidden">
        <div className="flex items-baseline justify-between gap-4 border-b border-ink/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-bold leading-6">Motos em operação</h2>
            <p className="mt-1 text-sm leading-5 text-ink/60">Locadas, reservadas e aguardando assinatura.</p>
          </div>
          <Link to="/contratos" className="shrink-0 text-sm font-semibold leading-6 text-forest">
            Ver todos
          </Link>
        </div>
        {operations.length === 0 ? (
          <div className="space-y-4 px-5 py-10">
            <p className="text-sm text-ink/70">Nenhuma moto locada ou reservada no momento.</p>
            {data.motorcycles.total === 0 && data.contracts.draft === 0 ? (
              <div className="flex flex-wrap gap-2">
                <PrimaryLink to="/clientes/novo">Cadastrar cliente</PrimaryLink>
                <PrimaryLink to="/motos/novo">Cadastrar moto</PrimaryLink>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
                <tr>
                  <th className="px-5 py-3 font-semibold">Moto</th>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Saída</th>
                  <th className="px-5 py-3 font-semibold">Devolução</th>
                  <th className="px-5 py-3 font-semibold">Situação</th>
                  <th className="px-5 py-3 text-right font-semibold">Contato</th>
                </tr>
              </thead>
              <tbody>
                {operations.map((item) => {
                  const overdue = item.status === "ACTIVE" && isOverdue(item, now);
                  const minutes = overdue ? lateMinutes(item, now) : 0;
                  const whatsapp = whatsappLink(item.customerPhone);
                  return (
                    <tr key={item.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-5 py-4">
                        <Link to={`/contratos/${item.id}`} className="font-semibold text-forest">{item.motorcycle}</Link>
                        <span className="mt-1 block text-ink/60">
                          {item.code}
                          {item.plate ? ` · ${item.plate}` : ""}
                          {item.packageName.trim() ? ` · ${item.packageName.trim()}` : ""}
                        </span>
                      </td>
                      <td className="px-5 py-4">{item.customerName}</td>
                      <td className="px-5 py-4">{when(item.startDate, item.startTime)}</td>
                      <td className="px-5 py-4">
                        <span className="block">{when(item.expectedEndDate, item.endTime)}</span>
                        {overdue ? (
                          <span className="mt-1 block text-xs font-semibold text-red-700">
                            Atraso de {lateLabel(minutes)}
                            <span className="mt-0.5 block">{chargeLabel(item.extraHourCents, minutes)}</span>
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4">
                        <ContractStatusPill status={item.status} />
                        {item.status === "AWAITING_SIGNATURE" && item.signatureDueAt ? (
                          <span className="mt-1 block text-xs text-ink/60">Assinar até {clock(item.signatureDueAt)}</span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {item.status === "ACTIVE" ? (
                            <Link to={`/contratos/${item.id}`} className="inline-flex h-9 items-center rounded-xl bg-limebrand px-3 text-xs font-semibold text-forest hover:brightness-95">
                              Devolver
                            </Link>
                          ) : null}
                          {whatsapp ? (
                            <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-green-600 px-3 text-xs font-semibold text-white hover:bg-green-700">
                              <MessageCircle size={14} />
                              WhatsApp
                            </a>
                          ) : (
                            <span className="text-xs text-ink/50">Sem telefone</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function when(date: string, time: string) {
  return time ? formatDateAtTime(date, time) : formatDateBR(date);
}

function clock(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function returnAt(item: OpenContract) {
  const [year, month, day] = item.expectedEndDate.split("-").map(Number);
  const [hour, minute] = (item.endTime || "00:00").split(":").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, hour || 0, minute || 0);
}

function isOverdue(item: OpenContract, now: number) {
  const end = returnAt(item);
  return end != null && end.getTime() < now;
}

function lateMinutes(item: OpenContract, now: number) {
  const end = returnAt(item);
  if (!end) return 0;
  return Math.max(0, Math.floor((now - end.getTime()) / 60_000));
}

function lateLabel(minutes: number) {
  if (minutes <= 0) return "menos de 1 min";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${rest} min`;
}

function chargeLabel(extraHourCents: number | null, minutes: number) {
  if (extraHourCents == null) return "Hora adicional não informada";
  return `A cobrar ${formatBRL(extraHourChargeCents(extraHourCents, minutes))}`;
}

function whatsappLink(phone: string) {
  if (!isValidPhone(phone)) return null;
  return `https://wa.me/${toWhatsappNumber(phone)}`;
}
