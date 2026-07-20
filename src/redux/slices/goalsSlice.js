import { createSlice } from '@reduxjs/toolkit';
import { GOALS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  goals: GOALS,
  loading: false,
  error: null,
};

const goalsSlice = createSlice({
  name: 'goals',
  initialState,
  reducers: {
    fetchGoalsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchGoalsSuccess: (state, action) => {
      state.loading = false;
      state.goals = action.payload;
    },
    fetchGoalsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addGoal: {
      reducer: (state, action) => {
        state.goals.push(action.payload);
      },
      prepare: (goal) => ({ payload: { id: uid(), saved: 0, ...goal } }),
    },
    updateGoal: (state, action) => {
      const i = state.goals.findIndex((g) => g.id === action.payload.id);
      if (i !== -1) state.goals[i] = { ...state.goals[i], ...action.payload };
    },
    contributeGoal: (state, action) => {
      const { id, amount } = action.payload;
      const g = state.goals.find((x) => x.id === id);
      if (g) g.saved = (g.saved || 0) + Number(amount || 0);
    },
    deleteGoal: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.goals = state.goals.filter((g) => g.id !== id);
    },
  },
});

export const {
  fetchGoalsStart,
  fetchGoalsSuccess,
  fetchGoalsFailure,
  addGoal,
  updateGoal,
  contributeGoal,
  deleteGoal,
} = goalsSlice.actions;

export default goalsSlice.reducer;
