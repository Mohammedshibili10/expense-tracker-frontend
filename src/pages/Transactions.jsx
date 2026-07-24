import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Search, Inbox, SlidersHorizontal, X, Plus,
  ChevronLeft, ChevronRight, CalendarDays,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useSelector, shallowEqual, useDispatch } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { currency } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassSelect } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import TransactionRow from '../components/TransactionRow.jsx'
import AddTransactionForm from '../components/AddTransactionForm.jsx'
import { fetchTransactionsFailure, fetchTransactionsStart, fetchTransactionsSuccess, deleteTransaction } from '../redux/slices/transactionsSlice.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import { fetchCategoriesSuccess } from '../redux/slices/categoriesSlice.js'
import { useConfirm } from '../components/ui/confirm.jsx'

const dayKey = (d) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
const todayKey = () => dayKey(new Date())

const toUi = (transaction) => ({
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
const labelFor = (key) => {
  if (key === todayKey()) return 'Today'
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
}
export default function Transactions() {
  const state = useSelector(selectAppState, shallowEqual)
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [typeFilter, setTypeFilter] = useState('all')
  const [catFilter, setCatFilter] = useState('all')
  const [selectedDate, setSelectedDate] = useState(todayKey())
  const [showFilters, setShowFilters] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const categories = state.categories
  const activeFilters = (typeFilter !== 'all' ? 1 : 0) + (catFilter !== 'all' ? 1 : 0)
  const clearFilters = () => { setTypeFilter('all'); setCatFilter('all') }

  const handleDeleteTransaction = async (transaction) => {
    if (!(await confirm({ title: 'Delete transaction?', message: `“${transaction.description || transaction.category}” will be permanently removed.` }))) return
    try {
      await axios.delete(`${API_BASE}/transactions/${transaction.id}`, { withCredentials: true })
      dispatch(deleteTransaction(transaction.id))
    } catch (error) {
      dispatch(fetchTransactionsFailure(errMessage(error, 'Could not delete this transaction.')))
    }
  }

  const shiftDay = (delta) => {
    const [y, m, d] = selectedDate.split('-').map(Number)
    setSelectedDate(dayKey(new Date(y, m - 1, d + delta)))
  }

  const searching = query.trim().length > 0

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.transactions
      .filter((t) => {
        if (!q && dayKey(t.date) !== selectedDate) return false
        if (typeFilter !== 'all' && t.type !== typeFilter) return false
        if (catFilter !== 'all' && t.category !== catFilter) return false
        if (q && !(`${t.description} ${t.category} ${t.method}`.toLowerCase().includes(q))) return false
        return true
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [state.transactions, query, typeFilter, catFilter, selectedDate])

  const usedCats = useMemo(
    () => Array.from(new Set(state.transactions.map((t) => t.category))),
    [state.transactions]
  )
  const dayNet = useMemo(
    () => list.reduce((a, t) => a + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0),
    [list]
  )

  const isToday = selectedDate === todayKey()

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const loadTransactions = async () => {
      dispatch(fetchTransactionsStart())

      try {
        const [transactionsResponse, categoriesResponse] = await Promise.all([
          axios.get(`${API_BASE}/transactions`, authConfig),
          axios.get(`${API_BASE}/categories`, authConfig),
        ])

        dispatch(fetchTransactionsSuccess(transactionsResponse.data.transactions.map(toUi)))
        dispatch(fetchCategoriesSuccess(categoriesResponse.data.categories.map(categoryToUi)))
      } catch (error) {
        dispatch(fetchTransactionsFailure(errMessage(error, 'Could not load your transactions.')))
      }
    }
    loadTransactions()
  }, [dispatch])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Transactions"
        subtitle={searching
          ? `Search “${query.trim()}” · ${list.length} match${list.length === 1 ? '' : 'es'} across all dates`
          : `${labelFor(selectedDate)} · ${list.length} shown`}
      >
        <button
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Plus size={16} /> Add
        </button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => shiftDay(-1)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-muted transition hover:text-[var(--text)]" aria-label="Previous day">
          <ChevronLeft size={18} />
        </button>
        <div className="relative">
          <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || todayKey())}
            className="glass-input rounded-lg py-2.5 pl-9 pr-3 text-sm font-medium"
          />
        </div>
        <button onClick={() => shiftDay(1)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-muted transition hover:text-[var(--text)]" aria-label="Next day">
          <ChevronRight size={18} />
        </button>
        {!isToday && (
          <button onClick={() => setSelectedDate(todayKey())} className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
            Today
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search description, category or method…"
              className="glass-input w-full rounded-lg py-2.5 pl-10 pr-3 text-sm"
            />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${showFilters || activeFilters ? 'border-[var(--border-strong)] bg-[var(--inset)] text-[var(--text)]' : 'border-[var(--border)] bg-[var(--card)] text-muted hover:text-[var(--text)]'}`}
          >
            <SlidersHorizontal size={15} /> Filters
            {activeFilters > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-bold text-white">{activeFilters}</span>
            )}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              key="filters"
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted">Type</span>
                  <div className="inline-flex rounded-lg border border-[var(--border)] p-0.5">
                    {['all', 'expense', 'income'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTypeFilter(t)}
                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${typeFilter === t ? 'bg-[var(--inset)] text-[var(--text)]' : 'text-muted hover:text-[var(--text)]'}`}
                      >
                        {t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted">Category</span>
                  <GlassSelect value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="rounded-lg sm:w-48">
                    <option value="all">All categories</option>
                    {usedCats.map((c) => <option key={c} value={c}>{c}</option>)}
                  </GlassSelect>
                </div>
                {activeFilters > 0 && (
                  <button onClick={clearFilters} className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted transition hover:text-[var(--text)] sm:ml-auto">
                    <X size={14} /> Clear filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {list.length > 0 ? (
        <div className="tile overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
            <p className="font-display text-sm font-semibold tracking-tight">{labelFor(selectedDate)}</p>
            <p className="font-num tnum text-xs text-muted">
              {list.length} item{list.length !== 1 ? 's' : ''} · {dayNet >= 0 ? '+' : '−'}{currency(Math.abs(dayNet))}
            </p>
          </div>
          <div className="space-y-0.5 p-2">
            <AnimatePresence initial={false}>
              {list.map((t) => (
                <TransactionRow
                  key={t.id}
                  tx={t}
                  category={categories.find((c) => c.name === t.category)}
                  categories={categories}
                  onDelete={() => handleDeleteTransaction(t)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="tile flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--inset)] text-[var(--text-soft)]">
            <Inbox size={26} />
          </span>
          <div>
            <p className="font-display text-base font-semibold tracking-tight">No transactions on {labelFor(selectedDate)}</p>
            <p className="mt-1 text-sm text-muted">Pick another date, or add one for this day.</p>
          </div>
          <button onClick={() => setAddOpen(true)} className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
            <Plus size={16} /> Add transaction
          </button>
        </div>
      )}

      <Panel open={addOpen} onClose={() => setAddOpen(false)} title="Add Transaction" subtitle="Manual entry">
        <AddTransactionForm onDone={() => setAddOpen(false)} />
      </Panel>
    </div>
  )
}
