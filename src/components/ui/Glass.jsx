import { motion } from 'framer-motion'
import { forwardRef } from 'react'

const cn = (...a) => a.filter(Boolean).join(' ')

export function GlassCard({ className, children, hover = true, reflect = true, ...props }) {
  return (
    <div
      className={cn(
        'glass rounded-3xl glass-reflect',
        hover && 'glass-hover',
        reflect && 'glass-reflect',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const GlassButton = forwardRef(function GlassButton(
  { className, children, variant = 'default', size = 'md', as, ...props },
  ref
) {
  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    icon: 'p-2.5',
  }
  const variants = {
    default:
      'glass text-[var(--text)] hover:shadow-[var(--glass-hover-glow)]',
    primary:
      'text-white border border-white/20 shadow-lg shadow-brand-indigo/30 bg-gradient-to-br from-brand-blue to-brand-purple hover:shadow-brand-purple/40',
    ghost: 'text-muted hover:text-[var(--text)] hover:bg-white/5',
    danger:
      'text-white bg-gradient-to-br from-rose-500 to-red-500 border border-white/20 shadow-lg shadow-rose-500/25',
  }
  const Comp = motion[as || 'button']
  return (
    <Comp
      ref={ref}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-300 select-none',
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  )
})

export function Field({ label, error, children, className }) {
  return (
    <label className={cn('block', className)}>
      {label && (
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
          {label}
        </span>
      )}
      {children}
      {error && <span className="mt-1 block text-xs text-rose-400">{error}</span>}
    </label>
  )
}

export const GlassInput = forwardRef(function GlassInput({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        'glass-input w-full rounded-2xl px-4 py-3 text-sm font-medium',
        className
      )}
      {...props}
    />
  )
})

export const GlassSelect = forwardRef(function GlassSelect({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'glass-input w-full appearance-none rounded-2xl px-4 py-3 text-sm font-medium',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
})

export function GlassTextarea({ className, ...props }) {
  return (
    <textarea
      className={cn('glass-input w-full rounded-2xl px-4 py-3 text-sm font-medium', className)}
      {...props}
    />
  )
}

export function Chip({ active, children, className, ...props }) {
  return (
    <button
      className={cn(
        'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-300',
        active
          ? 'bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-md shadow-brand-purple/30'
          : 'glass text-muted hover:text-[var(--text)]',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
