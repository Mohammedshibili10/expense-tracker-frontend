import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  User, CreditCard, Landmark, LogOut, Check,
  Trash2, Users, Bell, Pencil, AlertTriangle, X, UserX,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { logout, updateProfile } from '../redux/slices/authSlice.js'
import { authApi, API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import { PAYMENT_METHODS } from '../lib/seed.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput } from '../components/ui/Glass.jsx'
import { useConfirm } from '../components/ui/confirm.jsx'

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
  const confirm = useConfirm()

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [toast, setToast] = useState('')

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(''), 2200) }

  const startEdit = () => { setName(user?.name || ''); setEmail(user?.email || ''); setEditing(true) }
  const cancelEdit = () => { setName(user?.name || ''); setEmail(user?.email || ''); setEditing(false) }
  const saveProfile = (e) => {
    e.preventDefault()
    dispatch(updateProfile({ name: name.trim() || user?.name, email: email.trim() || user?.email }))
    setEditing(false)
    showToast('Profile updated')
  }

  const handleReset = async () => {
    const ok = await confirm({
      title: 'Reset app data?',
      message: 'This permanently erases all your transactions, budgets, goals, investments, debts, accounts, contacts and categories. Your account is kept.',
      confirmLabel: 'Reset everything',
    })
    if (!ok) return
    try {
      await axios.post(`${API_BASE}/auth/reset-data`, {}, { withCredentials: true })
      dispatch({ type: 'app/resetAll' })
      navigate('/')
      showToast('App data reset')
    } catch (error) {
      showToast(errMessage(error, 'Could not reset app data.'))
    }
  }

  const handleDeleteAccount = async () => {
    const ok = await confirm({
      title: 'Delete account?',
      message: 'Your account will be deactivated and you will be signed out. Contact support to restore it.',
      confirmLabel: 'Delete account',
    })
    if (!ok) return
    try {
      await axios.delete(`${API_BASE}/auth/account`, { withCredentials: true })
      dispatch(logout())
      navigate('/login')
    } catch (error) {
      showToast(errMessage(error, 'Could not delete your account.'))
    }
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
            onClick={handleReset}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--border-strong)]"
          >
            <Trash2 size={16} /> Reset app data
          </button>
        </div>
        <button
          onClick={handleDeleteAccount}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20"
        >
          <UserX size={16} /> Delete account
        </button>
      </Card>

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
