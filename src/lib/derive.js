import { monthKey } from './format.js'

export function totals(transactions) {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (t.type === 'income') income += Number(t.amount)
    else expense += Number(t.amount)
  }
  return { income, expense, balance: income - expense }
}

export function currentMonthTx(transactions, key = monthKey(new Date().toISOString())) {
  return transactions.filter((t) => monthKey(t.date) === key)
}

export function debtCreditTotals(debts) {
  let owe = 0
  let owed = 0
  for (const d of debts) {
    if (d.settled) continue
    if (d.type === 'debt') owe += Number(d.amount)
    else owed += Number(d.amount)
  }
  return { owe, owed }
}

export function goalsTotal(goals) {
  let saved = 0
  let target = 0
  for (const g of goals) {
    saved += Number(g.saved)
    target += Number(g.target)
  }
  return { saved, target, pct: target ? Math.round((saved / target) * 100) : 0 }
}

export function spentByCategory(transactions, category, key) {
  return transactions
    .filter((t) => t.type === 'expense' && t.category === category && (!key || monthKey(t.date) === key))
    .reduce((a, t) => a + Number(t.amount), 0)
}

export function byCategoryBreakdown(transactions, type = 'expense', key) {
  const map = {}
  for (const t of transactions) {
    if (t.type !== type) continue
    if (key && monthKey(t.date) !== key) continue
    map[t.category] = (map[t.category] || 0) + Number(t.amount)
  }
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function byMethod(transactions, key) {
  const map = {}
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    if (key && monthKey(t.date) !== key) continue
    map[t.method] = (map[t.method] || 0) + Number(t.amount)
  }
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function last6Months(transactions) {
  const now = new Date()
  const out = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = monthKey(d.toISOString())
    const label = d.toLocaleDateString('en-IN', { month: 'short' })
    let income = 0
    let expense = 0
    for (const t of transactions) {
      if (monthKey(t.date) !== key) continue
      if (t.type === 'income') income += Number(t.amount)
      else expense += Number(t.amount)
    }
    out.push({ label, income, expense, savings: income - expense })
  }
  return out
}

export function monthsAvailable(transactions) {
  const set = new Set(transactions.map((t) => monthKey(t.date)))
  return Array.from(set).sort().reverse()
}
