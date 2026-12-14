CREATE TABLE "PaymentArchive" (
    "id" TEXT NOT NULL,
    "originalPaymentId" TEXT NOT NULL,
    "replacementPaymentId" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "date" DATE NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "reference" TEXT NOT NULL,
    "approval" "ApprovalStatus" NOT NULL,
    "initial" BOOLEAN NOT NULL DEFAULT false,
    "proofName" TEXT,
    "proofMime" TEXT,
    "proofData" BYTEA,
    "reason" TEXT NOT NULL,
    "archivedBy" TEXT NOT NULL,
    "archivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentArchive_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PaymentArchive_bookingId_archivedAt_idx" ON "PaymentArchive"("bookingId", "archivedAt");
CREATE INDEX "PaymentArchive_originalPaymentId_idx" ON "PaymentArchive"("originalPaymentId");
