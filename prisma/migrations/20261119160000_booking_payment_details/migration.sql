ALTER TABLE "Booking"
ADD COLUMN "bookingAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN "bookingPayMode" "PaymentMethod";
