import { createSlice } from '@reduxjs/toolkit';
import { NOTIFICATIONS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  notifications: NOTIFICATIONS,
  loading: false,
  error: null,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    fetchNotificationsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchNotificationsSuccess: (state, action) => {
      state.loading = false;
      state.notifications = action.payload;
    },
    fetchNotificationsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addNotification: {
      reducer: (state, action) => {
        state.notifications.unshift(action.payload);
      },
      prepare: (notification) => ({
        payload: { id: uid(), read: false, date: new Date().toISOString(), ...notification },
      }),
    },
    markRead: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      const n = state.notifications.find((x) => x.id === id);
      if (n) n.read = true;
    },
    markAllRead: (state) => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
    },
    deleteNotification: (state, action) => {
      const id = action.payload?.id ?? action.payload;
      state.notifications = state.notifications.filter((n) => n.id !== id);
    },
  },
});

export const {
  fetchNotificationsStart,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  addNotification,
  markRead,
  markAllRead,
  deleteNotification,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
