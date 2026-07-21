import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, ReceiptText, Wallet, ShieldCheck, AlertTriangle } from 'lucide-react'
import { currency, fullDate } from '../lib/format.js'
import { errMessage } from '../lib/api.js'
import { loadAdminUsers, sumAmounts } from '../lib/adminApi.js'
import PageHeader from '../components/PageHeader.jsx'
import { Reveal } from '../components/ui/interactions.jsx'

function StatTile({ icon: Icon, label, value, sub }) {
  return (
    <div className="tile p-5">
      <div className="flex items-center gap-2 text-muted">
        <Icon size={15} />
        <p className="text-sm">{label}</p>
      </div>
      <p className="font-num tnum mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

export default function AdminOverview() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAdminUsers()
      .then(setUsers)
      .catch((err) => setError(errMessage(err, 'Could not load the overview.')))
      .finally(() => setLoading(false))
  }, [])

  const stats = useMemo(() => {
    const transactionCount = users.reduce((total, user) => total + user.expenses.length, 0)
    const spend = users.reduce((total, user) => total + sumAmounts(user.expenses), 0)
    return {
      transactionCount,
      spend,
      adminCount: users.filter((user) => user.role === 'admin').length,
      activeCount: users.filter((user) => user.expenses.length > 0).length,
    }
  }, [users])

  const topSpenders = useMemo(
    () => [...users]
      .map((user) => ({ ...user, total: sumAmounts(user.expenses) }))
      .filter((user) => user.total > 0)
      .sort((first, second) => second.total - first.total)
      .slice(0, 5),
    [users],
  )

  const newest = useMemo(
    () => [...users].sort((first, second) => new Date(second.joined) - new Date(first.joined)).slice(0, 5),
    [users],
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" subtitle={loading ? 'Loading…' : 'Activity across every account'} />

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={Users} label="Users" value={users.length} sub={`${stats.activeCount} with activity`} />
        <StatTile icon={Wallet} label="Total expenses" value={currency(stats.spend)} sub="Across all accounts" />
        <StatTile icon={ReceiptText} label="Transactions" value={stats.transactionCount} sub="Expense entries" />
        <StatTile icon={ShieldCheck} label="Administrators" value={stats.adminCount} sub="With admin access" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="tile overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight">Top spenders</h3>
              <p className="text-sm text-muted">By total recorded expenses</p>
            </div>
            <Link to="/admin/users" className="link-underline text-sm font-medium text-[var(--accent-strong)]">All users</Link>
          </div>

          {topSpenders.length > 0 ? (
            <div className="divide-y divide-[var(--border)]">
              {topSpenders.map((user, index) => (
                <Reveal key={user.id} delay={Math.min(index * 0.03, 0.2)}>
                  <div className="flex items-center gap-3 px-5 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-sm font-bold text-[var(--text-muted)]">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted">{user.expenses.length} transactions</p>
                    </div>
                    <p className="font-num tnum shrink-0 text-sm font-bold">{currency(user.total)}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">
              {loading ? 'Loading…' : 'No expenses recorded yet.'}
            </p>
          )}
        </div>

        <div className="tile overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <h3 className="font-display text-base font-semibold tracking-tight">Newest accounts</h3>
            <p className="text-sm text-muted">Most recent sign-ups</p>
          </div>

          {newest.length > 0 ? (
            <div className="divide-y divide-[var(--border)]">
              {newest.map((user) => (
                <div key={user.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-sm font-bold text-[var(--text-muted)]">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <p className="shrink-0 text-xs text-muted">{fullDate(user.joined)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">
              {loading ? 'Loading…' : 'No accounts yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
