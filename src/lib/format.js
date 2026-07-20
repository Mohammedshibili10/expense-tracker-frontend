export const currency = (n, symbol = '₹') => {
  const val = Number(n || 0)
  const sign = val < 0 ? '-' : ''
  return (
    sign +
    symbol +
    Math.abs(val).toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  )
}

export const shortDate = (iso) => {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export const fullDate = (iso) => {
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const monthKey = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export const monthLabel = (key) => {
  const [y, m] = key.split('-')
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  })
}

export const uid = () =>
  's' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export const todayISO = () => new Date().toISOString()
