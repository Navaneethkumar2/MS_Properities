ALTER TABLE "Customer"
ADD COLUMN "guardianName" TEXT NOT NULL DEFAULT '',
ADD COLUMN "gender" "Gender",
ADD COLUMN "joinDate" DATE,
ADD COLUMN "dateOfBirth" DATE,
ADD COLUMN "paidBranchId" TEXT,
ADD COLUMN "address1" TEXT NOT NULL DEFAULT '',
ADD COLUMN "address2" TEXT NOT NULL DEFAULT '',
ADD COLUMN "city" TEXT NOT NULL DEFAULT '',
ADD COLUMN "state" TEXT NOT NULL DEFAULT '',
ADD COLUMN "nomineeName" TEXT NOT NULL DEFAULT '',
ADD COLUMN "nomineeRelation" TEXT NOT NULL DEFAULT '',
ADD COLUMN "panNumber" TEXT NOT NULL DEFAULT '';

CREATE TYPE "CustomerIdentityDocumentKind" AS ENUM ('AADHAAR', 'PHOTO', 'APPLICATION');

CREATE TABLE "CustomerIdentityDocument" (
  "id" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "kind" "CustomerIdentityDocumentKind" NOT NULL,
  "name" TEXT NOT NULL,
  "mime" TEXT NOT NULL,
  "data" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CustomerIdentityDocument_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Customer_paidBranchId_idx" ON "Customer"("paidBranchId");
CREATE UNIQUE INDEX "CustomerIdentityDocument_customerId_kind_key" ON "CustomerIdentityDocument"("customerId", "kind");
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_paidBranchId_fkey" FOREIGN KEY ("paidBranchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CustomerIdentityDocument" ADD CONSTRAINT "CustomerIdentityDocument_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
