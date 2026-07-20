import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

export default function RedirectIfAuthed() {
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated)
  const role = useSelector((s) => s.auth.user?.role)

  if (isAuthenticated) {
    return <Navigate to={role === 'admin' ? '/admin' : '/'} replace />
  }
  return <Outlet />
}
