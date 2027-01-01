import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Banner, Loading } from "../components/ui";
import type { ContractDetailData } from "../components/contracts/ContractDetailBase";
import { api, ApiError } from "../lib/api";
import { LeisureContractDetail } from "./LeisureContractDetail";
import { WorkContractDetail } from "./WorkContractDetail";

export function ContractDetailPage() {
  const { id } = useParams();
  const [contract, setContract] = useState<ContractDetailData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api<ContractDetailData>(`/api/contracts/${id}`)
      .then(setContract)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Contrato não encontrado."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!contract) return <Banner tone="error">{error || "Contrato não encontrado."}</Banner>;

  return contract.contractType === "MONTHLY"
    ? <WorkContractDetail initialContract={contract} />
    : <LeisureContractDetail initialContract={contract} />;
}
