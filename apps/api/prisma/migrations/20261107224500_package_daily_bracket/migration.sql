CREATE TYPE "PackageKind" AS ENUM ('HOURS', 'DAILY');

ALTER TABLE "RentalPackage" ADD COLUMN "kind" "PackageKind" NOT NULL DEFAULT 'HOURS';
ALTER TABLE "RentalPackage" ADD COLUMN "dayBracket" INTEGER;
