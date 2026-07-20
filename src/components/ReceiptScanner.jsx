import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X, UploadCloud, FileText, ScanLine, Check, Sparkles, RefreshCw,
  Image as ImageIcon, CheckCircle2,
} from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { addTransaction } from '../redux/slices/transactionsSlice.js'
import { addNotification } from '../redux/slices/notificationsSlice.js'
import { generateReceipt, SCAN_STEPS } from '../lib/receiptMock.js'
import { currency } from '../lib/format.js'
import { Field, GlassInput, GlassSelect, GlassButton } from './ui/Glass.jsx'

const ACCEPT = '.jpg,.jpeg,.png,.pdf,.heic,image/jpeg,image/png,application/pdf,image/heic'
const okType = (f) => /\.(jpe?g|png|pdf|heic)$/i.test(f.name)
const kb = (n) => (n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)

function Confidence({ label, value }) {
  const tone = value >= 97 ? '#16a34a' : value >= 90 ? '#0ea5a4' : '#d97706'
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-semibold text-muted">{label}</span>
        <span className="font-num font-bold" style={{ color: tone }}>{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--inset)]">
        <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className="h-full rounded-full" style={{ background: tone }} />
      </div>
    </div>
  )
}

export default function ReceiptScanner({ open, onClose }) {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const bankOptions = (state.bankAccounts || []).map((b) => ({ value: b.bankName, label: b.bankName, account: b }))
  const defaultMethod = (() => {
    if (state.defaultPaymentMethod === 'Cash') return 'Cash'
    const bank = (state.bankAccounts || []).find((b) => b.id === state.defaultBankAccountId)
    return bank?.bankName || 'Cash'
  })()
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus] = useState('upload')
  const [step, setStep] = useState(0)
  const [data, setData] = useState(null)
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const expenseCats = state.categories.filter((c) => c.kind === 'expense')

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setDrag(false); setFile(null); setPreview(null); setStatus('upload')
    setStep(0); setData(null); setForm(null); setSaved(false); setError('')
  }
  const close = () => { reset(); onClose?.() }

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    const prevFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus()
    }
  }, [open])

  const onFile = (f) => {
    if (!f) return
    if (!okType(f)) { setError('Please upload a JPG, PNG, PDF or HEIC file.'); return }
    setError('')
    setFile(f)
    const isImg = /\.(jpe?g|png)$/i.test(f.name)
    setPreview(isImg ? URL.createObjectURL(f) : null)
    setStatus('preview')
  }

  const startScan = () => { setStep(0); setStatus('scanning') }

  useEffect(() => {
    if (status !== 'scanning') return
    if (step >= SCAN_STEPS.length) {
      const d = generateReceipt()
      const safeMethod = d.method === 'Bank' ? defaultMethod : d.method
      setData(d)
      setForm({ title: d.title, amount: String(d.amount), category: d.category, date: d.date.slice(0, 10), method: safeMethod, notes: d.notes })
      const t = setTimeout(() => setStatus('review'), 450)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setStep((i) => i + 1), 640)
    return () => clearTimeout(t)
  }, [status, step])

  const save = () => {
    dispatch(addTransaction({
      type: 'expense',
      amount: Number(form.amount) || 0,
      category: form.category,
      description: form.title || form.category,
      method: form.method,
      date: new Date(form.date).toISOString(),
      notes: form.notes,
    }))
    dispatch(addNotification({ title: 'Expense added via AI scan', body: `${form.title} · ${currency(form.amount)}`, kind: 'success' }))
    setSaved(true)
    setTimeout(close, 1200)
  }

  if (!open) return null

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} onClick={close}>
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" aria-hidden="true" />

          <motion.div
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--card)] shadow-lift"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] p-4 sm:p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--on-ink)]">
                <ScanLine size={19} />
              </span>
              <div className="flex-1">
                <h3 className="font-display text-lg font-semibold leading-tight tracking-tight">AI Receipt Scanner</h3>
                <p className="text-xs text-muted">Upload a receipt — we'll extract the details</p>
              </div>
              <span className="hidden items-center gap-1 rounded-full bg-[var(--accent-tint)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-strong)] sm:inline-flex">
                <Sparkles size={12} /> Demo AI
              </span>
              <button onClick={close} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-[var(--inset)] hover:text-[var(--text)]"><X size={18} /></button>
            </div>

            <div className="overflow-y-auto p-4 no-scrollbar sm:p-6">
              <AnimatePresence mode="wait">
                {status === 'upload' && (
                  <motion.div key="upload" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <div
                      onClick={() => inputRef.current?.click()}
                      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
                      onDragLeave={() => setDrag(false)}
                      onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]) }}
                      className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition ${drag ? 'border-[var(--accent)] bg-[var(--accent-tint)]' : 'border-[var(--border-strong)] bg-[var(--inset)] hover:border-[var(--accent)]'}`}
                    >
                      <motion.span animate={{ y: drag ? -4 : 0 }} className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--card)] text-[var(--accent-strong)] shadow-soft">
                        <UploadCloud size={30} />
                      </motion.span>
                      <div>
                        <p className="font-semibold">Drag & drop your receipt here</p>
                        <p className="mt-1 text-sm text-muted">or <span className="font-semibold text-[var(--accent-strong)]">browse files</span></p>
                      </div>
                      <div className="mt-1 flex flex-wrap justify-center gap-1.5">
                        {['JPG', 'PNG', 'PDF', 'HEIC'].map((t) => (
                          <span key={t} className="rounded-md bg-[var(--card)] px-2 py-0.5 text-[10px] font-bold text-muted">{t}</span>
                        ))}
                      </div>
                    </div>
                    {error && <p className="mt-3 text-center text-sm font-semibold text-[var(--neg)]">{error}</p>}
                    <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                  </motion.div>
                )}

                {status === 'preview' && (
                  <motion.div key="preview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                    <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--inset)] p-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--card)]">
                        {preview
                          ? <img src={preview} alt="Receipt" className="h-full w-full object-cover" />
                          : <FileText size={30} className="text-muted" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{file?.name}</p>
                        <p className="text-xs text-muted">{kb(file?.size || 0)} · ready to scan</p>
                        <button onClick={() => inputRef.current?.click()} className="mt-1.5 text-xs font-semibold text-[var(--accent-strong)] link-underline">Choose another file</button>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-tint)] text-[var(--accent-strong)]"><ImageIcon size={18} /></span>
                    </div>
                    <GlassButton variant="primary" size="lg" className="w-full" onClick={startScan}>
                      <Sparkles size={18} /> Scan with AI
                    </GlassButton>
                    <input ref={inputRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                  </motion.div>
                )}

                {status === 'scanning' && (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-6">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                      <span className="absolute inset-0 rounded-full bg-[var(--accent-tint)] animate-pulse-ring" />
                      <span className="absolute inset-2 rounded-full opacity-40 blur-md conic-ring animate-spin-slow" />
                      <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--on-ink)]">
                        <ScanLine size={30} />
                      </span>
                    </div>
                    <p className="mt-6 font-display text-lg font-semibold tracking-tight">Scanning your receipt…</p>
                    <div className="mt-5 w-full max-w-sm space-y-2.5">
                      {SCAN_STEPS.map((s, i) => {
                        const done = i < step
                        const active = i === step
                        return (
                          <div key={s} className="flex items-center gap-3">
                            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-white transition ${done ? 'bg-[var(--pos)]' : active ? 'bg-[var(--accent)]' : 'bg-[var(--inset)]'}`}>
                              {done ? <Check size={13} strokeWidth={3} /> : active ? <RefreshCw size={12} className="animate-spin" /> : <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-soft)]" />}
                            </span>
                            <span className={`text-sm font-medium ${done || active ? 'text-[var(--text)]' : 'text-soft'}`}>{s}</span>
                          </div>
                        )
                      })}
                    </div>
                  </motion.div>
                )}

                {status === 'review' && form && (
                  <motion.div key="review" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--pos)]/30 bg-[var(--pos)]/10 p-3 text-sm font-semibold" style={{ color: 'var(--pos)' }}>
                      <CheckCircle2 size={18} /> AI successfully extracted receipt details.
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--inset)] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <p className="eyebrow">Merchant</p>
                          <p className="font-display text-lg font-semibold tracking-tight">{data.merchant}</p>
                        </div>
                        <p className="font-num tnum text-2xl font-bold" style={{ color: 'var(--accent-strong)' }}>{currency(form.amount)}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                        <Confidence label="Merchant" value={data.confidence.merchant} />
                        <Confidence label="Amount" value={data.confidence.amount} />
                        <Confidence label="Category" value={data.confidence.category} />
                        <Confidence label="Date" value={data.confidence.date} />
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <Field label="Title">
                        <GlassInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Amount">
                          <GlassInput type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                        </Field>
                        <Field label="Category">
                          <GlassSelect value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                            {expenseCats.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                          </GlassSelect>
                        </Field>
                        <Field label="Date">
                          <GlassInput type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                        </Field>
                        <Field label="Payment Method">
                          <GlassSelect value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
                            {[{ value: 'Cash', label: 'Cash' }, ...bankOptions].map((option) => (
                              <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                          </GlassSelect>
                        </Field>
                      </div>
                      <Field label="Notes">
                        <GlassInput value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                      </Field>
                    </div>

                    <div className="flex gap-2.5">
                      <button onClick={reset} className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-muted transition hover:text-[var(--text)]">
                        <RefreshCw size={15} /> Rescan
                      </button>
                      <GlassButton variant="primary" size="lg" className="flex-1" onClick={save}>
                        <Check size={18} /> Save Expense
                      </GlassButton>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {saved && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[var(--card)]">
                  <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} className="flex h-20 w-20 items-center justify-center rounded-full text-white" style={{ background: 'var(--pos)' }}>
                    <Check size={40} strokeWidth={3} />
                  </motion.span>
                  <p className="font-display text-xl font-semibold tracking-tight">Expense saved!</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
    </motion.div>
  )
}
