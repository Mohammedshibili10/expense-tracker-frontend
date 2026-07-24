import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, PiggyBank, Calculator, AlertTriangle, Target } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import {
  fetchGoalsStart,
  fetchGoalsSuccess,
  fetchGoalsFailure,
  addGoal,
  updateGoal,
  deleteGoal,
} from '../redux/slices/goalsSlice.js'
import { currency, fullDate } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton, Field, GlassInput } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useConfirm } from '../components/ui/confirm.jsx'

const ICONS = ['Laptop', 'Plane', 'ShieldCheck', 'Car', 'Home', 'Smartphone', 'Gift', 'GraduationCap', 'Target']

const emptyGoal = { name: '', currentPrice: '', annualIncrease: '', deadline: '', saved: '', icon: '' }

const toUi = (goal) => ({
  id: goal.id,
  name: goal.goalName,
  target: Number(goal.estimatedTotalPrice),
  saved: Number(goal.alreadySaved),
  deadline: goal.targetDate,
  icon: goal.icon,
  currentPrice: Number(goal.currentPrice),
  annualIncrease: Number(goal.annualPriceIncrease) || 0,
})

function monthsLeft(deadline) {
  const deadlineDate = new Date(deadline)
  const now = new Date()
  const months = (deadlineDate.getFullYear() - now.getFullYear()) * 12 + (deadlineDate.getMonth() - now.getMonth())
  return Math.max(1, months)
}

