import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, ShieldCheck } from 'lucide-react'
import { authApi } from '../lib/api.js'
import AuthShell, { AuthField, PasswordField, SubmitButton } from '../components/AuthShell.jsx'

const PHONE_DIGITS = (v) => v.replace(/[^\d+\s-]/g, '')
const digitsOnly = (v) => v.replace(/\D/g, '')

const STEPS = [
  { key: 'phone', label: 'Phone' },
  { key: 'otp', label: 'Verify' },
  { key: 'mpin', label: 'New MPIN' },
]

function Stepper({ current }) {
  const activeIndex = STEPS.findIndex((s) => s.key === current)
  return (
    <ol className="mb-8 flex items-center gap-2">
      {STEPS.map((s, i) => {
        const done = i < activeIndex
        const active = i === activeIndex
        return (
          <li key={s.key} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-semibold transition ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-ink)]'
                  : done
                    ? 'border-[var(--accent)] text-[var(--accent-strong)]'
                    : 'border-[var(--border)] text-[var(--text-soft)]'
              }`}
            >
              {done ? <Check size={14} /> : i + 1}
            </span>
            <span className={`text-xs font-semibold ${active || done ? 'text-[var(--text)]' : 'text-[var(--text-soft)]'}`}>
              {s.label}
            </span>
            {i < STEPS.length - 1 && <span className="ml-1 h-px flex-1 bg-[var(--border)]" />}
          </li>
        )
      })}
    </ol>
  )
}

export default function ForgotMpin() {
  const navigate = useNavigate()

  const [step, setStep] = useState('phone')
  const [input, setInput] = useState({ phone: '', otp: '', mpin: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [devOtp, setDevOtp] = useState('')
  const [done, setDone] = useState(false)

  const handleChange = (key) => (event) => {
    let { value } = event.target
    if (key === 'phone') value = PHONE_DIGITS(value)
    else if (key === 'otp') value = digitsOnly(value).slice(0, 6)
    else if (key === 'mpin') value = digitsOnly(value).slice(0, 4)
    setInput((prev) => ({ ...prev, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: '' } : e))
    setServerError('')
  }

  const sendOtp = async (event) => {
    event.preventDefault()
    const next = {}
    if (!input.phone.trim()) next.phone = 'Phone number is required.'
    else if (digitsOnly(input.phone).length < 7) next.phone = 'Enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setServerError('')
    try {
      const res = await authApi.sendResetOtp(input.phone.trim())
      setDevOtp(res.devOtp || '')
      setInput((prev) => ({ ...prev, otp: '' }))
      setStep('otp')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    if (input.otp.length !== 6) {
      setErrors({ otp: 'Enter the 6-digit code.' })
      return
    }
    setLoading(true)
    setServerError('')
    try {
      await authApi.verifyOtp(input.phone.trim(), input.otp)
      setStep('mpin')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const resendOtp = async () => {
    setLoading(true)
    setServerError('')
    setErrors({})
    try {
      const res = await authApi.resendOtp(input.phone.trim(), 'reset')
      setDevOtp(res.devOtp || '')
      setInput((prev) => ({ ...prev, otp: '' }))
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const resetMpin = async (event) => {
    event.preventDefault()
    if (input.mpin.length !== 4) {
      setErrors({ mpin: 'MPIN must be 4 digits.' })
      return
    }
    setLoading(true)
    setServerError('')
    try {
      await authApi.resetMpin(input.phone.trim(), input.mpin)
      setDone(true)
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <AuthShell eyebrow="Reset MPIN" title="MPIN updated" subtitle="Your MPIN has been reset.">
        <div className="space-y-6">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--inset)] px-4 py-3.5 text-sm font-medium text-[var(--text)]">
            <ShieldCheck size={18} className="shrink-0 text-[var(--accent-strong)]" />
            <span>You can now sign in with your new MPIN.</span>
          </div>
          <SubmitButton onClick={() => navigate('/login')}>Back to sign in</SubmitButton>
        </div>
      </AuthShell>
    )
  }

  const subtitleByStep = {
    phone: 'Enter your registered mobile number to receive a code.',
    otp: `We sent a 6-digit code to ${input.phone.trim()}.`,
    mpin: 'Set a new 4-digit MPIN for your account.',
  }

  return (
    <AuthShell eyebrow="Reset MPIN" title="Forgot your MPIN?" subtitle={subtitleByStep[step]}>
      <Stepper current={step} />

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm font-medium text-rose-400"
        >
          {serverError}
        </div>
      )}

      {step === 'phone' && (
        <form onSubmit={sendOtp} noValidate className="space-y-5">
          <AuthField
            id="phone"
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            autoFocus
            placeholder="+91 98765 43210"
            name="phone"
            value={input.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
          />

          <SubmitButton disabled={loading}>{loading ? 'Sending…' : 'Send OTP'}</SubmitButton>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={verifyOtp} noValidate className="space-y-5">
          <AuthField
            id="otp"
            label="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            placeholder="6-digit code"
            className="tnum tracking-[0.4em]"
            name="otp"
            value={input.otp}
            onChange={handleChange('otp')}
            error={errors.otp}
            hint={devOtp ? `Dev code: ${devOtp}` : undefined}
          />

          <SubmitButton disabled={loading || input.otp.length !== 6}>
            {loading ? 'Verifying…' : 'Verify OTP'}
          </SubmitButton>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep('phone')
                setErrors({})
                setServerError('')
              }}
              className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <ChevronLeft size={15} /> Change number
            </button>
            <button
              type="button"
              onClick={resendOtp}
              disabled={loading}
              className="link-underline font-semibold text-[var(--accent-strong)] disabled:opacity-50"
            >
              Resend code
            </button>
          </div>
        </form>
      )}

      {step === 'mpin' && (
        <form onSubmit={resetMpin} noValidate className="space-y-5">
          <PasswordField
            id="mpin"
            label="New MPIN"
            inputMode="numeric"
            autoComplete="new-password"
            autoFocus
            placeholder="••••"
            className="tnum tracking-[0.4em]"
            name="mpin"
            value={input.mpin}
            onChange={handleChange('mpin')}
            error={errors.mpin}
            hint="4 digits."
          />

          <SubmitButton disabled={loading}>{loading ? 'Updating…' : 'Reset MPIN'}</SubmitButton>
        </form>
      )}

      <p className="mt-7 text-center text-sm text-muted">
        Remembered it?{' '}
        <Link to="/login" className="link-underline font-semibold text-[var(--accent-strong)]">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
