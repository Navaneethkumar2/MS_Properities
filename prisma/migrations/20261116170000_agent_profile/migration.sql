CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');
CREATE TYPE "AgentDocumentKind" AS ENUM ('PHOTO', 'APPLICATION', 'AADHAAR', 'PAN', 'BANK_PASSBOOK');

CREATE TABLE "AgentProfile" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "guardianName" TEXT NOT NULL,
    "gender" "Gender" NOT NULL,
    "dateOfBirth" DATE NOT NULL,
    "joinDate" DATE NOT NULL,
    "address" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "instagramId" TEXT NOT NULL DEFAULT '',
    "panNumber" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "ifscCode" TEXT NOT NULL,
    "nomineeName" TEXT NOT NULL,
    "nomineeRelation" TEXT NOT NULL,
    "nomineeGender" "Gender" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentDocument" (
    "id" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "kind" "AgentDocumentKind" NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AgentDocument_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AgentProfile_staffId_key" ON "AgentProfile"("staffId");
CREATE UNIQUE INDEX "AgentDocument_staffId_kind_key" ON "AgentDocument"("staffId", "kind");
ALTER TABLE "AgentProfile" ADD CONSTRAINT "AgentProfile_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentDocument" ADD CONSTRAINT "AgentDocument_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE CASCADE ON UPDATE CASCADE;
