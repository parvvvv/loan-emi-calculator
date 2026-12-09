import React, { useMemo, useState } from 'react';
import { LOAN_PRESETS, computeLoanSummary, validateLoanInputs } from '../lib/loan.js';
import LoanForm from './LoanForm.jsx';
import RepaymentSummary from './RepaymentSummary.jsx';
import ScheduleTable from './ScheduleTable.jsx';
import './LoanPlanner.css';

const defaultPreset = LOAN_PRESETS[0];
const initialValues = {
  amount: defaultPreset.amount,
  rate: defaultPreset.rate,
  tenure: defaultPreset.tenure,
  unit: defaultPreset.unit,
};

const emptyValues = { amount: '', rate: '', tenure: '', unit: 'years' };

export default function LoanPlanner() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [hasCleared, setHasCleared] = useState(false);

  const validation = useMemo(() => validateLoanInputs(values), [values]);

  const summary = useMemo(() => {
    if (hasCleared || !validation.isValid) return null;
    return computeLoanSummary(validation.principal, validation.annualRate, validation.months);
  }, [hasCleared, validation]);

  const activePresetId = useMemo(() => {
    const match = LOAN_PRESETS.find(
      (p) =>
        p.amount === values.amount.replace(/,/g, '') &&
        p.rate === values.rate &&
        p.tenure === values.tenure &&
        p.unit === values.unit,
    );
    return match ? match.id : null;
  }, [values]);

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setHasCleared(false);
  }

  function handleUnitChange(unit) {
    setValues((prev) => ({ ...prev, unit }));
    setErrors((prev) => ({ ...prev, tenure: undefined }));
    setHasCleared(false);
  }

  function handlePresetSelect(preset) {
    setValues({
      amount: preset.amount,
      rate: preset.rate,
      tenure: preset.tenure,
      unit: preset.unit,
    });
    setErrors({});
    setHasCleared(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    setHasCleared(false);
    const check = validateLoanInputs(values);
    setErrors(check.errors);

    const firstInvalid = Object.keys(check.errors)[0];
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus();
    }
  }

  function handleClear() {
    setValues(emptyValues);
    setErrors({});
    setHasCleared(true);
  }

  return (
    <article className="planner-shell">
      <header className="planner-header">
        <p className="planner-eyebrow">INR Loan Calculator</p>
        <h1>EMI Planner</h1>
        <p className="planner-lead">
          Check your monthly instalment, interest share, and year-by-year payoff schedule.
        </p>
      </header>

      <div className="planner-grid">
        <LoanForm
          values={values}
          errors={errors}
          activePresetId={activePresetId}
          onFieldChange={handleFieldChange}
          onUnitChange={handleUnitChange}
          onPresetSelect={handlePresetSelect}
          onSubmit={handleSubmit}
          onClear={handleClear}
        />
        <RepaymentSummary summary={summary} months={validation.months} />
      </div>

      {summary && (
        <ScheduleTable
          principal={validation.principal}
          annualRate={validation.annualRate}
          months={validation.months}
        />
      )}
    </article>
  );
}
