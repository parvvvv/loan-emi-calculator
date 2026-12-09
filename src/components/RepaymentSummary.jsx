import React from 'react';
import { formatINR } from '../lib/loan.js';

export default function RepaymentSummary({ summary, months }) {
  if (!summary) {
    return (
      <section className="summary-card is-empty" aria-label="Repayment summary">
        <p className="empty-title">Your repayment breakdown appears here</p>
        <p className="empty-subtitle">
          Pick a preset on the left or enter your loan amount, rate, and tenure to see monthly
          instalments and total interest.
        </p>
      </section>
    );
  }

  const principalPct = summary.principalShare.toFixed(1);
  const interestPct = summary.interestShare.toFixed(1);

  return (
    <section className="summary-card" aria-label="Repayment summary" aria-live="polite">
      <div className="emi-hero">
        <span className="emi-label">Estimated Monthly EMI</span>
        <strong className="emi-value">{formatINR(summary.monthlyEMI)}</strong>
        <span className="emi-sub">for {months} {months === 1 ? 'month' : 'months'}</span>
      </div>

      <div className="breakdown-visual" aria-label="Principal vs interest split">
        <div className="breakdown-bar" role="img" aria-label={`Principal ${principalPct}%, Interest ${interestPct}%`}>
          <div
            className="bar-principal"
            style={{ width: `${summary.principalShare}%` }}
          />
          <div
            className="bar-interest"
            style={{ width: `${summary.interestShare}%` }}
          />
        </div>
        <div className="breakdown-legend">
          <span className="legend-item">
            <span className="swatch swatch-principal" aria-hidden="true" />
            Principal ({principalPct}%)
          </span>
          <span className="legend-item">
            <span className="swatch swatch-interest" aria-hidden="true" />
            Interest ({interestPct}%)
          </span>
        </div>
      </div>

      <dl className="summary-list">
        <div className="summary-row">
          <dt>Principal amount</dt>
          <dd>{formatINR(summary.principal)}</dd>
        </div>
        <div className="summary-row">
          <dt>Total interest</dt>
          <dd>{formatINR(summary.totalInterest)}</dd>
        </div>
        <div className="summary-row is-total">
          <dt>Total payable</dt>
          <dd>{formatINR(summary.totalRepayment)}</dd>
        </div>
      </dl>

      <p className="summary-footnote">
        Calculated on a reducing-balance basis. Processing fees and rate revisions are not included.
      </p>
    </section>
  );
}
