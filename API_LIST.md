# Expense Tracker API List

## Authentication & User
- POST /api/auth/login
- POST /api/auth/register
- POST /api/auth/logout
- GET /api/user
- PATCH /api/user
- POST /api/user/reset-password (optional)

## Transactions
- GET /api/transactions
- GET /api/transactions/:id
- POST /api/transactions
- PATCH /api/transactions/:id
- DELETE /api/transactions/:id
- POST /api/transactions/:id/restore or PATCH /api/transactions/:id/restore

## Payment Methods / Accounts
- GET /api/payment-methods
- GET /api/payment-methods/default
- PUT /api/payment-methods/default
  - body: `{ type: "Cash" }` or `{ type: "Bank", bankAccountId: "..." }`
- GET /api/accounts
- POST /api/accounts
- PATCH /api/accounts/:id
- DELETE /api/accounts/:id

## Bank Accounts
- GET /api/bank-accounts
- GET /api/bank-accounts/:id
- POST /api/bank-accounts
- PATCH /api/bank-accounts/:id
- DELETE /api/bank-accounts/:id
- PUT /api/bank-accounts/:id/default

## Categories
- GET /api/categories
- POST /api/categories
- DELETE /api/categories/:id

## Contacts / People
- GET /api/contacts
- GET /api/contacts/:id
- POST /api/contacts
- PATCH /api/contacts/:id
- DELETE /api/contacts/:id

## Debts & Credits
- GET /api/debts
- GET /api/debts/:id
- POST /api/debts
- PATCH /api/debts/:id
- PATCH /api/debts/:id/toggle-settled
- DELETE /api/debts/:id

## Goals
- GET /api/goals
- GET /api/goals/:id
- POST /api/goals
- PATCH /api/goals/:id
- DELETE /api/goals/:id
- POST /api/goals/:id/contribute

## Investments
- GET /api/investments
- GET /api/investments/:id
- POST /api/investments
- PATCH /api/investments/:id
- DELETE /api/investments/:id

## Budgets
- GET /api/budgets
- GET /api/budgets/:id
- POST /api/budgets
- PATCH /api/budgets/:id
- DELETE /api/budgets/:id

## Notifications
- GET /api/notifications
- PATCH /api/notifications/:id
- POST /api/notifications/mark-all-read
- DELETE /api/notifications/:id
- POST /api/notifications (optional)

## Settings
- GET /api/settings
- PATCH /api/settings
- POST /api/settings/reset

## Receipt Scanner / OCR
- POST /api/receipts/scan
- GET /api/receipts/templates (optional)

## Dashboard / Reports
- GET /api/dashboard
- GET /api/reports/summary
- GET /api/reports/transactions
- GET /api/reports/budgets
- GET /api/reports/goals

## Optional / Utility
- GET /api/app-state
- POST /api/app-state/reset
- GET /api/health
