import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Transactions from './pages/Transactions.jsx'
import Reports from './pages/Reports.jsx'
import Budget from './pages/Budget.jsx'
import Goals from './pages/Goals.jsx'
import Investments from './pages/Investments.jsx'
import BankAccounts from './pages/BankAccounts.jsx'
import Debts from './pages/Debts.jsx'
import Accounts from './pages/Accounts.jsx'
import Categories from './pages/Categories.jsx'
import Contacts from './pages/Contacts.jsx'
import Settings from './pages/Settings.jsx'
import Notifications from './pages/Notifications.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminOverview from './pages/AdminOverview.jsx'
import AdminLayout from './components/AdminLayout.jsx'
import RequireAdmin from './components/RequireAdmin.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import RedirectIfAuthed from './components/RedirectIfAuthed.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotMpin from './pages/ForgotMpin.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/investments" element={<Investments />} />
        <Route path="/bank-accounts" element={<BankAccounts />} />
        <Route path="/debts" element={<Debts />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/users" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route element={<RedirectIfAuthed />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route path="/forgot-mpin" element={<ForgotMpin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
