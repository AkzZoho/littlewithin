import { CalendarCheck, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { appointments } from '../../data/planning'
import { limits, newId, type AppointmentEntry, type AppointmentsPlan } from '../../lib/plans'
import { formatDate } from '../../lib/pregnancy'
import { shortDate, SourceLink, weekEnd, weekStart } from './shared'

const blank: AppointmentEntry = { date: '', place: '', notes: '' }

function EntryFields({ id, entry, onChange }: { id: string; entry: AppointmentEntry; onChange: (entry: AppointmentEntry) => void }) {
  return <div className="entry-fields">
    <label>Date<input type="date" value={entry.date} onChange={(event) => onChange({ ...entry, date: event.target.value })} /></label>
    <label>Place<input value={entry.place} maxLength={limits.place} onChange={(event) => onChange({ ...entry, place: event.target.value })} /></label>
    <label className="wide">Notes and questions<textarea id={`${id}-notes`} rows={2} value={entry.notes} maxLength={limits.notes}
      onChange={(event) => onChange({ ...entry, notes: event.target.value })} /></label>
  </div>
}

export function Appointments({ plan, onChange, dueDate, currentWeek }: {
  plan: AppointmentsPlan
  onChange: (plan: AppointmentsPlan) => void
  dueDate: string | null
  currentWeek: number | null
}) {
  const [title, setTitle] = useState('')
  const setEntry = (id: string, entry: AppointmentEntry) => onChange({ ...plan, entries: { ...plan.entries, [id]: entry } })

  return <div className="plan-panel-body">
    <p className="plan-intro">The appointments, scans and vaccines usually offered in NHS care. Your care team’s schedule may differ, so add the dates you’re given.</p>
    <ol className="appointment-list">
      {appointments.map((item) => {
        const entry = plan.entries[item.id] ?? blank
        const from = shortDate(weekStart(dueDate, item.from))
        const to = shortDate(weekEnd(dueDate, item.to))
        const now = currentWeek !== null && currentWeek >= item.from && currentWeek <= item.to
        return <li key={item.id} className={now ? 'is-now' : ''}>
          <div className="appointment-when">
            <strong>{item.from === item.to ? `Week ${item.from}` : `Weeks ${item.from}–${item.to}`}</strong>
            {from && <span>{from} – {to}</span>}
          </div>
          <div className="appointment-body">
            <h5>{item.title} {item.note && <span className="badge muted">{item.note}</span>} {now && <span className="badge">Now</span>}</h5>
            <p>{item.detail}</p>
            {entry.date && <p className="booked"><CalendarCheck size={14} /> Booked for {formatDate(entry.date)}{entry.place && `, ${entry.place}`}</p>}
            <details>
              <summary>{entry.date || entry.notes ? 'Edit my details' : 'Add my details'}</summary>
              <EntryFields id={item.id} entry={entry} onChange={(value) => setEntry(item.id, value)} />
            </details>
            <SourceLink id={item.source} />
          </div>
        </li>
      })}
    </ol>
    <h4 className="plan-subhead">Your other appointments</h4>
    {plan.custom.length === 0 && <p className="plan-intro">Add anything else, such as a GP visit, a class or a hospital tour.</p>}
    <ul className="custom-appointments">
      {[...plan.custom].sort((a, b) => (a.date || '9').localeCompare(b.date || '9')).map((item) => <li key={item.id}>
        <div className="custom-head">
          <h5>{item.title}</h5>
          <button type="button" className="icon-only" aria-label={`Remove ${item.title}`}
            onClick={() => onChange({ ...plan, custom: plan.custom.filter((other) => other.id !== item.id) })}><Trash2 size={15} /></button>
        </div>
        <EntryFields id={item.id} entry={item} onChange={(value) => onChange({ ...plan, custom: plan.custom.map((other) => other.id === item.id ? { ...other, ...value } : other) })} />
      </li>)}
    </ul>
    <form className="plan-add" onSubmit={(event) => {
      event.preventDefault()
      if (!title.trim() || plan.custom.length >= limits.customItems) return
      onChange({ ...plan, custom: [...plan.custom, { id: newId('appt'), title: title.trim(), ...blank }] })
      setTitle('')
    }}>
      <label>Add an appointment<input value={title} maxLength={limits.title} onChange={(event) => setTitle(event.target.value)} placeholder="For example: Hospital tour" /></label>
      <button type="submit" className="plan-button" disabled={!title.trim()}><Plus size={15} /> Add</button>
    </form>
  </div>
}
