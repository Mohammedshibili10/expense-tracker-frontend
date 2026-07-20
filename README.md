# Aurora — Premium Expense Tracker

A glassmorphism personal expense tracker inspired by Apple / VisionOS / Linear.
Built with **React + Vite + Tailwind + Framer Motion + Recharts + Lucide**.
Fully local — all data lives in your browser (localStorage). No server, no sign-up cost.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # production build → dist/
npm run preview  # preview the production build
```

## Features

- **Glassmorphism design system** — frosted glass cards, animated gradient blobs, noise
  texture, light (Apple) + dark (VisionOS) themes with an auto-saved toggle.
- **Auth** — register / login / logout (local mock auth).
- **Dashboard** — total balance, income, expenses, debt/credit, goal savings, account
  summary, animated count-ups, cashflow chart, and Quick Add.
- **Transactions** — glass cards instead of tables. **Drag a card left to delete**
  (blur → shrink → fade → slide away) with a **5-second Undo**. **Double-click to edit
  inline**. Search, filter by type/category, and **Export CSV**.
- **Chat Entry** — a WhatsApp-style screen. Type `Tea 25`, `Salary 35000`, `Uber 180 gpay`
  and Aurora parses and logs it automatically. Manual and chat entries share one history.
- **Receipt Upload** — attach a receipt image in chat for simulated auto-extraction.
- **Accounts** — Bank, Cash Wallet, Google Pay, PhonePe, Paytm.
- **Categories** — expense & income categories with glass cards, icons and colours.
- **Debt & Credit** — track what you owe / are owed, tied to contacts.
- **Contacts** — searchable contact list with net balances.
- **Saving Goals** — progress bars, goal calculator, contributions.
- **Reports** — animated glass charts: cashflow, spending weight, payment methods, goal
  yield, essential vs unwanted spending, inflow rate, and more, with monthly filters.
- **Budgets** — create / edit / delete, per-category limits, progress, alerts, status.
- **Settings** — profile, payment methods, bank accounts, theme, premium status, sign out.
- **Notifications** — alerts, reminders, mark-all-read.
- **Mobile** — fully responsive with a glass bottom nav and floating add button.

## Notes

- The "AI" for chat parsing and receipt extraction is a fast, offline rule-based parser
  (`src/lib/parser.js`) — no API key or network required.
- Reset all demo data anytime from **Settings → Reset app data**.
