import { useMemo, useState } from 'react'
import { ShieldCheck, Search, Mail, CalendarDays, ReceiptText, Users } from 'lucide-react'
import { useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { currency, shortDate, fullDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassInput } from '../components/ui/Glass.jsx'
import { Reveal } from '../components/ui/interactions.jsx'

const iso = (daysAgo) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(11, 0, 0, 0)
  return d.toISOString()
}

const MOCK_USERS = [
  {
    id: 'admin-u2', name: 'Priya Verma', email: 'priya.verma@atlas.money', joined: '2025-09-03',
    expenses: [
      { id: 'e21', category: 'Food', description: 'Grocery run', method: 'Google Pay', date: iso(1), amount: 1840 },
      { id: 'e22', category: 'Transport', description: 'Metro pass', method: 'Bank', date: iso(3), amount: 1100 },
      { id: 'e23', category: 'Shopping', description: 'Winter jacket', method: 'Bank', date: iso(5), amount: 3499 },
      { id: 'e24', category: 'Bills', description: 'Broadband', method: 'PhonePe', date: iso(8), amount: 799 },
    ],
  },
  {
    id: 'admin-u3', name: 'Rahul Sharma', email: 'rahul.sharma@atlas.money', joined: '2025-11-12',
    expenses: [
      { id: 'e31', category: 'Entertainment', description: 'Concert tickets', method: 'Bank', date: iso(2), amount: 2400 },
      { id: 'e32', category: 'Food', description: 'Dinner out', method: 'Cash', date: iso(4), amount: 960 },
      { id: 'e33', category: 'Health', description: 'Gym membership', method: 'Google Pay', date: iso(9), amount: 1500 },
    ],
  },
  {
    id: 'admin-u4', name: 'Anita Nair', email: 'anita.nair@atlas.money', joined: '2024-06-21',
    expenses: [
      { id: 'e41', category: 'Bills', description: 'Electricity', method: 'PhonePe', date: iso(1), amount: 2050 },
      { id: 'e42', category: 'Education', description: 'Online course', method: 'Bank', date: iso(6), amount: 4999 },
      { id: 'e43', category: 'Transport', description: 'Cab to airport', method: 'Paytm', date: iso(7), amount: 640 },
      { id: 'e44', category: 'Food', description: 'Cafe', method: 'Cash', date: iso(10), amount: 320 },
      { id: 'e45', category: 'Gifts', description: 'Birthday gift', method: 'Google Pay', date: iso(12), amount: 1800 },
    ],
  },
  {
    id: 'admin-u5', name: 'Aman Gupta', email: 'aman.gupta@atlas.money', joined: '2025-02-15',
    expenses: [
      { id: 'e51', category: 'Shopping', description: 'Headphones', method: 'Bank', date: iso(3), amount: 5999 },
      { id: 'e52', category: 'Food', description: 'Team lunch', method: 'Bank', date: iso(11), amount: 2200 },
    ],
  },
]

const sum = (rows) => rows.reduce((t, r) => t + Number(r.amount || 0), 0)

export default function AdminDashboard() {
  const state = useSelector(selectAppState, shallowEqual)

  const users = useMemo(() => {
    const me = {
      id: state.user?.id || 'me',
      name: state.user?.fullName || state.user?.name || 'You',
      email: state.user?.email || '—',
      joined: state.user?.joined,
      expenses: state.transactions
        .filter((t) => t.type === 'expense')
        .map((t) => ({
          id: t.id,
          category: t.category,
          description: t.description,
          method: t.method,
          date: t.date,
          amount: Number(t.amount),
        })),
    }
    return [me, ...MOCK_USERS]
  }, [state.user, state.transactions])

  const [q, setQ] = useState('')
  const [selectedId, setSelectedId] = useState(users[0]?.id)

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return users
    return users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle))
  }, [users, q])

  const selected = users.find((u) => u.id === selectedId) || users[0]
  const totalAll = useMemo(() => users.reduce((t, u) => t + sum(u.expenses), 0), [users])

  return (
    <div className="space-y-6">
      <PageHeader title="Admin" subtitle={`${users.length} users · ${currency(totalAll)} in total expenses`} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_1fr]">
        <div className="space-y-3">
          <div className="relative">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <GlassInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="pl-11" />
          </div>

          <div className="space-y-2">
            {visible.map((u, i) => {
              const active = u.id === selected?.id
              return (
                <Reveal key={u.id} delay={Math.min(i * 0.03, 0.24)}>
                  <button
                    onClick={() => setSelectedId(u.id)}
                    className="tile tile-hover flex w-full items-center gap-3 p-3.5 text-left"
                    style={active ? { borderColor: 'var(--text-soft)', background: 'var(--inset)' } : undefined}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--inset)] text-base font-bold text-[var(--text-muted)]">
                      {u.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-tight">{u.name}</p>
                      <p className="truncate text-xs text-muted">{u.email}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums">{currency(sum(u.expenses))}</p>
                      <p className="text-[11px] text-muted">{u.expenses.length} txns</p>
                    </div>
                  </button>
                </Reveal>
              )
            })}

            {visible.length === 0 && (
              <div className="tile flex flex-col items-center gap-2 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]"><Users size={22} /></span>
                <p className="text-sm text-muted">No users match “{q}”.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {selected && (
            <>
              <div className="tile p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--inset)] text-xl font-bold text-[var(--text-muted)]">
                    {selected.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold leading-tight">{selected.name}</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-muted"><Mail size={14} className="shrink-0" /> <span className="truncate">{selected.email}</span></p>
                    {selected.joined && (
                      <p className="mt-0.5 flex items-center gap-2 text-sm text-muted"><CalendarDays size={14} className="shrink-0" /> Joined {fullDate(selected.joined)}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">Total expenses</p>
                    <p className="text-2xl font-bold tabular-nums">{currency(sum(selected.expenses))}</p>
                    <p className="text-xs text-muted">{selected.expenses.length} transactions</p>
                  </div>
                </div>
              </div>

              {selected.expenses.length > 0 ? (
                <div className="tile overflow-hidden p-0">
                  <div className="divide-y divide-[var(--border)]">
                    {selected.expenses.map((e) => (
                      <div key={e.id} className="flex items-center gap-3 px-4 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
                          <ReceiptText size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{e.description}</p>
                          <p className="truncate text-xs text-muted">{e.category} · {e.method} · {shortDate(e.date)}</p>
                        </div>
                        <p className="shrink-0 text-sm font-bold tabular-nums">{currency(e.amount)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="tile flex flex-col items-center gap-2 py-12 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]"><ReceiptText size={24} /></span>
                  <p className="font-semibold">No expenses yet</p>
                  <p className="text-sm text-muted">{selected.name} hasn’t recorded any expenses.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
