import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, AlertTriangle } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import {
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
  addCategory,
  deleteCategory,
} from '../redux/slices/categoriesSlice.js'
import { spentByCategory } from '../lib/derive.js'
import { currency } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton, Field, GlassInput, Chip } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import Icon from '../components/ui/Icon.jsx'
import axios from 'axios'
import { API_BASE, errMessage } from '../lib/api.js'
import { fetchTransactionsSuccess } from '../redux/slices/transactionsSlice.js'

const ICON_CHOICES = ['UtensilsCrossed', 'Car', 'ShoppingBag', 'ReceiptText', 'Clapperboard', 'HeartPulse', 'GraduationCap', 'Gift', 'Wallet', 'TrendingUp', 'Coins', 'Plane', 'Home', 'Coffee', 'Dumbbell', 'Shapes']
const emptyCategory = { name: '', icon: '', isEssential: false }

const toUi = (category) => ({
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

export default function Categories() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error } = useSelector((rootState) => rootState.categories)
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('expense')
  const [input, setInput] = useState(emptyCategory)

  const list = state.categories.filter((category) => category.kind === kind)

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchCategoriesStart())

      try {
        const [categoriesResponse, transactionsResponse] = await Promise.all([
          axios.get(`${API_BASE}/categories`, authConfig),
          axios.get(`${API_BASE}/transactions`, authConfig),
        ])

        dispatch(fetchCategoriesSuccess(categoriesResponse.data.categories.map(toUi)))
        dispatch(fetchTransactionsSuccess(transactionsResponse.data.transactions.map(transactionToUi)))
      } catch (error) {
        dispatch(fetchCategoriesFailure(errMessage(error, 'Could not load your categories.')))
      }
    }
    load()
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return
    if (!input.name || !input.icon) return

    dispatch(fetchCategoriesStart())

    try {
      const response = await axios.post(
        `${API_BASE}/categories`,
        {
          name: input.name,
          icon: input.icon,
          kind,
          isEssential: input.isEssential,
        },
        authConfig,
      )

      dispatch(addCategory(toUi(response.data.category)))
      setInput(emptyCategory)
      setOpen(false)
    } catch (error) {
      dispatch(fetchCategoriesFailure(errMessage(error, 'Could not create the category.')))
    }
  }

  const handleDelete = async (id) => {
    dispatch(fetchCategoriesStart())

    try {
      await axios.delete(`${API_BASE}/categories/${id}`, authConfig)
      dispatch(deleteCategory(id))
    } catch (error) {
      dispatch(fetchCategoriesFailure(errMessage(error, 'Could not delete the category.')))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Categories" subtitle="Organise income & spending">
        <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add Category
        </GlassButton>
      </PageHeader>

      <div className="flex gap-2">
        <Chip active={kind === 'expense'} onClick={() => setKind('expense')}>Expense</Chip>
        <Chip active={kind === 'income'} onClick={() => setKind('income')}>Income</Chip>
      </div>

      {error && !open && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((category, index) => {
          const spent = spentByCategory(state.transactions, category.name)
          return (
            <motion.div key={category.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.04 }}>
              <GlassCard className="group relative p-4">
                <button onClick={() => handleDelete(category.id)} className="absolute right-3 top-3 rounded-lg p-1 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
                  <Trash2 size={14} />
                </button>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-muted)] shadow-md">
                  <Icon name={category.icon} size={22} />
                </span>
                <p className="mt-3 font-bold leading-tight">{category.name}</p>
                <p className="text-xs text-muted">{category.essential ? 'Essential' : 'Non-essential'}</p>
                {kind === 'expense' && <p className="mt-1 text-sm font-semibold">{currency(spent)}</p>}
              </GlassCard>
            </motion.div>
          )
        })}

        {list.length === 0 && !loading && (
          <GlassCard hover={false} className="col-span-full flex flex-col items-center gap-2 p-10 text-center">
            <p className="text-sm text-muted">
              No {kind === 'expense' ? 'expense' : 'income'} categories yet. Add your first one.
            </p>
            <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
              <Plus size={15} /> Add Category
            </GlassButton>
          </GlassCard>
        )}
      </div>

      <Panel open={open} onClose={() => setOpen(false)} title="New Category" subtitle={`${kind === 'expense' ? 'Expense' : 'Income'} category`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Name">
            <GlassInput name="name" value={input.name} onChange={handleChange} placeholder="e.g. Subscriptions" autoFocus />
          </Field>
          <Field label="Icon">
            <div className="flex flex-wrap gap-2">
              {ICON_CHOICES.map((iconName) => (
                <button key={iconName} type="button" onClick={() => setInput({ ...input, icon: iconName })}
                  className={`glass flex h-11 w-11 items-center justify-center rounded-xl transition ${input.icon === iconName ? 'ring-2 ring-[var(--text)]' : ''}`}>
                  <Icon name={iconName} size={19} />
                </button>
              ))}
            </div>
          </Field>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="isEssential" checked={input.isEssential} onChange={handleChange} className="h-4 w-4 accent-[var(--accent)]" />
            <span className="text-sm font-medium">Mark as essential spending</span>
          </label>

          {error && <p className="-mt-1 text-xs font-semibold text-[var(--neg)]">{error}</p>}

          <GlassButton type="submit" variant="primary" size="lg" className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? 'Saving…' : 'Add Category'}
          </GlassButton>
        </form>
      </Panel>
    </div>
  )
}
