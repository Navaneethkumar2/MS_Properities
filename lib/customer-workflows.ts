import { db } from "./db";

export async function customerBooking(identifier: string) {
  const value = identifier.trim();
  if (!value) return null;
  const customer = await db.customer.findFirst({
    where: { OR: [{ code: { equals: value, mode: "insensitive" } }, { id: value }, { phone: value }, { email: { equals: value, mode: "insensitive" } }] },
    include: {
      bookings: {
        where: { rejected: false },
        include: {
          plot: { include: { venture: true } },
          payments: { orderBy: { date: "asc" } },
          customerDocuments: { select: { id: true, kind: true, name: true } },
          registration: true,
        },
        orderBy: { bookedAt: "desc" },
      },
    },
  });
  if (!customer || !customer.bookings[0]) return null;
  return { customer, booking: customer.bookings[0] };
}

export function approvedPaid(booking: { payments: { approval: string; amount: { toString(): string } }[] }) {
  return booking.payments.filter(payment => payment.approval === "APPROVED").reduce((sum, payment) => sum + Number(payment.amount.toString()), 0);
}

export const money = (value: number | { toString(): string }) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value));
