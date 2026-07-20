import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, ScanLine } from 'lucide-react'
import Rail from './Rail.jsx'
import Topbar from './Topbar.jsx'
import BottomNav from './BottomNav.jsx'
import Background from './ui/Background.jsx'
import Panel from './ui/Panel.jsx'
import ReceiptScanner from './ReceiptScanner.jsx'
import AddTransactionForm from './AddTransactionForm.jsx'
import { MagneticButton } from './ui/interactions.jsx'
import { useSelector } from 'react-redux'
import { UIContext } from '../store/ui.jsx'

export default function Layout() {
  const [addOpen, setAddOpen] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)
  const collapsed = useSelector((s) => !!s.ui.sidebarCollapsed)
  const location = useLocation()

  return (
    <UIContext.Provider value={{ openScanner: () => setScanOpen(true), openAdd: () => setAddOpen(true) }}>
      <div className="relative min-h-screen">
        <Background />
        <Rail />

        <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'}`}>
          <Topbar />
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full px-4 pb-32 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12"
          >
            <Outlet />
          </motion.main>
        </div>

        <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-3 lg:bottom-8 lg:right-8">
          <MagneticButton
            onClick={() => setScanOpen(true)}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--accent-strong)] shadow-soft"
            aria-label="Upload receipt"
            title="Scan a receipt"
          >
            <ScanLine size={22} />
          </MagneticButton>
          <MagneticButton
            onClick={() => setAddOpen(true)}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-glow"
            aria-label="Quick add transaction"
          >
            <Plus size={26} />
          </MagneticButton>
        </div>

        <BottomNav />

        <Panel open={addOpen} onClose={() => setAddOpen(false)} title="Quick Add" subtitle="Log a transaction in seconds">
          <AddTransactionForm onDone={() => setAddOpen(false)} />
        </Panel>

        <ReceiptScanner open={scanOpen} onClose={() => setScanOpen(false)} />
      </div>
    </UIContext.Provider>
  )
}
