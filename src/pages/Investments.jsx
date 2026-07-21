import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Plus, Pencil, Trash2, LineChart, Landmark, CandlestickChart, Gem,
  Bitcoin, Wallet, Building2, Check,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchInvestmentsStart,
  fetchInvestmentsSuccess,
  fetchInvestmentsFailure,
  addInvestment,
  updateInvestment,
  deleteInvestment,
} from '../redux/slices/investmentsSlice.js'
import { currency, fullDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput, GlassSelect } from '../components/ui/Glass.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import axios from 'axios'
import { API_BASE, errMessage } from '../lib/api.js'

const TYPES = ['SIP', 'Mutual Fund', 'Fixed Deposit', 'Stocks', 'Gold', 'Bonds', 'Crypto', 'Real Estate', 'Other']
const FREQUENCIES = ['Monthly', 'One-time']

const emptyInvestment = { name: '', type: '', frequency: '', amount: '', date: '', notes: '' }

const toUi = (investment) => ({ ...investment, amount: Number(investment.amount) })

const iconForType = (type) =>
({
  SIP: LineChart, 'Mutual Fund': LineChart, 'Fixed Deposit': Landmark, Bonds: Landmark,
  Stocks: CandlestickChart, Gold: Gem, Crypto: Bitcoin, 'Real Estate': Building2,
}[type] || Wallet)

