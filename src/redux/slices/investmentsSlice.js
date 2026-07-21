import { createSlice } from '@reduxjs/toolkit';
import { uid } from '../../lib/format.js';

const initialState = {
  investments: [],
  loading: false,
  error: null,
};

const investmentsSlice = createSlice({
  name: 'investments',
  initialState,
  reducers: {
    fetchInvestmentsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchInvestmentsSuccess: (state, action) => {
      state.loading = false;
      state.investments = action.payload;
    },
    fetchInvestmentsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addInvestment: {
      reducer: (state, action) => {
        state.loading = false;
        state.investments.push(action.payload);
      },
      prepare: (investment) => ({ payload: { id: uid(), ...investment } }),
    },
    updateInvestment: (state, action) => {
      state.loading = false;
      const i = state.investments.findIndex((v) => v.id === action.payload.id);
      if (i !== -1) state.investments[i] = { ...state.investments[i], ...action.payload };
    },
    deleteInvestment: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      state.investments = state.investments.filter((v) => v.id !== id);
    },
  },
});

export const {
  fetchInvestmentsStart,
  fetchInvestmentsSuccess,
  fetchInvestmentsFailure,
  addInvestment,
  updateInvestment,
  deleteInvestment,
} = investmentsSlice.actions;

export default investmentsSlice.reducer;
