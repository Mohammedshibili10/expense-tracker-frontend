import { createSlice } from '@reduxjs/toolkit';
import { TRANSACTIONS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  transactions: TRANSACTIONS,
  loading: false,
  error: null,
};

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    
    fetchTransactionsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchTransactionsSuccess: (state, action) => {
      state.loading = false;
      state.transactions = action.payload;
    },
    fetchTransactionsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addTransaction: {
      reducer: (state, action) => {
        state.loading = false;
        state.transactions.unshift(action.payload);
      },
      prepare: (tx) => ({
        payload: { id: uid(), notes: '', ...tx, date: tx?.date || new Date().toISOString() },
      }),
    },
    updateTransaction: (state, action) => {
      const i = state.transactions.findIndex((t) => t.id === action.payload.id);
      if (i !== -1) state.transactions[i] = { ...state.transactions[i], ...action.payload };
    },
    deleteTransaction: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.transactions = state.transactions.filter((t) => t.id !== id);
    },
    restoreTransaction: (state, action) => {
      if (!state.transactions.some((t) => t.id === action.payload.id)) {
        state.transactions.unshift(action.payload);
      }
    },
  },
});

export const {
  fetchTransactionsStart,
  fetchTransactionsSuccess,
  fetchTransactionsFailure,
  addTransaction,
  updateTransaction,
  deleteTransaction,
  restoreTransaction,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;
