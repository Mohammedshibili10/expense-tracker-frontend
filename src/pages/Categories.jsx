import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2 } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import {
  fetchCategoriesStart,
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

const ICON_CHOICES = ['UtensilsCrossed', 'Car', 'ShoppingBag', 'ReceiptText', 'Clapperboard', 'HeartPulse', 'GraduationCap', 'Gift', 'Wallet', 'TrendingUp', 'Coins', 'Plane', 'Home', 'Coffee', 'Dumbbell', 'Shapes']
const COLORS = ['#FB7185', '#5B8DEF', '#A66CFF', '#FBBF24', '#34D399', '#2DD4BF', '#F472B6', '#F97316']

const emptyCategory = { name: '', icon: '', color: '', essential: false }

export default function Categories() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error } = useSelector((rootState) => rootState.categories)
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('expense')
  const [input, setInput] = useState(emptyCategory)

  const list = state.categories.filter((category) => category.kind === kind)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return
    if (!input.name || !input.icon || !input.color) return

    dispatch(fetchCategoriesStart())

    try {
      const response = await axios.post(
        `${API_BASE}/categories`,
        { name: input.name, icon: input.icon, isEssential: input.essential },
        { withCredentials: true },
      )

      dispatch(addCategory({ ...input, kind, id: response.data.category.id }))
      setInput(emptyCategory)
      setOpen(false)
    } catch (error) {
      dispatch(fetchCategoriesFailure(errMessage(error, 'Could not create the category.')))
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((category, index) => {
          const spent = spentByCategory(state.transactions, category.name)
          return (
            <motion.div key={category.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.04 }}>
              <GlassCard className="group relative p-4">
                <button onClick={() => dispatch(deleteCategory(category.id))} className="absolute right-3 top-3 rounded-lg p-1 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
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
          <Field label="Colour">
            <div className="flex flex-wrap gap-2">
              {COLORS.map((swatch) => (
                <button key={swatch} type="button" onClick={() => setInput({ ...input, color: swatch })}
                  aria-label={swatch}
                  className={`h-9 w-9 rounded-xl transition ${input.color === swatch ? 'ring-2 ring-[var(--text)] ring-offset-2 ring-offset-[var(--card)]' : ''}`}
                  style={{ background: swatch }} />
              ))}
            </div>
          </Field>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="essential" checked={input.essential} onChange={handleChange} className="h-4 w-4 accent-[var(--accent)]" />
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
