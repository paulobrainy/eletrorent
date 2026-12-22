-- CreateEnum
CREATE TYPE "ContractType" AS ENUM ('STANDARD', 'MONTHLY');

-- CreateEnum
CREATE TYPE "PlanBillingCycle" AS ENUM ('WEEKLY', 'MONTHLY');

-- CreateTable
CREATE TABLE "RentalPlan" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "billingCycle" "PlanBillingCycle" NOT NULL DEFAULT 'WEEKLY',
    "priceCents" INTEGER NOT NULL,
    "includedKm" INTEGER NOT NULL,
    "extraKmCents" INTEGER NOT NULL,
    "depositCents" INTEGER NOT NULL,
    "batteriesCount" INTEGER NOT NULL DEFAULT 1,
    "minMonths" INTEGER NOT NULL DEFAULT 3,
    "earlyTerminationFeePct" INTEGER NOT NULL DEFAULT 30,
    "includedItems" TEXT NOT NULL DEFAULT '',
    "notes" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalPlan_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "contractType" "ContractType" NOT NULL DEFAULT 'STANDARD',
ADD COLUMN     "planBatteriesCount" INTEGER,
ADD COLUMN     "planBillingCycle" "PlanBillingCycle",
ADD COLUMN     "planDueDay" INTEGER,
ADD COLUMN     "planExtraKmCents" INTEGER,
ADD COLUMN     "planIncludedItems" TEXT,
ADD COLUMN     "planIncludedKm" INTEGER,
ADD COLUMN     "planMinMonths" INTEGER,
ADD COLUMN     "planNameSnapshot" TEXT,
ADD COLUMN     "planPriceCents" INTEGER,
ADD COLUMN     "planTerminationFeePct" INTEGER,
ADD COLUMN     "rentalPlanId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "RentalPlan_slug_key" ON "RentalPlan"("slug");

-- CreateIndex
CREATE INDEX "RentalPlan_active_sortOrder_idx" ON "RentalPlan"("active", "sortOrder");

-- CreateIndex
CREATE INDEX "Contract_contractType_idx" ON "Contract"("contractType");

-- CreateIndex
CREATE INDEX "Contract_rentalPlanId_idx" ON "Contract"("rentalPlanId");

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_rentalPlanId_fkey" FOREIGN KEY ("rentalPlanId") REFERENCES "RentalPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
