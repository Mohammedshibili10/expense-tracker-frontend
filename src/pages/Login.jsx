import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { authApi } from '../lib/api.js'
import { loginSuccess } from '../redux/slices/authSlice.js'
import { setTheme } from '../redux/slices/themeSlice.js'
import AuthShell, { AuthField, PasswordField, SubmitButton } from '../components/AuthShell.jsx'

const PHONE_DIGITS = (v) => v.replace(/[^\d+\s-]/g, '')
const digitsOnly = (v) => v.replace(/\D/g, '')

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [input, setInput] = useState({ phone: '', mpin: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (key) => (event) => {
    let { value } = event.target
    if (key === 'phone') value = PHONE_DIGITS(value)
    else if (key === 'mpin') value = digitsOnly(value).slice(0, 4)
    setInput((prev) => ({ ...prev, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: '' } : e))
    setServerError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const next = {}
    if (!input.phone.trim()) next.phone = 'Phone number is required.'
    else if (digitsOnly(input.phone).length < 7) next.phone = 'Enter a valid phone number.'
    if (input.mpin.length !== 4) next.mpin = 'Enter your 4-digit MPIN.'
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    setServerError('')
    try {
      const res = await authApi.login(input.phone.trim(), input.mpin)
      const user = { ...res.user, name: res.user?.fullName }
      dispatch(loginSuccess({ user }))
      if (user.theme) dispatch(setTheme(user.theme))
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Sign in"
      title="Welcome back"
      subtitle="Enter your phone number and MPIN to continue."
    >
      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm font-medium text-rose-400"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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

        <PasswordField
          id="mpin"
          label="MPIN"
          inputMode="numeric"
          autoComplete="current-password"
          placeholder="••••"
          className="tnum tracking-[0.4em]"
          name="mpin"
          value={input.mpin}
          onChange={handleChange('mpin')}
          error={errors.mpin}
        />

        <div className="-mt-1 flex justify-end">
          <Link
            to="/forgot-mpin"
            className="link-underline text-sm font-semibold text-[var(--accent-strong)]"
          >
            Forgot MPIN?
          </Link>
        </div>

        <SubmitButton disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</SubmitButton>
      </form>

      <p className="mt-7 text-center text-sm text-muted">
        New here?{' '}
        <Link to="/register" className="link-underline font-semibold text-[var(--accent-strong)]">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
