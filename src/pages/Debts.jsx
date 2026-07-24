import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Check, Trash2, ArrowUpRight, ArrowDownLeft, Users, HandCoins, Undo2, AlertTriangle,
} from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { debtCreditTotals } from '../lib/derive.js'
import { currency, fullDate } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import {
  fetchDebtsStart,
  fetchDebtsSuccess,
  fetchDebtsFailure,
  addDebt,
  updateDebt,
  deleteDebt,
} from '../redux/slices/debtsSlice.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput, GlassSelect, GlassButton } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import { Reveal } from '../components/ui/interactions.jsx'
import { fetchContactsSuccess } from '../redux/slices/contactsSlice.js'
import { useConfirm } from '../components/ui/confirm.jsx'

const PALETTE = ['#e8730c', '#0ea5a4', '#6366f1', '#e11d48', '#16a34a', '#d946ef', '#f59e0b', '#0284c7']
const spring = { type: 'spring', stiffness: 480, damping: 40 }

const emptyInput = { type: '', contactName: '', amount: '', reason: '' }

const toUi = (debt) => ({
  id: debt.id,
  type: debt.type,
  contact: debt.contactName,
  amount: Number(debt.amount),
  reason: debt.reason || '',
  date: debt.date,
  settled: debt.settled,
})

