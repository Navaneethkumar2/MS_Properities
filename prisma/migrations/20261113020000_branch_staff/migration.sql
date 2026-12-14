-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('BRANCH_MANAGER', 'AGENT');

-- CreateTable
CREATE TABLE "Staff" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL,
    "branchId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Staff_email_key" ON "Staff"("email");

-- CreateIndex
CREATE INDEX "Staff_branchId_role_idx" ON "Staff"("branchId", "role");

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Enforce one assigned manager per branch, including concurrent requests.
CREATE UNIQUE INDEX "Staff_one_manager_per_branch" ON "Staff" ("branchId")
WHERE "role" = 'BRANCH_MANAGER' AND "branchId" IS NOT NULL;
