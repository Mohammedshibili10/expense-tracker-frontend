import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutGrid, ArrowLeftRight, PieChart, Wallet, Target } from 'lucide-react'

const ITEMS = [
  { to: '/', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { to: '/reports', label: 'Reports', icon: PieChart },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/goals', label: 'Goals', icon: Target },
]

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-stretch justify-around rounded-2xl border border-[var(--border)] bg-[var(--card)]/90 px-2 py-1.5 shadow-lift backdrop-blur-xl lg:hidden">
      {ITEMS.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.end} className="relative flex-1">
          {({ isActive }) => (
            <div className="flex flex-col items-center gap-0.5 py-1.5">
              {isActive && (
                <motion.span
                  layoutId="tab-dot"
                  className="absolute -top-0.5 h-1 w-6 rounded-full"
                  style={{ background: 'var(--accent)' }}
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <span
                className="flex h-8 w-8 items-center justify-center transition-transform"
                style={{ color: isActive ? 'var(--accent-strong)' : 'var(--text-muted)', transform: isActive ? 'translateY(-1px)' : 'none' }}
              >
                <it.icon size={20} strokeWidth={2.1} />
              </span>
              <span
                className="text-[10px] font-semibold"
                style={{ color: isActive ? 'var(--text)' : 'var(--text-muted)' }}
              >
                {it.label}
              </span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
