import { useState, useMemo } from 'react'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const formatINRCompact = (amount: number) => {
  if (amount >= 10_00_000) return `₹${(amount / 10_00_000).toFixed(2)}L`
  if (amount >= 1_00_000) return `₹${(amount / 1_00_000).toFixed(1)}L`
  if (amount >= 1_000) return `₹${(amount / 1_000).toFixed(1)}K`
  return formatINR(amount)
}

interface Category {
  id: string
  label: string
  emoji: string
  defaultPct: number
  color: string
  subcategories: string[]
}

const CATEGORIES: Category[] = [
  {
    id: 'housing',
    label: 'Housing & Rent',
    emoji: '🏠',
    defaultPct: 30,
    color: 'bg-violet-500',
    subcategories: ['Rent / EMI', 'Maintenance', 'Electricity & Water', 'Gas / LPG'],
  },
  {
    id: 'food',
    label: 'Food & Groceries',
    emoji: '🛒',
    defaultPct: 15,
    color: 'bg-emerald-500',
    subcategories: ['Groceries', 'Dining Out', 'Swiggy / Zomato', 'Milk & Dairy'],
  },
  {
    id: 'transport',
    label: 'Transport',
    emoji: '🚗',
    defaultPct: 8,
    color: 'bg-sky-500',
    subcategories: ['Petrol / CNG', 'Metro / Bus', 'Cab (Ola / Uber)', 'Vehicle EMI'],
  },
  {
    id: 'health',
    label: 'Health & Insurance',
    emoji: '🏥',
    defaultPct: 5,
    color: 'bg-red-500',
    subcategories: ['Health Insurance', 'Medicines', 'Doctor Visits', 'Gym / Fitness'],
  },
  {
    id: 'education',
    label: 'Education & Upskilling',
    emoji: '📚',
    defaultPct: 5,
    color: 'bg-amber-500',
    subcategories: ['Kids School Fees', 'Online Courses', 'Books & Stationery', 'Tuition'],
  },
  {
    id: 'savings',
    label: 'Savings & Investments',
    emoji: '💰',
    defaultPct: 20,
    color: 'bg-teal-500',
    subcategories: ['PPF / NPS', 'Mutual Funds SIP', 'FD / RD', 'Emergency Fund'],
  },
  {
    id: 'entertainment',
    label: 'Entertainment & Leisure',
    emoji: '🎬',
    defaultPct: 5,
    color: 'bg-pink-500',
    subcategories: ['OTT Subscriptions', 'Movies & Events', 'Hobbies', 'Weekends / Travel'],
  },
  {
    id: 'personal',
    label: 'Personal & Family',
    emoji: '👨‍👩‍👧',
    defaultPct: 5,
    color: 'bg-orange-500',
    subcategories: ['Clothing & Shopping', 'Gifts & Festivals', 'Personal Care', 'Mobile / Internet'],
  },
  {
    id: 'emi',
    label: 'Loans & EMIs',
    emoji: '🏦',
    defaultPct: 7,
    color: 'bg-indigo-500',
    subcategories: ['Home Loan EMI', 'Car Loan EMI', 'Personal Loan', 'Credit Card Bills'],
  },
]

const SALARY_SLABS = [
  { label: 'Entry Level (< ₹3L / yr)', value: 25000 },
  { label: 'Junior (₹3L – ₹6L / yr)', value: 40000 },
  { label: 'Mid-Level (₹6L – ₹12L / yr)', value: 80000 },
  { label: 'Senior (₹12L – ₹20L / yr)', value: 135000 },
  { label: 'Lead / Manager (₹20L+ / yr)', value: 200000 },
]

function calcTDS(monthly: number): number {
  const annual = monthly * 12
  let tax = 0
  if (annual <= 300000) tax = 0
  else if (annual <= 600000) tax = (annual - 300000) * 0.05
  else if (annual <= 900000) tax = 15000 + (annual - 600000) * 0.1
  else if (annual <= 1200000) tax = 45000 + (annual - 900000) * 0.15
  else if (annual <= 1500000) tax = 90000 + (annual - 1200000) * 0.2
  else tax = 150000 + (annual - 1500000) * 0.3
  const cess = tax * 0.04
  return Math.round((tax + cess) / 12)
}

