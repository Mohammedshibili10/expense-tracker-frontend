import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  UserPlus, Search, Trash2, Phone, Mail, Building2, CalendarDays,
  Camera, Check, Users,
} from 'lucide-react'
import { useDispatch, useSelector, shallowEqual } from 'react-redux'
import { selectAppState } from '../redux/selectors.js'
import { currency, fullDate } from '../lib/format.js'
import { API_BASE, errMessage } from '../lib/api.js'
import axios from 'axios'
import {
  fetchContactsStart,
  fetchContactsSuccess,
  fetchContactsFailure,
  addContact,
  deleteContact,
} from '../redux/slices/contactsSlice.js'
import PageHeader from '../components/PageHeader.jsx'
import { Field, GlassInput, GlassSelect } from '../components/ui/Glass.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import { Reveal } from '../components/ui/interactions.jsx'

const COLORS = ['#6366F1', '#8B5CF6', '#E11D48', '#16A34A', '#E8730C', '#0EA5A4', '#D946EF', '#0284C7']
const ROLES = ['Family', 'Friend', 'Colleague', 'Business', 'Roommate', 'Other']
const EMPTY = { name: '', email: '', phone: '', role: '', department: '', status: '', address: '', notes: '', photo: null }

function StatusBadge({ status }) {
  const active = status === 'Active'
  const tone = active ? '#16a34a' : '#94a3b8'
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ background: `${tone}22`, color: tone }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone }} /> {status}
    </span>
  )
}

