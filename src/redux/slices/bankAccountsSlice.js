import { createSlice } from '@reduxjs/toolkit';
import { BANK_ACCOUNTS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  bankAccounts: BANK_ACCOUNTS,
  defaultBankAccountId: BANK_ACCOUNTS[0]?.id ?? null,
  defaultPaymentMethod: 'Bank',
  loading: false,
  error: null,
};

const bankAccountsSlice = createSlice({
  name: 'bankAccounts',
  initialState,
  reducers: {
    fetchBankAccountsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchBankAccountsSuccess: (state, action) => {
      state.loading = false;
      state.bankAccounts = action.payload;
    },
    fetchBankAccountsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addBankAccount: {
      reducer: (state, action) => {
        state.loading = false;
        state.bankAccounts.push(action.payload);
      },
      prepare: (bankAccount) => ({ payload: { id: uid(), ...bankAccount } }),
    },
    updateBankAccount: (state, action) => {
      state.loading = false;
      const i = state.bankAccounts.findIndex((b) => b.id === action.payload.id);
      if (i !== -1) state.bankAccounts[i] = { ...state.bankAccounts[i], ...action.payload };
    },
    deleteBankAccount: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      state.bankAccounts = state.bankAccounts.filter((b) => b.id !== id);
      if (state.defaultBankAccountId === id) {
        state.defaultBankAccountId = state.bankAccounts[0]?.id ?? null;
      }
    },
    setDefaultBankAccount: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.defaultBankAccountId = id;
      state.defaultPaymentMethod = 'Bank';
      state.bankAccounts.forEach((b) => {
        b.isDefault = b.id === id;
      });
    },
    setDefaultCash: (state) => {
      state.defaultPaymentMethod = 'Cash';
    },
  },
});

export const {
  fetchBankAccountsStart,
  fetchBankAccountsSuccess,
  fetchBankAccountsFailure,
  addBankAccount,
  updateBankAccount,
  deleteBankAccount,
  setDefaultBankAccount,
  setDefaultCash,
} = bankAccountsSlice.actions;

export default bankAccountsSlice.reducer;
