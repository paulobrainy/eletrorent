import { PrismaClient } from "@prisma/client";

/**
 * Em produção cada consulta ao banco leva bem mais que na máquina local, e uma transação de contrato faz
 * várias em sequência. Com os 5 segundos padrão do Prisma, a gravação pode ser desfeita (P2028).
 */
export const TRANSACTION_OPTIONS = { maxWait: 10_000, timeout: 20_000 } as const;

export const prisma = new PrismaClient({ transactionOptions: TRANSACTION_OPTIONS });
