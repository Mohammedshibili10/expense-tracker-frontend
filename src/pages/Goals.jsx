import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, PiggyBank, Calculator } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { addGoal, deleteGoal, contributeGoal } from '../redux/slices/goalsSlice.js'
import { currency, fullDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton, Field, GlassInput } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import Icon from '../components/ui/Icon.jsx'

const ICONS = ['Laptop', 'Plane', 'ShieldCheck', 'Car', 'Home', 'Smartphone', 'Gift', 'GraduationCap', 'Target']

const emptyGoal = { name: '', currentPrice: '', annualIncrease: '', deadline: '', saved: '', icon: '' }

function monthsLeft(deadline) {
  const deadlineDate = new Date(deadline)
  const now = new Date()
  const months = (deadlineDate.getFullYear() - now.getFullYear()) * 12 + (deadlineDate.getMonth() - now.getMonth())
  return Math.max(1, months)
}

export default function Goals() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  const [contribFor, setContribFor] = useState(null)
  const [amount, setAmount] = useState('')
  const [input, setInput] = useState(emptyGoal)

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

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!input.name || !input.currentPrice || !input.deadline || !input.icon) return
    dispatch(addGoal({
      name: input.name,
      target: estimatedTarget,
      saved: Number(input.saved) || 0,
      deadline: input.deadline,
      icon: input.icon,
      currentPrice,
      annualIncrease: annualRate,
    }))
    setInput(emptyGoal)
    setOpen(false)
  }

  const handleContribute = (event) => {
    event.preventDefault()
    if (contribFor && amount) dispatch(contributeGoal({ id: contribFor.id, amount: Number(amount) }))
    setContribFor(null)
    setAmount('')
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Saving Goals" subtitle="Plan, save and reach your targets">
        <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add Goal
        </GlassButton>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.goals.map((goal, index) => {
          const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100))
          const left = goal.target - goal.saved
          const perMonth = Math.ceil(left / monthsLeft(goal.deadline))
          return (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <GlassCard className="group relative p-5">
                <button onClick={() => dispatch(deleteGoal(goal.id))} className="absolute right-3 top-3 rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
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
          <GlassButton type="submit" variant="primary" size="lg" className="w-full">Create Goal</GlassButton>
        </form>
      </Panel>

      <Panel open={!!contribFor} onClose={() => setContribFor(null)} title={`Add to ${contribFor?.name || ''}`} width="max-w-sm">
        <form onSubmit={handleContribute} className="space-y-4">
          <Field label="Amount to add">
            <GlassInput type="number" name="amount" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" autoFocus />
          </Field>
          <GlassButton type="submit" variant="primary" size="lg" className="w-full">Add money</GlassButton>
        </form>
      </Panel>
    </div>
  )
}
