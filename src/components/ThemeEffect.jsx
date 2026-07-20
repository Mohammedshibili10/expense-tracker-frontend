import { useEffect } from 'react'
import { useSelector } from 'react-redux'

export default function ThemeEffect({ children }) {
  const theme = useSelector((s) => s.theme.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return children
}
