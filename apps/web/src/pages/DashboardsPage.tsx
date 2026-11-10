import { contractStatusLabel, formatBRL, formatDateBR, type ContractStatus } from "@eletrorent/shared";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, peek } from "../lib/api";
import { ContractStatusPill, Loading, PageHeader } from "../components/ui";

type StatusFilter = "BILLED" | "ALL" | ContractStatus;
type ModeFilter = "" | "DAILY" | "HOURS";

type Filters = {
  from: string;
  to: string;
  status: StatusFilter;
  billingMode: ModeFilter;
};

type Bucket = { label: string; count: number; cents: number };

type Report = {
  from: string | null;
  to: string | null;
  summary: {
    count: number;
    revenueCents: number;
    averageTicketCents: number;
    depositCents: number;
    hours: { count: number; cents: number };
    daily: { count: number; cents: number };
  };
  byStatus: { status: ContractStatus; count: number; cents: number }[];
  byModel: Bucket[];
  byCustomer: Bucket[];
  byPackage: Bucket[];
  contracts: {
    id: string;
    code: string;
    status: ContractStatus;
    billingMode: "DAILY" | "HOURS";
    startDate: string;
    expectedEndDate: string;
    customerName: string;
    model: string;
    motorcycleCode: string;
    packageName: string;
    cents: number;
  }[];
};

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "BILLED", label: "Faturados" },
  { value: "ALL", label: "Todos" },
  { value: "ACTIVE", label: "Em locação" },
  { value: "COMPLETED", label: "Devolvidas" },
  { value: "AWAITING_SIGNATURE", label: "Aguardando assinatura" },
  { value: "DRAFT", label: "Rascunhos" },
  { value: "CANCELLED", label: "Canceladas" },
];

