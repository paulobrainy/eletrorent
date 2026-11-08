CREATE TYPE "BillingMode" AS ENUM ('DAILY', 'HOURS');

CREATE TABLE "RentalPackage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hours" INTEGER NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalPackage_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Contract" ADD COLUMN "billingMode" "BillingMode" NOT NULL DEFAULT 'DAILY';
ALTER TABLE "Contract" ADD COLUMN "packageId" TEXT;
ALTER TABLE "Contract" ADD COLUMN "packageName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Contract" ADD COLUMN "startTime" TEXT NOT NULL DEFAULT '00:00';
ALTER TABLE "Contract" ADD COLUMN "endTime" TEXT NOT NULL DEFAULT '23:59';

CREATE INDEX "Contract_packageId_idx" ON "Contract"("packageId");

ALTER TABLE "Contract" ADD CONSTRAINT "Contract_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "RentalPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
