import axios from 'axios'

export const API_BASE = import.meta.env?.VITE_API_URL || 'http://localhost:3000/api'

export const http = axios.create({ baseURL: API_BASE, withCredentials: true })

export const errMessage = (err, fallback = 'Something went wrong. Please try again.') =>
  err.response?.data?.message || (err.request ? 'Cannot reach the server.' : fallback)

export async function apiPost(path, body) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. Please try again.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.')
  }
  return data
}

export async function apiGet(path) {
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, { credentials: 'include' })
  } catch {
    throw new Error('Cannot reach the server. Please try again.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.')
  }
  return data
}

export const authApi = {
  sendOtp: (phone) => apiPost('/otp/send', { phone, purpose: 'register' }),
  verifyOtp: (phone, otp) => apiPost('/otp/verify', { phone, otp }),
  resendOtp: (phone, purpose) => apiPost('/otp/resend', { phone, purpose }),
  otpStatus: (phone) => apiGet(`/otp/status/${encodeURIComponent(phone)}`),
  register: (payload) => apiPost('/auth/register', payload),
  sendResetOtp: (phone) => apiPost('/otp/send', { phone, purpose: 'reset' }),
  resetMpin: (phone, pin) => apiPost('/auth/reset-mpin', { phone, pin }),
  login: (phone, pin) => apiPost('/auth/login', { phone, pin }),
  logout: () => apiPost('/auth/logout', {}),
}
