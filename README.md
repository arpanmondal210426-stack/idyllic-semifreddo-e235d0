# Monthly Budget Planner (Indian Rupee)

A responsive, interactive monthly budget planning web app tailored for Indian salaried professionals. Enter your gross monthly salary, toggle TDS/PF deductions, and allocate your take-home pay across key expense categories using intuitive sliders.

## Key Features

- **Salary Calculator** — Gross salary input with auto TDS (New Tax Regime, FY 2024-25) and PF (12%) deductions to arrive at take-home pay
- **Budget Categories** — 9 India-specific categories: Housing, Food, Transport, Health, Education, Savings, Entertainment, Personal, and EMIs
- **Interactive Sliders** — Drag to adjust each category's percentage allocation in real time
- **Visual Breakdown** — Color-coded progress bars showing proportional spend
- **Smart Alerts** — Warnings when over-budget; suggestions to move surplus to savings
- **Quick Select** — Pre-set salary slabs for common income bands

## Technologies

- [TanStack Start](https://tanstack.com/start) (React SSR framework)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Netlify](https://www.netlify.com/) (hosting + CDN)
- TypeScript

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
