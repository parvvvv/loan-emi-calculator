import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonthlySchedule,
  computeLoanSummary,
  formatINR,
  groupScheduleByYear,
  validateLoanInputs,
} from './loan.js';

const baseInput = { amount: '100000', rate: '10', tenure: '12', unit: 'months' };

test('computes reducing-balance EMI and totals accurately', () => {
  const summary = computeLoanSummary(100000, 10, 12);
  assert.equal(summary.monthlyEMI.toFixed(2), '8791.59');
  assert.equal(summary.totalInterest.toFixed(2), '5499.06');
  assert.equal(summary.totalRepayment.toFixed(2), '105499.06');
  assert.ok(Math.abs(summary.principalShare + summary.interestShare - 100) < 1e-9);
});

test('handles zero-interest loans with zero total interest', () => {
  const summary = computeLoanSummary(120000, 0, 12);
  assert.equal(summary.monthlyEMI, 10000);
  assert.equal(summary.totalInterest, 0);
  assert.equal(summary.totalRepayment, 120000);
  assert.equal(summary.principalShare, 100);
  assert.equal(summary.interestShare, 0);
});

test('accepts comma-formatted amounts and converts years to months', () => {
  const fromMonths = validateLoanInputs({ ...baseInput, amount: '5,00,000', tenure: '18' });
  const fromYears = validateLoanInputs({ ...baseInput, amount: '500000', tenure: '1.5', unit: 'years' });

  assert.equal(fromMonths.isValid, true);
  assert.equal(fromYears.isValid, true);
  assert.equal(fromMonths.principal, 500000);
  assert.equal(fromYears.months, 18);
  assert.deepEqual(fromYears.errors, {});
});

test('rejects invalid, negative, fractional-month, and out-of-range inputs', () => {
  const missing = validateLoanInputs({ amount: '', rate: 'abc', tenure: '-2', unit: 'months' });
  assert.equal(missing.isValid, false);
  assert.deepEqual(Object.keys(missing.errors), ['amount', 'rate', 'tenure']);

  assert.ok(validateLoanInputs({ ...baseInput, amount: '0' }).errors.amount);
  assert.ok(validateLoanInputs({ ...baseInput, amount: '1e6' }).errors.amount);
  assert.ok(validateLoanInputs({ ...baseInput, tenure: '1.1', unit: 'years' }).errors.tenure);

  const overMax = validateLoanInputs({
    amount: '1000000001',
    rate: '101',
    tenure: '601',
    unit: 'months',
  });
  assert.deepEqual(Object.keys(overMax.errors), ['amount', 'rate', 'tenure']);
});

test('monthly and yearly amortization schedules reconcile to zero balance', () => {
  const monthly = buildMonthlySchedule(500000, 8.5, 24);
  assert.equal(monthly.length, 24);
  assert.equal(monthly[monthly.length - 1].balance, 0);

  const totalPrincipal = monthly.reduce((sum, row) => sum + row.principalPaid, 0);
  assert.ok(Math.abs(totalPrincipal - 500000) < 1e-6);

  const yearly = groupScheduleByYear(monthly);
  assert.equal(yearly.length, 2);
  assert.equal(yearly[0].year, 1);
  assert.equal(yearly[1].year, 2);
  assert.equal(yearly[1].balance, 0);
  assert.ok(yearly[0].interestPaid > yearly[1].interestPaid);
});

test('formats Indian rupee amounts with lakh/crore grouping', () => {
  assert.equal(formatINR(1234567.5), '₹12,34,567.50');
  assert.equal(formatINR(500000, { whole: true }), '₹5,00,000');
});
