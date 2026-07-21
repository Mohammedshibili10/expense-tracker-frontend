import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { monthIncome, monthSpend } from '../lib/insights.js'
import { totals, last6Months } from '../lib/derive.js'
import { currency, shortDate, monthKey } from '../lib/format.js'
import { errMessage } from '../lib/api.js'
import { loadSharedData } from '../lib/sharedData.js'
import Icon from '../components/ui/Icon.jsx'

const pctChange = (a, b) => (b ? Math.round(((a - b) / Math.abs(b)) * 100) : a > 0 ? 100 : 0)

function SectionCard({ label, value, deltaPct, footSub }) {
  const up = deltaPct >= 0
  const Arrow = up ? TrendingUp : TrendingDown
  return (
    <div className="tile flex flex-col gap-2 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-muted">{label}</p>
        <span className="tnum inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-0.5 text-xs font-medium">
          <Arrow size={12} /> {up ? '+' : ''}{deltaPct}%
        </span>
      </div>
      <p className="font-num tnum text-3xl font-semibold tracking-tight sm:text-[32px]">{value}</p>
      <div className="mt-1 space-y-0.5">
        <p className="flex items-center gap-1.5 text-sm font-medium">
          {up ? 'Trending up this month' : 'Trending down this month'} <Arrow size={15} />
        </p>
        <p className="text-sm text-muted">{footSub}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const tx = state.transactions
  const dark = state.theme === 'dark'
  const [months, setMonths] = useState(6)
  const [error, setError] = useState('')

 
  useEffect(() => {
    loadSharedData(dispatch).catch((err) => {
      setError(errMessage(err, 'Could not load your dashboard.'))
    })
  }, [dispatch])

  const { balance } = useMemo(() => totals(tx), [tx])
  const { thisKey, prevKey } = useMemo(() => {
    const d = new Date()
    return { thisKey: monthKey(d.toISOString()), prevKey: monthKey(new Date(d.getFullYear(), d.getMonth() - 1, 1).toISOString()) }
  }, [])
  const incNow = monthIncome(tx, thisKey)
  const incPrev = monthIncome(tx, prevKey)
  const spNow = monthSpend(tx, thisKey)
  const spPrev = monthSpend(tx, prevKey)
  const netNow = incNow - spNow
  const netPrev = incPrev - spPrev
  const rateNow = incNow ? Math.round((netNow / incNow) * 100) : 0
  const ratePrev = incPrev ? Math.round((netPrev / incPrev) * 100) : 0

  const trend = useMemo(() => last6Months(tx), [tx])
  const series = months === 3 ? trend.slice(-3) : trend

  const cat = (name) => state.categories.find((c) => c.name === name)
  const recent = tx.slice(0, 8)

  const gStrong = dark ? '#d4d4d8' : '#3f3f46'
  const gSoft = dark ? '#52525b' : '#a1a1aa'

  return (
    <div className="space-y-4 sm:space-y-5">
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SectionCard label="Total Balance" value={currency(balance)} deltaPct={pctChange(netNow, netPrev)} footSub="Net position vs last month" />
        <SectionCard label="Income (this month)" value={currency(incNow)} deltaPct={pctChange(incNow, incPrev)} footSub="Income for the current period" />
        <SectionCard label="Spending (this month)" value={currency(spNow)} deltaPct={pctChange(spNow, spPrev)} footSub="Spending for the current period" />
        <SectionCard label="Savings Rate" value={`${rateNow}%`} deltaPct={rateNow - ratePrev} footSub="Share of income kept this month" />
      </div>

      <div className="tile p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight">Cashflow Overview</h3>
            <p className="text-sm text-muted">Income vs spending · last {months} months</p>
          </div>
          <div className="inline-flex rounded-md border border-[var(--border)] p-0.5">
            {[6, 3].map((m) => (
              <button
                key={m}
                onClick={() => setMonths(m)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition ${months === m ? 'bg-[var(--inset)] text-[var(--text)]' : 'text-muted hover:text-[var(--text)]'}`}
              >
                {m} months
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gStrong} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={gStrong} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gSoft} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={gSoft} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
              <Tooltip
                cursor={{ stroke: 'var(--border-strong)' }}
                contentStyle={{ background: 'var(--card-2)', border: '1px solid var(--border)', borderRadius: 8, boxShadow: 'var(--shadow-lift)', color: 'var(--text)', fontSize: 12 }}
                formatter={(v, n) => [currency(v), n === 'income' ? 'Income' : 'Spending']}
              />
              <Area type="natural" dataKey="income" stroke={gSoft} strokeWidth={1.8} fill="url(#gInc)" />
              <Area type="natural" dataKey="expense" stroke={gStrong} strokeWidth={1.8} fill="url(#gExp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="tile overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight">Recent transactions</h3>
            <p className="text-sm text-muted">Latest activity across your accounts</p>
          </div>
          <Link to="/transactions" className="link-underline text-sm font-medium text-[var(--accent-strong)]">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-muted">
                <th className="whitespace-nowrap px-5 py-3 font-medium">Description</th>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Category</th>
                <th className="hidden whitespace-nowrap px-5 py-3 font-medium sm:table-cell">Method</th>
                <th className="hidden whitespace-nowrap px-5 py-3 font-medium sm:table-cell">Date</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((t) => {
                const c = cat(t.category)
                const inc = t.type === 'income'
                return (
                  <tr key={t.id} className="border-b border-[var(--border)] transition last:border-0 hover:bg-[var(--inset)]">
                    <td className="px-5 py-3 font-medium">{t.description}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-2 whitespace-nowrap text-muted">
                        <Icon name={c?.icon || 'Shapes'} size={14} /> {t.category}
                      </span>
                    </td>
                    <td className="hidden whitespace-nowrap px-5 py-3 text-muted sm:table-cell">{t.method}</td>
                    <td className="hidden whitespace-nowrap px-5 py-3 text-muted sm:table-cell">{shortDate(t.date)}</td>
                    <td className="font-num tnum whitespace-nowrap px-5 py-3 text-right font-semibold">
                      {inc ? '+' : '−'}{currency(t.amount)}
                    </td>
                  </tr>
                )
              })}
              {recent.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
