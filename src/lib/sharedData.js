import axios from 'axios'
import { API_BASE } from './api.js'
import { fetchTransactionsSuccess } from '../redux/slices/transactionsSlice.js'
import { fetchCategoriesSuccess } from '../redux/slices/categoriesSlice.js'

const authConfig = { withCredentials: true }

export const transactionToUi = (transaction) => ({
  ...transaction,
  category: transaction.categoryName,
  amount: Number(transaction.amount),
})

export const categoryToUi = (category) => ({
  id: category.id,
  name: category.name,
  icon: category.icon,
  kind: category.kind,
  essential: category.isEssential,
})

export async function loadSharedData(dispatch) {
  const [transactionsResponse, categoriesResponse] = await Promise.all([
    axios.get(`${API_BASE}/transactions`, authConfig),
    axios.get(`${API_BASE}/categories`, authConfig),
  ])

  dispatch(fetchTransactionsSuccess(transactionsResponse.data.transactions.map(transactionToUi)))
  dispatch(fetchCategoriesSuccess(categoriesResponse.data.categories.map(categoryToUi)))
}
