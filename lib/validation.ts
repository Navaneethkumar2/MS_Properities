import { expenseCategories, expenseStatuses, paymentMethods } from './expense-options.ts';
export function text(data: FormData, name: string, optional = false) {
  const value = String(data.get(name) ?? '').trim();
  if ((!optional && !value) || value.length > 1000) throw new Error(`${name}: enter ${optional ? 'up to 1000 characters' : '1–1000 characters'}.`);
  return value;
}
export function decimal(data: FormData, name: string, max: number) {
  const value = text(data, name);
  if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0 || Number(value) > max) throw new Error(`${name}: enter a positive value up to ${max}, with at most 2 decimal places.`);
  return value;
}
export function plotData(data: FormData) {
  const status = text(data, 'status');
  if (!['AVAILABLE', 'BOOKED', 'BLOCKED', 'SOLD'].includes(status)) throw new Error('Choose a valid plot status.');
  const sizeSqYards = decimal(data, 'sizeSqYards', 99999999);
  const pricePerSqYard = decimal(data, 'pricePerSqYard', 999999999999);
  const price = (Number(sizeSqYards) * Number(pricePerSqYard)).toFixed(2);
  if (!Number.isFinite(Number(price)) || Number(price) > 999999999999) throw new Error('Plot cost exceeds the supported amount.');
  const squareSide = Math.sqrt(Number(sizeSqYards) * 9).toFixed(2);
  return { ventureId: text(data, 'ventureId'), number: text(data, 'number').toUpperCase(), sizeSqYards, pricePerSqYard, length: squareSide, width: squareSide, price, north: text(data, 'north'), south: text(data, 'south'), east: text(data, 'east'), west: text(data, 'west'), notes: text(data, 'notes', true), status: status as 'AVAILABLE' | 'BOOKED' | 'BLOCKED' | 'SOLD' };
}

export function branchData(data: FormData) {
  return { name: text(data, 'name'), code: text(data, 'code').toUpperCase(), address: text(data, 'address'), city: text(data, 'city'), state: text(data, 'state'), postalCode: text(data, 'postalCode'), country: text(data, 'country') };
}

export function staffData(data: FormData) {
  const role = text(data, 'role');
  if (role !== 'BRANCH_MANAGER' && role !== 'AGENT') throw new Error('Choose Branch manager or Agent.');
  const email = text(data, 'email').toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid staff email address.');
  const phone = text(data, 'phone');
  if (!/^[+()\d\s.-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15) throw new Error('Enter a valid phone number with 7–15 digits.');
  return { name: text(data, 'name'), email, phone, role: role as 'BRANCH_MANAGER' | 'AGENT', branchId: text(data, 'branchId', true) || null };
}

export function expenseData(data: FormData) {
  const category = text(data, 'category');
  const status = text(data, 'status');
  const paymentMethod = text(data, 'paymentMethod');
  if (!expenseCategories.some(value => value === category)) throw new Error('Choose a valid expense category.');
  if (!expenseStatuses.some(value => value === status)) throw new Error('Choose Paid or Pending.');
  if (!paymentMethods.some(value => value === paymentMethod)) throw new Error('Choose a valid payment method.');
  const dateValue = text(data, 'date');
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue) || dateValue < '1900-01-01' || dateValue > '9999-12-31' || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateValue) throw new Error('Enter a valid expense date (year 1900 or later).');
  return {
    branchId: text(data, 'branchId'), title: text(data, 'title'),
    category: category as typeof expenseCategories[number],
    amount: decimal(data, 'amount', 999999999999), date, payee: text(data, 'payee'),
    status: status as typeof expenseStatuses[number], paymentMethod: paymentMethod as typeof paymentMethods[number],
    reference: text(data, 'reference', true), notes: text(data, 'notes', true),
  };
}
