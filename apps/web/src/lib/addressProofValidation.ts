import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

/** Consulta na API se a validação do comprovante de endereço por IA está ativa. */
export function useAddressProofValidation() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const request = useRef<Promise<boolean> | null>(null);

  const load = useCallback((): Promise<boolean> => {
    if (!request.current) {
      request.current = api<{ validationEnabled: boolean }>("/api/address-proof/config")
        .then((config) => {
          const value = config.validationEnabled === true;
          setEnabled(value);
          return value;
        })
        .catch((error: unknown) => {
          request.current = null;
          throw error;
        });
    }
    return request.current;
  }, []);

  useEffect(() => {
    // Se a consulta falhar, a próxima ação tenta de novo. O servidor continua aplicando a configuração.
    void load().catch(() => undefined);
  }, [load]);

  return { proofValidation: enabled, loadProofValidation: load };
}
