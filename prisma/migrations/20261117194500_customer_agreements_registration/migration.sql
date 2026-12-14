CREATE TYPE "CustomerDocumentKind" AS ENUM ('AGREEMENT_PAGE_1', 'AGREEMENT_PAGE_2', 'AGREEMENT_PAGE_3', 'REGISTRATION_RECEIPT', 'REGISTRATION_DOCUMENT');

ALTER TABLE "Customer" ADD COLUMN "code" TEXT;
UPDATE "Customer" SET "code" = 'CUST-' || UPPER(SUBSTRING(MD5("id") FROM 1 FOR 8));
ALTER TABLE "Customer" ALTER COLUMN "code" SET NOT NULL;
CREATE UNIQUE INDEX "Customer_code_key" ON "Customer"("code");

CREATE TABLE "CustomerDocument" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "kind" "CustomerDocumentKind" NOT NULL,
  "name" TEXT NOT NULL,
  "mime" TEXT NOT NULL,
  "data" BYTEA NOT NULL,
  "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CustomerDocument_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CustomerDocument_bookingId_kind_key" ON "CustomerDocument"("bookingId", "kind");
ALTER TABLE "CustomerDocument" ADD CONSTRAINT "CustomerDocument_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "RegistrationRecord" (
  "id" TEXT NOT NULL,
  "bookingId" TEXT NOT NULL,
  "fee" DECIMAL(14,2) NOT NULL,
  "method" "PaymentMethod" NOT NULL,
  "paidDate" DATE NOT NULL,
  "branchId" TEXT NOT NULL,
  "passbookNumber" TEXT NOT NULL DEFAULT '',
  "documentNumber" TEXT NOT NULL DEFAULT '',
  "registrationDate" DATE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RegistrationRecord_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RegistrationRecord_bookingId_key" ON "RegistrationRecord"("bookingId");
ALTER TABLE "RegistrationRecord" ADD CONSTRAINT "RegistrationRecord_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
