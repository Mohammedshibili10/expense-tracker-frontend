import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import axios from 'axios'
import { API_BASE } from '../lib/api.js'
import { loginSuccess } from '../redux/slices/authSlice.js'
import { setTheme } from '../redux/slices/themeSlice.js'

export default function SessionGate({ children }) {
  const dispatch = useDispatch()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await axios.get(`${API_BASE}/auth/profile`, { withCredentials: true })
        const user = response.data.user
        dispatch(loginSuccess({ user: { ...user, name: user.fullName } }))
        if (user.theme) dispatch(setTheme(user.theme))
      } catch {
      } finally {
        setChecked(true)
      }
    }
    restoreSession()
  }, [dispatch])

  if (!checked) return null
  return children
}
