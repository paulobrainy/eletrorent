-- CreateEnum
CREATE TYPE "AddressProofValidationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'UNAVAILABLE', 'OVERRIDDEN');

-- AlterTable
ALTER TABLE "ContractDocument" ADD COLUMN     "aiModel" TEXT,
ADD COLUMN     "aiProvider" TEXT,
ADD COLUMN     "extracted" JSONB,
ADD COLUMN     "overrideAt" TIMESTAMP(3),
ADD COLUMN     "overrideBy" TEXT,
ADD COLUMN     "overrideReason" TEXT,
ADD COLUMN     "sha256" TEXT,
ADD COLUMN     "validatedAt" TIMESTAMP(3),
ADD COLUMN     "validationReasons" JSONB,
ADD COLUMN     "validationStatus" "AddressProofValidationStatus" NOT NULL DEFAULT 'PENDING';

