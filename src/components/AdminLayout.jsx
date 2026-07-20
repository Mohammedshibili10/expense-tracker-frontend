import { Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, LogOut } from 'lucide-react'
import Background from './ui/Background.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/slices/authSlice.js'
import { authApi } from '../lib/api.js'

export default function AdminLayout() {
  const dispatch = useDispatch()
  const user = useSelector((s) => s.auth.user)
  const navigate = useNavigate()
  const name = user?.fullName || user?.name || 'Admin'

  const signOut = () => {
    authApi.logout().catch(() => {})
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div className="relative min-h-screen">
      <Background />

      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--ink)] text-[var(--on-ink)]">
            <ShieldCheck size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold leading-tight tracking-tight">Atlas Admin</p>
            <p className="truncate text-xs text-muted">Signed in as {name} · Administrator</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6"
      >
        <Outlet />
      </motion.main>
    </div>
  )
}
