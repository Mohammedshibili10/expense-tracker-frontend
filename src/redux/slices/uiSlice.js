import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarCollapsed: false,
  reminderEnabled: true,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
    },
    toggleReminder: (state) => {
      state.reminderEnabled = !state.reminderEnabled;
    },
    setReminderEnabled: (state, action) => {
      state.reminderEnabled = action.payload;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarCollapsed,
  toggleReminder,
  setReminderEnabled,
} = uiSlice.actions;

export default uiSlice.reducer;
