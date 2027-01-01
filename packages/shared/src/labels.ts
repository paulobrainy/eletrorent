export const contractStatusLabel = {
  DRAFT: "Rascunho",
  AWAITING_SIGNATURE: "Aguardando assinatura",
  ACTIVE: "Em locação",
  COMPLETED: "Devolvida",
  CANCELLED: "Cancelada",
} as const;

export const workContractStatusLabel = {
  DRAFT: "Rascunho",
  AWAITING_SIGNATURE: "Aguardando assinatura",
  ACTIVE: "Em Locação",
  COMPLETED: "Encerrado",
  CANCELLED: "Cancelado",
} as const satisfies Record<keyof typeof contractStatusLabel, string>;

export const motorcycleStatusLabel = {
  AVAILABLE: "Disponível",
  RESERVED: "Reservada",
  RENTED: "Locada",
  MAINTENANCE: "Manutenção",
  INACTIVE: "Inativa",
} as const;

export const roleLabel = {
  ADMIN: "Administrador",
  GERENTE: "Gerente",
  ATTENDANT: "Atendente",
} as const;

export const messageStatusLabel = {
  PENDING: "Pendente",
  SENT: "Enviada",
  FAILED: "Falhou",
  NOT_CONFIGURED: "Não configurado",
} as const;

export const SIGNATURE_WINDOW_MINUTES = 10;

export const signatureTimeoutReason = `O tempo de ${SIGNATURE_WINDOW_MINUTES} minutos para assinatura expirou e o contrato não foi assinado.`;

export type ContractStatus = keyof typeof contractStatusLabel;
export type MotorcycleStatus = keyof typeof motorcycleStatusLabel;
export type Role = keyof typeof roleLabel;
export type MessageStatus = keyof typeof messageStatusLabel;

export const contractTypeLabel = {
  STANDARD: "Padrão",
  MONTHLY: "Mensal",
} as const;

export const planBillingCycleLabel = {
  WEEKLY: "Semanal",
  MONTHLY: "Mensal",
} as const;

export type ContractType = keyof typeof contractTypeLabel;
export type PlanBillingCycle = keyof typeof planBillingCycleLabel;