export default function Goals() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error } = useSelector((rootState) => rootState.goals)
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [contribFor, setContribFor] = useState(null)
  const [amount, setAmount] = useState('')
  const [input, setInput] = useState(emptyGoal)

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchGoalsStart())

      try {
        const response = await axios.get(`${API_BASE}/goals`, authConfig)
        dispatch(fetchGoalsSuccess(response.data.goals.map(toUi)))
      } catch (error) {
        dispatch(fetchGoalsFailure(errMessage(error, 'Could not load your goals.')))
      }
    }
    load()
  }, [dispatch])

  const currentPrice = Number(input.currentPrice) || 0
  const annualRate = Number(input.annualIncrease) || 0
  const hasDeadline = !!input.deadline
  const yearsUntilDeadline = hasDeadline ? Math.max(0, (new Date(input.deadline) - new Date()) / (365.25 * 24 * 3600 * 1000)) : 0
  const estimatedTotal = currentPrice > 0 && annualRate > 0 && yearsUntilDeadline > 0
    ? currentPrice * Math.pow(1 + annualRate / 100, yearsUntilDeadline)
    : currentPrice
  const estimatedTarget = Math.round(estimatedTotal)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    if (!input.name || currentPrice <= 0 || !input.deadline || !input.icon) {
      dispatch(fetchGoalsFailure('Enter a name, a price above zero, a target date and an icon.'))
      return
    }

    dispatch(fetchGoalsStart())

    try {
      const response = await axios.post(
        `${API_BASE}/goals`,
        {
          goalName: input.name,
          currentPrice,
          annualPriceIncrease: annualRate,
          targetDate: input.deadline,
          estimatedTotalPrice: estimatedTarget,
          alreadySaved: Number(input.saved) || 0,
          icon: input.icon,
        },
        authConfig,
      )

      dispatch(addGoal(toUi(response.data.goal)))
      setInput(emptyGoal)
      setOpen(false)
    } catch (error) {
      dispatch(fetchGoalsFailure(errMessage(error, 'Could not create this goal.')))
    }
  }

  const handleContribute = async (event) => {
    event.preventDefault()
    if (!contribFor || !amount) return

    dispatch(fetchGoalsStart())

    try {
      const response = await axios.patch(
        `${API_BASE}/goals/${contribFor.id}/add-money`,
        { amount: Number(amount) },
        authConfig,
      )

      dispatch(updateGoal(toUi(response.data.goal)))
    } catch (error) {
      dispatch(fetchGoalsFailure(errMessage(error, 'Could not add money to this goal.')))
    }
    setContribFor(null)
    setAmount('')
  }

  const handleDelete = async (id) => {
    if (!(await confirm({ title: 'Delete goal?', message: 'This saving goal will be permanently removed.' }))) return

    dispatch(fetchGoalsStart())

    try {
      await axios.delete(`${API_BASE}/goals/${id}`, authConfig)
      dispatch(deleteGoal(id))
    } catch (error) {
      dispatch(fetchGoalsFailure(errMessage(error, 'Could not delete this goal.')))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Saving Goals" subtitle="Plan, save and reach your targets">
        <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add Goal
        </GlassButton>
      </PageHeader>

      {error && !open && !contribFor && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.goals.map((goal, index) => {
          const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100))
          const left = goal.target - goal.saved
          const perMonth = Math.ceil(left / monthsLeft(goal.deadline))
          return (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <GlassCard className="group relative p-5">
                <button onClick={() => handleDelete(goal.id)} className="absolute right-3 top-3 rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
                  <Trash2 size={15} />
                </button>
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-muted)] shadow-md">
                    <Icon name={goal.icon} size={22} />
                  </span>
                  <div>
                    <p className="font-bold leading-tight">{goal.name}</p>
                    <p className="text-xs text-muted">by {fullDate(goal.deadline)}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-end justify-between">
                    <span className="text-lg font-extrabold">{currency(goal.saved)}</span>
                    <span className="text-xs text-muted">of {currency(goal.target)}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full rounded-full bg-[var(--text-muted)]"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text)]">{pct}% saved</span>
                    <span className="text-muted">≈ {currency(perMonth)}/mo to finish</span>
                  </div>
                </div>

                <GlassButton size="sm" className="mt-4 w-full" onClick={() => setContribFor(goal)}>
                  <PiggyBank size={15} /> Add money
                </GlassButton>
              </GlassCard>
            </motion.div>
          )
        })}

        {state.goals.length === 0 && !loading && (
          <GlassCard hover={false} className="col-span-full flex flex-col items-center gap-3 p-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]">
              <Target size={26} />
            </span>
            <div>
              <p className="font-display text-base font-semibold tracking-tight">No saving goals yet</p>
              <p className="mt-1 text-sm text-muted">Add one to start tracking what you're saving towards.</p>
            </div>
            <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
              <Plus size={15} /> Add Goal
            </GlassButton>
          </GlassCard>
        )}
      </div>

      <Panel open={open} onClose={() => setOpen(false)} title="New Saving Goal" subtitle="Auto-calculates the estimated total price">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Goal name">
            <GlassInput name="name" value={input.name} onChange={handleChange} placeholder="e.g. New Laptop" autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Current price">
              <GlassInput type="number" inputMode="decimal" name="currentPrice" value={input.currentPrice} onChange={handleChange} placeholder="0" />
            </Field>
            <Field label="Annual Price Increase (%)">
              <GlassInput type="number" inputMode="decimal" name="annualIncrease" value={input.annualIncrease} onChange={handleChange} placeholder="e.g. 5" />
            </Field>
          </div>
          <Field label="Target date">
            <GlassInput type="date" name="deadline" value={input.deadline} onChange={handleChange} />
          </Field>

          <div className="ink-surface rounded-lg p-5">
            <div className="flex items-center gap-2 opacity-70">
              <Calculator size={16} />
              <span className="text-xs font-semibold uppercase tracking-wide">Estimated Total Price</span>
            </div>
            <p className="font-num tnum mt-2 text-[34px] font-bold leading-none tracking-tight sm:text-[40px]">{currency(estimatedTarget)}</p>
            <p className="mt-2.5 text-xs opacity-60">
              {currentPrice <= 0
                ? 'Enter a current price to calculate'
                : annualRate > 0 && !hasDeadline
                  ? `Add a target date to apply the ${annualRate}% annual increase`
                  : annualRate > 0 && yearsUntilDeadline > 0
                    ? `${currency(currentPrice)} growing at ${annualRate}%/yr over ${yearsUntilDeadline.toFixed(1)} yr`
                    : 'Same as current price (no annual increase)'}
            </p>
          </div>

          <Field label="Already saved (optional)">
            <GlassInput type="number" inputMode="decimal" name="saved" value={input.saved} onChange={handleChange} placeholder="0" />
          </Field>
          {estimatedTarget > 0 && input.deadline && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--inset)] px-3 py-2.5 text-xs text-muted">
              <Calculator size={15} className="shrink-0" />
              <span>Save about <b className="text-[var(--text)]">{currency(Math.ceil((estimatedTarget - Number(input.saved || 0)) / monthsLeft(input.deadline)))}</b> / month to reach it.</span>
            </div>
          )}
          <Field label="Icon">
            <div className="flex flex-wrap gap-2">
              {ICONS.map((iconName) => (
                <button key={iconName} type="button" onClick={() => setInput({ ...input, icon: iconName })} className={`glass flex h-11 w-11 items-center justify-center rounded-xl ${input.icon === iconName ? 'ring-2 ring-[var(--text)]' : ''}`}>
                  <Icon name={iconName} size={19} />
                </button>
              ))}
            </div>
          </Field>
          {error && <p className="flex items-center gap-2 text-xs font-semibold text-[var(--neg)]"><AlertTriangle size={14} /> {error}</p>}

          <GlassButton type="submit" variant="primary" size="lg" className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? 'Saving…' : 'Create Goal'}
          </GlassButton>
        </form>
      </Panel>

      <Panel open={!!contribFor} onClose={() => setContribFor(null)} title={`Add to ${contribFor?.name || ''}`} width="max-w-sm">
        <form onSubmit={handleContribute} className="space-y-4">
          <Field label="Amount to add">
            <GlassInput type="number" name="amount" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" autoFocus />
          </Field>
          <GlassButton type="submit" variant="primary" size="lg" className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? 'Adding…' : 'Add money'}
          </GlassButton>
        </form>
      </Panel>
    </div>
  )
}
