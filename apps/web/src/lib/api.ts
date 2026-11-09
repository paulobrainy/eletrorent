export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

const getCache = new Map<string, unknown>();

export function peek<T>(path: string): T | undefined {
  return getCache.has(path) ? (getCache.get(path) as T) : undefined;
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const method = (init?.method ?? "GET").toUpperCase();

  let response: Response;
  try {
    response = await fetch(path, { ...init, headers, credentials: "include" });
  } catch {
    throw new ApiError(0, "NETWORK", "Sem conexão com o servidor.");
  }

  const text = await response.text();
  const data = text ? safeJson(text) : null;
  if (!response.ok) {
    const error = data?.error ?? {};
    throw new ApiError(
      response.status,
      error.code || "ERROR",
      error.message || "Não foi possível concluir a operação.",
      error.fields,
    );
  }
  if (method === "GET") getCache.set(path, data);
  else getCache.clear();
  return data as T;
}

function safeJson(text: string): { error?: { code?: string; message?: string; fields?: Record<string, string> } } | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function zodFields(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}
