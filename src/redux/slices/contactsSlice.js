import { createSlice } from '@reduxjs/toolkit';
import { CONTACTS } from '../../lib/seed.js';
import { uid } from '../../lib/format.js';

const initialState = {
  contacts: CONTACTS,
  loading: false,
  error: null,
};

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    fetchContactsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchContactsSuccess: (state, action) => {
      state.loading = false;
      state.contacts = action.payload;
    },
    fetchContactsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    addContact: {
      reducer: (state, action) => {
        state.loading = false;
        state.contacts.push(action.payload);
      },
      prepare: (contact) => ({ payload: { id: uid(), ...contact } }),
    },
    updateContact: (state, action) => {
      state.loading = false;
      const i = state.contacts.findIndex((c) => c.id === action.payload.id);
      if (i !== -1) state.contacts[i] = { ...state.contacts[i], ...action.payload };
    },
    deleteContact: (state, action) => {
      state.loading = false;
      const id = action.payload?.id ?? action.payload;
      state.contacts = state.contacts.filter((c) => c.id !== id);
    },
  },
});

export const {
  fetchContactsStart,
  fetchContactsSuccess,
  fetchContactsFailure,
  addContact,
  updateContact,
  deleteContact,
} = contactsSlice.actions;

export default contactsSlice.reducer;
