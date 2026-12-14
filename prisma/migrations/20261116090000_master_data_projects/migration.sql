CREATE TYPE "ProjectStatus" AS ENUM ('ONGOING', 'COMPLETED', 'UPCOMING');
CREATE TYPE "ProjectAssetKind" AS ENUM ('PROJECT_IMAGE', 'PLAN_IMAGE', 'OTHER_IMAGE');

ALTER TABLE "Venture"
  ADD COLUMN "projectStatus" "ProjectStatus" NOT NULL DEFAULT 'ONGOING',
  ADD COLUMN "address" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "pricePerSqYard" DECIMAL(14,2) NOT NULL DEFAULT 0,
  ADD COLUMN "surveyNumbers" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "videoUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE TABLE "ProjectAsset" (
  "id" TEXT NOT NULL,
  "ventureId" TEXT NOT NULL,
  "kind" "ProjectAssetKind" NOT NULL,
  "name" TEXT NOT NULL,
  "mime" TEXT NOT NULL,
  "data" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ProjectAsset_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProjectAsset_ventureId_kind_idx" ON "ProjectAsset"("ventureId", "kind");
ALTER TABLE "ProjectAsset" ADD CONSTRAINT "ProjectAsset_ventureId_fkey" FOREIGN KEY ("ventureId") REFERENCES "Venture"("id") ON DELETE CASCADE ON UPDATE CASCADE;
