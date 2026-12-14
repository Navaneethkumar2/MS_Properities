export type CustomerView = { id: string; name: string; email: string; phone: string; blocked: boolean };
export type BookingView = {
  id: string; customerId: string; customerName: string; plotNumber: string; ventureName: string;
  branchName: string; length: string; width: string; plotStatus: string; agreedPrice: string; bookedAt: string;
  payments: { id: string; amount: string; date: string; method: string; reference: string; approval?: string; proofId?: string | null }[];
};
export const dateLabel = (date: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));
