import { motorcycleStatusLabel, type MotorcycleStatus } from "@eletrorent/shared";
import { Pencil, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { api, ApiError, peek } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, EmptyState, Loading, PageHeader, PrimaryLink, StatusPill } from "../components/ui";

type Motorcycle = {
  id: string;
  code: string;
  brand: string;
  model: string;
  plate: string | null;
  status: MotorcycleStatus;
};

export function MotorcyclesPage() {
  const initial = peek<{ items: Motorcycle[] }>("/api/motorcycles?");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [filters, setFilters] = useState({ q: "", status: "" });
  const [items, setItems] = useState<Motorcycle[]>(initial?.items ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);
  const [removing, setRemoving] = useState<Motorcycle | null>(null);
  const { employee } = useAuth();
  const isAdmin = employee?.role === "ADMIN" || employee?.role === "GERENTE";
  const notice = useNotice();

  async function load(query = q, nextStatus = status) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (nextStatus) params.set("status", nextStatus);
    const path = `/api/motorcycles?${params.toString()}`;
    setFilters({ q: query, status: nextStatus });
    if (!peek(path)) setLoading(true);
    setError("");
    try {
      const data = await api<{ items: Motorcycle[] }>(path);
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
      {notice.dialog}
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
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((moto) => (
                <tr key={moto.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold"><Link to={`/motos/${moto.id}`}>{moto.code}</Link></td>
                  <td className="px-5 py-4">{moto.brand} {moto.model}</td>
                  <td className="px-5 py-4">{moto.plate || "—"}</td>
                  <td className="px-5 py-4"><StatusPill value={moto.status} label={motorcycleStatusLabel[moto.status]} /></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link to={`/motos/${moto.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-green-100 px-3 text-sm font-semibold text-green-700 hover:bg-green-200" aria-label={`Editar ${moto.code}`}>
                        <Pencil size={16} />
                        Editar
                      </Link>
                      {isAdmin ? (
                        <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-red-100 px-3 text-sm font-semibold text-red-700 hover:bg-red-200" aria-label={`Excluir ${moto.code}`} onClick={() => setRemoving(moto)}>
                          <Trash2 size={16} />
                          Excluir
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {isAdmin && removing ? (
        <DeleteDialog
          item={removing}
          onClose={() => setRemoving(null)}
          onDeleted={async () => {
            setItems((current) => current.filter((moto) => moto.id !== removing.id));
            setRemoving(null);
            await load(filters.q, filters.status);
            notice.open("Moto excluída com sucesso.");
          }}
        />
      ) : null}
    </div>
  );
}

function DeleteDialog({ item, onClose, onDeleted }: { item: Motorcycle; onClose: () => void; onDeleted: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function remove() {
    setSaving(true);
    setError("");
    try {
      await api(`/api/motorcycles/${item.id}`, { method: "DELETE" });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
      return;
    }
    await onDeleted();
  }

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="motorcycle-delete-title" className="card w-full max-w-sm p-6">
        <h2 id="motorcycle-delete-title" className="text-lg font-bold">Excluir moto</h2>
        <p className="mt-2 text-sm leading-6 text-ink/70">Excluir {item.code} — {item.brand} {item.model}? Essa ação não pode ser desfeita.</p>
        {error ? <div className="mt-3"><Banner tone="error">{error}</Banner></div> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" autoFocus disabled={saving} onClick={onClose}>Cancelar</button>
          <button type="button" className="inline-flex h-11 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50" disabled={saving} onClick={() => void remove()}>
            {saving ? "Excluindo" : "Excluir"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
