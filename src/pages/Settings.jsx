import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  User, CreditCard, Landmark, LogOut, Check,
  Trash2, Users, Bell, Pencil, AlertTriangle, X,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { logout, updateProfile } from '../redux/slices/authSlice.js'
import { authApi } from '../lib/api.js'
import { PAYMENT_METHODS } from '../lib/seed.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput } from '../components/ui/Glass.jsx'
import Panel from '../components/ui/Panel.jsx'

function Card({ icon: I, title, subtitle, action, children, className = '' }) {
  return (
    <div className={`tile p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {I && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--inset)] text-[var(--text-muted)]">
              <I size={17} />
            </span>
          )}
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight">{title}</h3>
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [toast, setToast] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetText, setResetText] = useState('')

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2200) }

  const startEdit = () => { setName(user?.name || ''); setEmail(user?.email || ''); setEditing(true) }
  const cancelEdit = () => { setName(user?.name || ''); setEmail(user?.email || ''); setEditing(false) }
  const saveProfile = (e) => {
    e.preventDefault()
    dispatch(updateProfile({ name: name.trim() || user?.name, email: email.trim() || user?.email }))
    setEditing(false)
    showToast('Profile updated')
  }

  const closeReset = () => { setConfirmReset(false); setResetText('') }
  const doReset = () => {
    if (resetText !== 'RESET') return
    dispatch({ type: 'app/resetAll' })
    closeReset()
    navigate('/')
  }

  const quickLinks = [
    { icon: Users, label: 'Contacts', to: '/contacts' },
    { icon: Landmark, label: 'Accounts', to: '/accounts' },
    { icon: Bell, label: 'Notifications', to: '/notifications' },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Settings" subtitle="Manage your account & preferences" />

      <Card
        icon={User}
        title="Profile"
        action={
          !editing && (
            <button
              onClick={startEdit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-sm font-semibold transition hover:border-[var(--border-strong)]"
            >
              <Pencil size={14} /> Edit
            </button>
          )
        }
      >
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--ink)] text-xl font-bold text-[var(--on-ink)]">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-lg font-semibold">{user?.name}</p>
            </div>
            <p className="truncate text-sm text-muted">{user?.email}</p>
          </div>
        </div>

        {editing ? (
          <form onSubmit={saveProfile} className="mt-5 space-y-3">
            <Field label="Name">
              <GlassInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoFocus />
            </Field>
            <Field label="Email">
              <GlassInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
            </Field>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
                <Check size={16} /> Save changes
              </button>
              <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
                <X size={16} /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-5 divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
            <div className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="text-sm text-muted">Name</dt>
              <dd className="truncate text-sm font-medium">{user?.name || '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="text-sm text-muted">Email</dt>
              <dd className="truncate text-sm font-medium">{user?.email || '—'}</dd>
            </div>
          </dl>
        )}
      </Card>

      <Card icon={CreditCard} title="Payment Methods" subtitle="Available for logging transactions">
        <div className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
          {PAYMENT_METHODS.map((m) => (
            <div key={m} className="flex items-center justify-between px-4 py-2.5">
              <span className="text-sm font-medium">{m}</span>
              <Check size={16} className="text-[var(--text-muted)]" />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        {quickLinks.map((l) => (
          <button
            key={l.label}
            onClick={() => navigate(l.to)}
            className="tile tile-hover flex flex-col items-center gap-2 py-5 text-center"
          >
            <l.icon size={20} className="text-[var(--text-muted)]" />
            <span className="text-sm font-semibold">{l.label}</span>
          </button>
        ))}
      </div>

      <Card icon={AlertTriangle} title="Account" subtitle="Session & data controls">
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => { authApi.logout().catch(() => {}); dispatch(logout()); navigate('/') }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--border-strong)]"
          >
            <LogOut size={16} /> Sign out
          </button>
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--border-strong)]"
          >
            <Trash2 size={16} /> Reset app data
          </button>
        </div>
      </Card>

      <Panel open={confirmReset} onClose={closeReset} title="Reset app data?" subtitle="This action cannot be undone" width="max-w-md">
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--inset)] p-3 text-sm">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
            <p className="text-muted">
              This permanently erases all transactions, budgets, goals, investments, debts, accounts, contacts and settings, restoring the demo defaults.
            </p>
          </div>
          <Field label="Type RESET to confirm">
            <GlassInput value={resetText} onChange={(e) => setResetText(e.target.value)} placeholder="RESET" autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={doReset}
              disabled={resetText !== 'RESET'}
              className="rounded-lg bg-[var(--accent)] py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset everything
            </button>
            <button onClick={closeReset} className="rounded-lg border border-[var(--border)] py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
              Cancel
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
