import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../redux/slices/themeSlice.js'
import axios from 'axios'
import { API_BASE } from '../lib/api.js'

export default function ThemeToggle() {
  const dispatch = useDispatch()
  const dark = useSelector((s) => s.theme.theme === 'dark')

  const onToggle = () => {
    const next = dark ? 'light' : 'dark'
    dispatch(toggleTheme())
    axios
      .patch(`${API_BASE}/auth/preferences`, { theme: next }, { withCredentials: true })
      .catch(() => {})
  }

  return (
    <button
      onClick={onToggle}
      aria-label="Toggle theme"
      className="glass relative flex h-10 w-[70px] items-center rounded-full p-1 transition-all duration-300"
    >
      <motion.div
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-sm"
        animate={{ x: dark ? 30 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        {dark ? <Moon size={16} /> : <Sun size={16} />}
      </motion.div>
      <Sun size={15} className="absolute left-2.5 text-soft" style={{ opacity: dark ? 0.4 : 0 }} />
      <Moon size={15} className="absolute right-2.5 text-soft" style={{ opacity: dark ? 0 : 0.4 }} />
    </button>
  )
}
