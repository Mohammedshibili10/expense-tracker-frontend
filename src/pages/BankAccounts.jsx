import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Landmark, Wallet, Plus, Pencil, Trash2, Check, Star, AlertTriangle, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { currency } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import {
  fetchBankAccountsStart,
  fetchBankAccountsSuccess,
  fetchBankAccountsFailure,
  addBankAccount,
  updateBankAccount,
  deleteBankAccount,
  setDefaultBankAccount,
  setDefaultCash,
} from '../redux/slices/bankAccountsSlice.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput } from '../components/ui/Glass.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import Panel from '../components/ui/Panel.jsx'

const maskNum = (n) => (n ? `•••• ${String(n).slice(-4)}` : '—')

const toUi = (b) => ({ ...b, balance: Number(b.balance) })

const EMPTY = {
  id: null,
  bankName: '',
  accountName: '',
  accountNumber: '',
  type: '',
  balance: '',
  notes: '',
  isDefault: false,
}

function SummaryCard({ label, value }) {
  return (
    <div className="tile p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-num tnum mt-1.5 text-2xl font-semibold tracking-tight sm:text-[26px]">{value}</p>
    </div>
  )
}

export default function BankAccounts() {
  const dispatch = useDispatch()
  const accounts = useSelector((state) => state.bankAccounts.bankAccounts)
  const cashAccount = useSelector((state) => state.accounts.accounts.find((account) => account.type === 'Cash'))
  const isCashDefault = useSelector((state) => state.bankAccounts.defaultPaymentMethod === 'Cash')
  const { loading, error } = useSelector((state) => state.bankAccounts)

  const [input, setInput] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState('')

  const total = useMemo(
    () => accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0) + Number(cashAccount?.balance || 0),
    [accounts, cashAccount]
  )
  const paymentMethodCount = accounts.length + (cashAccount ? 1 : 0)

  const showToast = (message) => { setToast(message); setTimeout(() => setToast(''), 2200) }
  const clearError = () => dispatch(fetchBankAccountsFailure(''))

  const closeDrawer = () => { setIsDrawerOpen(false); setEditingId(null); clearError() }

  const openAdd = () => {
    setInput(EMPTY)
    setEditingId(null)
    clearError()
    setIsDrawerOpen(true)
  }

  const openEdit = (account) => {
    setInput({
      bankName: account.bankName,
      accountName: account.accountName,
      accountNumber: account.accountNumber || '',
      type: account.type,
      balance: String(account.balance),
      notes: account.notes || '',
      isDefault: !!account.isDefault,
    })
    setEditingId(account.id)
    clearError()
    setIsDrawerOpen(true)
  }

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchBankAccountsStart())

      try {
        const response = await axios.get(`${API_BASE}/payment-methods`, authConfig)
        dispatch(fetchBankAccountsSuccess(response.data.paymentMethods.map(toUi)))
      } catch (error) {
        dispatch(fetchBankAccountsFailure(errMessage(error, 'Could not load your payment methods.')))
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
    if (!input.bankName.trim()) { dispatch(fetchBankAccountsFailure('Bank name is required.')); return }
    if (!input.accountName.trim()) { dispatch(fetchBankAccountsFailure('Account name is required.')); return }
    if (!input.accountNumber.trim()) { dispatch(fetchBankAccountsFailure('Account number is required.')); return }
    if (!input.type) { dispatch(fetchBankAccountsFailure('Please pick an account type.')); return }

    const payload = {
      bankName: input.bankName.trim(),
      accountName: input.accountName.trim(),
      accountNumber: input.accountNumber.trim(),
      type: input.type,
      balance: Number(input.balance) || 0,
      notes: input.notes.trim(),
      isDefault: input.isDefault,
    }

    dispatch(fetchBankAccountsStart())

    try {
      if (editingId) {
        const response = await axios.put(`${API_BASE}/payment-methods/${editingId}`, payload, authConfig)
        dispatch(updateBankAccount(toUi(response.data.paymentMethod)))
        showToast('Account updated')
      } else {
        const response = await axios.post(`${API_BASE}/payment-methods`, payload, authConfig)
        dispatch(addBankAccount(toUi(response.data.paymentMethod)))
        showToast('Account added')
      }
      setIsDrawerOpen(false)
      setEditingId(null)
    } catch (error) {
      dispatch(fetchBankAccountsFailure(errMessage(error, 'Could not save this account.')))
    }
  }

  const handleMakeDefault = async (account) => {
    const previousDefault = accounts.find((other) => other.isDefault && other.id !== account.id)
    dispatch(setDefaultBankAccount(account.id))
    showToast(`${account.bankName} set as default`)

    try {
      await axios.put(`${API_BASE}/payment-methods/${account.id}`, { ...account, isDefault: true }, authConfig)
      if (previousDefault) {
        await axios.put(`${API_BASE}/payment-methods/${previousDefault.id}`, { ...previousDefault, isDefault: false }, authConfig)
      }
    } catch (error) {
      dispatch(fetchBankAccountsFailure(errMessage(error, 'Default saved on screen only — the server rejected it.')))
    }
  }

  const handleDelete = async () => {
    const target = deleteTarget
    setDeleteTarget(null)
    if (!target) return

    dispatch(fetchBankAccountsStart())

    try {
      await axios.delete(`${API_BASE}/payment-methods/${target.id}`, authConfig)
      dispatch(deleteBankAccount(target.id))
      showToast('Account deleted')
    } catch (error) {
      dispatch(fetchBankAccountsFailure(errMessage(error, 'Could not delete this account.')))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Payment Methods" subtitle="Manage your linked payment methods">
        <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
          <Plus size={16} /> Add Account
        </button>
      </PageHeader>

      {error && !isDrawerOpen && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SummaryCard label="Total balance" value={currency(total)} />
        <SummaryCard label="Payment methods" value={paymentMethodCount} />
      </div>

      {(cashAccount || accounts.length > 0) ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {cashAccount && (
            <motion.div key="cash" layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
              <div className="tile tile-hover group h-full p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
                      <Wallet size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold">{cashAccount.name}</p>
                        {isCashDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--inset)] px-2 py-0.5 text-[10px] font-bold">
                            <Star size={10} /> Default
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted">Cash payment method</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="eyebrow">Balance</p>
                    <p className="font-num tnum text-2xl font-bold tracking-tight">{currency(cashAccount.balance)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">Cash</p>
                  </div>
                </div>

                {!isCashDefault && (
                  <button
                    onClick={() => { dispatch(setDefaultCash()); showToast('Cash set as default') }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                  >
                    <Star size={13} /> Set as default
                  </button>
                )}
              </div>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {accounts.map((account) => (
              <motion.div key={account.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
                <div className="tile tile-hover group h-full p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
                        <Landmark size={20} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold">{account.bankName}</p>
                          {account.isDefault && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--inset)] px-2 py-0.5 text-[10px] font-bold">
                              <Star size={10} /> Default
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-muted">{account.accountName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                      <button onClick={() => openEdit(account)} title="Edit" className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--text)]">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => setDeleteTarget(account)} title="Delete" className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--neg)]">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="eyebrow">Balance</p>
                      <p className="font-num tnum text-2xl font-bold tracking-tight">{currency(account.balance)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted">{account.type}</p>
                      <p className="font-num text-xs text-muted">{maskNum(account.accountNumber)}</p>
                    </div>
                  </div>

                  {account.notes && <p className="mt-3 border-t border-[var(--border)] pt-3 text-xs text-muted">{account.notes}</p>}

                  {!account.isDefault && (
                    <button
                      onClick={() => handleMakeDefault(account)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
                    >
                      <Star size={13} /> Set as default
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="tile flex flex-col items-center gap-3 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[var(--inset)] text-[var(--text-soft)]">
            <Landmark size={28} />
          </span>
          <div>
            <p className="font-display text-base font-semibold tracking-tight">No bank accounts yet</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted">Add your first bank account to start tracking balances.</p>
          </div>
          <button onClick={openAdd} className="mt-1 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
            <Plus size={16} /> Add Account
          </button>
        </div>
      )}

      <Drawer
        open={isDrawerOpen}
        onClose={closeDrawer}
        icon={Landmark}
        title={editingId ? 'Edit bank account' : 'Add bank account'}
        subtitle="Store your account details"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" form="bank-account-form" disabled={loading} className="rounded-lg bg-[var(--accent)] py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60">
              {loading ? 'Saving…' : editingId ? 'Save changes' : 'Add account'}
            </button>
            <button type="button" onClick={closeDrawer} className="rounded-lg py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]">Cancel</button>
          </div>
        }
      >
        <form id="bank-account-form" onSubmit={handleSubmit} className="space-y-4">
          <Field label="Bank name">
            <GlassInput name="bankName" value={input.bankName} onChange={handleChange} placeholder="e.g. HDFC Bank" autoFocus />
          </Field>
          <Field label="Account name">
            <GlassInput name="accountName" value={input.accountName} onChange={handleChange} placeholder="e.g. Salary Account" />
          </Field>
          <Field label="Account number (optional)">
            <GlassInput name="accountNumber" value={input.accountNumber} onChange={handleChange} placeholder="e.g. 50100123456789" inputMode="numeric" />
          </Field>

          <Field label="Account type">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--inset)] p-1">
              {['Savings', 'Current'].map((accountType) => {
                const isSelected = input.type === accountType
                return (
                  <button key={accountType} type="button" onClick={() => setInput({ ...input, type: accountType })} className="relative rounded-md px-3 py-2 text-sm font-semibold">
                    {isSelected && <motion.span layoutId="bank-type" className="absolute inset-0 rounded-md bg-[var(--accent)]" transition={{ type: 'spring', stiffness: 480, damping: 40 }} />}
                    <span className="relative z-10" style={{ color: isSelected ? '#fff' : 'var(--text-muted)' }}>{accountType}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Opening balance">
            <GlassInput type="number" inputMode="decimal" name="balance" value={input.balance} onChange={handleChange} placeholder="0" />
          </Field>

          <Field label="Notes (optional)">
            <textarea
              name="notes"
              value={input.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Branch, IFSC, purpose…"
              className="glass-input w-full resize-none rounded-lg px-4 py-3 text-sm font-medium"
            />
          </Field>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--inset)] p-3">
            <input type="checkbox" name="isDefault" checked={input.isDefault} onChange={handleChange} className="h-4 w-4 accent-[var(--accent)]" />
            <span className="text-sm font-medium">Set as default account</span>
          </label>

          {error && <p className="-mt-1 text-xs font-semibold text-[var(--neg)]">{error}</p>}
        </form>
      </Drawer>

      <Panel
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete bank account?"
        subtitle="This action cannot be undone"
        width="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--inset)] p-3 text-sm">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
            <p className="text-muted">
              Remove <b className="text-[var(--text)]">{deleteTarget?.bankName}</b> ({deleteTarget?.accountName})? Its stored details will be permanently deleted.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleDelete} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] py-3 text-sm font-bold text-white transition hover:opacity-90">
              <Trash2 size={15} /> Delete
            </button>
            <button onClick={() => setDeleteTarget(null)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
              <X size={15} /> Cancel
            </button>
          </div>
        </div>
      </Panel>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--card-2)] px-4 py-3 shadow-lift"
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
