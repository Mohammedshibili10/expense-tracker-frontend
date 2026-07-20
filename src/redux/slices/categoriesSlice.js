import { createSlice } from '@reduxjs/toolkit';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  categories: [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES],
  loading: false,
  error: null,
};

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    fetchCategoriesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCategoriesSuccess: (state, action) => {
      state.loading = false;
      state.categories = action.payload;
    },
    fetchCategoriesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addCategory: {
      reducer: (state, action) => {
        state.categories.push(action.payload);
      },
      prepare: (category) => ({ payload: { id: uid(), ...category } }),
    },
    updateCategory: (state, action) => {
      const i = state.categories.findIndex((c) => c.id === action.payload.id);
      if (i !== -1) state.categories[i] = { ...state.categories[i], ...action.payload };
    },
    deleteCategory: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.categories = state.categories.filter((c) => c.id !== id);
    },
  },
});

export const {
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
  addCategory,
  updateCategory,
  deleteCategory,
} = categoriesSlice.actions;

export default categoriesSlice.reducer;
