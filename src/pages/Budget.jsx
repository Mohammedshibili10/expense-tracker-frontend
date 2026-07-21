import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Pencil, AlertTriangle, CheckCircle2, Wallet } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { spentByCategory } from '../lib/derive.js'
import { budgetSnapshot } from '../lib/insights.js'
import { currency, monthKey } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import {
  fetchBudgetsStart,
  fetchBudgetsSuccess,
  fetchBudgetsFailure,
  addBudget,
  updateBudget,
  deleteBudget,
} from '../redux/slices/budgetsSlice.js'
import { fetchCategoriesSuccess } from '../redux/slices/categoriesSlice.js'
import { fetchTransactionsSuccess } from '../redux/slices/transactionsSlice.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton, Field, GlassInput, GlassSelect } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'

const PERIODS = ['Weekly', 'Monthly', 'Custom']
const DEFAULT_COLOR = '#5B8DEF'

const emptyInput = { budgetname: '', categoryName: '', limit: '', period: '' }

const budgetToUi = (budget) => ({
  id: budget.id,
  name: budget.budgetname,
  category: budget.categoryName,
  limit: Number(budget.limit),
  period: budget.period,
  color: DEFAULT_COLOR,
})

const categoryToUi = (category) => ({
  id: category.id,
  name: category.name,
  icon: category.icon,
  kind: category.kind,
  essential: category.isEssential,
})

const transactionToUi = (transaction) => ({
  ...transaction,
  category: transaction.categoryName,
  amount: Number(transaction.amount),
})

