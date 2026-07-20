import { createSlice } from '@reduxjs/toolkit';
import { DEBTS, CREDITS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  debts: [...DEBTS, ...CREDITS],
  loading: false,
  error: null,
};

const debtsSlice = createSlice({
  name: 'debts',
  initialState,
  reducers: {
    fetchDebtsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDebtsSuccess: (state, action) => {
      state.loading = false;
      state.debts = action.payload;
    },
    fetchDebtsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addDebt: {
      reducer: (state, action) => {
        state.loading = false;
        state.debts.push(action.payload);
      },
      prepare: (debt) => ({ payload: { id: uid(), settled: false, ...debt } }),
    },
    updateDebt: (state, action) => {
      state.loading = false;
      const i = state.debts.findIndex((d) => d.id === action.payload.id);
      if (i !== -1) state.debts[i] = { ...state.debts[i], ...action.payload };
    },
    toggleDebt: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      const d = state.debts.find((x) => x.id === id);
      if (d) d.settled = !d.settled;
    },
    deleteDebt: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      state.debts = state.debts.filter((d) => d.id !== id);
    },
  },
});

export const {
  fetchDebtsStart,
  fetchDebtsSuccess,
  fetchDebtsFailure,
  addDebt,
  updateDebt,
  toggleDebt,
  deleteDebt,
} = debtsSlice.actions;

export default debtsSlice.reducer;
