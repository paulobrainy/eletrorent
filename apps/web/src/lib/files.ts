import { CONTRACT_DOCUMENT_ALLOWED_MIMES, CONTRACT_DOCUMENT_MAX_BYTES } from "@eletrorent/shared";
import { ApiError } from "./api";

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function readAddressProofFile(
  file: File,
): Promise<{ fileName: string; mimeType: "application/pdf" | "image/jpeg" | "image/png"; dataBase64: string; sizeBytes: number }> {
  const allowed = CONTRACT_DOCUMENT_ALLOWED_MIMES as readonly string[];
  if (!allowed.includes(file.type)) {
    throw new Error("Formato inválido. Envie um arquivo PDF, JPG ou PNG.");
  }
  if (file.size === 0) {
    throw new Error("O arquivo selecionado está vazio.");
  }
  if (file.size > CONTRACT_DOCUMENT_MAX_BYTES) {
    throw new Error("O arquivo deve ter no máximo 5 MB.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo selecionado."));
    reader.readAsDataURL(file);
  });

  const comma = dataUrl.indexOf(",");
  const dataBase64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return {
    fileName: file.name,
    mimeType: file.type as "application/pdf" | "image/jpeg" | "image/png",
    dataBase64,
    sizeBytes: file.size,
  };
}

export async function fetchContractPdfResponse(contractId: string, endpoint: "pdf" | "inspection-pdf", signal?: AbortSignal): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`/api/contracts/${contractId}/${endpoint}`, { credentials: "include", signal });
  } catch {
    throw new ApiError(0, "NETWORK", "Sem conexão com o servidor.");
  }

  if (!response.ok) {
    let message = "Não foi possível gerar o PDF.";
    let code = "ERROR";
    try {
      const json = (await response.json()) as { error?: { code?: string; message?: string } };
      if (json?.error?.message) message = json.error.message;
      if (json?.error?.code) code = json.error.code;
    } catch {
      // ignore non-json error
    }
    throw new ApiError(response.status, code, message);
  }

  return response;
}

export async function fetchContractPdf(contractId: string, endpoint: "pdf" | "inspection-pdf", signal?: AbortSignal): Promise<Blob> {
  const response = await fetchContractPdfResponse(contractId, endpoint, signal);
  return response.blob();
}

async function downloadPdf(contractId: string, endpoint: "pdf" | "inspection-pdf", fallbackName: string): Promise<void> {
  const response = await fetchContractPdfResponse(contractId, endpoint);
  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="?([^";\n]+)"?/i);
  const fileName = match?.[1] || fallbackName;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function downloadContractPdf(contractId: string, fallbackName: string): Promise<void> {
  return downloadPdf(contractId, "pdf", fallbackName);
}

export function downloadInspectionPdf(contractId: string, fallbackName: string): Promise<void> {
  return downloadPdf(contractId, "inspection-pdf", fallbackName);
}
