import { formatCnpj, formatPhone, storeProfileSchema } from "@eletrorent/shared";
import { FormEvent, useEffect, useState } from "react";
import { api, ApiError, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader } from "../components/ui";

type Settings = {
  profile: { legalName: string; tradeName: string; cnpj: string; address: string; city: string; phone: string };
  profileReady: boolean;
  whatsappConfigured: boolean;
};

const empty = { legalName: "", tradeName: "", cnpj: "", address: "", city: "", phone: "" };

export function SettingsPage() {
  const { employee } = useAuth();
  const [form, setForm] = useState(empty);
  const [whatsappConfigured, setWhatsappConfigured] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const isAdmin = employee?.role === "ADMIN";
  const notice = useNotice();

  useEffect(() => {
    api<Settings>("/api/settings")
      .then((data) => {
        setForm({
          legalName: data.profile.legalName,
          tradeName: data.profile.tradeName,
          cnpj: data.profile.cnpj ? formatCnpj(data.profile.cnpj) : "",
          address: data.profile.address,
          city: data.profile.city,
          phone: data.profile.phone ? formatPhone(data.profile.phone) : "",
        });
        setWhatsappConfigured(data.whatsappConfigured);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Não foi possível carregar as configurações."))
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isAdmin || notice.active) return;
    const parsed = storeProfileSchema.safeParse(form);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError("Verifique os campos.");
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      await api("/api/settings", { method: "PUT", body: JSON.stringify(parsed.data) });
      notice.open("Os dados foram alterados.");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="space-y-5">
      {notice.dialog}
      <PageHeader title="Configurações" description="Estes dados entram no texto do contrato. O WhatsApp usa credenciais do servidor, não deste formulário." />
      <form onSubmit={onSubmit} className="card space-y-4 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        {!isAdmin ? <Banner>Somente um administrador altera os dados da loja.</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Razão social" error={fields.legalName}><input className="field" disabled={!isAdmin} value={form.legalName} onChange={(event) => set("legalName", event.target.value)} /></Field>
          <Field label="Nome fantasia" error={fields.tradeName}><input className="field" disabled={!isAdmin} value={form.tradeName} onChange={(event) => set("tradeName", event.target.value)} /></Field>
          <Field label="CNPJ" error={fields.cnpj}><input className="field" disabled={!isAdmin} value={form.cnpj} onChange={(event) => set("cnpj", event.target.value)} /></Field>
          <Field label="Telefone" error={fields.phone}><input className="field" disabled={!isAdmin} value={form.phone} onChange={(event) => set("phone", event.target.value)} /></Field>
          <Field label="Endereço" error={fields.address}><input className="field" disabled={!isAdmin} value={form.address} onChange={(event) => set("address", event.target.value)} /></Field>
          <Field label="Cidade" error={fields.city}><input className="field" disabled={!isAdmin} value={form.city} onChange={(event) => set("city", event.target.value)} /></Field>
        </div>
        {isAdmin ? <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Salvar dados da loja"}</button> : null}
      </form>
      <section className="card p-5">
        <h2 className="font-bold">WhatsApp</h2>
        <p className="mt-2 text-sm leading-6 text-ink/80">
          {whatsappConfigured
            ? "As credenciais da WhatsApp Cloud API estão preenchidas no servidor. Uma mensagem só aparece como enviada depois que a Meta responde com sucesso."
            : "A integração não está configurada. O sistema não envia mensagem e não marca envio como concluído. O funcionário pode copiar o link do contrato."}
        </p>
      </section>
    </div>
  );
}
