import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Check, ChevronLeft } from 'lucide-react'
import { authApi } from '../lib/api.js'
import { loginSuccess } from '../redux/slices/authSlice.js'
import AuthShell, { AuthField, PasswordField, SubmitButton } from '../components/AuthShell.jsx'

const PHONE_DIGITS = (v) => v.replace(/[^\d+\s-]/g, '')
const digitsOnly = (v) => v.replace(/\D/g, '')

const STEPS = [
  { key: 'details', label: 'Details' },
  { key: 'otp', label: 'Verify' },
  { key: 'mpin', label: 'MPIN' },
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

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [step, setStep] = useState('details')
  const [input, setInput] = useState({ firstName: '', phone: '', otp: '', mpin: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [devOtp, setDevOtp] = useState('')

  const setField = (key, value) => {
    setInput((prev) => ({ ...prev, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: '' } : e))
    setServerError('')
  }

  const handleChange = (key) => (event) => {
    let { value } = event.target
    if (key === 'phone') value = PHONE_DIGITS(value)
    else if (key === 'otp') value = digitsOnly(value).slice(0, 6)
    else if (key === 'mpin') value = digitsOnly(value).slice(0, 4)
    setField(key, value)
  }

  const sendOtp = async (event) => {
    event.preventDefault()
    const next = {}
    if (!input.firstName.trim()) next.firstName = 'First name is required.'
    if (!input.phone.trim()) next.phone = 'Phone number is required.'
    else if (digitsOnly(input.phone).length < 7) next.phone = 'Enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setServerError('')
    try {
      const res = await authApi.sendOtp(input.phone.trim())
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
      const res = await authApi.resendOtp(input.phone.trim(), 'register')
      setDevOtp(res.devOtp || '')
      setInput((prev) => ({ ...prev, otp: '' }))
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const createAccount = async (event) => {
    event.preventDefault()
    const next = {}
    if (input.mpin.length !== 4) next.mpin = 'MPIN must be 4 digits.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setServerError('')
    try {
      const res = await authApi.register({
        fullName: input.firstName.trim(),
        phone: input.phone.trim(),
        pin: input.mpin,
      })
      const user = { ...res.user, name: res.user?.fullName }
      dispatch(loginSuccess({ user }))
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const subtitleByStep = {
    details: 'Enter your name and phone number to get started.',
    otp: `We sent a 6-digit code to ${input.phone.trim()}.`,
    mpin: 'Set a 4-digit MPIN — you’ll use it to sign in.',
  }

  return (
    <AuthShell eyebrow="Get started" title="Create your account" subtitle={subtitleByStep[step]}>
      <Stepper current={step} />

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm font-medium text-rose-400"
        >
          {serverError}
        </div>
      )}

      {step === 'details' && (
        <form onSubmit={sendOtp} noValidate className="space-y-5">
          <AuthField
            id="firstName"
            label="First name"
            autoComplete="given-name"
            autoFocus
            placeholder="Your first name"
            name="firstName"
            value={input.firstName}
            onChange={handleChange('firstName')}
            error={errors.firstName}
          />

          <AuthField
            id="phone"
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            name="phone"
            value={input.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
          />

          {input.phone.trim().length > 0 && (
            <SubmitButton disabled={loading}>{loading ? 'Sending…' : 'Send OTP'}</SubmitButton>
          )}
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
                setStep('details')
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
        <form onSubmit={createAccount} noValidate className="space-y-5">
          <PasswordField
            id="mpin"
            label="Create MPIN"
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

          <SubmitButton disabled={loading}>{loading ? 'Creating…' : 'Create account'}</SubmitButton>
        </form>
      )}

      <p className="mt-7 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="link-underline font-semibold text-[var(--accent-strong)]">
          Sign in
        </Link>
      </p>
    </AuthShell>
  )
}
