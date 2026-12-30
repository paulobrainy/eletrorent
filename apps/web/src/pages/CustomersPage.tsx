import { formatCpf, formatPhone } from "@eletrorent/shared";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError, peek } from "../lib/api";
import { EmptyState, Loading, PageHeader, PrimaryLink } from "../components/ui";

type Customer = { id: string; name: string; cpf: string; rg?: string | null; birthDate?: string | null; age?: number | null; phone: string };
type CustomerList = { items: Customer[]; total: number; shown: number };

export function CustomersPage() {
  const initial = peek<CustomerList>("/api/customers?q=");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Customer[]>(initial?.items ?? []);
  const [meta, setMeta] = useState({ total: initial?.total ?? 0, shown: initial?.shown ?? 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    let ignore = false;
    const path = `/api/customers?q=${encodeURIComponent(q)}`;
    const hit = peek<CustomerList>(path);
    if (hit) {
      setItems(hit.items);
      setMeta({ total: hit.total, shown: hit.shown });
      setLoading(false);
      setError("");
    }
    const timer = window.setTimeout(() => {
      if (!hit) setLoading(true);
      setError("");
      void api<CustomerList>(path)
        .then((data) => {
          if (ignore) return;
          setItems(data.items);
          setMeta({ total: data.total, shown: data.shown });
        })
        .catch((err) => {
          if (ignore) return;
          setError(err instanceof ApiError ? err.message : "Não foi possível carregar os clientes.");
        })
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    }, 200);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [q]);

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Quem pode receber um contrato de locação."
        action={<PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink>}
      />
      <div className="mb-4">
        <input className="field" placeholder="Nome, CPF ou telefone" value={q} onChange={(event) => setQ(event.target.value)} aria-label="Pesquisar clientes" />
      </div>
      {error ? <p className="mb-4 text-sm font-medium">{error}</p> : null}
      {loading && items.length === 0 ? <Loading /> : null}
      {!loading && items.length === 0 ? (
        <EmptyState title="Nenhum cliente encontrado" text="Cadastre a pessoa que vai assinar o contrato." action={<PrimaryLink to="/clientes/novo">Novo cliente</PrimaryLink>} />
      ) : null}
      {items.length > 0 ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink/50">
              <tr>
                <th className="px-5 py-3 font-semibold">Nome</th>
                <th className="px-5 py-3 font-semibold">CPF</th>
                <th className="px-5 py-3 font-semibold">RG</th>
                <th className="px-5 py-3 font-semibold">Idade</th>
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
                  <td className="px-5 py-4">{customer.rg || "—"}</td>
                  <td className="px-5 py-4">{customer.age != null ? `${customer.age} anos` : "—"}</td>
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
