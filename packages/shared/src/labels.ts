export const contractStatusLabel = {
  DRAFT: "Rascunho",
  AWAITING_SIGNATURE: "Aguardando assinatura",
  ACTIVE: "Em locação",
  COMPLETED: "Devolvida",
  CANCELLED: "Cancelada",
} as const;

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

export type ContractStatus = keyof typeof contractStatusLabel;
export type MotorcycleStatus = keyof typeof motorcycleStatusLabel;
export type Role = keyof typeof roleLabel;
export type MessageStatus = keyof typeof messageStatusLabel;
