import React, { useMemo, useState } from 'react';
import { buildMonthlySchedule, formatINR, groupScheduleByYear } from '../lib/loan.js';

export default function ScheduleTable({ principal, annualRate, months }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState('yearly');

  const monthlyRows = useMemo(
    () => (isOpen ? buildMonthlySchedule(principal, annualRate, months) : []),
    [isOpen, principal, annualRate, months],
  );

  const yearlyRows = useMemo(
    () => (isOpen && viewMode === 'yearly' ? groupScheduleByYear(monthlyRows) : []),
    [isOpen, viewMode, monthlyRows],
  );

  const rows = viewMode === 'yearly' ? yearlyRows : monthlyRows;

  return (
    <section className="schedule-section" aria-label="Amortization schedule">
      <div className="schedule-header-bar">
        <button
          type="button"
          className="schedule-toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span>{isOpen ? 'Hide repayment schedule' : 'View repayment schedule'}</span>
          <span className="toggle-meta">
            {months} {months === 1 ? 'month' : 'months'}
          </span>
        </button>

        {isOpen && (
          <div className="view-switch" role="group" aria-label="Schedule grouping">
            <button
              type="button"
              className={viewMode === 'yearly' ? 'is-selected' : ''}
              aria-pressed={viewMode === 'yearly'}
              onClick={() => setViewMode('yearly')}
            >
              Yearly
            </button>
            <button
              type="button"
              className={viewMode === 'monthly' ? 'is-selected' : ''}
              aria-pressed={viewMode === 'monthly'}
              onClick={() => setViewMode('monthly')}
            >
              Monthly
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="table-scroll">
          <table className="schedule-table">
            <thead>
              <tr>
                <th scope="col">{viewMode === 'yearly' ? 'Year' : 'Month'}</th>
                <th scope="col">Principal</th>
                <th scope="col">Interest</th>
                <th scope="col">Total payment</th>
                <th scope="col">Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={viewMode === 'yearly' ? row.year : row.month}>
                  <td>{viewMode === 'yearly' ? `Year ${row.year}` : `Month ${row.month}`}</td>
                  <td>{formatINR(row.principalPaid, { whole: true })}</td>
                  <td>{formatINR(row.interestPaid, { whole: true })}</td>
                  <td>{formatINR(row.payment, { whole: true })}</td>
                  <td>{formatINR(row.balance, { whole: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