export function DashboardsPage() {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams();
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    params.set("status", filters.status);
    if (filters.billingMode) params.set("billingMode", filters.billingMode);
    const path = `/api/reports?${params.toString()}`;
    const hit = peek<Report>(path);
    if (hit) setReport(hit);
    if (!hit) setLoading(true);
    setError("");
    api<Report>(path)
      .then((data) => {
        if (!ignore) setReport(data);
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof ApiError ? err.message : "Não foi possível carregar os relatórios.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [filters]);

  const headline = filters.status === "BILLED" ? "Faturamento" : filters.status === "ALL" ? "Valor no filtro" : contractStatusLabel[filters.status];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Relatórios"
        title="Dashboards"
        description="Faturamento, quantidade e distribuição das locações. O período usa a data de retirada."
      />

      <section className="card space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          <Preset onClick={() => setFilters({ ...filters, ...thisMonth() })}>Este mês</Preset>
          <Preset onClick={() => setFilters({ ...filters, ...lastDays(7) })}>7 dias</Preset>
          <Preset onClick={() => setFilters({ ...filters, ...lastDays(30) })}>30 dias</Preset>
          <Preset onClick={() => setFilters({ ...filters, ...thisYear() })}>Este ano</Preset>
          <Preset onClick={() => setFilters({ ...filters, from: "", to: "" })}>Tudo</Preset>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="block">
            <span className="label">De</span>
            <input className="field" type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} />
          </label>
          <label className="block">
            <span className="label">Até</span>
            <input className="field" type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} />
          </label>
          <label className="block">
            <span className="label">Situação</span>
            <select className="field" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value as StatusFilter })}>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label">Tipo</span>
            <select className="field" value={filters.billingMode} onChange={(event) => setFilters({ ...filters, billingMode: event.target.value as ModeFilter })}>
              <option value="">Horas e diárias</option>
              <option value="HOURS">Horas</option>
              <option value="DAILY">Diárias</option>
            </select>
          </label>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-ink/70">
          Faturados reúne locações em andamento e devolvidas.
        </p>
      </section>

      {error ? <p className="rounded-2xl border border-ink bg-ink px-4 py-3 text-sm text-white">{error}</p> : null}
      {loading && !report ? <Loading /> : null}

      {report && !error ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-2xl bg-ink p-5 text-white shadow-card sm:col-span-2 xl:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mist">{headline}</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-limebrand">{formatBRL(report.summary.revenueCents)}</p>
              <p className="mt-2 text-sm text-mist">{countLabel(report.summary.count)}</p>
            </article>
            <Metric label="Quantidade" value={String(report.summary.count)} hint={countLabel(report.summary.count)} />
            <Metric label="Ticket médio" value={formatBRL(report.summary.averageTicketCents)} hint="Valor dividido pela quantidade" />
            <Metric label="Caução" value={formatBRL(report.summary.depositCents)} hint="Soma informada, fora do faturamento" />
          </section>

          <RevenueChart contracts={report.contracts} from={report.from} to={report.to} />
          <WeekdayChart contracts={report.contracts} />

          <section className="grid gap-4 lg:grid-cols-2">
            <Split title="Horas" count={report.summary.hours.count} cents={report.summary.hours.cents} total={report.summary.revenueCents} />
            <Split title="Diárias" count={report.summary.daily.count} cents={report.summary.daily.cents} total={report.summary.revenueCents} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <Rank title="Faturamento por modelo" rows={report.byModel} empty="Nenhuma locação de moto neste recorte." />
            <Rank title="Faturamento por cliente" rows={report.byCustomer} empty="Nenhum cliente neste recorte." />
          </section>

          <Rank title="Faturamento por pacote" rows={report.byPackage} empty="Nenhum pacote neste recorte." />

          <section className="card overflow-hidden">
            <div className="border-b border-ink/10 px-5 py-4">
              <h2 className="font-bold">Contratos do recorte</h2>
              <p className="mt-1 text-sm text-ink/60">{countLabel(report.contracts.length)}</p>
            </div>
            {report.contracts.length === 0 ? (
              <p className="px-5 py-10 text-sm text-ink/70">Nenhum contrato encontrado com esses filtros.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Contrato</th>
                      <th className="px-5 py-3 font-semibold">Cliente</th>
                      <th className="px-5 py-3 font-semibold">Modelo</th>
                      <th className="px-5 py-3 font-semibold">Retirada</th>
                      <th className="px-5 py-3 font-semibold">Tipo</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.contracts.map((contract) => (
                      <tr key={contract.id} className="border-b border-ink/5 last:border-0">
                        <td className="px-5 py-4 font-semibold"><Link to={`/contratos/${contract.id}`}>{contract.code}</Link></td>
                        <td className="px-5 py-4">{contract.customerName}</td>
                        <td className="px-5 py-4">{contract.motorcycleCode} · {contract.model}</td>
                        <td className="px-5 py-4">{formatDateBR(contract.startDate)}</td>
                        <td className="px-5 py-4">{contract.billingMode === "HOURS" ? "Horas" : "Diária"}</td>
                        <td className="px-5 py-4"><ContractStatusPill status={contract.status} /></td>
                        <td className="px-5 py-4 text-right font-semibold">{formatBRL(contract.cents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

type Grain = "day" | "month" | "year";

const grains: { id: Grain; label: string }[] = [
  { id: "day", label: "Dia" },
  { id: "month", label: "Mês" },
  { id: "year", label: "Ano" },
];

function RevenueChart({ contracts, from, to }: { contracts: Report["contracts"]; from: string | null; to: string | null }) {
  const [grain, setGrain] = useState<Grain>("day");
  const [hover, setHover] = useState<number | null>(null);
  const points = useMemo(() => buildSeries(contracts, grain, from, to), [contracts, grain, from, to]);
  const width = 760;
  const height = 280;
  const pad = { left: 76, right: 16, top: 28, bottom: 36 };
  const max = Math.max(...points.map((point) => point.cents), 0);
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const baseline = pad.top + innerHeight;
  const xAt = (index: number) => pad.left + (points.length <= 1 ? innerWidth / 2 : (index / (points.length - 1)) * innerWidth);
  const yAt = (cents: number) => baseline - (max === 0 ? innerHeight * 0.35 : (cents / max) * (innerHeight - 8));
  const coords = points.map((point, index) => ({ x: xAt(index), y: yAt(point.cents) }));
  const curve = smoothLine(coords);
  const area = !curve
    ? ""
    : points.length === 1
      ? `${curve} L ${coords[0].x + 36} ${baseline} L ${coords[0].x - 36} ${baseline} Z`
      : `${curve} L ${coords[coords.length - 1].x} ${baseline} L ${coords[0].x} ${baseline} Z`;
  const ticks = [0, 0.5, 1].map((ratio) => Math.round(max * ratio));
  const labelStep = Math.max(1, Math.ceil(points.length / 8));
  const active = hover != null ? points[hover] : null;

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold">Faturamento no período</h2>
          <p className="mt-1 text-sm text-ink/60">Cada ponto soma o valor das locações retiradas naquele intervalo.</p>
        </div>
        <div className="ml-auto inline-flex rounded-full bg-canvas p-1" role="group" aria-label="Agrupar o gráfico">
          {grains.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${grain === item.id ? "bg-ink text-limebrand" : "text-ink/70 hover:text-ink"}`}
              aria-pressed={grain === item.id}
              onClick={() => setGrain(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {points.length === 0 ? (
        <p className="px-2 py-16 text-center text-sm text-ink/70">Nenhuma locação neste recorte.</p>
      ) : (
        <div className="relative mt-4">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-72 w-full"
            role="img"
            aria-label="Gráfico de linhas do faturamento"
            onMouseLeave={() => setHover(null)}
            onMouseMove={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              const x = ((event.clientX - bounds.left) / bounds.width) * width;
              let nearest = 0;
              let distance = Number.POSITIVE_INFINITY;
              points.forEach((_, index) => {
                const gap = Math.abs(xAt(index) - x);
                if (gap < distance) {
                  distance = gap;
                  nearest = index;
                }
              });
              setHover(nearest);
            }}
          >
            <defs>
              <linearGradient id="revenue-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B1F36B" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#B1F36B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#B1F36B" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => (
                <text key={tick} x={pad.left - 10} y={yAt(tick) + 4} textAnchor="end" className="fill-ink/50" fontSize="12">
                {axisMoney(tick)}
              </text>
            ))}
            {points.map((point, index) => (
              index % labelStep === 0 ? (
                <line key={`${point.key}-guide`} x1={xAt(index)} x2={xAt(index)} y1={yAt(point.cents)} y2={baseline} stroke="#172719" strokeOpacity="0.18" />
              ) : null
            ))}
            <path d={area} fill="url(#revenue-area)" />
            <path d={curve} fill="none" stroke="#172719" strokeWidth="2.75" strokeLinejoin="round" strokeLinecap="round" />
            {points.map((point, index) => (
              point.cents > 0 ? (
                <text key={`${point.key}-value`} x={xAt(index)} y={Math.max(16, yAt(point.cents) - 12)} textAnchor="middle" fill="#172719" fontSize="12" fontWeight="700">
                  {formatBRL(point.cents)}
                </text>
              ) : null
            ))}
            {active && hover != null ? <circle cx={xAt(hover)} cy={yAt(active.cents)} r="5" fill="#B1F36B" stroke="#172719" strokeWidth="2" /> : null}
            {points.map((point, index) => (
              index % labelStep === 0 || index === points.length - 1 ? (
                <text key={point.key} x={xAt(index)} y={height - 10} textAnchor="middle" className="fill-ink/50" fontSize="12">
                  {point.label}
                </text>
              ) : null
            ))}
          </svg>
          {active && hover != null ? (
            <div
              className="pointer-events-none absolute top-2 rounded-xl bg-ink px-3 py-2 text-sm text-white shadow-card"
              style={{ left: `min(${(xAt(hover) / width) * 100}%, calc(100% - 9rem))` }}
            >
              <p className="font-semibold text-limebrand">{formatBRL(active.cents)}</p>
              <p className="text-mist">{active.label}</p>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

const weekdays = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

function WeekdayChart({ contracts }: { contracts: Report["contracts"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const days = useMemo(() => weekdayTotals(contracts), [contracts]);
  const width = 760;
  const height = 280;
  const pad = { left: 76, right: 16, top: 28, bottom: 36 };
  const max = Math.max(...days.map((day) => day.cents), 0);
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const baseline = pad.top + innerHeight;
  const slot = innerWidth / days.length;
  const barWidth = slot * 0.46;
  const yAt = (cents: number) => baseline - (max === 0 ? 0 : (cents / max) * (innerHeight - 8));
  const ticks = [0, 0.5, 1].map((ratio) => Math.round(max * ratio));
  const active = hover != null ? days[hover] : null;
  const hasRevenue = days.some((day) => day.cents > 0);

  return (
    <section className="card p-5">
      <h2 className="font-bold">Faturamento por dia da semana</h2>
      <p className="mt-1 text-sm text-ink/60">Soma o valor das locações retiradas em cada dia da semana, dentro do recorte.</p>
      {!hasRevenue ? (
        <p className="px-2 py-16 text-center text-sm text-ink/70">Nenhuma locação neste recorte.</p>
      ) : (
        <div className="relative mt-4">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-72 w-full"
            role="img"
            aria-label="Gráfico de colunas do faturamento por dia da semana"
            onMouseLeave={() => setHover(null)}
          >
            {ticks.map((tick) => (
              <text key={tick} x={pad.left - 10} y={yAt(tick) + 4} textAnchor="end" className="fill-ink/50" fontSize="12">
                {axisMoney(tick)}
              </text>
            ))}
            <line x1={pad.left} x2={width - pad.right} y1={baseline} y2={baseline} stroke="#172719" strokeOpacity="0.18" />
            {days.map((day, index) => {
              const x = pad.left + index * slot + (slot - barWidth) / 2;
              const y = yAt(day.cents);
              const barHeight = Math.max(0, baseline - y);
              return (
                <g key={day.label} onMouseEnter={() => setHover(index)}>
                  <rect x={x} y={y} width={barWidth} height={barHeight} rx="6" fill="#B1F36B" stroke="#172719" strokeWidth="1.5" />
                  {day.cents > 0 ? (
                    <text x={x + barWidth / 2} y={Math.max(16, y - 8)} textAnchor="middle" fill="#172719" fontSize="12" fontWeight="700">
                      {formatBRL(day.cents)}
                    </text>
                  ) : null}
                  <text x={x + barWidth / 2} y={height - 10} textAnchor="middle" className="fill-ink/50" fontSize="12">
                    {day.short}
                  </text>
                </g>
              );
            })}
          </svg>
          {active ? (
            <div className="pointer-events-none absolute top-2 rounded-xl bg-ink px-3 py-2 text-sm text-white shadow-card" style={{ left: `min(${((pad.left + hover! * slot) / width) * 100}%, calc(100% - 11rem))` }}>
              <p className="font-semibold text-limebrand">{formatBRL(active.cents)}</p>
              <p className="text-mist">{active.label} · {countLabel(active.count)}</p>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

function weekdayTotals(contracts: Report["contracts"]) {
  const cents = [0, 0, 0, 0, 0, 0, 0];
  const count = [0, 0, 0, 0, 0, 0, 0];
  for (const contract of contracts) {
    const index = weekdayIndex(contract.startDate);
    if (index < 0) continue;
    cents[index] += contract.cents;
    count[index] += 1;
  }
  return weekdays.map((label, index) => ({
    label,
    short: label.slice(0, 3),
    cents: cents[index],
    count: count[index],
  }));
}

function weekdayIndex(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return -1;
  return (new Date(year, month - 1, day).getDay() + 6) % 7;
}

function buildSeries(contracts: Report["contracts"], grain: Grain, from: string | null, to: string | null) {
  const totals = new Map<string, number>();
  for (const contract of contracts) {
    const key = bucketKey(contract.startDate, grain);
    totals.set(key, (totals.get(key) ?? 0) + contract.cents);
  }
  const dated = contracts.map((contract) => contract.startDate).sort();
  const start = bucketKey(from || dated[0] || "", grain);
  const end = bucketKey(to || dated[dated.length - 1] || "", grain);
  if (!start || !end || start > end) return [];
  const points: { key: string; label: string; cents: number }[] = [];
  for (let key = start; key <= end; key = nextBucket(key, grain)) {
    points.push({ key, label: bucketLabel(key, grain), cents: totals.get(key) ?? 0 });
    if (points.length > 400) break;
  }
  return points;
}

function bucketKey(iso: string, grain: Grain) {
  if (!iso) return "";
  if (grain === "year") return iso.slice(0, 4);
  if (grain === "month") return iso.slice(0, 7);
  return iso.slice(0, 10);
}

function bucketLabel(key: string, grain: Grain) {
  if (grain === "year") return key;
  const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  if (grain === "month") {
    const [year, month] = key.split("-");
    return `${months[Number(month) - 1]}/${year.slice(2)}`;
  }
  const [, month, day] = key.split("-");
  return `${day}/${month}`;
}

function nextBucket(key: string, grain: Grain) {
  if (grain === "year") return String(Number(key) + 1);
  const [year, month, day] = key.split("-").map(Number);
  const date = grain === "month" ? new Date(Date.UTC(year, month, 1)) : new Date(Date.UTC(year, month - 1, day + 1));
  const iso = date.toISOString().slice(0, 10);
  return grain === "month" ? iso.slice(0, 7) : iso;
}

function smoothLine(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const point = points[0];
    const span = 36;
    return `M ${point.x - span} ${point.y} C ${point.x - span / 2} ${point.y}, ${point.x + span / 2} ${point.y}, ${point.x + span} ${point.y}`;
  }
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] ?? points[index];
    const current = points[index];
    const next = points[index + 1];
    const after = points[index + 2] ?? next;
    const controlStart = {
      x: current.x + (next.x - previous.x) / 6,
      y: clamp(current.y + (next.y - previous.y) / 6, Math.min(current.y, next.y), Math.max(current.y, next.y)),
    };
    const controlEnd = {
      x: next.x - (after.x - current.x) / 6,
      y: clamp(next.y - (after.y - current.y) / 6, Math.min(current.y, next.y), Math.max(current.y, next.y)),
    };
    path += ` C ${controlStart.x} ${controlStart.y}, ${controlEnd.x} ${controlEnd.y}, ${next.x} ${next.y}`;
  }
  return path;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function axisMoney(cents: number) {
  const reais = cents / 100;
  if (Math.abs(reais) >= 1000) {
    return `R$ ${(reais / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  }
  return reais.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-2 text-sm text-ink/60">{hint}</p>
    </article>
  );
}

function Split({ title, count, cents, total }: { title: string; count: number; cents: number; total: number }) {
  const share = total > 0 ? Math.round((cents / total) * 100) : 0;
  return (
    <article className="card p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{title}</p>
          <p className="mt-2 text-2xl font-bold">{formatBRL(cents)}</p>
        </div>
        <p className="text-sm font-semibold text-forest">{share}%</p>
      </div>
      <p className="mt-1 text-sm text-ink/60">{countLabel(count)}</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-canvas">
        <div className="h-full rounded-full bg-limebrand" style={{ width: `${share}%` }} />
      </div>
    </article>
  );
}

function Rank({ title, rows, empty }: { title: string; rows: Bucket[]; empty: string }) {
  const max = rows.reduce((current, row) => Math.max(current, row.cents), 0);
  return (
    <section className="card p-5">
      <h2 className="font-bold">{title}</h2>
      {rows.length === 0 ? <p className="mt-4 text-sm text-ink/70">{empty}</p> : null}
      <div className="mt-4 space-y-4">
        {rows.map((row, index) => {
          const share = max > 0 ? Math.max(4, Math.round((row.cents / max) * 100)) : 0;
          return (
            <div key={row.label}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">{row.label}</p>
                <p className="shrink-0 text-sm font-semibold">{formatBRL(row.cents)}</p>
              </div>
              <p className="text-xs text-ink/60">{countLabel(row.count)}</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-canvas">
                <div className={`h-full rounded-full ${index === 0 ? "bg-limebrand" : "bg-forest"}`} style={{ width: `${share}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Preset({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-sm font-semibold text-ink hover:bg-canvas" onClick={onClick}>
      {children}
    </button>
  );
}

function countLabel(count: number) {
  return `${count} ${count === 1 ? "locação" : "locações"}`;
}

function iso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function defaultFilters(): Filters {
  return { ...thisMonth(), status: "BILLED", billingMode: "" };
}

function thisMonth(): Pick<Filters, "from" | "to"> {
  const now = new Date();
  return { from: iso(new Date(now.getFullYear(), now.getMonth(), 1)), to: iso(now) };
}

function thisYear(): Pick<Filters, "from" | "to"> {
  const now = new Date();
  return { from: iso(new Date(now.getFullYear(), 0, 1)), to: iso(now) };
}

function lastDays(days: number): Pick<Filters, "from" | "to"> {
  const now = new Date();
  return { from: iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1))), to: iso(now) };
}