export default function BudgetPlanner() {
  const [grossSalary, setGrossSalary] = useState(80000)
  const [salaryInput, setSalaryInput] = useState('80000')
  const [allocations, setAllocations] = useState<Record<string, number>>(
    Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaultPct])),
  )
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showTax, setShowTax] = useState(true)

  const tds = showTax ? calcTDS(grossSalary) : 0
  const pf = showTax ? Math.round(grossSalary * 0.12) : 0
  const netSalary = grossSalary - tds - pf

  const totalPct = useMemo(
    () => Object.values(allocations).reduce((a, b) => a + b, 0),
    [allocations],
  )

  const allocated = useMemo(
    () =>
      Object.fromEntries(
        CATEGORIES.map((c) => [c.id, Math.round((netSalary * allocations[c.id]) / 100)]),
      ),
    [netSalary, allocations],
  )

  const totalAllocated = Object.values(allocated).reduce((a, b) => a + b, 0)
  const remaining = netSalary - totalAllocated

  const handleSliderChange = (id: string, value: number) => {
    setAllocations((prev) => ({ ...prev, [id]: value }))
  }

  const handleSalaryChange = (raw: string) => {
    setSalaryInput(raw)
    const n = parseInt(raw.replace(/,/g, ''), 10)
    if (!isNaN(n) && n > 0) setGrossSalary(n)
  }

  const resetDefaults = () => {
    setAllocations(Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaultPct])))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-4 py-1.5 text-emerald-400 text-sm font-medium mb-4">
            🇮🇳 Indian Rupee Budget Planner
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Monthly Budget Planner
          </h1>
          <p className="text-slate-400 mt-2">Plan your monthly expenses based on your take-home salary</p>
        </div>

        {/* Salary Input Card */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 mb-6 backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">💼 Your Monthly Salary</h2>

          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Gross Monthly Salary (₹)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                <input
                  type="text"
                  value={salaryInput}
                  onChange={(e) => handleSalaryChange(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-600 rounded-xl pl-8 pr-4 py-3 text-white text-lg font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="80000"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Quick Select</label>
              <select
                onChange={(e) => {
                  const v = parseInt(e.target.value)
                  if (v) { setGrossSalary(v); setSalaryInput(String(v)) }
                }}
                className="w-full bg-slate-900/80 border border-slate-600 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">Choose a range...</option>
                {SALARY_SLABS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <button
              onClick={() => setShowTax(!showTax)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showTax ? 'bg-emerald-500' : 'bg-slate-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showTax ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-sm text-slate-300">
              Deduct TDS & PF (New Tax Regime)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-900/60 rounded-xl p-3 text-center border border-slate-700/50">
              <div className="text-xs text-slate-500 mb-1">Gross Salary</div>
              <div className="font-bold text-white">{formatINRCompact(grossSalary)}</div>
            </div>
            <div className="bg-red-950/40 rounded-xl p-3 text-center border border-red-900/40">
              <div className="text-xs text-slate-500 mb-1">TDS + PF</div>
              <div className="font-bold text-red-400">−{formatINRCompact(tds + pf)}</div>
            </div>
            <div className="bg-emerald-950/40 rounded-xl p-3 text-center border border-emerald-900/40">
              <div className="text-xs text-slate-500 mb-1">Take-Home</div>
              <div className="font-bold text-emerald-400">{formatINRCompact(netSalary)}</div>
            </div>
          </div>
        </div>

        {/* Budget Allocation */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 mb-6 backdrop-blur">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-200">📊 Budget Allocation</h2>
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium ${totalPct > 100 ? 'text-red-400' : totalPct === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {totalPct}% used
              </span>
              <button
                onClick={resetDefaults}
                className="text-xs text-slate-400 hover:text-white border border-slate-600 hover:border-slate-400 rounded-lg px-3 py-1.5 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Progress bar for total */}
          <div className="mb-6">
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden flex gap-0.5">
              {CATEGORIES.map((c) => (
                <div
                  key={c.id}
                  className={`${c.color} h-full transition-all`}
                  style={{ width: `${Math.min(allocations[c.id], 100)}%` }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="bg-slate-900/50 rounded-xl overflow-hidden border border-slate-700/40">
                <button
                  className="w-full flex items-center gap-3 p-4 hover:bg-slate-700/30 transition-colors text-left"
                  onClick={() => setExpanded(expanded === cat.id ? null : cat.id)}
                >
                  <span className="text-xl w-8 text-center">{cat.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-slate-200">{cat.label}</span>
                      <span className="text-sm font-bold text-white ml-2 shrink-0">{formatINR(allocated[cat.id])}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`${cat.color} h-full rounded-full transition-all`}
                          style={{ width: `${Math.min(allocations[cat.id], 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400 w-10 text-right">{allocations[cat.id]}%</span>
                    </div>
                  </div>
                  <span className="text-slate-500 text-xs ml-1">{expanded === cat.id ? '▲' : '▼'}</span>
                </button>

                {expanded === cat.id && (
                  <div className="px-4 pb-4 border-t border-slate-700/40 pt-4">
                    <div className="mb-3">
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={1}
                        value={allocations[cat.id]}
                        onChange={(e) => handleSliderChange(cat.id, parseInt(e.target.value))}
                        className="w-full accent-emerald-500"
                      />
                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                        <span>0%</span>
                        <span className="text-emerald-400 font-medium">{allocations[cat.id]}% = {formatINR(allocated[cat.id])}</span>
                        <span>50%</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mt-3">
                      {cat.subcategories.map((sub) => (
                        <div key={sub} className="flex items-center gap-1.5 text-xs text-slate-400">
                          <span className={`w-1.5 h-1.5 rounded-full ${cat.color} shrink-0`} />
                          {sub}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-200 mb-5">📋 Monthly Summary</h2>

          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 rounded-full ${cat.color} shrink-0`} />
                <span className="text-sm text-slate-400 flex-1 truncate">{cat.label}</span>
                <span className="text-sm font-medium text-white">{formatINR(allocated[cat.id])}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-700 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Take-Home Salary</span>
              <span className="text-white font-medium">{formatINR(netSalary)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Total Budgeted</span>
              <span className="text-white font-medium">{formatINR(totalAllocated)}</span>
            </div>
            <div className={`flex justify-between text-sm font-bold rounded-xl px-4 py-3 mt-2 ${
              remaining >= 0
                ? 'bg-emerald-900/40 border border-emerald-700/40'
                : 'bg-red-900/40 border border-red-700/40'
            }`}>
              <span className={remaining >= 0 ? 'text-emerald-300' : 'text-red-300'}>
                {remaining >= 0 ? '✅ Unallocated / Buffer' : '⚠️ Over Budget by'}
              </span>
              <span className={remaining >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {formatINR(Math.abs(remaining))}
              </span>
            </div>
          </div>

          {totalPct > 100 && (
            <div className="mt-4 bg-red-950/40 border border-red-800/50 rounded-xl px-4 py-3 text-sm text-red-300">
              ⚠️ Your allocations exceed 100%. Consider reducing some categories to balance your budget.
            </div>
          )}

          {remaining > 0 && totalPct <= 100 && (
            <div className="mt-4 bg-emerald-950/40 border border-emerald-800/50 rounded-xl px-4 py-3 text-sm text-emerald-300">
              💡 You have {formatINR(remaining)} unallocated. Consider moving it to Savings &amp; Investments!
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          Tax calculated under New Tax Regime (FY 2024-25). PF @ 12% of basic. Figures are estimates.
        </p>
      </div>
    </div>
  )
}
