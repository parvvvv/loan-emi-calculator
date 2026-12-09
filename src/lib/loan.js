export const MAX_PRINCIPAL = 1_000_000_000;
export const MAX_RATE = 100;
export const MAX_MONTHS = 600;

export const LOAN_PRESETS = [
  { id: 'home', label: 'Home', amount: '2500000', rate: '8.5', tenure: '20', unit: 'years' },
  { id: 'car', label: 'Car', amount: '800000', rate: '9.25', tenure: '5', unit: 'years' },
  { id: 'personal', label: 'Personal', amount: '300000', rate: '11.5', tenure: '36', unit: 'months' },
  { id: 'education', label: 'Education', amount: '1000000', rate: '9.5', tenure: '7', unit: 'years' },
];

const DECIMAL_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

function parseDecimalInput(raw, fieldName) {
  const cleaned = String(raw ?? '').trim().replace(/,/g, '');
  if (!cleaned) {
    return { error: `Please enter ${fieldName}.` };
  }
  const num = Number(cleaned);
  if (!DECIMAL_PATTERN.test(cleaned) || !Number.isFinite(num)) {
    return { error: `Enter a valid number for ${fieldName}.` };
  }
  return { value: num };
}

export function validateLoanInputs({ amount, rate, tenure, unit }) {
  const principalCheck = parseDecimalInput(amount, 'the loan amount');
  const rateCheck = parseDecimalInput(rate, 'the interest rate');
  const tenureCheck = parseDecimalInput(tenure, 'the tenure');

  const errors = {};

  if (principalCheck.error) {
    errors.amount = principalCheck.error;
  } else if (principalCheck.value < 1) {
    errors.amount = 'Loan amount must be at least ₹1.';
  } else if (principalCheck.value > MAX_PRINCIPAL) {
    errors.amount = 'Loan amount cannot exceed ₹100 crore.';
  }

  if (rateCheck.error) {
    errors.rate = rateCheck.error;
  } else if (rateCheck.value < 0) {
    errors.rate = 'Interest rate cannot be negative.';
  } else if (rateCheck.value > MAX_RATE) {
    errors.rate = 'Interest rate cannot exceed 100% per year.';
  }

  const rawMonths = tenureCheck.value * (unit === 'years' ? 12 : 1);
  const wholeMonths = Math.round(rawMonths);

  if (tenureCheck.error) {
    errors.tenure = tenureCheck.error;
  } else if (wholeMonths < 1 || Math.abs(rawMonths - wholeMonths) > 1e-9) {
    errors.tenure = 'Tenure must work out to at least one whole month.';
  } else if (wholeMonths > MAX_MONTHS) {
    errors.tenure = 'Tenure cannot exceed 600 months (50 years).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    principal: principalCheck.value,
    annualRate: rateCheck.value,
    months: wholeMonths,
  };
}

export function computeLoanSummary(principal, annualRate, months) {
  const monthlyRate = annualRate / 1200;

  if (monthlyRate === 0) {
    const monthlyEMI = principal / months;
    return {
      principal,
      monthlyEMI,
      totalInterest: 0,
      totalRepayment: principal,
      principalShare: 100,
      interestShare: 0,
    };
  }

  // Use log1p/expm1 so very small interest rates don't lose precision near 1.0.
  const denominator = -Math.expm1(-months * Math.log1p(monthlyRate));
  const monthlyEMI = (principal * monthlyRate) / denominator;
  const totalRepayment = Math.max(principal, monthlyEMI * months);
  const totalInterest = totalRepayment - principal;

  const principalShare = (principal / totalRepayment) * 100;
  const interestShare = 100 - principalShare;

  return {
    principal,
    monthlyEMI,
    totalInterest,
    totalRepayment,
    principalShare,
    interestShare,
  };
}

export function buildMonthlySchedule(principal, annualRate, months) {
  const { monthlyEMI } = computeLoanSummary(principal, annualRate, months);
  const monthlyRate = annualRate / 1200;
  const rows = [];
  let balance = principal;

  for (let month = 1; month <= months; month += 1) {
    const interestPaid = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const isFinalMonth = month === months;
    const principalPaid = isFinalMonth ? balance : Math.min(balance, monthlyEMI - interestPaid);
    const payment = principalPaid + interestPaid;
    balance = isFinalMonth ? 0 : Math.max(0, balance - principalPaid);

    rows.push({
      month,
      payment,
      principalPaid,
      interestPaid,
      balance,
    });
  }

  return rows;
}

export function groupScheduleByYear(monthlyRows) {
  const years = [];

  for (let i = 0; i < monthlyRows.length; i += 12) {
    const slice = monthlyRows.slice(i, i + 12);
    const year = Math.floor(i / 12) + 1;

    let payment = 0;
    let principalPaid = 0;
    let interestPaid = 0;

    for (const row of slice) {
      payment += row.payment;
      principalPaid += row.principalPaid;
      interestPaid += row.interestPaid;
    }

    years.push({
      year,
      payment,
      principalPaid,
      interestPaid,
      balance: slice[slice.length - 1].balance,
    });
  }

  return years;
}

const inrTwoDecimals = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatINR(value, { whole = false } = {}) {
  return whole ? inrWhole.format(value) : inrTwoDecimals.format(value);
}
