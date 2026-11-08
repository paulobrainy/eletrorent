CREATE TYPE "ChargeReason" AS ENUM ('LATE_RETURN', 'PICKUP');

ALTER TABLE "Contract" ADD COLUMN "chargeDescription" TEXT NOT NULL DEFAULT '';

CREATE TABLE "ContractCharge" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "reason" "ChargeReason" NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractCharge_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContractCharge_contractId_idx" ON "ContractCharge"("contractId");

ALTER TABLE "ContractCharge" ADD CONSTRAINT "ContractCharge_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