export default function Budget() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error } = useSelector((state) => state.budgets)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [input, setInput] = useState(emptyInput)

  const thisMonth = monthKey(new Date().toISOString())
  const expenseCats = state.categories.filter((category) => category.kind === 'expense')

  const budgets = useMemo(
    () =>
      state.budgets.map((budget) => {
        const spent = spentByCategory(state.transactions, budget.category, thisMonth)
        const pct = Math.round((spent / budget.limit) * 100)
        const color = state.categories.find((category) => category.name === budget.category)?.color || budget.color
        return { ...budget, spent, pct, remaining: budget.limit - spent, color }
      }),
    [state.budgets, state.transactions, thisMonth, state.categories]
  )

  const totalLimit = budgets.reduce((sum, budget) => sum + budget.limit, 0)
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0)
  const snap = budgetSnapshot(state)

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchBudgetsStart())

      try {
        const [budgetsResponse, categoriesResponse, transactionsResponse] = await Promise.all([
          axios.get(`${API_BASE}/budgets`, authConfig),
          axios.get(`${API_BASE}/categories`, authConfig),
          axios.get(`${API_BASE}/transactions`, authConfig),
        ])

        dispatch(fetchBudgetsSuccess(budgetsResponse.data.budgets.map(budgetToUi)))
        dispatch(fetchCategoriesSuccess(categoriesResponse.data.categories.map(categoryToUi)))
        dispatch(fetchTransactionsSuccess(transactionsResponse.data.transactions.map(transactionToUi)))
      } catch (error) {
        dispatch(fetchBudgetsFailure(errMessage(error, 'Could not load your budgets.')))
      }
    }
    load()
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const openNew = () => { setEditing(null); setInput(emptyInput); dispatch(fetchBudgetsFailure('')); setOpen(true) }
  const openEdit = (budget) => {
    setEditing(budget.id)
    setInput({ budgetname: budget.name, categoryName: budget.category, limit: budget.limit, period: budget.period })
    dispatch(fetchBudgetsFailure(''))
    setOpen(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    if (!input.budgetname || !input.categoryName || !input.limit || !input.period) {
      dispatch(fetchBudgetsFailure('Please fill in every field.'))
      return
    }

    dispatch(fetchBudgetsStart())

    const payload = { ...input, limit: Number(input.limit) }

    try {
      const response = editing
        ? await axios.put(`${API_BASE}/budgets/${editing}`, payload, authConfig)
        : await axios.post(`${API_BASE}/budgets`, payload, authConfig)

      dispatch(editing ? updateBudget(budgetToUi(response.data.budget)) : addBudget(budgetToUi(response.data.budget)))
      setOpen(false)
    } catch (error) {
      dispatch(fetchBudgetsFailure(errMessage(error, 'Could not save the budget.')))
    }
  }

  const handleDelete = async (id) => {
    dispatch(fetchBudgetsStart())

    try {
      await axios.delete(`${API_BASE}/budgets/${id}`, authConfig)
      dispatch(deleteBudget(id))
    } catch (error) {
      dispatch(fetchBudgetsFailure(errMessage(error, 'Could not delete the budget.')))
    }
  }
  useEffect(()=>{
    const getCategory =async()=>{
      dispatch(fetchCategoriesStart())
       try {
        const response= await axios.get(`${API_BASE}/categories`,authConfig)
         dispatch(fetchCategoriesSuccess(response.data.categories.map(toUi)))
        
       } catch (error) {
        console.log(error)
        dispatch(fetchCategoriesFailure(errMessage(error, 'Could not save the categories.')))
       }

    }
getCategory()
  },[dispatch,])

  const statusOf = (pct) =>
    pct >= 100 ? { label: 'Over budget', tone: 'text-[var(--text)]', icon: AlertTriangle }
      : pct >= 80 ? { label: 'Almost there', tone: 'text-[var(--text)]', icon: AlertTriangle }
        : { label: 'On track', tone: 'text-[var(--text)]', icon: CheckCircle2 }

  return (
    <div className="space-y-6">
      <PageHeader title="Budget" subtitle="Set limits and stay on track">
        <GlassButton size="sm" variant="primary" onClick={openNew}>
          <Plus size={16} /> Create Budget
        </GlassButton>
      </PageHeader>

      {error && !open && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {snap.limit > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--inset)] p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--card)] text-[var(--text)]">
            {snap.level.key === 'ok' ? <CheckCircle2 size={22} /> : <AlertTriangle size={22} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[var(--text)]">{snap.level.label}</p>
            <p className="text-sm text-muted">{snap.message}</p>
          </div>
          <p className="font-num tnum hidden text-2xl font-bold text-[var(--text)] sm:block">{snap.usage}%</p>
        </div>
      )}

      <GlassCard hover={false} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Total budget utilisation · this month</p>
            <p className="text-2xl font-extrabold">{currency(totalSpent)} <span className="text-base font-medium text-muted">/ {currency(totalLimit)}</span></p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-extrabold text-gradient">{totalLimit ? Math.round((totalSpent / totalLimit) * 100) : 0}%</p>
            <p className="text-xs text-muted">used</p>
          </div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, totalLimit ? (totalSpent / totalLimit) * 100 : 0)}%` }} transition={{ duration: 1 }} className="h-full rounded-full bg-[var(--text-muted)]" />
        </div>
      </GlassCard>

      <div className="grid gap-4 sm:grid-cols-2">
        {budgets.map((budget, index) => {
          const status = statusOf(budget.pct)
          return (
            <motion.div key={budget.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <GlassCard className="group p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold leading-tight">{budget.name}</p>
                    <p className="text-xs text-muted">{budget.category} · {budget.period}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(budget)} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--text)] group-hover:opacity-100"><Pencil size={15} /></button>
                    <button onClick={() => handleDelete(budget.id)} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100"><Trash2 size={15} /></button>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <span className="text-xl font-extrabold">{currency(budget.spent)}</span>
                  <span className="text-sm text-muted">of {currency(budget.limit)}</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, budget.pct)}%` }} transition={{ duration: 0.9 }} className={`h-full rounded-full ${budget.pct >= 100 ? 'bg-[var(--text)]' : 'bg-[var(--text-muted)]'}`} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className={`flex items-center gap-1 font-semibold ${status.tone}`}><status.icon size={13} /> {status.label} · {budget.pct}%</span>
                  <span className="text-muted">{budget.remaining >= 0 ? `${currency(budget.remaining)} left` : `${currency(-budget.remaining)} over`}</span>
                </div>
              </GlassCard>
            </motion.div>
          )
        })}
        {budgets.length === 0 && (
          <GlassCard hover={false} className="col-span-full flex flex-col items-center gap-2 p-8 text-center">
            <Wallet size={26} className="text-muted" />
            <p className="text-sm text-muted">No budgets yet. Create your first one.</p>
          </GlassCard>
        )}
      </div>

      <Panel open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Budget' : 'Create Budget'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Budget name">
            <GlassInput name="budgetname" value={input.budgetname} onChange={handleChange} placeholder="e.g. Food & Dining" autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category">
              <GlassSelect name="categoryName" value={input.categoryName} onChange={handleChange}>
                <option value="">Select a category…</option>
                {expenseCats.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
              </GlassSelect>
            </Field>
            <Field label="Period">
              <GlassSelect name="period" value={input.period} onChange={handleChange}>
                <option value="">Select a period…</option>
                {PERIODS.map((period) => <option key={period}>{period}</option>)}
              </GlassSelect>
            </Field>
          </div>
          <Field label="Limit">
            <GlassInput type="number" name="limit" value={input.limit} onChange={handleChange} placeholder="0" />
          </Field>
          {error && (
            <p className="flex items-center gap-2 text-xs font-semibold text-rose-400">
              <AlertTriangle size={14} /> {error}
            </p>
          )}
          <GlassButton type="submit" variant="primary" size="lg" className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? 'Saving…' : editing ? 'Save changes' : 'Create Budget'}
          </GlassButton>
        </form>
      </Panel>
    </div>
  )
}
