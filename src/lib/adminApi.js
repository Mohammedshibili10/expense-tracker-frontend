import axios from 'axios'
import { API_BASE } from './api.js'

const authConfig = { withCredentials: true }

export const adminUserToUi = (user) => ({
  id: user.id,
  name: user.fullName,
  email: user.email || user.phone,
  phone: user.phone,
  role: user.role,
  joined: user.joined,
  expenses: user.transactions.map((transaction) => ({
    id: transaction.id,
    description: transaction.description,
    category: transaction.categoryName,
    method: transaction.method,
    date: transaction.date,
    amount: Number(transaction.amount),
  })),
})

export const sumAmounts = (rows) => rows.reduce((total, row) => total + Number(row.amount || 0), 0)

export async function loadAdminUsers() {
  const response = await axios.get(`${API_BASE}/admin/users`, authConfig)
  return response.data.users.map(adminUserToUi)
}
