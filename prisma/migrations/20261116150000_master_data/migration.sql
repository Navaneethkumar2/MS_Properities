ALTER TABLE "Branch" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "MasterState" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "active" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE "AgentOffer" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "agentId" TEXT NOT NULL REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "worth" DECIMAL(14,2) NOT NULL,
  "givenDate" DATE NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "image" BYTEA,
  "imageMime" TEXT
);
CREATE INDEX "AgentOffer_agentId_idx" ON "AgentOffer"("agentId");
