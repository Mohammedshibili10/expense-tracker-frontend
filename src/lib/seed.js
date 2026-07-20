import { uid } from './format.js'

const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(10, 30, 0, 0)
  return d.toISOString()
}

export const EXPENSE_CATEGORIES = [
  { id: 'c1', name: 'Food', icon: 'UtensilsCrossed', color: '#FB7185', kind: 'expense', essential: true },
  { id: 'c2', name: 'Transport', icon: 'Car', color: '#5B8DEF', kind: 'expense', essential: true },
  { id: 'c3', name: 'Shopping', icon: 'ShoppingBag', color: '#A66CFF', kind: 'expense', essential: false },
  { id: 'c4', name: 'Bills', icon: 'ReceiptText', color: '#FBBF24', kind: 'expense', essential: true },
  { id: 'c5', name: 'Entertainment', icon: 'Clapperboard', color: '#F472B6', kind: 'expense', essential: false },
  { id: 'c6', name: 'Health', icon: 'HeartPulse', color: '#34D399', kind: 'expense', essential: true },
  { id: 'c7', name: 'Education', icon: 'GraduationCap', color: '#2DD4BF', kind: 'expense', essential: true },
  { id: 'c8', name: 'Gifts', icon: 'Gift', color: '#F97316', kind: 'expense', essential: false },
  { id: 'c9', name: 'Other', icon: 'Shapes', color: '#94A3B8', kind: 'expense', essential: false },
]

export const INCOME_CATEGORIES = [
  { id: 'i1', name: 'Salary', icon: 'Wallet', color: '#34D399', kind: 'income', essential: true },
  { id: 'i2', name: 'Freelance', icon: 'Laptop', color: '#5B8DEF', kind: 'income', essential: false },
  { id: 'i3', name: 'Investment', icon: 'TrendingUp', color: '#A66CFF', kind: 'income', essential: false },
  { id: 'i4', name: 'Gifts', icon: 'Gift', color: '#FBBF24', kind: 'income', essential: false },
  { id: 'i5', name: 'Other Income', icon: 'Coins', color: '#2DD4BF', kind: 'income', essential: false },
]

export const ACCOUNTS = [
  { id: 'a1', name: 'HDFC Bank', type: 'Bank', icon: 'Landmark', color: '#5B8DEF', balance: 84200 },
  { id: 'a2', name: 'Cash Wallet', type: 'Cash', icon: 'Wallet', color: '#34D399', balance: 3400 },
  { id: 'a3', name: 'Google Pay', type: 'UPI', icon: 'Smartphone', color: '#A66CFF', balance: 12600 },
  { id: 'a4', name: 'PhonePe', type: 'UPI', icon: 'Smartphone', color: '#6C5CE7', balance: 5200 },
  { id: 'a5', name: 'Paytm', type: 'UPI', icon: 'Smartphone', color: '#2DD4BF', balance: 1800 },
]

export const PAYMENT_METHODS = ['Cash', 'Bank']

export const TRANSACTIONS = [
  { id: uid(), type: 'income', amount: 62000, category: 'Salary', description: 'Monthly Salary', method: 'Bank', date: daysAgo(2), notes: '' },
  { id: uid(), type: 'expense', amount: 1250, category: 'Food', description: 'Groceries', method: 'Google Pay', date: daysAgo(1), notes: 'Weekly stock' },
  { id: uid(), type: 'expense', amount: 500, category: 'Transport', description: 'Petrol', method: 'Paytm', date: daysAgo(1), notes: '' },
  { id: uid(), type: 'expense', amount: 25, category: 'Food', description: 'Tea', method: 'Cash', date: daysAgo(0), notes: '' },
  { id: uid(), type: 'expense', amount: 2999, category: 'Shopping', description: 'Sneakers', method: 'Bank', date: daysAgo(3), notes: 'Wishlist' },
  { id: uid(), type: 'expense', amount: 649, category: 'Entertainment', description: 'Netflix', method: 'Google Pay', date: daysAgo(4), notes: '' },
  { id: uid(), type: 'expense', amount: 1800, category: 'Bills', description: 'Electricity', method: 'PhonePe', date: daysAgo(5), notes: '' },
  { id: uid(), type: 'income', amount: 8500, category: 'Freelance', description: 'Logo project', method: 'Google Pay', date: daysAgo(6), notes: '' },
  { id: uid(), type: 'expense', amount: 320, category: 'Health', description: 'Pharmacy', method: 'Cash', date: daysAgo(7), notes: '' },
  { id: uid(), type: 'expense', amount: 180, category: 'Transport', description: 'Uber', method: 'PhonePe', date: daysAgo(8), notes: '' },
  { id: uid(), type: 'expense', amount: 120, category: 'Food', description: 'Lunch', method: 'Cash', date: daysAgo(9), notes: '' },
  { id: uid(), type: 'expense', amount: 4500, category: 'Bills', description: 'Rent share', method: 'Bank', date: daysAgo(10), notes: '' },
]

