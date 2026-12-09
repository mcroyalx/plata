CREATE TYPE "AssetClass" AS ENUM ('DIGITAL', 'REAL_WORLD', 'FINANCIAL', 'OTHER');
CREATE TYPE "AssetStatus" AS ENUM ('DRAFT', 'UNDER_REVIEW', 'ACTIVE', 'PAUSED', 'RETIRED');

CREATE TABLE "assets" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT,
    "assetClass" "AssetClass" NOT NULL,
    "status" "AssetStatus" NOT NULL DEFAULT 'DRAFT',
    "description" TEXT,
    "issuerName" TEXT,
    "jurisdiction" TEXT,
    "legalTermsUrl" TEXT,
    "transferRestricted" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "assets_slug_key" ON "assets"("slug");
CREATE INDEX "assets_assetClass_status_idx" ON "assets"("assetClass", "status");
CREATE INDEX "assets_issuerName_idx" ON "assets"("issuerName");
