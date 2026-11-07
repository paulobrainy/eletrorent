import { formatBRL, contractStatusLabel, type ContractStatus } from "@veltroni/shared";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, ApiError } from "../lib/api";
import { Banner, Loading, PageHeader, PrimaryLink, StatusPill } from "../components/ui";

type Dashboard = {
  motorcycles: { available: number; reserved: number; rented: number; maintenance: number; inactive: number; total: number };
  contracts: { draft: number; awaiting: number; active: number; completed: number; cancelled: number };
  activeValueCents: number;
  profileReady: boolean;
  whatsappConfigured: boolean;
  recent: { id: string; code: string; status: ContractStatus; customerName: string; motorcycle: string }[];
};

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Dashboard>("/api/dashboard")
      .then(setData)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar o painel."));
  }, []);

  if (error) return <Banner tone="error">{error}</Banner>;
  if (!data) return <Loading />;

  const cards = [
    { label: "Disponíveis", value: String(data.motorcycles.available) },
    { label: "Em locação", value: String(data.contracts.active) },
    { label: "Aguardando assinatura", value: String(data.contracts.awaiting) },
    { label: "Valor das locações ativas", value: formatBRL(data.activeValueCents) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="VELTRONI" title="Painel" description="A operação da loja, com os números que estão no banco agora." />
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
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">{card.label}</p>
            <p className="mt-3 text-3xl font-bold tracking-tight">{card.value}</p>
          </article>
        ))}
      </section>
      <section className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="font-bold">Contratos recentes</h2>
            <Link to="/contratos" className="text-sm font-semibold text-forest">
              Ver todos
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="px-5 py-10 text-sm text-ink/70">Nenhuma locação registrada ainda.</p>
          ) : (
            <ul>
              {data.recent.map((item) => (
                <li key={item.id} className="border-b border-ink/5 last:border-0">
                  <Link to={`/contratos/${item.id}`} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-canvas">
                    <span>
                      <span className="block font-semibold">{item.code}</span>
                      <span className="text-sm text-ink/70">
                        {item.customerName} · {item.motorcycle}
                      </span>
                    </span>
                    <StatusPill value={item.status} label={contractStatusLabel[item.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card p-5">
          <h2 className="font-bold">Frota</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Total" value={data.motorcycles.total} />
            <Row label="Reservadas" value={data.motorcycles.reserved} />
            <Row label="Locadas" value={data.motorcycles.rented} />
            <Row label="Disponíveis" value={data.motorcycles.available} />
            <Row label="Manutenção" value={data.motorcycles.maintenance} />
            <Row label="Inativas" value={data.motorcycles.inactive} />
          </dl>
          {data.motorcycles.total === 0 && data.contracts.draft === 0 ? (
            <div className="mt-5 flex flex-col gap-2">
              <PrimaryLink to="/clientes/novo">Cadastrar cliente</PrimaryLink>
              <PrimaryLink to="/motos/novo">Cadastrar moto</PrimaryLink>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink/70">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
