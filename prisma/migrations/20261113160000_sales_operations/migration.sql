BEGIN;
-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- DropIndex
DROP INDEX "Booking_plotId_key";

-- AlterTable
ALTER TABLE "Staff" ADD COLUMN     "levelId" TEXT,
ADD COLUMN     "managerId" TEXT,
ADD COLUMN     "memberCode" TEXT,
ADD COLUMN     "passwordHash" TEXT;

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "approval" "ApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "proofId" TEXT,
ADD COLUMN     "reviewNote" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedBy" TEXT,
ADD COLUMN     "submittedBy" TEXT;

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "mobileKey" TEXT,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "activePlotId" TEXT,
ADD COLUMN     "agentId" TEXT,
ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "discount" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "listedPrice" DECIMAL(14,2),
ADD COLUMN     "rejected" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "soldAt" TIMESTAMP(3),
ADD COLUMN     "soldBy" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "approval" "ApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "initial" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "proofId" TEXT,
ADD COLUMN     "reviewNote" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedBy" TEXT,
ADD COLUMN     "submittedBy" TEXT;

-- CreateTable
CREATE TABLE "HierarchyLevel" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "key" TEXT,

    CONSTRAINT "HierarchyLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffSession" (
    "tokenHash" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "Proof" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Proof_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "actorKey" TEXT NOT NULL,
    "actorName" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "details" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "recipientKey" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "href" TEXT NOT NULL DEFAULT '/operations',
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HierarchyLevel_name_key" ON "HierarchyLevel"("name");

-- CreateIndex
CREATE UNIQUE INDEX "HierarchyLevel_key_key" ON "HierarchyLevel"("key");

-- CreateIndex
CREATE INDEX "StaffSession_staffId_idx" ON "StaffSession"("staffId");

-- CreateIndex
CREATE INDEX "AuditEvent_targetId_createdAt_idx" ON "AuditEvent"("targetId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_recipientKey_readAt_idx" ON "Notification"("recipientKey", "readAt");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_memberCode_key" ON "Staff"("memberCode");

-- CreateIndex
CREATE UNIQUE INDEX "Expense_proofId_key" ON "Expense"("proofId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_mobileKey_key" ON "Customer"("mobileKey");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_activePlotId_key" ON "Booking"("activePlotId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_proofId_key" ON "Payment"("proofId");

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "HierarchyLevel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_proofId_fkey" FOREIGN KEY ("proofId") REFERENCES "Proof"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_proofId_fkey" FOREIGN KEY ("proofId") REFERENCES "Proof"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSession" ADD CONSTRAINT "StaffSession_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "Staff"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Preserve existing accounts, records and financial totals.
UPDATE "Staff" SET "memberCode" = 'MS-' || upper(substr(md5(id), 1, 12));
ALTER TABLE "Staff" ALTER COLUMN "memberCode" SET NOT NULL;
INSERT INTO "HierarchyLevel" (id,name,position,key) VALUES
('level-md','Managing Director',10,'MD'),
('level-director','Director',20,'DIRECTOR'),
('level-manager','Branch Manager',30,'BRANCH_MANAGER'),
('level-executive','Sales Executive',40,'SALES_EXECUTIVE'),
('level-agent','Agent',50,'AGENT');
UPDATE "Staff" SET "levelId" = CASE WHEN role = 'BRANCH_MANAGER' THEN 'level-manager' ELSE 'level-agent' END;
UPDATE "Booking" SET "activePlotId" = "plotId", "listedPrice" = "agreedPrice";
-- New code enforces a single active block; rejected attempts remain as history.
CREATE UNIQUE INDEX "Booking_one_active_plot" ON "Booking" ("plotId") WHERE NOT rejected;
COMMIT;
