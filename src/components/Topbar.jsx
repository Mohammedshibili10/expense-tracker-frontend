import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Search, Compass } from 'lucide-react'
import { useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import ThemeToggle from './ThemeToggle.jsx'

const today = () =>
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export default function Topbar() {
  const state = useSelector(selectAppState, shallowEqual)
  const navigate = useNavigate()
  const unread = state.notifications.filter((n) => !n.read).length
  const user = state.user
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== '/') return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      event.preventDefault()
      searchRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const onSearch = (event) => {
    event.preventDefault()
    const term = query.trim()
    if (!term) return
    navigate(`/transactions?q=${encodeURIComponent(term)}`)
    searchRef.current?.blur()
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl">
      <div className="flex w-full items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 lg:hidden" aria-label="Home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--on-ink)]">
            <Compass size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Atlas</span>
        </button>

        <div className="hidden lg:block">
          <p className="eyebrow">{today()}</p>
          <p className="font-display text-lg font-semibold leading-tight tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </p>
        </div>

        <form
          onSubmit={onSearch}
          className="ml-auto hidden items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--inset)] px-3 py-2 text-sm text-[var(--text-soft)] transition focus-within:border-[var(--accent)] md:flex md:w-64"
        >
          <button type="submit" aria-label="Search" className="shrink-0 transition hover:text-[var(--text)]">
            <Search size={16} />
          </button>
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-transparent text-[var(--text)] placeholder:text-[var(--text-soft)] focus:outline-none"
            placeholder="Search transactions…"
          />
          <kbd className="rounded border border-[var(--border)] px-1.5 text-[10px] font-semibold">/</kbd>
        </form>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <ThemeToggle />
          <button
            onClick={() => navigate('/notifications')}
            className="relative rounded-xl p-2.5 text-[var(--text-muted)] transition hover:bg-[var(--inset)] hover:text-[var(--text)]"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-rose ring-2 ring-[var(--bg)]" />
            )}
          </button>
          <button onClick={() => navigate('/settings')} aria-label="Profile" className="ml-0.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-sm font-bold text-[var(--on-ink)]">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
