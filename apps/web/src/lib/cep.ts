import { onlyDigits } from "@eletrorent/shared";

export type FoundAddress = {
  zipCode: string;
  street: string;
  district: string;
};

type ViaCep = {
  erro?: boolean;
  cep?: string;
  logradouro?: string;
  bairro?: string;
};

export async function lookupZip(digits: string): Promise<FoundAddress | null> {
  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
  if (!response.ok) throw new Error("CEP");
  const data = (await response.json()) as ViaCep;
  if (data.erro) return null;
  return {
    zipCode: onlyDigits(data.cep ?? digits),
    street: data.logradouro?.trim() ?? "",
    district: data.bairro?.trim() ?? "",
  };
}

export async function lookupStreet(street: string): Promise<FoundAddress | "many" | null> {
  const response = await fetch(`https://viacep.com.br/ws/SP/Praia%20Grande/${encodeURIComponent(street)}/json/`);
  if (!response.ok) throw new Error("CEP");
  const data = (await response.json()) as ViaCep[] | ViaCep;
  if (!Array.isArray(data)) return null;
  const found = new Map<string, FoundAddress>();
  for (const item of data) {
    const zipCode = onlyDigits(item.cep ?? "");
    if (zipCode.length !== 8) continue;
    found.set(zipCode, {
      zipCode,
      street: item.logradouro?.trim() ?? "",
      district: item.bairro?.trim() ?? "",
    });
  }
  if (found.size === 0) return null;
  if (found.size > 1) return "many";
  return [...found.values()][0];
}
