import { Navigate, Outlet } from 'react-router-dom'
import { useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'

export default function RequireAdmin() {
  const state = useSelector(selectAppState, shallowEqual)
  const isAdmin = state.user?.role === 'admin'
  if (!isAdmin) return <Navigate to="/" replace />
  return <Outlet />
}
