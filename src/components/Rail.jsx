import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutGrid, ArrowLeftRight, PieChart, Wallet, Target, Users, HandCoins,
  LineChart, Landmark, Settings as SettingsIcon, Compass, PanelLeftClose, PanelLeftOpen,
  CirclePlus, ScanLine, Tags, LogOut,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/slices/authSlice.js'
import { toggleSidebar } from '../redux/slices/uiSlice.js'
import { authApi } from '../lib/api.js'
import { useUI } from '../store/ui.jsx'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { to: '/reports', label: 'Reports', icon: PieChart },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/investments', label: 'Investments', icon: LineChart },
  { to: '/bank-accounts', label: 'Payment Methods', icon: Landmark },
  { to: '/debts', label: 'Debts', icon: HandCoins },
  { to: '/contacts', label: 'People', icon: Users },
  { to: '/categories', label: 'Categories', icon: Tags },
]

function SideLink({ to, label, icon: I, end, collapsed }) {
  return (
    <NavLink to={to} end={end} title={collapsed ? label : undefined} className="relative block">
      {({ isActive }) => (
        <span className={`relative flex items-center rounded-xl py-2.5 text-sm font-semibold ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'}`}>
          {isActive && (
            <motion.span
              layoutId="side-active"
              className="absolute inset-0 rounded-xl"
              style={{ background: 'var(--accent-tint)' }}
              transition={{ type: 'spring', stiffness: 480, damping: 40 }}
            />
          )}
          {isActive && (
            <motion.span
              layoutId="side-bar"
              className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full"
              style={{ background: 'var(--accent)' }}
              transition={{ type: 'spring', stiffness: 480, damping: 40 }}
            />
          )}
          <I
            size={20}
            strokeWidth={2.1}
            className="relative z-10 shrink-0"
            style={{ color: isActive ? 'var(--accent-strong)' : 'var(--text-muted)' }}
          />
          {!collapsed && (
            <span
              className="relative z-10 whitespace-nowrap"
              style={{ color: isActive ? 'var(--text)' : 'var(--text-muted)' }}
            >
              {label}
            </span>
          )}
        </span>
      )}
    </NavLink>
  )
}

export default function Rail() {
  const dispatch = useDispatch()
  const collapsed = useSelector((s) => !!s.ui.sidebarCollapsed)
  const { openAdd, openScanner } = useUI()
  const navigate = useNavigate()

  const handleLogout = () => {
    authApi.logout().catch(() => {})
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 248 }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      className="fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-[var(--border)] bg-[var(--card)]/70 py-5 backdrop-blur-xl lg:flex"
    >
      <div className={`mb-6 flex items-center px-3 ${collapsed ? 'justify-center' : 'gap-2.5 px-4'}`}>
        <button
          onClick={() => navigate('/')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--ink)] text-[var(--on-ink)] transition-transform hover:rotate-6"
          aria-label="Atlas home"
        >
          <Compass size={22} />
        </button>
        {!collapsed && (
          <>
            <span className="font-display flex-1 truncate whitespace-nowrap text-xl font-semibold tracking-tight">
              Atlas
            </span>
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--text)]"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </>
        )}
      </div>

      <div className={`mb-3 flex items-center gap-2 px-3 ${collapsed ? 'justify-center' : ''}`}>
        <button
          onClick={openAdd}
          title="Quick create"
          className={`flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] text-sm font-semibold text-white transition hover:opacity-90 ${collapsed ? 'h-10 w-10' : 'h-10 flex-1'}`}
        >
          <CirclePlus size={18} /> {!collapsed && 'Quick Create'}
        </button>
        {!collapsed && (
          <button
            onClick={openScanner}
            title="Scan receipt"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-muted)] transition hover:text-[var(--text)]"
          >
            <ScanLine size={16} />
          </button>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map((n) => <SideLink key={n.to} {...n} collapsed={collapsed} />)}
      </nav>

      <div className="mt-2 flex flex-col gap-1 px-3">
        <SideLink to="/settings" label="Settings" icon={SettingsIcon} collapsed={collapsed} />

        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign out' : undefined}
          aria-label="Sign out"
          className={`flex items-center rounded-xl py-2.5 text-sm font-semibold text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--text)] ${
            collapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
        >
          <LogOut size={20} strokeWidth={2.1} className="shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">Sign out</span>}
        </button>

        {collapsed && (
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="flex items-center justify-center rounded-xl px-3 py-2.5 text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--text)]"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen size={20} />
          </button>
        )}
      </div>
    </motion.aside>
  )
}
