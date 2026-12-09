# EMI Planner

[Live demo](https://loan-emi-calculator-gilt-eta.vercel.app/)

A clean React calculator for estimating monthly loan instalments (EMI), comparing principal vs. interest share, and inspecting a year-by-year or month-by-month repayment schedule in Indian rupees (`₹`).

## Features

- **Quick presets**: Switch between typical Home, Car, Personal, and Education loan scenarios or enter custom numbers.
- **Flexible tenure**: Enter loan duration in either years or months, including fractional years like `1.5`.
- **Visual breakdown**: See how much of your total repayment goes toward principal versus interest.
- **Amortization schedule**: Expandable yearly and monthly payoff table showing principal, interest, total payment, and remaining balance.
- **Input validation**: Accepts comma-formatted numbers (`5,00,000`), handles `0%` interest loans, and guards against invalid or out-of-range inputs.

## Getting Started

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

## Scripts

```sh
npm test       # Run unit tests with node:test
npm run build  # Build production bundle into dist/
npm run preview
```

## EMI Formula

Given principal $P$, monthly interest rate $r = \text{annual rate} / 1200$, and tenure $n$ in months:

- When $r > 0$: $\text{EMI} = \frac{P \cdot r}{1 - (1 + r)^{-n}}$
- When $r = 0$: $\text{EMI} = \frac{P}{n}$

The amortization table distributes each monthly payment between interest on the remaining balance and principal reduction, settling any rounding residue in the final instalment so the ending balance reaches zero.
