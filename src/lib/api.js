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

export const authApi = {
  sendOtp: (phone) => apiPost('/auth/send-otp', { phone }),
  verifyOtp: (phone, otp) => apiPost('/auth/verify-otp', { phone, otp }),
  register: (payload) => apiPost('/auth/register', payload),
  sendResetOtp: (phone) => apiPost('/auth/forgot-mpin/send-otp', { phone }),
  resetMpin: (phone, pin) => apiPost('/auth/reset-mpin', { phone, pin }),
  login: (phone, pin) => apiPost('/auth/login', { phone, pin }),
  logout: () => apiPost('/auth/logout', {}),
}
