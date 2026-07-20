import { combineReducers } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import uiReducer from './slices/uiSlice';
import accountsReducer from './slices/accountsSlice';
import bankAccountsReducer from './slices/bankAccountsSlice';
import categoriesReducer from './slices/categoriesSlice';
import contactsReducer from './slices/contactsSlice';
import transactionsReducer from './slices/transactionsSlice';
import debtsReducer from './slices/debtsSlice';
import goalsReducer from './slices/goalsSlice';
import budgetsReducer from './slices/budgetsSlice';
import investmentsReducer from './slices/investmentsSlice';
import notificationsReducer from './slices/notificationsSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  theme: themeReducer,
  ui: uiReducer,
  accounts: accountsReducer,
  bankAccounts: bankAccountsReducer,
  categories: categoriesReducer,
  contacts: contactsReducer,
  transactions: transactionsReducer,
  debts: debtsReducer,
  goals: goalsReducer,
  budgets: budgetsReducer,
  investments: investmentsReducer,
  notifications: notificationsReducer,
});

export default rootReducer;
