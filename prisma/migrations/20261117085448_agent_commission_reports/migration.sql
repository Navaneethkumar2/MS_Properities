-- CreateEnum
CREATE TYPE "AgentCommissionKind" AS ENUM ('ADVANCE', 'SETTLEMENT');

-- CreateTable
CREATE TABLE "AgentCommissionPayment" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "kind" "AgentCommissionKind" NOT NULL,
    "receiptId" TEXT NOT NULL,
    "paidDate" DATE NOT NULL,
    "advanceAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "directSaleCollection" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "directSaleCommission" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "underSaleCollection" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "underSaleCommission" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalCommission" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "tds" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "netCommission" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "paidAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "balanceAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "fullSettlement" BOOLEAN NOT NULL DEFAULT false,
    "paymentMethod" TEXT NOT NULL DEFAULT '',
    "chequeNumber" TEXT NOT NULL DEFAULT '',
    "bankName" TEXT NOT NULL DEFAULT '',
    "chequeDate" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentCommissionPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AgentCommissionPayment_receiptId_key" ON "AgentCommissionPayment"("receiptId");

-- CreateIndex
CREATE INDEX "AgentCommissionPayment_kind_paidDate_idx" ON "AgentCommissionPayment"("kind", "paidDate");

-- CreateIndex
CREATE INDEX "AgentCommissionPayment_agentId_paidDate_idx" ON "AgentCommissionPayment"("agentId", "paidDate");

-- AddForeignKey
ALTER TABLE "AgentCommissionPayment" ADD CONSTRAINT "AgentCommissionPayment_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
