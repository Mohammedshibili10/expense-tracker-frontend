import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, CheckCheck, Trash2, AlertTriangle, CheckCircle2, Info, BellRing } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchNotificationsStart,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  markAllRead,
  deleteNotification,
  addNotification,
} from '../redux/slices/notificationsSlice.js'
import { fullDate } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import PageHeader from '../components/PageHeader.jsx'
import { GlassCard, GlassButton } from '../components/ui/Glass.jsx'
import { useConfirm } from '../components/ui/confirm.jsx'

const ICONS = {
  alert: { i: AlertTriangle, c: '#64748b' },
  success: { i: CheckCircle2, c: '#64748b' },
  info: { i: Info, c: '#64748b' },
}

export default function Notifications() {
  const dispatch = useDispatch()
  const { notifications, loading, error } = useSelector((s) => s.notifications)
  const confirm = useConfirm()
  const unread = notifications.filter((n) => !n.read).length

  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchNotificationsStart())

      try {
        const response = await axios.get(`${API_BASE}/notifications`, authConfig)
        dispatch(fetchNotificationsSuccess(response.data.notifications))
      } catch (err) {
        dispatch(fetchNotificationsFailure(errMessage(err, 'Could not load your notifications.')))
      }
    }
    load()
  }, [dispatch])

  const handleMarkAllRead = async () => {
    dispatch(fetchNotificationsStart())

    try {
      await axios.patch(`${API_BASE}/notifications/read-all`, {}, authConfig)
      dispatch(markAllRead())
    } catch (err) {
      dispatch(fetchNotificationsFailure(errMessage(err, 'Could not mark them as read.')))
    }
  }

  const handleAddReminder = async () => {
    dispatch(fetchNotificationsStart())

    try {
      const response = await axios.post(
        `${API_BASE}/notifications`,
        {
          title: 'Reminder set',
          body: "We'll remind you to log today's expenses at 9 PM.",
          kind: 'info',
        },
        authConfig,
      )
      dispatch(addNotification(response.data.notification))
    } catch (err) {
      dispatch(fetchNotificationsFailure(errMessage(err, 'Could not create the reminder.')))
    }
  }

  const handleDelete = async (id) => {
    if (!(await confirm({ title: 'Delete notification?', message: 'This notification will be removed.' }))) return

    dispatch(fetchNotificationsStart())

    try {
      await axios.delete(`${API_BASE}/notifications/${id}`, authConfig)
      dispatch(deleteNotification(id))
    } catch (err) {
      dispatch(fetchNotificationsFailure(errMessage(err, 'Could not delete the notification.')))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" subtitle={unread ? `${unread} unread` : 'All caught up'}>
        <GlassButton size="sm" onClick={handleMarkAllRead} disabled={loading}><CheckCheck size={16} /> Mark all read</GlassButton>
        <GlassButton size="sm" onClick={handleAddReminder} disabled={loading}>
          <BellRing size={16} /> Add reminder
        </GlassButton>
      </PageHeader>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-400">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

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
                  <button onClick={() => handleDelete(n.id)} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100">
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
