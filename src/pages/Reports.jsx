import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, PiggyBank,
  Wallet, CreditCard, Receipt, Crown, Flame, CalendarDays, ChevronRight,
  SlidersHorizontal, ChevronUp, ChevronDown, RotateCcw, AlertTriangle,
} from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import { fetchTransactionsSuccess } from '../redux/slices/transactionsSlice.js'
import { fetchCategoriesSuccess } from '../redux/slices/categoriesSlice.js'
import { fetchBudgetsSuccess } from '../redux/slices/budgetsSlice.js'
import {
  totals, byCategoryBreakdown, byMethod, spentByCategory, monthsAvailable,
} from '../lib/derive.js'
import { currency, monthKey, monthLabel, shortDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import Icon from '../components/ui/Icon.jsx'
import { Field, GlassSelect } from '../components/ui/Glass.jsx'
import { Reveal } from '../components/ui/interactions.jsx'

const GREEN = '#64748b'
const RED = '#64748b'
const AMBER = '#64748b'

function Badge({ tone, children }) {
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold"
      style={{ background: `${tone}22`, color: tone }}
    >
      {children}
    </span>
  )
}

function Delta({ pct }) {
  const up = pct >= 0
  const Arrow = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className="tnum inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text)]">
      <Arrow size={12} strokeWidth={2.6} /> {up ? '+' : '−'}{Math.abs(pct)}%
    </span>
  )
}

function Bar({ pct, color }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[var(--inset)]">
      <div className="h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, pct))}%`, background: color }} />
    </div>
  )
}

function Kpi({ label, value, money = true, delta, goodUp = true, foot, accent }) {
  return (
    <div className="tile tile-hover p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">{label}</p>
        {delta !== undefined && <Delta pct={delta} goodUp={goodUp} />}
      </div>
      <p className="font-num tnum mt-2 text-2xl font-bold tracking-tight sm:text-[27px]" style={accent ? { color: accent } : undefined}>
        {money ? currency(value) : value}
      </p>
      {foot && <p className="mt-1 text-xs text-muted">{foot}</p>}
    </div>
  )
}

const pctChange = (now, prev) => {
  if (!prev) return now > 0 ? 100 : 0
  return Math.round(((now - prev) / prev) * 100)
}

const authConfig = { withCredentials: true }

const transactionToUi = (transaction) => ({
  ...transaction,
  category: transaction.categoryName,
  amount: Number(transaction.amount),
})

const categoryToUi = (category) => ({
  id: category.id,
  name: category.name,
  icon: category.icon,
  kind: category.kind,
  essential: category.isEssential,
})

const budgetToUi = (budget) => ({
  id: budget.id,
  name: budget.budgetname,
  category: budget.categoryName,
  limit: Number(budget.limit),
  period: budget.period,
})

