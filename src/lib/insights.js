import { monthKey, currency } from './format.js'

const now = () => new Date()
const nowKey = () => monthKey(new Date().toISOString())
const prevKey = () => {
  const d = new Date()
  return monthKey(new Date(d.getFullYear(), d.getMonth() - 1, 1).toISOString())
}
export const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()

const expensesIn = (txns, key) =>
  txns.filter((t) => t.type === 'expense' && (!key || monthKey(t.date) === key))

export function todaySpend(transactions) {
  return transactions
    .filter((t) => t.type === 'expense' && isToday(t.date))
    .reduce((a, t) => a + Number(t.amount), 0)
}
export function monthSpend(transactions, key = nowKey()) {
  return expensesIn(transactions, key).reduce((a, t) => a + Number(t.amount), 0)
}
export function monthIncome(transactions, key = nowKey()) {
  return transactions
    .filter((t) => t.type === 'income' && monthKey(t.date) === key)
    .reduce((a, t) => a + Number(t.amount), 0)
}
export const hasExpenseToday = (transactions) =>
  transactions.some((t) => t.type === 'expense' && isToday(t.date))

export function budgetLevel(usage) {
  if (usage >= 100) return { key: 'over', tone: '#e11d48', label: 'Overspending' }
  if (usage >= 90) return { key: 'high', tone: '#ea580c', label: 'High warning' }
  if (usage >= 80) return { key: 'warn', tone: '#d97706', label: 'Warning' }
  return { key: 'ok', tone: '#16a34a', label: 'On track' }
}

export function budgetSnapshot(state) {
  const key = nowKey()
  const limit = state.budgets.reduce((a, b) => a + Number(b.limit), 0)
  const spent = monthSpend(state.transactions, key)
  const usage = limit ? Math.round((spent / limit) * 100) : 0
  const remaining = limit - spent
  const level = budgetLevel(usage)
  const message =
    usage >= 100
      ? `Budget exceeded by ${currency(spent - limit)}.`
      : `You have used ${usage}% of your monthly budget.`
  const overCategories = state.budgets
    .map((b) => {
      const s = expensesIn(state.transactions, key)
        .filter((t) => t.category === b.category)
        .reduce((a, t) => a + Number(t.amount), 0)
      return { name: b.category, spent: s, limit: Number(b.limit), pct: b.limit ? Math.round((s / b.limit) * 100) : 0 }
    })
    .filter((c) => c.pct >= 100)
  return { limit, spent, usage, remaining, level, message, overCategories }
}

export function financialHealth(state) {
  const key = nowKey()
  const income = monthIncome(state.transactions, key)
  const expense = monthSpend(state.transactions, key)
  const savingsRate = income ? (income - expense) / income : 0
  const { usage } = budgetSnapshot(state)
  const owe = state.debts.filter((d) => !d.settled && d.type === 'debt').reduce((a, d) => a + Number(d.amount), 0)
  const goalsSaved = state.goals.reduce((a, g) => a + Number(g.saved), 0)
  const goalsTarget = state.goals.reduce((a, g) => a + Number(g.target), 0)
  const goalPct = goalsTarget ? goalsSaved / goalsTarget : 0

  let score = 50
  score += savingsRate >= 0.3 ? 25 : savingsRate >= 0.2 ? 18 : savingsRate >= 0.1 ? 10 : savingsRate >= 0 ? 3 : -18
  score += usage < 70 ? 15 : usage < 90 ? 8 : usage < 100 ? 0 : -12
  score += income && owe < income * 0.1 ? 10 : owe < income * 0.3 ? 4 : -6
  score += goalPct >= 0.5 ? 8 : goalPct >= 0.25 ? 4 : 0
  score = Math.max(0, Math.min(100, Math.round(score)))

  const status =
    score >= 80 ? { label: 'Excellent', tone: '#16a34a', emoji: '🟢' }
      : score >= 65 ? { label: 'Good', tone: '#2563eb', emoji: '🔵' }
        : score >= 45 ? { label: 'Average', tone: '#d97706', emoji: '🟡' }
          : { label: 'Needs improvement', tone: '#e11d48', emoji: '🔴' }
  return { score, savingsRate: Math.round(savingsRate * 100), ...status }
}

