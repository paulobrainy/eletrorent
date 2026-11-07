import { formatBRL, motorcycleStatusLabel, type MotorcycleStatus } from "@veltroni/shared";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { EmptyState, Loading, PageHeader, PrimaryLink, StatusPill } from "../components/ui";

type Motorcycle = {
  id: string;
  code: string;
  brand: string;
  model: string;
  plate: string | null;
  status: MotorcycleStatus;
  dailyRateCents: number;
};

export function MotorcyclesPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Motorcycle[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(query = q, nextStatus = status) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (nextStatus) params.set("status", nextStatus);
      const data = await api<{ items: Motorcycle[] }>(`/api/motorcycles?${params.toString()}`);
      setItems(data.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar a frota.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load("", "");
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void load();
  }

  return (
    <div>
      <PageHeader title="Motos" description="A frota que pode entrar em uma locação." action={<PrimaryLink to="/motos/novo">Nova moto</PrimaryLink>} />
      <form onSubmit={onSubmit} className="mb-4 grid gap-2 md:grid-cols-[1fr_180px_auto]">
        <input className="field" placeholder="Código, modelo ou placa" value={q} onChange={(event) => setQ(event.target.value)} />
        <select className="field" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Todos os status</option>
          {Object.entries(motorcycleStatusLabel).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className="btn-secondary">Filtrar</button>
      </form>
      {error ? <p className="mb-4 text-sm font-medium">{error}</p> : null}
      {loading ? <Loading /> : null}
      {!loading && items.length === 0 ? <EmptyState title="Nenhuma moto encontrada" text="Cadastre a motocicleta antes de abrir um contrato." action={<PrimaryLink to="/motos/novo">Nova moto</PrimaryLink>} /> : null}
      {!loading && items.length > 0 ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Código</th>
                <th className="px-5 py-3 font-semibold">Moto</th>
                <th className="px-5 py-3 font-semibold">Placa</th>
                <th className="px-5 py-3 font-semibold">Diária</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((moto) => (
                <tr key={moto.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold"><Link to={`/motos/${moto.id}`}>{moto.code}</Link></td>
                  <td className="px-5 py-4">{moto.brand} {moto.model}</td>
                  <td className="px-5 py-4">{moto.plate || "—"}</td>
                  <td className="px-5 py-4">{formatBRL(moto.dailyRateCents)}</td>
                  <td className="px-5 py-4"><StatusPill value={moto.status} label={motorcycleStatusLabel[moto.status]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