export default function Reports() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const tx = state.transactions
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [transactionsResponse, categoriesResponse, budgetsResponse] = await Promise.all([
          axios.get(`${API_BASE}/transactions`, authConfig),
          axios.get(`${API_BASE}/categories`, authConfig),
          axios.get(`${API_BASE}/budgets`, authConfig),
        ])

        dispatch(fetchTransactionsSuccess(transactionsResponse.data.transactions.map(transactionToUi)))
        dispatch(fetchCategoriesSuccess(categoriesResponse.data.categories.map(categoryToUi)))
        dispatch(fetchBudgetsSuccess(budgetsResponse.data.budgets.map(budgetToUi)))
      } catch (error) {
        setLoadError(errMessage(error, 'Could not load your reports.'))
      }
    }
    load()
  }, [dispatch])

  const currentMonthKey = monthKey(new Date().toISOString())

  const [showFilters, setShowFilters] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey)
  const [selectedCategory, setSelectedCategory] = useState('all')

  const months = useMemo(() => {
    const set = new Set(monthsAvailable(tx))
    set.add(currentMonthKey)
    return Array.from(set).sort().reverse()
  }, [tx, currentMonthKey])

  const categoryOptions = useMemo(
    () => Array.from(new Set(tx.map((t) => t.category).filter(Boolean))).sort(),
    [tx]
  )

  const filtersActive = selectedCategory !== 'all' || selectedMonth !== currentMonthKey
  const resetFilters = () => { setSelectedCategory('all'); setSelectedMonth(currentMonthKey) }

  const thisKey = selectedMonth
  const prevKey = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number)
    return monthKey(new Date(y, m - 2, 1).toISOString())
  }, [selectedMonth])

  const scopedTx = useMemo(
    () => (selectedCategory === 'all' ? tx : tx.filter((t) => t.category === selectedCategory)),
    [tx, selectedCategory]
  )

  const thisTx = useMemo(() => scopedTx.filter((t) => monthKey(t.date) === thisKey), [scopedTx, thisKey])
  const prevTx = useMemo(() => scopedTx.filter((t) => monthKey(t.date) === prevKey), [scopedTx, prevKey])
  const cur = useMemo(() => totals(thisTx), [thisTx])
  const prev = useMemo(() => totals(prevTx), [prevTx])

  const savingsRate = cur.income ? Math.round(((cur.income - cur.expense) / cur.income) * 100) : 0
  const rate = savingsRate >= 20
    ? { tone: GREEN, label: 'Healthy', note: "You're saving well" }
    : savingsRate >= 8
      ? { tone: AMBER, label: 'Watch', note: 'Room to save more' }
      : { tone: RED, label: 'Low', note: 'Spending is high' }

  const cats = useMemo(() => byCategoryBreakdown(scopedTx, 'expense', thisKey), [scopedTx, thisKey])
  const catColor = () => '#64748b'
  const catIcon = (name) => state.categories.find((c) => c.name === name)?.icon || 'Shapes'
  const totalSpend = cats.reduce((a, b) => a + b.value, 0) || 1

  const topExpenses = useMemo(
    () => thisTx.filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 5),
    [thisTx]
  )
  const methods = useMemo(() => byMethod(scopedTx, thisKey), [scopedTx, thisKey])
  const recent = scopedTx.slice(0, 6)

  const budgets = state.budgets
    .filter((b) => selectedCategory === 'all' || b.category === selectedCategory)
    .map((b) => {
      const spent = spentByCategory(tx, b.category, thisKey)
      const usage = Math.round((spent / (b.limit || 1)) * 100)
      const st = usage > 100 ? RED : usage >= 75 ? AMBER : GREEN
      return { ...b, spent, usage, st }
    })

  const highlights = [
    { icon: Crown, tone: GREEN, label: 'Top category', value: cats[0]?.name || '—', sub: cats[0] ? currency(cats[0].value) : '' },
    { icon: Flame, tone: RED, label: 'Biggest expense', value: topExpenses[0]?.description || '—', sub: topExpenses[0] ? currency(topExpenses[0].amount) : '' },
    { icon: CreditCard, tone: AMBER, label: 'Most used method', value: methods[0]?.name || '—', sub: methods[0] ? currency(methods[0].value) : '' },
    { icon: Receipt, tone: '#64748b', label: 'Transactions', value: `${thisTx.length}`, sub: 'this month' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Everything important, at a glance.">
        {selectedCategory !== 'all' && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--inset)] px-3 py-2 text-sm font-semibold">
            <Icon name={catIcon(selectedCategory)} size={14} /> {selectedCategory}
          </span>
        )}
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm font-semibold">
          <CalendarDays size={15} className="text-[var(--accent-strong)]" />
          {monthLabel(thisKey)} <span className="text-soft">vs {monthLabel(prevKey)}</span>
        </span>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
          aria-expanded={showFilters}
        >
          <SlidersHorizontal size={15} className="text-[var(--accent-strong)]" />
          Filters
          {filtersActive && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
          {showFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </PageHeader>

      {loadError && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {loadError}
        </div>
      )}

      {showFilters && (
        <Reveal>
          <div className="tile p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 sm:items-end lg:grid-cols-[1fr_1fr_auto]">
              <Field label="Category">
                <GlassSelect value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  <option value="all">All categories</option>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </GlassSelect>
              </Field>
              <Field label="Month">
                <GlassSelect value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                  {months.map((m) => (
                    <option key={m} value={m}>{monthLabel(m)}</option>
                  ))}
                </GlassSelect>
              </Field>
              <button
                onClick={resetFilters}
                disabled={!filtersActive}
                className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-semibold text-muted transition hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={15} /> Reset
              </button>
            </div>
          </div>
        </Reveal>
      )}

      <Reveal delay={0.02}>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi label="Income" value={cur.income} delta={pctChange(cur.income, prev.income)} goodUp foot={`was ${currency(prev.income)}`} />
          <Kpi label="Spending" value={cur.expense} delta={pctChange(cur.expense, prev.expense)} goodUp={false} foot={`was ${currency(prev.expense)}`} />
          <Kpi label="Net Savings" value={cur.income - cur.expense} delta={pctChange(cur.income - cur.expense, prev.income - prev.expense)} goodUp accent={cur.income - cur.expense >= 0 ? GREEN : RED} foot="income − spending" />
          <div className="tile tile-hover p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Savings Rate</p>
              <Badge tone={rate.tone}>● {rate.label}</Badge>
            </div>
            <p className="font-num tnum mt-2 text-2xl font-bold sm:text-[27px]" style={{ color: rate.tone }}>{savingsRate}%</p>
            <div className="mt-2.5"><Bar pct={savingsRate} color={rate.tone} /></div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.06}>
        <div className="tile p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-[var(--accent-strong)]" />
            <h3 className="font-display text-xl font-semibold tracking-tight">This month vs last month</h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: 'Income', now: cur.income, was: prev.income, goodUp: true, icon: TrendingUp },
              { label: 'Spending', now: cur.expense, was: prev.expense, goodUp: false, icon: TrendingDown },
              { label: 'Savings', now: cur.income - cur.expense, was: prev.income - prev.expense, goodUp: true, icon: PiggyBank },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl bg-[var(--inset)] p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-muted">
                    <c.icon size={15} /> {c.label}
                  </span>
                  <Delta pct={pctChange(c.now, c.was)} goodUp={c.goodUp} />
                </div>
                <p className="font-num tnum text-2xl font-bold tracking-tight">{currency(c.now)}</p>
                <p className="mt-0.5 text-xs text-muted">Last month {currency(c.was)}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal delay={0.1}>
          <div className="tile h-full p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold tracking-tight">Budget status</h3>
              <Link to="/budget" className="link-underline text-sm font-semibold text-[var(--accent-strong)]">Manage</Link>
            </div>
            <div className="space-y-4">
              {budgets.map((b) => (
                <div key={b.id}>
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.st }} />
                    <span className="flex-1 truncate text-sm font-semibold">{b.name}</span>
                    <span className="font-num tnum text-sm text-muted">{currency(b.spent)} / {currency(b.limit)}</span>
                    <Badge tone={b.st}>{b.usage}%</Badge>
                  </div>
                  <Bar pct={b.usage} color={b.st} />
                </div>
              ))}
              {budgets.length === 0 && <p className="text-sm text-muted">No budgets set yet.</p>}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.14}>
          <div className="tile h-full p-5 sm:p-6">
            <h3 className="mb-4 font-display text-xl font-semibold tracking-tight">Monthly highlights</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {highlights.map((h) => (
                <div key={h.label} className="flex items-center gap-3 rounded-2xl bg-[var(--inset)] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${h.tone}22`, color: h.tone }}>
                    <h.icon size={18} strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <p className="eyebrow">{h.label}</p>
                    <p className="truncate font-semibold leading-tight">{h.value}</p>
                    {h.sub && <p className="font-num text-xs text-muted">{h.sub}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal delay={0.18}>
          <div className="tile h-full p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold tracking-tight">Where your money goes</h3>
              <span className="font-num tnum text-sm font-semibold text-muted">{currency(totalSpend)}</span>
            </div>
            <div className="space-y-3.5">
              {cats.slice(0, 6).map((c) => {
                const share = Math.round((c.value / totalSpend) * 100)
                return (
                  <div key={c.name}>
                    <div className="mb-1.5 flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: catColor(c.name) }}>
                        <Icon name={catIcon(c.name)} size={15} />
                      </span>
                      <span className="flex-1 truncate text-sm font-semibold">{c.name}</span>
                      <span className="font-num tnum text-sm font-semibold">{currency(c.value)}</span>
                      <Badge tone="#6b7280">{share}%</Badge>
                    </div>
                    <Bar pct={share} color={catColor(c.name)} />
                  </div>
                )
              })}
              {cats.length === 0 && <p className="text-sm text-muted">No spending this month.</p>}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.22}>
          <div className="tile h-full p-5 sm:p-6">
            <h3 className="mb-4 font-display text-xl font-semibold tracking-tight">Top expenses</h3>
            <div className="space-y-1.5">
              {topExpenses.map((t, i) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[var(--inset)]">
                  <span className="font-num w-5 text-center text-sm font-bold text-soft">{i + 1}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ background: catColor(t.category) }}>
                    <Icon name={catIcon(t.category)} size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold leading-tight">{t.description}</p>
                    <p className="text-xs text-muted">{t.category} · {shortDate(t.date)}</p>
                  </div>
                  <p className="font-num tnum font-bold" style={{ color: RED }}>−{currency(t.amount)}</p>
                </div>
              ))}
              {topExpenses.length === 0 && <p className="text-sm text-muted">No expenses this month.</p>}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.26}>
        <div className="tile p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold tracking-tight">Recent transactions</h3>
            <Link to="/transactions" className="flex items-center gap-1 text-sm font-semibold text-[var(--accent-strong)] link-underline">
              View all <ChevronRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {recent.map((t) => {
              const inc = t.type === 'income'
              return (
                <div key={t.id} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-[var(--inset)]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ background: catColor(t.category) }}>
                    <Icon name={catIcon(t.category)} size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-tight">{t.description}</p>
                    <p className="text-xs text-muted">{t.category} · {shortDate(t.date)}</p>
                  </div>
                  <p className="font-num tnum text-sm font-bold" style={{ color: inc ? GREEN : 'var(--text)' }}>
                    {inc ? '+' : '−'}{currency(t.amount)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </Reveal>
    </div>
  )
}