export function unusualExpenses(transactions) {
  const byCat = {}
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    ;(byCat[t.category] ||= []).push(Number(t.amount))
  }
  const avg = {}
  for (const [c, arr] of Object.entries(byCat)) avg[c] = arr.reduce((a, b) => a + b, 0) / arr.length

  return transactions
    .filter((t) => t.type === 'expense')
    .map((t) => {
      const a = avg[t.category] || 0
      const count = byCat[t.category]?.length || 0
      const ratio = a ? Number(t.amount) / a : 0
      return { ...t, ratio, avg: a, count }
    })
    .filter((t) => t.count >= 2 && t.ratio >= 2)
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 4)
    .map((t) => ({
      ...t,
      reason: `${t.ratio.toFixed(1)}× higher than your average ${t.category} expense (${currency(t.avg)}).`,
    }))
}

export function savingsSuggestions(state, salt = 0) {
  const key = nowKey()
  const pkey = prevKey()
  const catSpend = (k) => {
    const map = {}
    for (const t of expensesIn(state.transactions, k)) map[t.category] = (map[t.category] || 0) + Number(t.amount)
    return map
  }
  const cur = catSpend(key)
  const prev = catSpend(pkey)
  const entries = Object.entries(cur).sort((a, b) => b[1] - a[1])
  const pool = []

  for (const [cat, amt] of entries) {
    const was = prev[cat] || 0
    if (amt > was + 300 && was > 0) {
      pool.push({ id: `up-${cat}`, icon: 'TrendingUp', tone: '#e11d48', text: `You spent ${currency(amt - was)} more on ${cat} this month than last.` })
    }
  }
  if (entries[0]) {
    const [cat, amt] = entries[0]
    pool.push({ id: `trim-${cat}`, icon: 'Scissors', tone: '#16a34a', text: `Reducing ${cat} by 10% could save you ${currency(Math.round(amt * 0.1))} a month.` })
  }
  for (const b of state.budgets) {
    const s = cur[b.category] || 0
    if (s > b.limit && b.limit > 0) {
      pool.push({ id: `bud-${b.category}`, icon: 'AlertTriangle', tone: '#ea580c', text: `${b.category} is ${currency(s - b.limit)} over budget — ease off to recover.` })
    }
  }
  const transport = cur['Transport'] || 0
  if (transport > (prev['Transport'] || 0) && transport > 0) {
    pool.push({ id: 'fuel', icon: 'Fuel', tone: '#d97706', text: `Fuel & transport is higher than your usual — carpooling could help.` })
  }
  const ent = cur['Entertainment'] || 0
  if (ent > 0 && ent >= (prev['Entertainment'] || 0)) {
    pool.push({ id: 'ent', icon: 'Clapperboard', tone: '#7c3aed', text: `Entertainment spending is up vs last month — set a fun-money cap.` })
  }
  const income = monthIncome(state.transactions, key)
  const rate = income ? Math.round(((income - monthSpend(state.transactions, key)) / income) * 100) : 0
  if (rate >= 15) {
    pool.push({ id: 'good', icon: 'PiggyBank', tone: '#16a34a', text: `Great pace — you're saving ${rate}% of your income this month.` })
  }
  pool.push({ id: 'round', icon: 'Coins', tone: '#0ea5a4', text: `Round-up your spends to the nearest ₹100 and auto-save the difference.` })

  const rotated = pool.slice(salt % Math.max(1, pool.length)).concat(pool.slice(0, salt % Math.max(1, pool.length)))
  return rotated.slice(0, 5)
}
