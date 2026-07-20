import { useState } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { Trash2, Check, X, Pencil } from 'lucide-react'
import Icon from './ui/Icon.jsx'
import { currency } from '../lib/format.js'
import { useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'

const DELETE_THRESHOLD = -96

export default function TransactionRow({ tx, category, categories, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [hover, setHover] = useState(false)
  const x = useMotionValue(0)
  const zoneOpacity = useTransform(x, [DELETE_THRESHOLD, 0], [1, 0])
  const zoneScale = useTransform(x, [DELETE_THRESHOLD, -20, 0], [1, 0.7, 0.5])
  const inc = tx.type === 'income'

  const canDelete = typeof onDelete === 'function'
  const canEdit = typeof onUpdate === 'function'

  const handleDragEnd = (_, info) => {
    if (canDelete && (info.offset.x < DELETE_THRESHOLD || info.velocity.x < -600)) onDelete()
    else animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
  }

  const state = useSelector(selectAppState, shallowEqual)
  const bankOptions = (state.bankAccounts || []).map((b) => ({ value: b.bankName, label: b.bankName }))
  const fallbackOption = tx.method && !['Cash', ...bankOptions.map((o) => o.value)].includes(tx.method)
    ? [{ value: tx.method, label: tx.method }]
    : []
  const [form, setForm] = useState(() => ({
    amount: tx.amount, category: tx.category, description: tx.description, method: tx.method,
  }))
  const cats = categories.filter((c) => c.kind === tx.type)
  const paymentOptions = [
    { value: 'Cash', label: 'Cash' },
    ...bankOptions,
    ...fallbackOption,
  ]
  const saveEdit = () => {
    onUpdate({
      amount: Number(form.amount) || tx.amount,
      category: form.category,
      description: form.description || tx.category,
      method: form.method,
    })
    setEditing(false)
  }

  if (editing) {
    return (
      <motion.div layout className="rounded-lg border border-[var(--border-strong)] bg-[var(--inset)] p-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="glass-input flex-1 rounded-md px-3 py-2 text-sm"
            placeholder="Description"
            autoFocus
          />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="glass-input rounded-md px-3 py-2 text-sm">
            {cats.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="glass-input rounded-md px-3 py-2 text-sm">
            {paymentOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <input
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="glass-input font-num w-full rounded-md px-3 py-2 text-sm font-bold sm:w-28"
            placeholder="Amount"
          />
          <div className="flex gap-1.5">
            <button onClick={saveEdit} className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent)] text-white transition hover:opacity-90" aria-label="Save">
              <Check size={16} />
            </button>
            <button onClick={() => setEditing(false)} className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] text-muted transition hover:text-[var(--text)]" aria-label="Cancel">
              <X size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      layout
      className="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
    >
      {canDelete && (
        <motion.div
          style={{ opacity: hover ? 0 : zoneOpacity }}
          className="pointer-events-none absolute inset-y-0 right-0 flex w-16 items-center justify-end pr-2"
        >
          <motion.span style={{ scale: zoneScale }} className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--text)] text-[var(--bg)]">
            <Trash2 size={16} />
          </motion.span>
        </motion.div>
      )}

      <motion.div
        drag={canDelete ? 'x' : false}
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.12}
        style={{ x }}
        onDragEnd={handleDragEnd}
        onDoubleClick={canEdit ? () => setEditing(true) : undefined}
        whileTap={canDelete ? { cursor: 'grabbing' } : undefined}
        className={`relative flex items-center gap-3 rounded-lg px-2.5 py-2.5 transition hover:bg-[var(--inset)] sm:gap-3.5 ${canDelete ? 'cursor-grab' : ''}`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-2)] text-[var(--text-muted)]">
          <Icon name={category?.icon || 'Shapes'} size={18} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-tight">{tx.description}</p>
          <p className="truncate text-xs text-muted">{tx.category} · {tx.method}</p>
        </div>

        <div className="flex items-center gap-2">
          <p className="font-num tnum whitespace-nowrap text-sm font-semibold" style={inc ? { color: 'var(--text)' } : undefined}>
            {inc ? '+' : '−'}{currency(tx.amount)}
          </p>
          {(canEdit || canDelete) && (
            <div className={`hidden items-center gap-0.5 transition-opacity sm:flex ${hover ? 'opacity-100' : 'opacity-0'}`}>
              {canEdit && (
                <button onClick={(e) => { e.stopPropagation(); setEditing(true) }} className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:bg-[var(--card)] hover:text-[var(--text)]" aria-label="Edit">
                  <Pencil size={14} />
                </button>
              )}
              {canDelete && (
                <button onClick={(e) => { e.stopPropagation(); onDelete() }} className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition hover:bg-[var(--card)] hover:text-[var(--text)]" aria-label="Delete">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
