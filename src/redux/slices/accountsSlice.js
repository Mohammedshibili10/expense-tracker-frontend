import { createSlice } from '@reduxjs/toolkit';
import { ACCOUNTS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  accounts: ACCOUNTS,
  loading: false,
  error: null,
};

const accountsSlice = createSlice({
  name: 'accounts',
  initialState,
  reducers: {
    fetchAccountsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAccountsSuccess: (state, action) => {
      state.loading = false;
      state.accounts = action.payload;
    },
    fetchAccountsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addAccount: {
      reducer: (state, action) => {
        state.accounts.push(action.payload);
      },
      prepare: (account) => ({ payload: { id: uid(), ...account } }),
    },
    updateAccount: (state, action) => {
      const i = state.accounts.findIndex((a) => a.id === action.payload.id);
      if (i !== -1) state.accounts[i] = { ...state.accounts[i], ...action.payload };
    },
    deleteAccount: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.accounts = state.accounts.filter((a) => a.id !== id);
    },
  },
});

export const {
  fetchAccountsStart,
  fetchAccountsSuccess,
  fetchAccountsFailure,
  addAccount,
  updateAccount,
  deleteAccount,
} = accountsSlice.actions;

export default accountsSlice.reducer;