function SummaryCard({ label, value, sub }) {
  return (
    <div className="tile p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-num tnum mt-1.5 text-2xl font-semibold tracking-tight sm:text-[26px]">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}

export default function Investments() {
  const dispatch = useDispatch()
  const { investments, loading, error } = useSelector((state) => state.investments)

  const [input, setInput] = useState(emptyInvestment)
  const [editingId, setEditingId] = useState(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [toast, setToast] = useState('')

  const authConfig = { withCredentials: true }
  const setError = (message) => dispatch(fetchInvestmentsFailure(message))

  const sortedInvestments = useMemo(
    () => [...investments].sort((first, second) => new Date(second.date || 0) - new Date(first.date || 0)),
    [investments]
  )
  const totalInvested = useMemo(
    () => investments.reduce((sum, investment) => sum + Number(investment.amount || 0), 0),
    [investments]
  )
  const monthlyCommitment = useMemo(
    () => investments
      .filter((investment) => investment.frequency === 'Monthly')
      .reduce((sum, investment) => sum + Number(investment.amount || 0), 0),
    [investments]
  )

  const showToast = (message) => { setToast(message); setTimeout(() => setToast(''), 2400) }

  const closeDrawer = () => { setIsDrawerOpen(false); setEditingId(null); setError('') }

  const openAdd = () => {
    setInput(emptyInvestment)
    setEditingId(null)
    setError('')
    setIsDrawerOpen(true)
  }

  const openEdit = (investment) => {
    setInput({
      name: investment.name,
      type: investment.type,
      frequency: investment.frequency,
      amount: String(investment.amount),
      date: investment.date ? investment.date.slice(0, 10) : '',
      notes: investment.notes || '',
    })
    setEditingId(investment.id)
    setError('')
    setIsDrawerOpen(true)
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    if (!input.name.trim()) { setError('Investment name is required.'); return }
    if (!input.type) { setError('Please pick a type.'); return }
    if (!input.frequency) { setError('Please pick a frequency.'); return }
    if (!input.amount || Number(input.amount) <= 0) { setError('Enter a valid amount.'); return }
    if (!input.date) { setError('Please pick a date.'); return }

    const payload = {
      name: input.name.trim(),
      type: input.type,
      frequency: input.frequency,
      amount: Number(input.amount),
      date: new Date(input.date).toISOString(),
      notes: input.notes.trim(),
    }

    dispatch(fetchInvestmentsStart())

    try {
      if (editingId) {
        const response = await axios.put(`${API_BASE}/investments/${editingId}`, payload, authConfig)
        dispatch(updateInvestment(toUi(response.data.investment)))
        showToast('Investment updated')
      } else {
        const response = await axios.post(`${API_BASE}/investments`, payload, authConfig)
        dispatch(addInvestment(toUi(response.data.investment)))
        showToast('Investment added')
      }
      closeDrawer()
    } catch (error) {
      dispatch(fetchInvestmentsFailure(errMessage(error, 'Could not save this investment.')))
    }
  }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchInvestmentsStart())

      try {
        const response = await axios.get(`${API_BASE}/investments`, authConfig)
        dispatch(fetchInvestmentsSuccess(response.data.investments.map(toUi)))
      } catch (error) {
        dispatch(fetchInvestmentsFailure(errMessage(error, 'Could not load your investments.')))
      }
    }
    load()
  }, [dispatch])

  
  const handleDelete = async (investment) => {
    dispatch(fetchInvestmentsStart())

    try {
      await axios.delete(`${API_BASE}/investments/${investment.id}`, authConfig)
      dispatch(deleteInvestment(investment.id))
      showToast('Investment deleted')
    } catch (error) {
      dispatch(fetchInvestmentsFailure(errMessage(error, 'Could not delete this investment.')))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Investments" subtitle="Track your SIPs, funds, deposits and holdings">
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Plus size={16} /> Add Investment
        </button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Total invested" value={currency(totalInvested)} sub={`${investments.length} ${investments.length === 1 ? 'holding' : 'holdings'}`} />
        <SummaryCard label="Monthly commitment" value={currency(monthlyCommitment)} sub="Recurring (SIP) contributions" />
        <SummaryCard label="Holdings" value={investments.length} sub="Across all types" />
      </div>

      <div className="tile overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight">Your investments</h3>
            <p className="text-sm text-muted">All portfolios and contributions</p>
          </div>
        </div>

        {sortedInvestments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-muted">
                  <th className="whitespace-nowrap px-5 py-3 font-medium">Investment</th>
                  <th className="hidden whitespace-nowrap px-5 py-3 font-medium sm:table-cell">Type</th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium">Frequency</th>
                  <th className="hidden whitespace-nowrap px-5 py-3 font-medium md:table-cell">Date</th>
                  <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Amount</th>
                  <th className="whitespace-nowrap px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {sortedInvestments.map((investment) => {
                    const TypeIcon = iconForType(investment.type)
                    return (
                      <motion.tr
                        key={investment.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="group border-b border-[var(--border)] transition last:border-0 hover:bg-[var(--inset)]"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
                              <TypeIcon size={16} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{investment.name}</p>
                              {investment.notes && <p className="truncate text-xs text-muted">{investment.notes}</p>}
                              <p className="text-xs text-muted sm:hidden">{investment.type}</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden whitespace-nowrap px-5 py-3 text-muted sm:table-cell">{investment.type}</td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <span className="inline-flex items-center rounded-md border border-[var(--border)] px-2 py-0.5 text-xs font-medium">
                            {investment.frequency}
                          </span>
                        </td>
                        <td className="hidden whitespace-nowrap px-5 py-3 text-muted md:table-cell">{fullDate(investment.date)}</td>
                        <td className="font-num tnum whitespace-nowrap px-5 py-3 text-right font-semibold">{currency(investment.amount)}</td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openEdit(investment)} title="Edit" className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--card)] hover:text-[var(--text)]">
                              <Pencil size={15} />
                            </button>
                            <button onClick={() => handleDelete(investment)} title="Delete" className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--card)] hover:text-[var(--text)]">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[var(--inset)] text-[var(--text-soft)]">
              <LineChart size={28} />
            </span>
            <div>
              <p className="font-display text-base font-semibold tracking-tight">No investments yet</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted">Add your first SIP, fund, deposit or stock to start tracking.</p>
            </div>
            <button onClick={openAdd} className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
              <Plus size={16} /> Add Investment
            </button>
          </div>
        )}
      </div>

      <Drawer
        open={isDrawerOpen}
        onClose={closeDrawer}
        icon={LineChart}
        title={editingId ? 'Edit investment' : 'Add investment'}
        subtitle="Record a SIP, fund, deposit, stock and more"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" form="investment-form" disabled={loading} className="rounded-lg bg-[var(--accent)] py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60">
              {loading ? 'Saving…' : editingId ? 'Save changes' : 'Save investment'}
            </button>
            <button type="button" onClick={closeDrawer} className="rounded-lg py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]">Cancel</button>
          </div>
        }
      >
        <form id="investment-form" onSubmit={handleSubmit} className="space-y-4">
          <Field label="Investment name">
            <GlassInput name="name" value={input.name} onChange={handleChange} placeholder="e.g. Nifty 50 Index SIP" autoFocus />
          </Field>

          <Field label="Type">
            <GlassSelect name="type" value={input.type} onChange={handleChange}>
              <option value="">Select a type…</option>
              {TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </GlassSelect>
          </Field>

          <Field label="Frequency">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--inset)] p-1">
              {FREQUENCIES.map((frequency) => {
                const isSelected = input.frequency === frequency
                return (
                  <button
                    key={frequency}
                    type="button"
                    onClick={() => setInput({ ...input, frequency })}
                    className="relative rounded-md px-3 py-2 text-sm font-semibold"
                  >
                    {isSelected && <motion.span layoutId="freq-seg" className="absolute inset-0 rounded-md bg-[var(--accent)]" transition={{ type: 'spring', stiffness: 480, damping: 40 }} />}
                    <span className="relative z-10" style={{ color: isSelected ? '#fff' : 'var(--text-muted)' }}>{frequency}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount">
              <GlassInput type="number" inputMode="decimal" name="amount" value={input.amount} onChange={handleChange} placeholder="0" />
            </Field>
            <Field label="Date">
              <GlassInput type="date" name="date" value={input.date} onChange={handleChange} />
            </Field>
          </div>

          <Field label="Notes (optional)">
            <textarea
              name="notes"
              value={input.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Broker, interest rate, units, goal…"
              className="glass-input w-full resize-none rounded-lg px-4 py-3 text-sm font-medium"
            />
          </Field>

          {error && <p className="-mt-1 text-xs font-semibold text-[var(--neg)]">{error}</p>}
        </form>
      </Drawer>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--card-2)] px-4 py-3 shadow-lift"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-white">
              <Check size={15} strokeWidth={3} />
            </span>
            <p className="text-sm font-semibold">{toast}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
