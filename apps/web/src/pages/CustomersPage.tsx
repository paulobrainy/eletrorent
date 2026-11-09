import { formatCpf, formatPhone } from "@eletrorent/shared";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, peek } from "../lib/api";
import { EmptyState, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; phone: string };
type CustomerList = { items: Customer[]; total: number; shown: number };

export function CustomersPage() {
  const initial = peek<CustomerList>("/api/customers?q=");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Customer[]>(initial?.items ?? []);
  const [meta, setMeta] = useState({ total: initial?.total ?? 0, shown: initial?.shown ?? 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);

  async function load(query = q) {
    const path = `/api/customers?q=${encodeURIComponent(query)}`;
    const hit = peek<CustomerList>(path);
    if (!hit) setLoading(true);
    setError("");
    try {
      const data = await api<CustomerList>(path);
      setItems(data.items);
      setMeta({ total: data.total, shown: data.shown });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar os clientes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load("");
    // A lista inicial não depende de digitar a busca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void load(q);
  }

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Quem pode receber um contrato de locação."
        action={<PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink>}
      />
      <form onSubmit={onSubmit} className="mb-4 flex gap-2">
        <input className="field" placeholder="Nome, CPF ou telefone" value={q} onChange={(event) => setQ(event.target.value)} />
        <button className="btn-secondary">Buscar</button>
      </form>
      {error ? <p className="mb-4 text-sm font-medium">{error}</p> : null}
      {loading ? <Loading /> : null}
      {!loading && items.length === 0 ? (
        <EmptyState title="Nenhum cliente encontrado" text="Cadastre a pessoa que vai assinar o contrato." action={<PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink>} />
      ) : null}
      {!loading && items.length > 0 ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Nome</th>
                <th className="px-5 py-3 font-semibold">CPF</th>
                <th className="px-5 py-3 font-semibold">Telefone</th>
              </tr>
            </thead>
            <tbody>
              {items.map((customer) => (
                <tr key={customer.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-4 font-semibold">
                    <Link to={`/clientes/${customer.id}`}>{customer.name}</Link>
                  </td>
                  <td className="px-5 py-4">{formatCpf(customer.cpf)}</td>
                  <td className="px-5 py-4">{formatPhone(customer.phone)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {meta.total > meta.shown ? <p className="px-5 py-3 text-xs text-ink/60">Mostrando {meta.shown} de {meta.total}. Refine a busca para ver outros.</p> : null}
        </div>
      ) : null}
    </div>
  );
}