export const CONTACTS = [
  { id: 'ct1', name: 'Rahul Sharma', email: 'rahul.sharma@gmail.com', phone: '+91 98765 43210', role: 'Friend', department: 'Design', status: 'Active', joined: '2025-11-12', address: 'Bengaluru, KA', notes: '', photo: null, avatar: '#6366F1' },
  { id: 'ct2', name: 'Priya Verma', email: 'priya.verma@outlook.com', phone: '+91 91234 56780', role: 'Colleague', department: 'Engineering', status: 'Active', joined: '2025-09-03', address: 'Pune, MH', notes: '', photo: null, avatar: '#8B5CF6' },
  { id: 'ct3', name: 'Anita Nair', email: 'anita.nair@family.in', phone: '+91 99887 76655', role: 'Family', department: '—', status: 'Active', joined: '2024-06-21', address: 'Kochi, KL', notes: '', photo: null, avatar: '#E11D48' },
  { id: 'ct4', name: 'Aman Gupta', email: 'aman.gupta@work.co', phone: '+91 90000 12345', role: 'Business', department: 'Sales', status: 'Inactive', joined: '2025-02-15', address: 'New Delhi', notes: '', photo: null, avatar: '#16A34A' },
]

export const DEBTS = [
  { id: uid(), type: 'debt', contact: 'Rahul Sharma', amount: 2000, reason: 'Movie + dinner', date: daysAgo(6), settled: false },
  { id: uid(), type: 'debt', contact: 'Aman Gupta', amount: 500, reason: 'Cab split', date: daysAgo(12), settled: false },
]

export const CREDITS = [
  { id: uid(), type: 'credit', contact: 'Priya Verma', amount: 3500, reason: 'Lent for trip', date: daysAgo(9), settled: false },
  { id: uid(), type: 'credit', contact: 'Anita Nair', amount: 1000, reason: 'Groceries', date: daysAgo(3), settled: false },
]

export const GOALS = [
  { id: uid(), name: 'MacBook Pro', target: 150000, saved: 68000, deadline: '2026-12-31', color: '#5B8DEF', icon: 'Laptop' },
  { id: uid(), name: 'Goa Trip', target: 40000, saved: 22500, deadline: '2026-10-01', color: '#2DD4BF', icon: 'Plane' },
  { id: uid(), name: 'Emergency Fund', target: 200000, saved: 120000, deadline: '2027-06-30', color: '#34D399', icon: 'ShieldCheck' },
]

export const BUDGETS = [
  { id: uid(), name: 'Food & Dining', category: 'Food', limit: 8000, period: 'Monthly', color: '#FB7185' },
  { id: uid(), name: 'Transport', category: 'Transport', limit: 4000, period: 'Monthly', color: '#5B8DEF' },
  { id: uid(), name: 'Shopping', category: 'Shopping', limit: 6000, period: 'Monthly', color: '#A66CFF' },
  { id: uid(), name: 'Entertainment', category: 'Entertainment', limit: 2000, period: 'Monthly', color: '#F472B6' },
]

export const NOTIFICATIONS = [
  { id: uid(), title: 'Budget alert', body: 'You have used 82% of your Food budget this month.', kind: 'alert', read: false, date: daysAgo(0) },
  { id: uid(), title: 'Goal milestone', body: 'Emergency Fund crossed 60% — keep going!', kind: 'success', read: false, date: daysAgo(1) },
  { id: uid(), title: 'Reminder', body: 'Rahul owes you nothing, but you owe him ₹2,000.', kind: 'info', read: true, date: daysAgo(2) },
]

export const INVESTMENTS = [
  { id: uid(), name: 'Nifty 50 Index SIP', type: 'Mutual Fund', frequency: 'Monthly', amount: 5000, date: daysAgo(20), notes: 'Groww · auto-debit' },
  { id: uid(), name: 'HDFC Fixed Deposit', type: 'Fixed Deposit', frequency: 'One-time', amount: 100000, date: daysAgo(120), notes: '7.1% p.a. · 2yr' },
  { id: uid(), name: 'Digital Gold', type: 'Gold', frequency: 'Monthly', amount: 2000, date: daysAgo(15), notes: '' },
  { id: uid(), name: 'Reliance Industries', type: 'Stocks', frequency: 'One-time', amount: 25000, date: daysAgo(45), notes: '10 shares' },
]

export const BANK_ACCOUNTS = [
  { id: uid(), bankName: 'HDFC Bank', accountName: 'Salary Account', accountNumber: '50100123456789', type: 'Savings', balance: 84200, notes: 'Primary salary account', isDefault: true },
  { id: uid(), bankName: 'ICICI Bank', accountName: 'Business Current', accountNumber: '000405001234', type: 'Current', balance: 152000, notes: '', isDefault: false },
]

export const buildInitialState = () => ({
  user: { id: 'u1', name: 'Alex Morgan', email: 'alex@atlas.money', premium: true, role: 'user', joined: new Date().toISOString() },
  theme: 'dark',
  sidebarCollapsed: false,
  reminderEnabled: true,
  accounts: ACCOUNTS,
  categories: [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES],
  transactions: TRANSACTIONS,
  contacts: CONTACTS,
  debts: [...DEBTS, ...CREDITS],
  goals: GOALS,
  budgets: BUDGETS,
  investments: INVESTMENTS,
  bankAccounts: BANK_ACCOUNTS,
  defaultPaymentMethod: 'Bank',
  defaultBankAccountId: BANK_ACCOUNTS[0]?.id ?? null,
  notifications: NOTIFICATIONS,
})
