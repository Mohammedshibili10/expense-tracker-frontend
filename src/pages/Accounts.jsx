import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Landmark } from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { addAccount, deleteAccount } from '../redux/slices/accountsSlice.js'
import { totals } from '../lib/derive.js'
import { currency } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton, Field, GlassInput, GlassSelect } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useConfirm } from '../components/ui/confirm.jsx'

const TYPES = [
  { type: 'Bank', icon: 'Landmark', color: '#5B8DEF' },
  { type: 'Cash', icon: 'Wallet', color: '#34D399' },
  { type: 'UPI', icon: 'Smartphone', color: '#A66CFF' },
]

const emptyAccount = { name: '', type: '', balance: '' }

export default function Accounts() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState(emptyAccount)
  const total = state.accounts.reduce((sum, account) => sum + Number(account.balance), 0)

  const handleDelete = async (account) => {
    if (!(await confirm({ title: 'Delete account?', message: `“${account.name}” will be removed.` }))) return
    dispatch(deleteAccount(account.id))
  }

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!input.name) return
    const meta = TYPES.find((accountType) => accountType.type === input.type)
    if (!meta) return
    dispatch(addAccount({ name: input.name, type: input.type, balance: Number(input.balance) || 0, icon: meta.icon, color: meta.color }))
    setInput(emptyAccount)
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Accounts" subtitle={`${state.accounts.length} accounts · ${currency(total)} total`}>
        <GlassButton size="sm" variant="primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add Account
        </GlassButton>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.accounts.map((account, index) => (
          <motion.div key={account.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <GlassCard className="group relative overflow-hidden p-5">
              <div className="relative flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-muted)] shadow-md">
                  <Icon name={account.icon} size={22} />
                </span>
                <button onClick={() => handleDelete(account)} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
                  <Trash2 size={16} />
                </button>
              </div>
              <p className="relative mt-4 text-sm text-muted">{account.type}</p>
              <p className="relative text-lg font-bold">{account.name}</p>
              <p className="relative mt-2 text-2xl font-extrabold tracking-tight">{currency(account.balance)}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <Panel open={open} onClose={() => setOpen(false)} title="Add Account" subtitle="Bank, cash wallet or UPI">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Account name">
            <GlassInput name="name" value={input.name} onChange={handleChange} placeholder="e.g. SBI Savings" autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <GlassSelect name="type" value={input.type} onChange={handleChange}>
                <option value="">Select a type…</option>
                {TYPES.map((accountType) => <option key={accountType.type}>{accountType.type}</option>)}
              </GlassSelect>
            </Field>
            <Field label="Balance">
              <GlassInput type="number" name="balance" value={input.balance} onChange={handleChange} placeholder="0" />
            </Field>
          </div>
          <GlassButton type="submit" variant="primary" size="lg" className="w-full">Add Account</GlassButton>
        </form>
      </Panel>
    </div>
  )
}
