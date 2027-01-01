import { calculateAge, customerSchema, formatCpf, formatPhone, maskCep, onlyDigits } from "@eletrorent/shared";
import { reportApiErrors, reportFormErrors } from "../lib/formValidationDom";
import { PhoneInput } from "../components/PhoneInput";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError, zodFields } from "../lib/api";
import { lookupStreet, lookupZip } from "../lib/cep";
import { useNotice } from "../components/NoticeDialog";
import { Banner, Field, Loading, PageHeader } from "../components/ui";

type Customer = {
  id: string;
  name: string;
  cpf: string;
  rg: string | null;
  birthDate: string | null;
  age?: number | null;
  phone: string;
  email: string | null;
  cnh: string | null;
  cnhExpiry: string | null;
  address: string | null;
  streetNumber: string | null;
  complement: string | null;
  district: string | null;
  zipCode: string | null;
  contracts?: number;
};

const empty = {
  name: "",
  cpf: "",
  rg: "",
  birthDate: "",
  phone: "",
  email: "",
  cnh: "",
  zipCode: "",
  address: "",
  streetNumber: "",
  complement: "",
  district: "",
};

export function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [contracts, setContracts] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lookupNote, setLookupNote] = useState("");
  const notice = useNotice();
  const streetTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!id) return;
    api<Customer>(`/api/customers/${id}`)
      .then((customer) => {
        setForm({
          name: customer.name,
          cpf: formatCpf(customer.cpf),
          rg: customer.rg ?? "",
          birthDate: customer.birthDate ?? "",
          phone: formatPhone(customer.phone),
          email: customer.email ?? "",
          cnh: customer.cnh ?? "",
          zipCode: maskCep(customer.zipCode ?? ""),
          address: customer.address ?? "",
          streetNumber: customer.streetNumber ?? "",
          complement: customer.complement ?? "",
          district: customer.district ?? "",
        });
        setContracts(customer.contracts ?? 0);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Cliente não encontrado."))
      .finally(() => setLoading(false));
  }, [id]);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    return () => {
      if (streetTimer.current) window.clearTimeout(streetTimer.current);
    };
  }, []);

  function onZip(value: string) {
    const zipCode = maskCep(value);
    const digits = onlyDigits(zipCode);
    if (digits.length === 0) {
      if (streetTimer.current) window.clearTimeout(streetTimer.current);
      setLookupNote("");
      setForm((current) => ({
        ...current,
        zipCode: "",
        address: "",
        streetNumber: "",
        complement: "",
        district: "",
      }));
      return;
    }
    set("zipCode", zipCode);
    if (digits.length !== 8) {
      setLookupNote("");
      return;
    }
    void fillFromZip(digits);
  }

  async function fillFromZip(digits: string) {
    setLookupNote("");
    try {
      const found = await lookupZip(digits);
      if (!found) {
        setLookupNote("CEP não encontrado.");
        return;
      }
      setForm((current) => {
        if (onlyDigits(current.zipCode) !== digits) return current;
        return {
          ...current,
          address: found.street || current.address,
          district: found.district || current.district,
        };
      });
    } catch {
      setLookupNote("Não foi possível consultar o CEP.");
    }
  }

  function onAddress(value: string) {
    set("address", value);
    if (streetTimer.current) window.clearTimeout(streetTimer.current);
    const street = value.trim();
    if (street.length < 3) {
      setLookupNote("");
      return;
    }
    streetTimer.current = window.setTimeout(() => {
      void fillFromStreet(street);
    }, 600);
  }

  async function fillFromStreet(street: string) {
    setLookupNote("");
    try {
      const found = await lookupStreet(street);
      if (found === "many") {
        setLookupNote("Há mais de um CEP para este endereço em Praia Grande.");
        return;
      }
      if (!found) {
        setLookupNote("Nenhum CEP encontrado para este endereço em Praia Grande.");
        return;
      }
      setForm((current) => {
        if (current.address.trim() !== street) return current;
        return {
          ...current,
          zipCode: maskCep(found.zipCode),
          district: found.district || current.district,
        };
      });
    } catch {
      setLookupNote("Não foi possível consultar o endereço.");
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (notice.active) return;
    const parsed = customerSchema.safeParse(form);
    if (!parsed.success) {
      setFields(zodFields(parsed.error.issues));
      setError(reportFormErrors(zodFields(parsed.error.issues)));
      return;
    }
    setSaving(true);
    setError("");
    setFields({});
    try {
      await api<Customer>(id ? `/api/customers/${id}` : "/api/customers", {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(parsed.data),
      });
      if (id) notice.open("Cliente alterado com sucesso.");
      else notice.open("Cliente cadastrado com sucesso.", { then: () => navigate("/clientes") });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(reportApiErrors(err));
        setFields(err.fields ?? {});
      } else setError("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/customers/${id}`, { method: "DELETE" });
      navigate("/clientes");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível excluir.");
      setSaving(false);
    }
  }

  const computedAge = calculateAge(form.birthDate);

  if (loading) return <Loading />;

  return (
    <div>
      {notice.dialog}
      <PageHeader title={id ? "Cliente" : "Novo cliente"} description="Os dados entram no contrato no momento em que o link de assinatura é gerado." />
      <form onSubmit={onSubmit} className="card space-y-4 p-5 md:p-6">
        {error ? <Banner tone="error">{error}</Banner> : null}
        <div className="grid gap-4 md:grid-cols-2">
          <Field fieldName="name" label="Nome completo" error={fields.name}>
            <input name="customer-name" autoComplete="name" className="field" value={form.name} onChange={(event) => set("name", event.target.value)} />
          </Field>
          <Field fieldName="cpf" label="CPF" error={fields.cpf}>
            <input name="customer-cpf" autoComplete="off" className="field" value={form.cpf} onChange={(event) => set("cpf", event.target.value)} />
          </Field>
          <Field fieldName="rg" label="RG" error={fields.rg}>
            <input name="customer-rg" autoComplete="off" className="field" value={form.rg} onChange={(event) => set("rg", event.target.value)} placeholder="Obrigatório para locação mensal" />
          </Field>
          <Field fieldName="phone" label="WhatsApp" error={fields.phone}>
            <PhoneInput className="field" value={form.phone} onValueChange={(value) => set("phone", value)} />
          </Field>
          <Field fieldName="email" label="E-mail" error={fields.email}>
            <input name="customer-email" autoComplete="email" className="field" value={form.email} onChange={(event) => set("email", event.target.value)} />
          </Field>
          <Field fieldName="cnh" label="CNH" error={fields.cnh}>
            <input name="customer-cnh" autoComplete="off" className="field" value={form.cnh} onChange={(event) => set("cnh", event.target.value)} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field fieldName="birthDate" label="Data de nascimento" error={fields.birthDate}>
              <input name="customer-birthdate" autoComplete="bday" className="field" type="date" value={form.birthDate} onChange={(event) => set("birthDate", event.target.value)} />
            </Field>
            <Field label="Idade">
              <input
                className="field bg-canvas/80 text-ink/80"
                readOnly
                tabIndex={-1}
                value={computedAge != null ? String(computedAge) : ""}
                placeholder="Calculada automaticamente"
              />
            </Field>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field fieldName="zipCode" label="CEP" error={fields.zipCode}>
            <input name="customer-postal-code" autoComplete="postal-code" className="field" inputMode="numeric" value={form.zipCode} onChange={(event) => onZip(event.target.value)} placeholder="00000-000" />
          </Field>
          <Field fieldName="address" label="Endereço" error={fields.address}>
            <input name="customer-address" autoComplete="address-line1" className="field" value={form.address} onChange={(event) => onAddress(event.target.value)} />
          </Field>
          <Field fieldName="streetNumber" label="Número" error={fields.streetNumber}>
            <input name="customer-address-number" autoComplete="off" className="field" value={form.streetNumber} onChange={(event) => set("streetNumber", event.target.value)} />
          </Field>
          <Field fieldName="complement" label="Complemento" error={fields.complement}>
            <input name="customer-address-complement" autoComplete="address-line2" className="field" value={form.complement} onChange={(event) => set("complement", event.target.value)} />
          </Field>
          <Field fieldName="district" label="Bairro" error={fields.district}>
            <input name="customer-district" autoComplete="address-level3" className="field" value={form.district} onChange={(event) => set("district", event.target.value)} />
          </Field>
        </div>
        <p className="text-sm text-ink/70">
          {lookupNote || "O CEP completa o endereço. O endereço busca o CEP em Praia Grande - SP."}
        </p>
        <p className="text-sm text-ink/70">Para locação mensal, RG e data de nascimento (mínimo 18 anos) são obrigatórios. A CNH é opcional.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" disabled={saving || notice.active}>{saving ? "Salvando" : "Salvar"}</button>
          <Link to="/clientes" className="btn-secondary">Voltar</Link>
          {id && contracts === 0 ? (
            confirmDelete ? (
              <button type="button" className="btn-secondary" onClick={() => void remove()} disabled={saving}>Confirmar exclusão</button>
            ) : (
              <button type="button" className="btn-secondary" onClick={() => setConfirmDelete(true)}>Excluir</button>
            )
          ) : null}
        </div>
        {id && contracts > 0 ? <p className="text-sm text-ink/70">Este cliente tem contrato e permanece no histórico.</p> : null}
      </form>
    </div>
  );
}
