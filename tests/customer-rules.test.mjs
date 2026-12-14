import { test } from 'node:test';
import assert from 'node:assert/strict';
import { customerContact, validatePassword, paymentSummary, validatePaymentBalance, paymentDate } from '../lib/customer-rules.ts';

test('customer payment status is derived from exact recorded paise', () => {
  assert.deepEqual(paymentSummary('100.30', []), { total: 10030n, paid: 0n, balance: 10030n, status: 'Unpaid' });
  assert.deepEqual(paymentSummary('100.30', [{ amount: '20.10' }, { amount: '30.20' }]), { total: 10030n, paid: 5030n, balance: 5000n, status: 'Partially paid' });
  assert.equal(paymentSummary('100.30', [{ amount: '100.30' }]).status, 'Paid in full');
});
test('payment cannot overpay a booking, including by a single paisa', () => {
  assert.doesNotThrow(() => validatePaymentBalance('100.30', [{ amount: '100.20' }], '0.10'));
  assert.throws(() => validatePaymentBalance('100.30', [{ amount: '100.20' }], '0.11'));
  assert.throws(() => validatePaymentBalance('100.30', [{ amount: '100.30' }], '0.01'));
  assert.throws(() => validatePaymentBalance('100.30', [], '0'));
});
test('customer passwords reject empty, short and oversized values', () => {
  for (const value of [null, '', 'short', ' '.repeat(12), 'a'.repeat(129)]) assert.throws(() => validatePassword(value));
  assert.equal(validatePassword('Example-long-password!'), 'Example-long-password!');
});
test('customer contact normalizes login email and rejects invalid contacts', () => {
  const data = new FormData();
  data.set('name', ' Customer One '); data.set('email', ' CUSTOMER@EXAMPLE.COM '); data.set('phone', '+91 9876543210');
  assert.deepEqual(customerContact(data), { name: 'Customer One', email: 'customer@example.com', phone: '+91 9876543210' });
  data.set('email', 'invalid'); assert.throws(() => customerContact(data));
});
test('payments require actual calendar dates, not future dates or timestamps', () => {
  assert.equal(paymentDate('2024-02-29').toISOString(), '2024-02-29T00:00:00.000Z');
  for (const date of ['2025-02-29', '2026-04-31', '9999-12-31', '2024-02-29T10:00:00Z', '']) assert.throws(() => paymentDate(date));
});