export default function Debts() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error } = useSelector((s) => s.debts)
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('debt')
  const [input, setInput] = useState(emptyInput)

  const { owe, owed } = useMemo(() => debtCreditTotals(state.debts), [state.debts])
  const net = owed - owe
  const debts = state.debts.filter((debt) => debt.type === 'debt')
  const credits = state.debts.filter((debt) => debt.type === 'credit')
  const list = tab === 'debt' ? debts : credits

  const colorFor = (name) =>
    state.contacts.find((contact) => contact.name === name)?.avatar ||
    PALETTE[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % PALETTE.length]

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchDebtsStart())

      try {
        const [debtsResponse, contactsResponse] = await Promise.all([
          axios.get(`${API_BASE}/debts`, authConfig),
          axios.get(`${API_BASE}/contacts`, authConfig),
        ])

        dispatch(fetchDebtsSuccess(debtsResponse.data.debts.map(toUi)))
        dispatch(fetchContactsSuccess(contactsResponse.data.contacts))
      } catch (error) {
        dispatch(fetchDebtsFailure(errMessage(error, 'Could not load your debts.')))
      }
    }
    load()
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const openPanel = (type) => {
    setInput({ ...emptyInput, type })
    dispatch(fetchDebtsFailure(''))
    setOpen(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    if (!input.type || !input.contactName || !input.amount) {
      dispatch(fetchDebtsFailure('Pick a type and a contact, and enter an amount.'))
      return
    }

    dispatch(fetchDebtsStart())

    try {
      const response = await axios.post(
        `${API_BASE}/debts`,
        { ...input, amount: Number(input.amount) },
        authConfig,
      )

      dispatch(addDebt(toUi(response.data.debt)))
      setOpen(false)
      setTab(input.type)
      setInput(emptyInput)
    } catch (error) {
      dispatch(fetchDebtsFailure(errMessage(error, 'Could not save this entry.')))
    }
  }

  const handleToggleSettled = async (debt) => {
    dispatch(fetchDebtsStart())

    try {
      const response = await axios.patch(
        `${API_BASE}/debts/${debt.id}/settle`,
        { settled: !debt.settled },
        authConfig,
      )

      dispatch(updateDebt(toUi(response.data.debt)))
    } catch (error) {
      dispatch(fetchDebtsFailure(errMessage(error, 'Could not update this entry.')))
    }
  }

  const handleDelete = async (id) => {
    if (!(await confirm({ title: 'Delete entry?', message: 'This debt/credit entry will be permanently removed.' }))) return

    dispatch(fetchDebtsStart())

    try {
      await axios.delete(`${API_BASE}/debts/${id}`, authConfig)
      dispatch(deleteDebt(id))
    } catch (error) {
      dispatch(fetchDebtsFailure(errMessage(error, 'Could not delete this entry.')))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Debt & Credit" subtitle="Track who you owe and who owes you">
        <Link
          to="/contacts"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
        >
          <Users size={16} /> Contacts
        </Link>
        <button
          onClick={() => openPanel('debt')}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-[var(--on-ink)] shadow-soft transition hover:-translate-y-0.5"
        >
          <ArrowUpRight size={16} /> Add Debt
        </button>
        <button
          onClick={() => openPanel('credit')}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--pos)]"
          style={{ color: 'var(--pos)' }}
        >
          <ArrowDownLeft size={16} /> Add Credit
        </button>
      </PageHeader>

      {error && !open && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <Reveal delay={0.02}>
        <div className="tile grid grid-cols-1 gap-4 p-5 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'var(--accent-tint)', color: 'var(--accent-strong)' }}>
                <ArrowUpRight size={16} strokeWidth={2.4} />
              </span>
              <p className="eyebrow">You owe</p>
            </div>
            <p className="font-num tnum mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--accent-strong)' }}>
              {currency(owe)}
            </p>
            <p className="mt-0.5 text-xs text-muted">{debts.length} {debts.length === 1 ? 'person' : 'people'} · debts</p>
          </div>

          <div className="hidden h-16 w-px bg-[var(--border)] sm:block" />

          <div className="sm:text-right">
            <div className="flex items-center gap-2 sm:justify-end">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'rgba(22,163,74,0.14)', color: 'var(--pos)' }}>
                <ArrowDownLeft size={16} strokeWidth={2.4} />
              </span>
              <p className="eyebrow">Owed to you</p>
            </div>
            <p className="font-num tnum mt-2 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--pos)' }}>
              {currency(owed)}
            </p>
            <p className="mt-0.5 text-xs text-muted">{credits.length} {credits.length === 1 ? 'person' : 'people'} · credits</p>
          </div>

          <div className="col-span-full mt-1 flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="text-sm font-medium text-muted">Net position</span>
            <span
              className="font-num tnum inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold"
              style={{ background: net >= 0 ? 'rgba(22,163,74,0.14)' : 'var(--accent-tint)', color: net >= 0 ? 'var(--pos)' : 'var(--accent-strong)' }}
            >
              {net >= 0 ? '+' : '−'}{currency(Math.abs(net))}
              <span className="text-xs font-semibold opacity-80">{net >= 0 ? 'in your favour' : 'you owe'}</span>
            </span>
          </div>
        </div>
      </Reveal>

      <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
        {[
          { value: 'debt', label: 'Debts', count: debts.length },
          { value: 'credit', label: 'Credits', count: credits.length },
        ].map((tabOption) => {
          const isSelected = tab === tabOption.value
          return (
            <button key={tabOption.value} onClick={() => setTab(tabOption.value)} className="relative rounded-lg px-4 py-2 text-sm font-bold">
              {isSelected && (
                <motion.span layoutId="debt-tab" className="absolute inset-0 rounded-lg" style={{ background: 'var(--accent-tint)' }} transition={spring} />
              )}
              <span className="relative z-10 flex items-center gap-2" style={{ color: isSelected ? 'var(--accent-strong)' : 'var(--text-muted)' }}>
                {tabOption.label}
                <span className="rounded-full px-1.5 py-0.5 text-[11px] font-bold" style={{ background: isSelected ? 'var(--accent)' : 'var(--inset)', color: isSelected ? '#fff' : 'var(--text-muted)' }}>
                  {tabOption.count}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="space-y-2.5">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((entry, index) => {
            const isDebt = entry.type === 'debt'
            const tone = isDebt ? 'var(--accent-strong)' : 'var(--pos)'
            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -32, transition: { duration: 0.2 } }}
                transition={{ delay: index * 0.03, ...spring }}
              >
                <div className={`tile tile-hover group flex items-center gap-3.5 p-3.5 sm:gap-4 sm:p-4 ${entry.settled ? 'opacity-60' : ''}`}>
                  <span className="font-num flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--inset)] text-base font-bold text-[var(--text-muted)]">
                    {entry.contact.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={`truncate font-bold leading-tight ${entry.settled ? 'line-through' : ''}`}>{entry.contact}</p>
                      {entry.settled && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: 'rgba(22,163,74,0.14)', color: 'var(--pos)' }}>
                          <Check size={10} strokeWidth={3} /> Settled
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted">
                      {entry.reason || (isDebt ? 'You owe' : 'Owes you')} · {fullDate(entry.date)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-num tnum text-lg font-bold leading-none" style={{ color: entry.settled ? 'var(--text-soft)' : tone }}>
                      {currency(entry.amount)}
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-soft">{isDebt ? 'you owe' : 'owes you'}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleSettled(entry)}
                      title={entry.settled ? 'Mark as unsettled' : 'Mark as settled'}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${entry.settled ? 'border-transparent text-white' : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--pos)] hover:text-[var(--pos)]'}`}
                      style={entry.settled ? { background: 'var(--pos)' } : undefined}
                    >
                      {entry.settled ? <Undo2 size={15} /> : <Check size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      title="Delete"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {list.length === 0 && (
          <Reveal>
            <div className="tile flex flex-col items-center gap-3 py-14 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]">
                <HandCoins size={28} />
              </span>
              <div>
                <p className="font-display text-lg font-semibold tracking-tight">
                  {tab === 'debt' ? 'No debts to track' : 'No credits yet'}
                </p>
                <p className="mx-auto mt-1 max-w-xs text-sm text-muted">
                  {tab === 'debt'
                    ? "You're all squared up — nobody's waiting to be paid back."
                    : 'No one owes you money right now. Lend a hand and track it here.'}
                </p>
              </div>
              <button
                onClick={() => openPanel(tab)}
                className="mt-1 inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-[var(--on-ink)] transition hover:-translate-y-0.5"
              >
                <Plus size={16} /> Add {tab === 'debt' ? 'a debt' : 'a credit'}
              </button>
            </div>
          </Reveal>
        )}
      </div>

      <Panel
        open={open}
        onClose={() => setOpen(false)}
        title={`Add ${input.type === 'debt' ? 'Debt' : 'Credit'}`}
        subtitle={input.type === 'debt' ? 'Money you owe someone' : 'Money someone owes you'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--inset)] p-1">
            {[{ value: 'debt', label: 'I Owe' }, { value: 'credit', label: 'Owes Me' }].map((typeOption) => {
              const isSelected = input.type === typeOption.value
              return (
                <button
                  key={typeOption.value}
                  type="button"
                  onClick={() => setInput({ ...input, type: typeOption.value })}
                  className="relative rounded-lg px-3 py-2 text-sm font-semibold"
                >
                  {isSelected && <motion.span layoutId="form-type" className="absolute inset-0 rounded-lg" style={{ background: 'var(--accent)' }} transition={spring} />}
                  <span className="relative z-10" style={{ color: isSelected ? '#fff' : 'var(--text-muted)' }}>{typeOption.label}</span>
                </button>
              )
            })}
          </div>

          <Field label="Contact">
            <GlassSelect name="contactName" value={input.contactName} onChange={handleChange}>
              <option value="">Select contact…</option>
              {state.contacts.map((contact) => <option key={contact.id} value={contact.name}>{contact.name}</option>)}
            </GlassSelect>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount">
              <GlassInput type="number" name="amount" value={input.amount} onChange={handleChange} placeholder="0" />
            </Field>
            <Field label="Reason">
              <GlassInput name="reason" value={input.reason} onChange={handleChange} placeholder="e.g. Dinner" />
            </Field>
          </div>

          {error && (
            <p className="flex items-center gap-2 text-xs font-semibold text-rose-400">
              <AlertTriangle size={14} /> {error}
            </p>
          )}

          <GlassButton type="submit" variant="primary" size="lg" className="w-full disabled:opacity-60" disabled={loading}>
            {loading ? 'Saving…' : 'Save'}
          </GlassButton>
        </form>
      </Panel>
    </div>
  )
}
