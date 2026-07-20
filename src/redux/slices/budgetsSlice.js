import { createSlice } from '@reduxjs/toolkit';
import { BUDGETS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  budgets: BUDGETS,
  loading: false,
  error: null,
};

const budgetsSlice = createSlice({
  name: 'budgets',
  initialState,
  reducers: {
    fetchBudgetsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchBudgetsSuccess: (state, action) => {
      state.loading = false;
      state.budgets = action.payload;
    },
    fetchBudgetsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addBudget: {
      reducer: (state, action) => {
        state.loading = false;
        state.budgets.push(action.payload);
      },
      prepare: (budget) => ({ payload: { id: uid(), ...budget } }),
    },
    updateBudget: (state, action) => {
      state.loading = false;
      const i = state.budgets.findIndex((b) => b.id === action.payload.id);
      if (i !== -1) state.budgets[i] = { ...state.budgets[i], ...action.payload };
    },
    deleteBudget: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      state.budgets = state.budgets.filter((b) => b.id !== id);
    },
  },
});

export const {
  fetchBudgetsStart,
  fetchBudgetsSuccess,
  fetchBudgetsFailure,
  addBudget,
  updateBudget,
  deleteBudget,
} = budgetsSlice.actions;

export default budgetsSlice.reducer;
