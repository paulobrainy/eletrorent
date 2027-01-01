import { formatCnpj, formatCpf, formatPhone, storeProfileSchema } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { PhoneInput } from "../components/PhoneInput";
import { FormEvent, useEffect, useState } from "react";
import { api, ApiError, zodFields } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader } from "../components/ui";

type StoreProfileData = {
  legalName: string;
  tradeName: string;
  cnpj: string;
  address: string;
  city: string;
  phone: string;
  email?: string;
  representativeName?: string;
  representativeCpf?: string;
  authorizedMunicipalities?: string;
  insuranceProvider?: string;
  insurancePolicy?: string;
  insuranceValidity?: string;
  insuranceCoverage?: string;
  insuranceExclusions?: string;
  insuranceDeductible?: string;
  insuranceClaimInstructions?: string;
};

type Settings = {
  profile: StoreProfileData;
  profileReady: boolean;
  whatsappConfigured: boolean;
};

const empty = {
  legalName: "",
  tradeName: "",
  cnpj: "",
  address: "",
  city: "",
  phone: "",
  email: "",
  representativeName: "",
  representativeCpf: "",
  authorizedMunicipalities: "",
  insuranceProvider: "",
  insurancePolicy: "",
  insuranceValidity: "",
  insuranceCoverage: "",
  insuranceExclusions: "",
  insuranceDeductible: "",
  insuranceClaimInstructions: "",
};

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
          legalName: data.profile.legalName ?? "",
          tradeName: data.profile.tradeName ?? "",
          cnpj: data.profile.cnpj ? formatCnpj(data.profile.cnpj) : "",
          address: data.profile.address ?? "",
          city: data.profile.city ?? "",
          phone: data.profile.phone ? formatPhone(data.profile.phone) : "",
          email: data.profile.email ?? "",
          representativeName: data.profile.representativeName ?? "",
          representativeCpf: data.profile.representativeCpf ? formatCpf(data.profile.representativeCpf) : "",
          authorizedMunicipalities: data.profile.authorizedMunicipalities ?? "",
          insuranceProvider: data.profile.insuranceProvider ?? "",
          insurancePolicy: data.profile.insurancePolicy ?? "",
          insuranceValidity: data.profile.insuranceValidity ?? "",
          insuranceCoverage: data.profile.insuranceCoverage ?? "",
          insuranceExclusions: data.profile.insuranceExclusions ?? "",
          insuranceDeductible: data.profile.insuranceDeductible ?? "",
          insuranceClaimInstructions: data.profile.insuranceClaimInstructions ?? "",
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
      setError(reportFormErrors(zodFields(parsed.error.issues)));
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
        setError(reportApiErrors(err));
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
      <PageHeader title="Configurações" description="Estes dados entram no texto do contrato e no PDF formal. O WhatsApp usa credenciais do servidor, não deste formulário." />
      <form onSubmit={onSubmit} className="card space-y-6 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        {!isAdmin ? <Banner>Somente um administrador altera os dados da loja.</Banner> : null}

        <div className="space-y-4">
          <h2 className="font-bold">Dados da locadora</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field fieldName="legalName" label="Razão social" error={fields.legalName}><input name="store-legal-name" autoComplete="organization" className="field" disabled={!isAdmin} value={form.legalName} onChange={(event) => set("legalName", event.target.value)} /></Field>
            <Field fieldName="tradeName" label="Nome fantasia" error={fields.tradeName}><input className="field" disabled={!isAdmin} value={form.tradeName} onChange={(event) => set("tradeName", event.target.value)} /></Field>
            <Field fieldName="cnpj" label="CNPJ" error={fields.cnpj}><input name="store-cnpj" autoComplete="off" className="field" disabled={!isAdmin} value={form.cnpj} onChange={(event) => set("cnpj", event.target.value)} /></Field>
            <Field fieldName="phone" label="Telefone / WhatsApp" error={fields.phone}><PhoneInput className="field" disabled={!isAdmin} value={form.phone} onValueChange={(value) => set("phone", value)} /></Field>
            <Field fieldName="address" label="Endereço" error={fields.address}><input name="store-address" autoComplete="street-address" className="field" disabled={!isAdmin} value={form.address} onChange={(event) => set("address", event.target.value)} /></Field>
            <Field fieldName="city" label="Cidade" error={fields.city}><input name="store-city" autoComplete="address-level2" className="field" disabled={!isAdmin} value={form.city} onChange={(event) => set("city", event.target.value)} /></Field>
            <Field fieldName="email" label="E-mail (contato / privacidade LGPD, opcional)" error={fields.email}><input name="store-email" autoComplete="email" className="field" type="email" disabled={!isAdmin} value={form.email} onChange={(event) => set("email", event.target.value)} placeholder="contato@eletrorent.com.br" /></Field>
            <Field fieldName="authorizedMunicipalities" label="Outros municípios autorizados além de Praia Grande/SP (opcional)" error={fields.authorizedMunicipalities}><input className="field" disabled={!isAdmin} value={form.authorizedMunicipalities} onChange={(event) => set("authorizedMunicipalities", event.target.value)} placeholder="Ex.: São Vicente/SP, Santos/SP" /></Field>
            <Field fieldName="representativeName" label="Representante legal (opcional)" error={fields.representativeName}><input className="field" disabled={!isAdmin} value={form.representativeName} onChange={(event) => set("representativeName", event.target.value)} /></Field>
            <Field fieldName="representativeCpf" label="CPF do representante (opcional)" error={fields.representativeCpf}><input name="store-representative-cpf" autoComplete="off" className="field" disabled={!isAdmin} value={form.representativeCpf} onChange={(event) => set("representativeCpf", event.target.value)} /></Field>
          </div>
        </div>

        <div className="space-y-4 border-t border-ink/10 pt-5">
          <div>
            <h2 className="font-bold">Seguro / proteção da locação mensal</h2>
            <p className="mt-1 text-sm text-ink/70">
              Opcional. Quando preenchidos, estes dados aparecem automaticamente no Quadro Resumo do contrato mensal e no PDF. Se ficarem em branco, o contrato informa que as condições serão entregues em anexo antes da assinatura.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field fieldName="insuranceProvider" label="Seguradora / prestador" error={fields.insuranceProvider}><input className="field" disabled={!isAdmin} value={form.insuranceProvider} onChange={(event) => set("insuranceProvider", event.target.value)} /></Field>
            <Field fieldName="insurancePolicy" label="Instrumento / apólice" error={fields.insurancePolicy}><input className="field" disabled={!isAdmin} value={form.insurancePolicy} onChange={(event) => set("insurancePolicy", event.target.value)} /></Field>
            <Field fieldName="insuranceValidity" label="Vigência" error={fields.insuranceValidity}><input className="field" disabled={!isAdmin} value={form.insuranceValidity} onChange={(event) => set("insuranceValidity", event.target.value)} placeholder="Ex.: 01/01/2026 a 31/12/2026" /></Field>
            <Field fieldName="insuranceDeductible" label="Franquia" error={fields.insuranceDeductible}><input className="field" disabled={!isAdmin} value={form.insuranceDeductible} onChange={(event) => set("insuranceDeductible", event.target.value)} placeholder="Ex.: R$ 500,00 em sinistro imputável" /></Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field fieldName="insuranceCoverage" label="Cobertura" error={fields.insuranceCoverage}><textarea className="area min-h-20" disabled={!isAdmin} value={form.insuranceCoverage} onChange={(event) => set("insuranceCoverage", event.target.value)} placeholder="Eventos cobertos, inclusive entregas com EMAP" /></Field>
            <Field fieldName="insuranceExclusions" label="Exclusões" error={fields.insuranceExclusions}><textarea className="area min-h-20" disabled={!isAdmin} value={form.insuranceExclusions} onChange={(event) => set("insuranceExclusions", event.target.value)} placeholder="Principais exclusões da apólice" /></Field>
          </div>
          <Field fieldName="insuranceClaimInstructions" label="Como acionar" error={fields.insuranceClaimInstructions}><textarea className="area min-h-20" disabled={!isAdmin} value={form.insuranceClaimInstructions} onChange={(event) => set("insuranceClaimInstructions", event.target.value)} placeholder="Canais, prazos e passo a passo para acionamento" /></Field>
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
