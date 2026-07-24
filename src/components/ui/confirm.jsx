import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Panel from './Panel.jsx'

// A single confirmation popup shared by every delete/destructive action.
// Usage: const confirm = useConfirm(); if (!(await confirm({ title, message }))) return
const ConfirmContext = createContext(() => Promise.resolve(false))

export const useConfirm = () => useContext(ConfirmContext)

const DEFAULTS = {
  title: 'Are you sure?',
  message: 'This action cannot be undone.',
  confirmLabel: 'Delete',
  cancelLabel: 'Cancel',
}

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  const resolverRef = useRef(null)

  const confirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve
      setDialog({ ...DEFAULTS, ...options })
    })
  }, [])

  const settle = (result) => {
    resolverRef.current?.(result)
    resolverRef.current = null
    setDialog(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      <Panel open={!!dialog} onClose={() => settle(false)} title={dialog?.title} width="max-w-md">
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--inset)] p-3 text-sm">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
            <p className="text-muted">{dialog?.message}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => settle(true)}
              className="rounded-lg bg-[var(--accent)] py-3 text-sm font-bold text-white transition hover:opacity-90"
            >
              {dialog?.confirmLabel}
            </button>
            <button
              onClick={() => settle(false)}
              className="rounded-lg border border-[var(--border)] py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]"
            >
              {dialog?.cancelLabel}
            </button>
          </div>
        </div>
      </Panel>
    </ConfirmContext.Provider>
  )
}
