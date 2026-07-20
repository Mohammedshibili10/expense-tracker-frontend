import { motion, AnimatePresence } from 'framer-motion'
import { Bell, CheckCheck, Trash2, AlertTriangle, CheckCircle2, Info, BellRing } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { markAllRead, deleteNotification, addNotification } from '../redux/slices/notificationsSlice.js'
import { fullDate } from '../lib/format.js'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton } from '../components/ui/Glass.jsx'

const ICONS = {
  alert: { i: AlertTriangle, c: '#64748b' },
  success: { i: CheckCircle2, c: '#64748b' },
  info: { i: Info, c: '#64748b' },
}

export default function Notifications() {
  const dispatch = useDispatch()
  const notifications = useSelector((s) => s.notifications.notifications)
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle={unread ? `${unread} unread` : 'All caught up'}>
        <GlassButton size="sm" onClick={() => dispatch(markAllRead())}><CheckCheck size={16} /> Mark all read</GlassButton>
        <GlassButton size="sm" onClick={() => dispatch(addNotification({ title: 'Reminder set', body: 'We\'ll remind you to log today\'s expenses at 9 PM.', kind: 'info' }))}>
          <BellRing size={16} /> Add reminder
        </GlassButton>
      </PageHeader>

      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {notifications.map((n) => {
            const meta = ICONS[n.kind] || ICONS.info
            return (
              <motion.div key={n.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }}>
                <GlassCard className={`group flex items-start gap-3 p-4 ${n.read ? 'opacity-70' : ''}`}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${meta.c}, ${meta.c}99)` }}>
                    <meta.i size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold leading-tight">{n.title}</p>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-[var(--text)]" />}
                    </div>
                    <p className="text-sm text-muted">{n.body}</p>
                    <p className="mt-1 text-xs text-muted">{fullDate(n.date)}</p>
                  </div>
                  <button onClick={() => dispatch(deleteNotification(n.id))} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
                    <Trash2 size={15} />
                  </button>
                </GlassCard>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {notifications.length === 0 && (
          <GlassCard hover={false} className="flex flex-col items-center gap-2 p-12 text-center">
            <Bell size={26} className="text-muted" />
            <p className="text-sm text-muted">No notifications.</p>
          </GlassCard>
        )}
      </div>
    </div>
  )
}
