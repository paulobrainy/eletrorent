import { contractStatusLabel, formatBRL, formatDateBR, type ContractStatus } from "@eletrorent/shared";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, peek } from "../lib/api";
import { downloadContractPdf } from "../lib/files";
import { ContractStatusPill, EmptyState, Loading, PageHeader } from "../components/ui";

type Item = {
  id: string;
  code: string;
  status: ContractStatus;
  contractType?: "STANDARD" | "MONTHLY";
  planNameSnapshot?: string | null;
  startDate: string;
  expectedEndDate: string;
  totalCents: number;
  additionalCents: number;
  discountCents?: number;
  finalCents: number;
  customer: { name: string };
  motorcycle: { code: string; model: string };
  items?: { code: string; model: string }[];
};

type MotorcycleOption = { id: string; code: string; brand: string; model: string };

type Filters = {
  code: string;
  customer: string;
  motorcycle: string;
  date: string;
  value: string;
  status: string;
  additional: string;
};

const emptyFilters: Filters = { code: "", customer: "", motorcycle: "", date: "", value: "", status: "", additional: "" };

export function ContractsPage() {
  const initialContracts = peek<{ items: Item[] }>("/api/contracts");
  const initialMotorcycles = peek<{ items: MotorcycleOption[] }>("/api/motorcycles");
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [motorcycles, setMotorcycles] = useState<MotorcycleOption[]>(initialMotorcycles?.items ?? []);
  const [items, setItems] = useState<Item[]>(initialContracts?.items ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initialContracts);

  useEffect(() => {
    let ignore = false;
    api<{ items: MotorcycleOption[] }>("/api/motorcycles")
      .then((data) => {
        if (!ignore) setMotorcycles(data.items);
      })
      .catch(() => {
        if (!ignore) setMotorcycles([]);
      });
    return () => {
      ignore = true;
    };
  }, []);

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    let ignore = false;
    setError("");
    const params = new URLSearchParams();
    if (filters.code.trim()) params.set("code", filters.code.trim());
    if (filters.customer.trim()) params.set("customer", filters.customer.trim());
    if (filters.motorcycle.trim()) params.set("motorcycle", filters.motorcycle.trim());
    if (filters.date) params.set("date", filters.date);
    if (filters.value.trim()) params.set("value", filters.value.trim());
    if (filters.status) params.set("status", filters.status);
    if (filters.additional) params.set("additional", filters.additional);
    const query = params.toString();
    const path = `/api/contracts${query ? `?${query}` : ""}`;
    if (!peek(path)) setLoading(true);
    api<{ items: Item[] }>(path)
      .then((data) => {
        if (!ignore) setItems(data.items);
      })
      .catch((err) => {
        if (!ignore) {
          setItems([]);
          setError(err instanceof ApiError ? err.message : "Não foi possível carregar os contratos.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [filters]);

  const filtering = Object.values(filters).some((value) => value.trim() !== "");

  return (
    <div>
      <PageHeader title="Contratos" description="Da reserva até a devolução. O cliente assina por um link, sem acessar este painel." />
      <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <label className="block">
          <span className="label">Contrato</span>
          <input className="field" value={filters.code} onChange={(event) => setFilter("code", event.target.value)} placeholder="VL-00001" />
        </label>
        <label className="block">
          <span className="label">Cliente</span>
          <input className="field" value={filters.customer} onChange={(event) => setFilter("customer", event.target.value)} placeholder="Nome do cliente" />
        </label>
        <label className="block">
          <span className="label">Moto</span>
          <select className="field" value={filters.motorcycle} onChange={(event) => setFilter("motorcycle", event.target.value)}>
            <option value="">Todas as motos</option>
            {motorcycles.map((moto) => (
              <option key={moto.id} value={moto.id}>{moto.code} · {moto.brand} {moto.model}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Data</span>
          <input className="field" type="date" value={filters.date} onChange={(event) => setFilter("date", event.target.value)} />
        </label>
        <label className="block">
          <span className="label">Valor</span>
          <input className="field" inputMode="decimal" value={filters.value} onChange={(event) => setFilter("value", event.target.value)} placeholder="240,00" />
        </label>
        <label className="block">
          <span className="label">Status</span>
          <select className="field" value={filters.status} onChange={(event) => setFilter("status", event.target.value)}>
            <option value="">Todos os status</option>
            {Object.entries(contractStatusLabel).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Adicional</span>
          <select className="field" value={filters.additional} onChange={(event) => setFilter("additional", event.target.value)}>
            <option value="">Todos</option>
            <option value="1">Com valor adicional</option>
            <option value="0">Sem valor adicional</option>
          </select>
        </label>
        <div className="flex items-end">
          <button type="button" className="btn-secondary" disabled={!filtering} onClick={() => setFilters(emptyFilters)}>Limpar</button>
        </div>
      </section>
      {error ? <p className="mb-4 text-sm font-medium">{error}</p> : null}
      {loading && items.length === 0 && !error ? <Loading /> : null}
      {!loading && !error && items.length === 0 ? (
        <EmptyState
          title={filtering ? "Nenhum contrato encontrado" : "Nenhum contrato"}
          text={filtering ? "Nenhum contrato corresponde a esses filtros." : "Abra uma locação quando houver cliente e moto disponível."}
        />
      ) : null}
      {!error && items.length > 0 ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Contrato</th>
                <th className="px-5 py-3 font-semibold">Cliente</th>
                <th className="px-5 py-3 font-semibold">Moto</th>
                <th className="px-5 py-3 font-semibold">Período</th>
                <th className="px-5 py-3 font-semibold">VL. Previsto</th>
                <th className="px-5 py-3 font-semibold">VL. Adicional</th>
                <th className="px-5 py-3 font-semibold">VL. Desconto</th>
                <th className="px-5 py-3 font-semibold">VL. Final</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/contratos/${item.id}`}>{item.code}</Link>
                      {item.contractType === "MONTHLY" ? (
                        <>
                          <span className="inline-flex items-center rounded-full bg-forest/10 px-2 py-0.5 text-[11px] font-bold text-forest">
                            Mensal{item.planNameSnapshot ? ` · ${item.planNameSnapshot}` : ""}
                          </span>
                          <button
                            type="button"
                            className="inline-flex items-center rounded-md border border-ink/15 px-2 py-0.5 text-[11px] font-semibold text-ink/80 hover:bg-canvas"
                            onClick={() => {
                              setError("");
                              void downloadContractPdf(item.id, `contrato-locacao-mensal-${item.code}.pdf`).catch((err) =>
                                setError(err instanceof ApiError ? err.message : "Não foi possível baixar o PDF."),
                              );
                            }}
                          >
                            PDF
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-5 py-4">{item.customer.name}</td>
                  <td className="px-5 py-4">{(item.items && item.items.length > 0 ? item.items : [item.motorcycle]).map((moto) => `${moto.code} · ${moto.model}`).join(", ")}</td>
                  <td className="px-5 py-4">{formatDateBR(item.startDate)} – {formatDateBR(item.expectedEndDate)}</td>
                  <td className="px-5 py-4">{formatBRL(item.totalCents)}</td>
                  <td className="px-5 py-4">{formatBRL(item.additionalCents)}</td>
                  <td className="px-5 py-4">{item.discountCents ? formatBRL(item.discountCents) : ""}</td>
                  <td className="px-5 py-4">{formatBRL(item.finalCents)}</td>
                  <td className="px-5 py-4"><ContractStatusPill status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