export default function Contacts() {
  const state = useSelector(selectAppState, shallowEqual)
  const dispatch = useDispatch()
  const { loading, error: errorMessage } = useSelector((rootState) => rootState.contacts)
  const fileRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState(EMPTY)
  const [toast, setToast] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('name')

  const people = useMemo(() => {
    const matching = state.contacts.filter((contact) => {
      const searchable = `${contact.name} ${contact.email || ''} ${contact.phone || ''} ${contact.role || ''}`.toLowerCase()
      const matchesQuery = searchable.includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || (contact.status || 'Active') === statusFilter
      return matchesQuery && matchesStatus
    })
    return [...matching].sort((first, second) => {
      if (sort === 'recent') return new Date(second.joined || 0) - new Date(first.joined || 0)
      if (sort === 'role') return (first.role || '').localeCompare(second.role || '')
      return first.name.localeCompare(second.name)
    })
  }, [state.contacts, searchQuery, statusFilter, sort])

  const balanceFor = (contactName) => {
    let netBalance = 0
    for (const debt of state.debts) {
      if (debt.contact !== contactName || debt.settled) continue
      netBalance += debt.type === 'credit' ? Number(debt.amount) : -Number(debt.amount)
    }
    return netBalance
  }

  const showToast = (message) => { setToast(message); setTimeout(() => setToast(''), 2600) }

  
  const authConfig = { withCredentials: true }

  useEffect(() => {
    const load = async () => {
      dispatch(fetchContactsStart())

      try {
        const response = await axios.get(`${API_BASE}/contacts`, authConfig)
        dispatch(fetchContactsSuccess(response.data.contacts))
      } catch (error) {
        dispatch(fetchContactsFailure(errMessage(error, 'Could not load your people.')))
      }
    }
    load()
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setInput({ ...input, [name]: type === 'checkbox' ? checked : value })
  }

  const handlePhotoChange = (event) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return
    const reader = new FileReader()
    reader.onload = () => setInput((previousInput) => ({ ...previousInput, photo: reader.result }))
    reader.readAsDataURL(selectedFile)
  }

  const saveContact = async () => {
    if (!input.name.trim()) {
      dispatch(fetchContactsFailure('Full name is required.'))
      return false
    }
    if (!input.role) {
      dispatch(fetchContactsFailure('Please pick a role.'))
      return false
    }
    if (!input.status) {
      dispatch(fetchContactsFailure('Please pick a status.'))
      return false
    }

    dispatch(fetchContactsStart())

    try {
      const response = await axios.post(
        `${API_BASE}/contacts`,
        { ...input, avatar: COLORS[Math.floor(Math.random() * COLORS.length)] },
        authConfig,
      )

      dispatch(addContact(response.data.contact))
      return true
    } catch (error) {
      dispatch(fetchContactsFailure(errMessage(error, 'Could not save this person.')))
      return false
    }
  }

  const handleSubmit = async () => {
    if (await saveContact()) {
      showToast('Person added successfully')
      setInput(EMPTY)
      setOpen(false)
    }
  }

  const handleSubmitAndAddAnother = async () => {
    if (await saveContact()) {
      showToast('Saved — add another')
      setInput(EMPTY)
    }
  }

  const handleCancel = () => {
    dispatch(fetchContactsFailure(''))
    setInput(EMPTY)
    setOpen(false)
  }

  const handleDelete = async (id) => {
    dispatch(fetchContactsStart())

    try {
      await axios.delete(`${API_BASE}/contacts/${id}`, authConfig)
      dispatch(deleteContact(id))
    } catch (error) {
      dispatch(fetchContactsFailure(errMessage(error, 'Could not delete this person.')))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="People" subtitle={`${state.contacts.length} in your directory`}>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-[var(--on-ink)] shadow-soft transition hover:-translate-y-0.5"
        >
          <UserPlus size={16} /> Add Person
        </button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <GlassInput value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search by name, email, phone…" className="pl-11" />
        </div>
        <div className="flex gap-2">
          <GlassSelect value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="sm:w-40">
            <option value="all">All status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </GlassSelect>
          <GlassSelect value={sort} onChange={(event) => setSort(event.target.value)} className="sm:w-40">
            <option value="name">Sort: Name</option>
            <option value="recent">Sort: Recent</option>
            <option value="role">Sort: Role</option>
          </GlassSelect>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {people.map((person, index) => {
          const netBalance = balanceFor(person.name)
          return (
            <Reveal key={person.id} delay={Math.min(index * 0.03, 0.3)}>
              <div className="tile tile-hover group h-full p-5">
                <div className="flex items-start gap-3">
                  {person.photo ? (
                    <img src={person.photo} alt={person.name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                  ) : (
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--inset)] text-xl font-bold text-[var(--text-muted)]">
                      {person.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-bold leading-tight">{person.name}</p>
                    </div>
                    <p className="text-xs font-semibold text-[var(--accent-strong)]">{person.role || 'Member'}</p>
                    <div className="mt-1.5"><StatusBadge status={person.status || 'Active'} /></div>
                  </div>
                  <button onClick={() => handleDelete(person.id)} className="rounded-lg p-1.5 text-muted opacity-0 transition hover:text-[var(--neg)] group-hover:opacity-100" aria-label="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-sm">
                  <p className="flex items-center gap-2 text-muted"><Mail size={14} className="shrink-0" /> <span className="truncate">{person.email || '—'}</span></p>
                  <p className="flex items-center gap-2 text-muted"><Phone size={14} className="shrink-0" /> {person.phone || '—'}</p>
                  {person.department && person.department !== '—' && (
                    <p className="flex items-center gap-2 text-muted"><Building2 size={14} className="shrink-0" /> {person.department}</p>
                  )}
                  <p className="flex items-center gap-2 text-muted"><CalendarDays size={14} className="shrink-0" /> Joined {fullDate(person.joined || new Date().toISOString())}</p>
                </div>

                {netBalance !== 0 && (
                  <div className="mt-3">
                    <span className="inline-flex rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: netBalance > 0 ? 'rgba(22,163,74,0.14)' : 'var(--accent-tint)', color: netBalance > 0 ? 'var(--pos)' : 'var(--accent-strong)' }}>
                      {netBalance > 0 ? 'Owes you ' : 'You owe '}{currency(Math.abs(netBalance))}
                    </span>
                  </div>
                )}
              </div>
            </Reveal>
          )
        })}

        {people.length === 0 && (
          <div className="tile col-span-full flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--inset)] text-[var(--text-soft)]"><Users size={28} /></span>
            <div>
              <p className="font-display text-lg font-semibold tracking-tight">No people found</p>
              <p className="mt-1 text-sm text-muted">Try a different search, or add someone new.</p>
            </div>
            <button onClick={() => setOpen(true)} className="mt-1 inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-[var(--on-ink)] transition hover:-translate-y-0.5">
              <UserPlus size={16} /> Add Person
            </button>
          </div>
        )}
      </div>

      <Drawer
        open={open}
        onClose={handleCancel}
        icon={UserPlus}
        title="Add New Person"
        subtitle="Create a new person in your directory"
        footer={
          <div className="space-y-2">
            <button onClick={handleSubmit} disabled={loading} className="w-full rounded-xl bg-[var(--accent)] py-3 text-sm font-bold text-white shadow-glow transition hover:-translate-y-0.5 disabled:opacity-60">{loading ? 'Saving…' : 'Save'}</button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={handleSubmitAndAddAnother} disabled={loading} className="rounded-xl border border-[var(--border)] bg-[var(--card)] py-2.5 text-sm font-semibold transition hover:border-[var(--accent)] disabled:opacity-60">Save &amp; Add Another</button>
              <button onClick={handleCancel} className="rounded-xl py-2.5 text-sm font-semibold text-muted transition hover:text-[var(--text)]">Cancel</button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <button onClick={() => fileRef.current?.click()} className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--inset)] text-[var(--text-soft)] transition hover:border-[var(--accent)]">
              {input.photo ? <img src={input.photo} alt="" className="h-full w-full object-cover" /> : <Camera size={22} />}
            </button>
            <div>
              <p className="text-sm font-semibold">Profile photo</p>
              <button onClick={() => fileRef.current?.click()} className="text-xs font-semibold text-[var(--accent-strong)] link-underline">Upload image</button>
              {input.photo && <button onClick={() => setInput({ ...input, photo: null })} className="ml-3 text-xs font-semibold text-[var(--neg)]">Remove</button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
          </div>

          <Field label="Full name">
            <GlassInput name="name" value={input.name} onChange={handleChange} placeholder="e.g. Priya Verma" autoFocus />
          </Field>
          {errorMessage && <p className="-mt-2 text-xs font-semibold text-[var(--neg)]">{errorMessage}</p>}

          <Field label="Email address">
            <GlassInput type="email" name="email" value={input.email} onChange={handleChange} placeholder="name@email.com" />
          </Field>
          <Field label="Mobile number">
            <GlassInput name="phone" value={input.phone} onChange={handleChange} placeholder="+91 …" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Role">
              <GlassSelect name="role" value={input.role} onChange={handleChange}>
                <option value="">Select a role…</option>
                {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </GlassSelect>
            </Field>
            <Field label="Department">
              <GlassInput name="department" value={input.department} onChange={handleChange} placeholder="e.g. Engineering" />
            </Field>
          </div>

          <Field label="Status">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--inset)] p-1">
              {['Active', 'Inactive'].map((statusOption) => {
                const isSelected = input.status === statusOption
                return (
                  <button key={statusOption} type="button" onClick={() => setInput({ ...input, status: statusOption })} className="relative rounded-lg px-3 py-2 text-sm font-semibold">
                    {isSelected && <motion.span layoutId="status-seg" className="absolute inset-0 rounded-lg" style={{ background: statusOption === 'Active' ? '#16a34a' : '#64748b' }} transition={{ type: 'spring', stiffness: 480, damping: 40 }} />}
                    <span className="relative z-10" style={{ color: isSelected ? '#fff' : 'var(--text-muted)' }}>{statusOption}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Address (optional)">
            <GlassInput name="address" value={input.address} onChange={handleChange} placeholder="City, State" />
          </Field>
          <Field label="Notes (optional)">
            <textarea
              name="notes"
              value={input.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Anything worth remembering…"
              className="glass-input w-full resize-none rounded-2xl px-4 py-3 text-sm font-medium"
            />
          </Field>
        </div>
      </Drawer>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-lift"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ background: 'var(--pos)' }}>
              <Check size={15} strokeWidth={3} />
            </span>
            <p className="text-sm font-semibold">{toast}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
