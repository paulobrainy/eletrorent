import { useRef, useState, type FormEvent } from "react";
import { formatDateTimeBR } from "@eletrorent/shared";
import { api, ApiError } from "../../lib/api";
import { isValidationApiError } from "../../lib/formValidation";
import { reportFormErrors } from "../../lib/formValidationDom";
import { formatFileSize, readAddressProofFile } from "../../lib/files";
import { FilePicker } from "../FilePicker";
import { Banner, Field } from "../ui";
import type { ContractDetailData } from "./ContractDetailBase";

type DocumentView = NonNullable<ContractDetailData["documents"]>[number];
type SelectedFile = Awaited<ReturnType<typeof readAddressProofFile>>;

export function IdentityDocumentCard({
  contractId,
  kind,
  document,
  onUploaded,
  onDeleted,
  onNotice,
}: {
  contractId: string;
  kind: "CPF" | "RG";
  document?: DocumentView;
  onUploaded: (document: DocumentView) => void;
  onDeleted: (documentId: string) => void;
  onNotice: (message: string) => void;
}) {
  const [file, setFile] = useState<SelectedFile | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [reading, setReading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const disabled = busy || reading;

  function clearErrors() {
    setError("");
    setFileError("");
  }

  function showFileError(message: string, specificBanner?: string) {
    setFileError(message);
    const banner = reportFormErrors({ file: message }, formRef.current);
    setError(specificBanner ?? banner);
  }

  async function pick(selected: File | null) {
    clearErrors();
    setFile(null);
    if (!selected) return;
    setReading(true);
    try {
      setFile(await readAddressProofFile(selected));
    } catch (err) {
      showFileError(err instanceof Error ? err.message : "Arquivo inválido.");
    } finally {
      setReading(false);
    }
  }

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (disabled) return;
    if (!file) {
      showFileError("Selecione o arquivo do " + kind + ".");
      return;
    }
    setBusy(true);
    clearErrors();
    try {
      const uploaded = await api<DocumentView>("/api/contracts/" + contractId + "/documents", {
        method: "POST",
        body: JSON.stringify({
          kind,
          fileName: file.fileName,
          mimeType: file.mimeType,
          dataBase64: file.dataBase64,
        }),
      });
      onUploaded(uploaded);
      setFile(null);
      setReplacing(false);
      onNotice(kind + " salvo.");
    } catch (err) {
      if (err instanceof ApiError && isValidationApiError(err)) {
        const fileErrors = Object.entries(err.fields ?? {})
          .filter(([key, message]) => Boolean(message) && ["file", "fileName", "mimeType", "dataBase64", "kind"].includes(key));
        if (fileErrors.length > 0) {
          showFileError(fileErrors.map(([, message]) => message).join(". "));
        } else {
          setError(err.message);
        }
      } else if (err instanceof ApiError && (err.code === "VALIDATION" || err.code === "FILE_TOO_LARGE")) {
        showFileError(err.message, err.message);
      } else {
        setError(err instanceof Error ? err.message : "Não foi possível enviar o " + kind + ".");
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!document || disabled) return;
    setBusy(true);
    clearErrors();
    try {
      await api("/api/contracts/" + contractId + "/documents/" + document.id, { method: "DELETE" });
      onDeleted(document.id);
      setFile(null);
      setReplacing(false);
      onNotice(kind + " removido.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível remover o " + kind + ".");
    } finally {
      setBusy(false);
    }
  }

  const url = document ? "/api/contracts/" + contractId + "/documents/" + document.id : "";
  return (
    <section className="card min-w-0 space-y-3 p-5" aria-label={kind}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-bold">{kind}</h3>
          <p className="text-xs text-ink/70">Opcional. PDF/JPG/PNG até 5 MB.</p>
        </div>
        {document && !replacing ? (
          <button
            type="button"
            className="btn-secondary"
            disabled={disabled}
            onClick={() => {
              setReplacing(true);
              clearErrors();
            }}
          >
            Substituir
          </button>
        ) : null}
      </div>
      {error ? <Banner tone="error">{error}</Banner> : null}
      {document ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-canvas/60 px-4 py-3 text-sm">
          <div className="min-w-0">
            <p className="break-all font-semibold">{document.fileName}</p>
            <p className="text-xs text-ink/70">
              {formatFileSize(document.sizeBytes)} · Enviado em {formatDateTimeBR(document.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="btn-secondary" href={url} target="_blank" rel="noopener noreferrer">
              Ver
            </a>
            <a className="btn-secondary" href={url + "?download=1"}>
              Baixar
            </a>
            <button type="button" className="btn-secondary" disabled={disabled} onClick={() => void remove()}>
              Excluir
            </button>
          </div>
        </div>
      ) : (
        <Banner>Nenhum {kind} anexado a este contrato.</Banner>
      )}
      {replacing || !document ? (
        <form ref={formRef} onSubmit={(event) => void upload(event)} className="space-y-3 rounded-xl border border-ink/10 bg-canvas/40 p-4">
          <Field fieldName="file" label={"Arquivo do " + kind + " (PDF, JPG ou PNG até 5 MB)"} error={fileError || undefined}>
            <FilePicker
              accept="application/pdf,image/jpeg,image/png"
              fileName={file?.fileName}
              sizeBytes={file?.sizeBytes}
              onSelect={(selected) => {
                if (!busy) void pick(selected);
              }}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" disabled={disabled}>
              {busy ? "Enviando..." : "Salvar " + kind}
            </button>
            {replacing ? (
              <button
                type="button"
                className="btn-secondary"
                disabled={disabled}
                onClick={() => {
                  setReplacing(false);
                  setFile(null);
                  clearErrors();
                }}
              >
                Cancelar
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
    </section>
  );
}
