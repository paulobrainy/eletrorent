-- CreateEnum
CREATE TYPE "ContractDocumentKind" AS ENUM ('ADDRESS_PROOF');

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "birthDate" DATE,
ADD COLUMN     "rg" TEXT;

-- AlterTable
ALTER TABLE "RentalPlan" ALTER COLUMN "earlyTerminationFeePct" SET DEFAULT 20;

-- AlterTable
ALTER TABLE "StoreProfile" ADD COLUMN     "authorizedMunicipalities" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "email" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceClaimInstructions" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceCoverage" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceDeductible" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceExclusions" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insurancePolicy" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceProvider" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "insuranceValidity" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "representativeCpf" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "representativeName" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "ContractDocument" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "kind" "ContractDocumentKind" NOT NULL DEFAULT 'ADDRESS_PROOF',
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "issuedAt" DATE NOT NULL,
    "uploadedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContractDocument_contractId_kind_idx" ON "ContractDocument"("contractId", "kind");

-- AddForeignKey
ALTER TABLE "ContractDocument" ADD CONSTRAINT "ContractDocument_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

