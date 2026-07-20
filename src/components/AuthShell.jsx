import { useState } from 'react'
import { Eye, EyeOff, LineChart, Target, Wallet } from 'lucide-react'
import { Field, GlassInput } from './ui/Glass.jsx'

const cn = (...a) => a.filter(Boolean).join(' ')

const HIGHLIGHTS = [
  { icon: LineChart, title: 'Cashflow at a glance', body: 'Income against spending, month over month.' },
  { icon: Target, title: 'Budgets that hold', body: 'Per-category limits you can actually track.' },
  { icon: Wallet, title: 'One ledger for everything', body: 'Cash, banks, debts, goals and investments.' },
]

function Brandmark({ tone = 'plain', className }) {
  const ink = tone === 'ink'
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'grid h-8 w-8 place-items-center rounded-md border',
          ink ? 'border-white/15 bg-white/10' : 'border-[var(--border)] bg-[var(--inset)]'
        )}
      >
        <Wallet size={16} />
      </span>
      <span className="font-display text-sm font-semibold tracking-tight">Atlas</span>
    </div>
  )
}

function FieldNote({ id, error, hint }) {
  if (error) {
    return (
      <span id={`${id}-error`} role="alert" className="mt-1.5 block text-xs text-rose-400">
        {error}
      </span>
    )
  }
  if (hint) {
    return (
      <span id={`${id}-hint`} className="mt-1.5 block text-xs text-soft">
        {hint}
      </span>
    )
  }
  return null
}

export function AuthField({ id, label, error, hint, className, ...props }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <Field label={label}>
      <GlassInput
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn('aria-[invalid=true]:border-rose-400/70', className)}
        {...props}
      />
      <FieldNote id={id} error={error} hint={hint} />
    </Field>
  )
}

export function PasswordField({ id, label, error, hint, className, ...props }) {
  const [shown, setShown] = useState(false)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <Field label={label}>
      <div className="relative">
        <GlassInput
          id={id}
          type={shown ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn('pr-11 aria-[invalid=true]:border-rose-400/70', className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-2xl text-[var(--text-soft)] transition hover:text-[var(--text)]"
        >
          {shown ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <FieldNote id={id} error={error} hint={hint} />
    </Field>
  )
}

export function SubmitButton({ children, ...props }) {
  return (
    <button
      type="submit"
      className="w-full rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--on-ink)] transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
      {...props}
    >
      {children}
    </button>
  )
}

export default function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="ink-surface relative hidden flex-col justify-between p-10 lg:flex xl:p-12">
        <Brandmark tone="ink" />

        <div className="max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-[1.15] tracking-tight xl:text-[40px]">
            Money, beautifully organised.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Track what comes in, what goes out, and what it means — without the spreadsheet.
          </p>
        </div>

        <ul className="space-y-5">
          {HIGHLIGHTS.map(({ icon: I, title: t, body }) => (
            <li key={t} className="flex gap-3.5">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-white/15 bg-white/[0.07]">
                <I size={15} />
              </span>
              <div>
                <p className="text-sm font-medium">{t}</p>
                <p className="text-xs leading-relaxed text-white/55">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:min-h-0">
        <div className="w-full max-w-sm animate-fade-up">
          <Brandmark className="mb-9 lg:hidden" />

          <p className="eyebrow mb-2">{eyebrow}</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
