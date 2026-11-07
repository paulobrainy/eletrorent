import { contractStatusLabel, formatBRL, formatDateBR, type ContractStatus } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { EmptyState, Loading, PageHeader, PrimaryLink, StatusPill } from "../components/ui";

type Item = {
  id: string;
  code: string;
  status: ContractStatus;
  startDate: string;
  expectedEndDate: string;
  totalCents: number;
  customer: { name: string };
  motorcycle: { code: string; model: string };
};

export function ContractsPage() {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(nextStatus = status) {
    setLoading(true);
    setError("");
    try {
      const data = await api<{ items: Item[] }>(`/api/contracts${nextStatus ? `?status=${nextStatus}` : ""}`);
      setItems(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar os contratos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load("");
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void load();
  }

  return (
    <div>
      <PageHeader title="Contratos" description="Da reserva até a devolução. O cliente assina por um link, sem acessar este painel." action={<PrimaryLink to="/contratos/novo">Nova locação</PrimaryLink>} />
      <form onSubmit={onSubmit} className="mb-4 flex gap-2">
        <select className="field max-w-xs" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(contractStatusLabel).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className="btn-secondary">Filtrar</button>
      </form>
      {error ? <p className="mb-4 text-sm font-medium">{error}</p> : null}
      {loading ? <Loading /> : null}
      {!loading && items.length === 0 ? <EmptyState title="Nenhum contrato" text="Abra uma locação quando houver cliente e moto disponível." action={<PrimaryLink to="/contratos/novo">Nova locação</PrimaryLink>} /> : null}
      {!loading && items.length > 0 ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Contrato</th>
                <th className="px-5 py-3 font-semibold">Cliente</th>
                <th className="px-5 py-3 font-semibold">Moto</th>
                <th className="px-5 py-3 font-semibold">Período</th>
                <th className="px-5 py-3 font-semibold">Valor</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold"><Link to={`/contratos/${item.id}`}>{item.code}</Link></td>
                  <td className="px-5 py-4">{item.customer.name}</td>
                  <td className="px-5 py-4">{item.motorcycle.code} · {item.motorcycle.model}</td>
                  <td className="px-5 py-4">{formatDateBR(item.startDate)} – {formatDateBR(item.expectedEndDate)}</td>
                  <td className="px-5 py-4">{formatBRL(item.totalCents)}</td>
                  <td className="px-5 py-4"><StatusPill value={item.status} label={contractStatusLabel[item.status]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
