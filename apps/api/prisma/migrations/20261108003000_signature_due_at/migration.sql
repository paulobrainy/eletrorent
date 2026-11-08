ALTER TABLE "Contract" ADD COLUMN "signatureDueAt" TIMESTAMP(3);

CREATE INDEX "Contract_signatureDueAt_idx" ON "Contract"("signatureDueAt");
