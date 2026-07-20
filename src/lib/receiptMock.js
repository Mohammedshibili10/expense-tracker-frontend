import { PAYMENT_METHODS } from './seed.js'

const MERCHANTS = [
  { name: 'Reliance Fresh', category: 'Food', title: 'Grocery run' },
  { name: 'Starbucks Coffee', category: 'Food', title: 'Coffee & snacks' },
  { name: 'Zomato', category: 'Food', title: 'Food delivery' },
  { name: 'BigBasket', category: 'Food', title: 'Weekly groceries' },
  { name: 'Amazon India', category: 'Shopping', title: 'Online order' },
  { name: 'Myntra', category: 'Shopping', title: 'Apparel & fashion' },
  { name: 'Croma', category: 'Shopping', title: 'Electronics' },
  { name: 'Uber', category: 'Transport', title: 'Cab ride' },
  { name: 'Indian Oil', category: 'Transport', title: 'Fuel refill' },
  { name: 'BookMyShow', category: 'Entertainment', title: 'Movie tickets' },
  { name: 'Netflix', category: 'Entertainment', title: 'Subscription' },
  { name: 'Apollo Pharmacy', category: 'Health', title: 'Medicines' },
  { name: 'Airtel', category: 'Bills', title: 'Mobile recharge' },
  { name: 'Tata Power', category: 'Bills', title: 'Electricity bill' },
]

const NOTES = [
  'Auto-detected from receipt',
  'Includes GST',
  'Paid at counter',
  'Weekend purchase',
  'Scanned with AI Vision',
  'Loyalty points earned',
]

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const jitter = (base, spread) => Math.max(1, Math.round(base + (Math.random() * 2 - 1) * spread))

export function generateReceipt() {
  const m = pick(MERCHANTS)
  const amount = Math.round(50 + Math.random() * 14950)
  const d = new Date(Date.now() - Math.floor(Math.random() * 6) * 86400000)
  d.setHours(9 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0)

  return {
    merchant: m.name,
    title: m.title,
    category: m.category,
    amount,
    date: d.toISOString(),
    method: pick(PAYMENT_METHODS),
    notes: pick(NOTES),
    confidence: {
      merchant: jitter(98, 2),
      amount: jitter(99, 1),
      category: jitter(95, 3),
      date: jitter(97, 2),
    },
  }
}

export const SCAN_STEPS = [
  'Reading receipt…',
  'Detecting merchant…',
  'Extracting amount…',
  'Detecting category…',
  'Finalizing…',
]
