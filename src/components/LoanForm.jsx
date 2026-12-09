import React, { useId } from 'react';
import { LOAN_PRESETS } from '../lib/loan.js';

export default function LoanForm({
  values,
  errors,
  activePresetId,
  onFieldChange,
  onUnitChange,
  onPresetSelect,
  onSubmit,
  onClear,
}) {
  const id = useId();

  function renderNumberField(name, label, placeholder, { prefix, suffix } = {}) {
    const fieldId = `${id}-${name}`;
    const errorId = `${fieldId}-error`;
    const hasError = Boolean(errors[name]);

    return (
      <div className="field">
        <label className="field-label" htmlFor={fieldId}>
          {label}
        </label>
        <div className={`input-wrap ${hasError ? 'has-error' : ''}`}>
          {prefix && (
            <span className="input-affix prefix" aria-hidden="true">
              {prefix}
            </span>
          )}
          <input
            id={fieldId}
            name={name}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={24}
            placeholder={placeholder}
            value={values[name]}
            onChange={onFieldChange}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
          />
          {suffix && (
            <span className="input-affix suffix" aria-hidden="true">
              {suffix}
            </span>
          )}
        </div>
        {hasError && (
          <p className="field-error" id={errorId} role="alert">
            {errors[name]}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="loan-form" onSubmit={onSubmit} noValidate>
      <div className="presets-block">
        <span className="presets-label">Quick presets</span>
        <div className="presets-row" role="group" aria-label="Loan presets">
          {LOAN_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-chip ${activePresetId === preset.id ? 'is-active' : ''}`}
              onClick={() => onPresetSelect(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {renderNumberField('amount', 'Loan amount', '5,00,000', { prefix: '₹' })}
      {renderNumberField('rate', 'Annual interest rate', '8.5', { suffix: '% p.a.' })}

      <div className="tenure-group">
        {renderNumberField('tenure', 'Loan tenure', '5')}
        <div className="field">
          <span className="field-label" id={`${id}-unit-label`}>
            Unit
          </span>
          <div className="unit-switch" role="group" aria-labelledby={`${id}-unit-label`}>
            <button
              type="button"
              className={values.unit === 'years' ? 'is-selected' : ''}
              aria-pressed={values.unit === 'years'}
              onClick={() => onUnitChange('years')}
            >
              Years
            </button>
            <button
              type="button"
              className={values.unit === 'months' ? 'is-selected' : ''}
              aria-pressed={values.unit === 'months'}
              onClick={() => onUnitChange('months')}
            >
              Months
            </button>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          Calculate EMI
        </button>
        <button type="button" className="btn-ghost" onClick={onClear}>
          Clear
        </button>
      </div>
    </form>
  );
}
