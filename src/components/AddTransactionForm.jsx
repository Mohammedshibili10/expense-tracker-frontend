import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, AlertTriangle, ShieldCheck } from 'lucide-react'
import { selectAppState } from '../redux/selectors.js'
import { budgetSnapshot } from '../lib/insights.js'
import { Field, GlassInput, GlassSelect, GlassButton } from './ui/Glass.jsx'
import { currency } from '../lib/format.js'
import SearchableSelect from './ui/SearchableSelect.jsx'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import {
  fetchTransactionsStart,
  fetchTransactionsFailure,
  addTransaction,
} from '../redux/slices/transactionsSlice.js'
import { fetchCategoriesSuccess } from '../redux/slices/categoriesSlice.js'
import { fetchBankAccountsSuccess } from '../redux/slices/bankAccountsSlice.js'
import { fetchContactsSuccess } from '../redux/slices/contactsSlice.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'

export default function AddTransactionForm({ onDone, compact }) {
  const state = useSelector(selectAppState, shallowEqual)

  const [input, setInput] = useState({
    type: '',
    amount: '',
    categoryName: '',
    description: '',
    method: '',
    contactName: '',
    date: new Date().toISOString().split("T")[0],
    notes: '',
  })
  const dispatch = useDispatch()
  const { loading, error } = useSelector((state) => state.transactions)
  const [showAdditional, setShowAdditional] = useState(false)

  const budget = useMemo(() => budgetSnapshot(state), [state])
  const categories = useMemo(
    () => state.categories.filter((category) => category.kind === input.type),
    [state.categories, input.type],
  )
  const categoryOptions = useMemo(
    () => categories.map((category) => ({
      value: category.name,
      label: category.name,
      icon: category.icon,
    })),
    [categories],
  )
  const paymentOptions = useMemo(
    () => [
      { value: 'Cash', label: 'Cash' },
      ...(state.bankAccounts || []).map((bankAccount) => ({ value: bankAccount.bankName, label: bankAccount.bankName })),
    ],
    [state.bankAccounts],
  )

  useEffect(() => {
    const authConfig = { withCredentials: true }

    const loadMissingLists = async () => {
      try {
        if (state.categories.length === 0) {
          const response = await axios.get(`${API_BASE}/categories`, authConfig)
          dispatch(fetchCategoriesSuccess(response.data.categories.map((category) => ({
            ...category,
            color: category.color || '',
            essential: category.isEssential,
          }))))
        }
        if (state.bankAccounts.length === 0) {
          const response = await axios.get(`${API_BASE}/payment-methods`, authConfig)
          dispatch(fetchBankAccountsSuccess(response.data.paymentMethods.map((account) => ({
            ...account,
            balance: Number(account.balance),
          }))))
        }
        if (state.contacts.length === 0) {
          const response = await axios.get(`${API_BASE}/contacts`, authConfig)
          dispatch(fetchContactsSuccess(response.data.contacts))
        }
      } catch {
      }
    }
    loadMissingLists()
  }, [dispatch])

  useEffect(() => {
    if (input.categoryName && !categories.some((category) => category.name === input.categoryName)) {
      setInput((prev) => ({ ...prev, categoryName: '' }))
    }
  }, [categories, input.categoryName])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (loading) return

    if (!input.type || !input.amount || !input.categoryName  || !input.method || !input.date) {
      dispatch(fetchTransactionsFailure('Please fill in type, amount, category, payment and date.'))
      return
    }

    dispatch(fetchTransactionsStart())

    try {
      const response = await axios.post(
        `${API_BASE}/transactions`,
        { ...input, amount: Number(input.amount) },
        { withCredentials: true },
      )

      const saved = response.data.transaction
      dispatch(addTransaction({ ...saved, category: saved.categoryName, amount: Number(saved.amount) }))
      onDone?.()
    } catch (error) {
      dispatch(fetchTransactionsFailure(errMessage(error, 'Could not save the transaction.')))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="glass grid grid-cols-2 gap-1 rounded-2xl p-1">
        {[
          { value: 'expense', label: 'Expense', icon: ArrowUpRight },
          { value: 'income', label: 'Income', icon: ArrowDownLeft },
        ].map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setInput({ ...input, type: option.value })}
            className="relative rounded-xl px-3 py-2 text-sm font-semibold"
          >
            {input.type === option.value && (
              <motion.span
                layoutId={compact ? 'tt-c' : 'tt'}
                className="absolute inset-0 rounded-xl bg-[var(--accent)]"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className={`relative z-10 flex items-center justify-center gap-1.5 ${input.type === option.value ? 'text-white' : 'text-muted'}`}>
              <option.icon size={15} /> {option.label}
            </span>
          </button>
        ))}
      </div>

      {input.type === 'expense' && budget.limit > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--inset)] px-3 py-2.5 text-xs font-semibold text-[var(--text)]">
          {budget.level.key === 'ok' ? <ShieldCheck size={15} /> : <AlertTriangle size={15} />}
          <span>{budget.message}</span>
        </div>
      )}

      <Field label="Amount">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-muted">₹</span>
          <GlassInput
            type="number"
            inputMode="decimal"
            name="amount"
            value={input.amount}
            onChange={handleChange}
            placeholder="0"
            className="pl-9 text-lg font-bold"
            autoFocus
          />
        </div>
        {input.amount !== '' && Number(input.amount) > 0 && (
          <p className="mt-1.5 text-sm font-semibold text-muted">{currency(input.amount)}</p>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <SearchableSelect
            value={input.categoryName}
            onChange={(categoryName) => setInput({ ...input, categoryName })}
            options={categoryOptions}
            disabled={!input.type}
            placeholder={input.type ? 'Search categories…' : 'Pick a type first'}
            emptyMessage={
              !input.type
                ? 'Pick a type first'
                : categoryOptions.length === 0
                  ? `No ${input.type} categories yet — add one on the Categories page`
                  : 'No categories match'
            }
          />
        </Field>
        <Field label="Payment">
          <GlassSelect name="method" value={input.method} onChange={handleChange}>
            <option value="">Select a payment method…</option>
            {paymentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </GlassSelect>
        </Field>
      </div>

      {!compact && (
        <Field label="Date">
          <GlassInput type="date" name="date" value={input.date} onChange={handleChange} />
        </Field>
      )}

      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--inset)] px-3 py-2.5">
        <input
          type="checkbox"
          checked={showAdditional}
          onChange={(event) => setShowAdditional(event.target.checked)}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        <span className="text-sm font-medium">Additional information</span>
      </label>

      {showAdditional && (
        <div className="space-y-4">
          <Field label="Description">
            <GlassInput
              name="description"
              value={input.description}
              onChange={handleChange}
              placeholder="e.g. Lunch with team"
            />
          </Field>

          <Field label="Contact (optional)">
            <SearchableSelect
              value={input.contactName}
              onChange={(contactName) => setInput({ ...input, contactName })}
              options={state.contacts.map((contact) => ({
                value: contact.name,
                label: contact.name,
              }))}
              placeholder="Search contacts..."
              emptyMessage={
                state.contacts.length === 0
                  ? 'No contacts added yet'
                  : 'No contacts match'
              }
            />
          </Field>

          <Field label="Notes">
            <GlassInput name="notes" value={input.notes} onChange={handleChange} placeholder="Optional" />
          </Field>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-400">
          <AlertTriangle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--inset)] px-4 py-3">
        <span className="text-sm font-medium text-muted">Transaction amount</span>
        <span className="text-lg font-bold text-[var(--text)]">
          {input.amount !== '' && Number(input.amount) > 0 ? currency(input.amount) : '—'}
        </span>
      </div>

      <GlassButton type="submit" variant="primary" className="w-full disabled:opacity-60" size="lg" disabled={loading}>
        {loading ? 'Saving…' : input.type ? `Add ${input.type === 'income' ? 'Income' : 'Expense'}` : 'Add Transaction'}
      </GlassButton>
    </form>
  )
}
