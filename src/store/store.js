import { configureStore } from '@reduxjs/toolkit';
import rootReducer from '../redux/rootReducer';

const rootWithReset = (state, action) =>
  rootReducer(action.type === 'app/resetAll' ? undefined : state, action);

const store = configureStore({
  reducer: rootWithReset,
});

export default store;

export const roleForEmail = (email) =>
  String(email || '').trim().toLowerCase() === 'admin@atlas.money' ? 'admin' : 'user';
