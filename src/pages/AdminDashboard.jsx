import { useEffect, useMemo, useState } from 'react'
import { Search, Mail, CalendarDays, ReceiptText, Users, AlertTriangle } from 'lucide-react'
import { currency, shortDate, fullDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassInput } from '../components/ui/Glass.jsx'
import { Reveal } from '../components/ui/interactions.jsx'
import { errMessage } from '../lib/api.js'
import { loadAdminUsers, sumAmounts as sum } from '../lib/adminApi.js'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    loadAdminUsers()
      .then(setUsers)
      .catch((err) => setError(errMessage(err, 'Could not load users.')))
      .finally(() => setLoading(false))
  }, [])

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return users
    return users.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(needle))
  }, [users, q])

  const selected = users.find((user) => user.id === selectedId) || users[0]
  const totalAll = useMemo(() => users.reduce((total, user) => total + sum(user.expenses), 0), [users])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        subtitle={loading ? 'Loading users…' : `${users.length} users · ${currency(totalAll)} in total expenses`}
      />

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_1fr]">
        <div className="space-y-3">
          <div className="relative">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <GlassInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="pl-11" />
          </div>

          <div className="space-y-2">
            {visible.map((user, index) => {
              const active = user.id === selected?.id
              return (
                <Reveal key={user.id} delay={Math.min(index * 0.03, 0.24)}>
                  <button
                    onClick={() => setSelectedId(user.id)}
                    className="tile tile-hover flex w-full items-center gap-3 p-3.5 text-left"
                    style={active ? { borderColor: 'var(--text-soft)', background: 'var(--inset)' } : undefined}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--inset)] text-base font-bold text-[var(--text-muted)]">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-tight">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums">{currency(sum(user.expenses))}</p>
                      <p className="text-[11px] text-muted">{user.expenses.length} txns</p>
                    </div>
                  </button>
                </Reveal>
              )
            })}

            {visible.length === 0 && !loading && (
              <div className="tile flex flex-col items-center gap-2 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]"><Users size={22} /></span>
                <p className="text-sm text-muted">{q ? `No users match “${q}”.` : 'No users yet.'}</p>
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
                    {selected.expenses.map((expense) => (
                      <div key={expense.id} className="flex items-center gap-3 px-4 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
                          <ReceiptText size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{expense.description}</p>
                          <p className="truncate text-xs text-muted">{expense.category} · {expense.method} · {shortDate(expense.date)}</p>
                        </div>
                        <p className="shrink-0 text-sm font-bold tabular-nums">{currency(expense.amount)}</p>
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
