import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plotData } from '../lib/validation.ts';
function form(changes = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ventureId: 'venture-1', number: ' a-101 ', sizeSqYards: '1000', pricePerSqYard: '4500.25', north: '40 ft road', south: 'Park', east: 'Plot 102', west: 'Plot 100', status: 'AVAILABLE', ...changes })) data.set(key, value);
  return data;
}
test('normalizes plot identifiers and preserves decimal precision', () => { const result = plotData(form()); assert.equal(result.number, 'A-101'); assert.equal(result.price, '4500250.00'); assert.equal(result.sizeSqYards, '1000'); });
test('rejects missing venture and all four missing boundaries', () => { for (const name of ['ventureId','north','south','east','west']) assert.throws(() => plotData(form({ [name]: ' ' }))); });
test('rejects zero, negative, nonfinite, excessive precision and out-of-range dimensions', () => { for (const value of ['0','-1','Infinity','NaN','1.123','100000000','1e5']) assert.throws(() => plotData(form({ sizeSqYards: value }))); });
test('rejects invalid prices and status', () => { for (const value of ['0','-1','1000000000000','1.234']) assert.throws(() => plotData(form({ pricePerSqYard: value }))); assert.throws(() => plotData(form({ status: 'UNKNOWN' }))); });
test('accepts all supported availability statuses', () => { for (const status of ['AVAILABLE','BOOKED','BLOCKED','SOLD']) assert.equal(plotData(form({ status })).status, status); });
test('limits free text length', () => assert.throws(() => plotData(form({ notes: 'a'.repeat(1001) }))));

test('branch data requires every address field and normalizes its code', async () => {
  const { branchData } = await import('../lib/validation.ts');
  const values = { name: ' Hyderabad Office ', code: ' hyd-01 ', address: 'Floor 2, Main Road', city: 'Hyderabad', state: 'Telangana', postalCode: '500001', country: 'India' };
  const branchForm = (overrides = {}) => {
    const data = new FormData();
    for (const [key, value] of Object.entries({ ...values, ...overrides })) data.set(key, value);
    return data;
  };
  assert.equal(branchData(branchForm()).code, 'HYD-01');
  assert.equal(branchData(branchForm()).name, 'Hyderabad Office');
  for (const field of Object.keys(values)) assert.throws(() => branchData(branchForm({ [field]: ' ' })));
  assert.throws(() => branchData(branchForm({ address: 'a'.repeat(1001) })));
});

test('staff normalizes email and supports reassignment and unassignment', async () => {
  const { staffData } = await import('../lib/validation.ts');
  const data = new FormData();
  for (const [key, value] of Object.entries({ name: ' Agent One ', email: ' Agent@Example.COM ', phone: '+91 98765 43210', role: 'AGENT', branchId: 'branch-1' })) data.set(key, value);
  assert.deepEqual(staffData(data), { name: 'Agent One', email: 'agent@example.com', phone: '+91 98765 43210', role: 'AGENT', branchId: 'branch-1' });
  data.set('branchId', 'branch-2');
  data.set('role', 'BRANCH_MANAGER');
  assert.equal(staffData(data).branchId, 'branch-2');
  assert.equal(staffData(data).role, 'BRANCH_MANAGER');
  data.set('branchId', '');
  assert.equal(staffData(data).branchId, null);
});

test('staff rejects admin-role injection and invalid contact details', async () => {
  const { staffData } = await import('../lib/validation.ts');
  const base = { name: 'Agent', email: 'agent@example.com', phone: '9876543210', role: 'AGENT' };
  for (const override of [{ role: 'SUPER_ADMIN' }, { role: '' }, { email: 'not-an-email' }, { email: 'two words@example.com' }, { phone: '123' }, { phone: '1234567890123456' }, { phone: 'call-me' }, { name: ' ' }]) {
    const data = new FormData();
    for (const [key, value] of Object.entries({ ...base, ...override })) data.set(key, value);
    assert.throws(() => staffData(data));
  }
});

test('expenses require a branch and preserve paise and calendar dates', async () => {
  const { expenseData } = await import('../lib/validation.ts');
  const data = new FormData();
  for (const [key, value] of Object.entries({ branchId: 'branch-1', title: 'Office rent', category: 'RENT', amount: '25000.25', date: '2024-02-29', payee: 'Landlord', status: 'PENDING', paymentMethod: 'BANK_TRANSFER' })) data.set(key, value);
  const result = expenseData(data);
  assert.equal(result.amount, '25000.25');
  assert.equal(result.date.toISOString(), '2024-02-29T00:00:00.000Z');
  assert.equal(result.branchId, 'branch-1');
  data.set('branchId', '');
  assert.throws(() => expenseData(data));
});

test('expenses reject impossible dates, invalid enums and nonpositive amounts', async () => {
  const { expenseData } = await import('../lib/validation.ts');
  const base = { branchId: 'branch-1', title: 'Electricity', category: 'UTILITIES', amount: '10.50', date: '2026-11-13', payee: 'Utility company', status: 'PAID', paymentMethod: 'UPI' };
  for (const override of [{ date: '2026-02-29' }, { date: '2026-04-31' }, { date: '2026-13-01' }, { date: '13/11/2026' }, { date: '2026-11-13T12:00:00Z' }, { category: 'INVALID' }, { status: 'REFUNDED' }, { paymentMethod: 'INVALID' }, { amount: '0' }, { amount: '-1' }, { amount: '1.001' }, { amount: '1000000000000' }, { payee: ' ' }]) {
    const data = new FormData();
    for (const [key, value] of Object.entries({ ...base, ...override })) data.set(key, value);
    assert.throws(() => expenseData(data));
  }
});

test('expense totals retain exact paise, including large aggregate totals', async () => {
  const { toPaise, formatPaise } = await import('../lib/expense-options.ts');
  assert.equal(toPaise('0.10') + toPaise('0.20'), 30n);
  assert.equal(toPaise('123.4'), 12340n);
  const total = Array.from({ length: 200 }, () => '999999999999.99').reduce((sum, amount) => sum + toPaise(amount), 0n);
  assert.equal(total, 19999999999999800n);
  assert.equal(formatPaise(12345678n), '₹1,23,456.78');
  assert.equal(formatPaise(0n), '₹0.00');
});

test('rejects retired Reserved status after migration to Booked', () => assert.throws(() => plotData(form({ status: 'RESERVED' }))));
