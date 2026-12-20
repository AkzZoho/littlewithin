import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { checklist } from '../../data/planning'
import { limits, newId, type ChecklistPlan } from '../../lib/plans'
import { Progress, shortDate, SourceLink, weekStart } from './shared'

const stages = [
  { title: 'First trimester', from: 1, to: 13 },
  { title: 'Second trimester', from: 14, to: 27 },
  { title: 'Third trimester', from: 28, to: 42 },
]

export function Checklist({ plan, onChange, dueDate, currentWeek }: {
  plan: ChecklistPlan
  onChange: (plan: ChecklistPlan) => void
  dueDate: string | null
  currentWeek: number | null
}) {
  const [hideDone, setHideDone] = useState(false)
  const [title, setTitle] = useState('')
  const [week, setWeek] = useState(String(currentWeek ?? 12))
  const done = new Set(plan.done)
  const items = [
    ...checklist.map((item) => ({ ...item, custom: false })),
    ...plan.custom.map((item) => ({ ...item, detail: '', source: null, custom: true })),
  ].sort((a, b) => a.week - b.week)
  const toggle = (id: string) => onChange({ ...plan, done: done.has(id) ? plan.done.filter((item) => item !== id) : [...plan.done, id] })

  return <div className="plan-panel-body">
    <div className="plan-toolbar">
      <Progress done={items.filter((item) => done.has(item.id)).length} total={items.length} label="done" />
      <label className="plan-switch"><input type="checkbox" checked={hideDone} onChange={(event) => setHideDone(event.target.checked)} /> Hide completed</label>
    </div>
    {stages.map((stage) => {
      const shown = items.filter((item) => item.week >= stage.from && item.week <= stage.to && !(hideDone && done.has(item.id)))
      if (!shown.length) return null
      return <section key={stage.title} className="plan-group" aria-label={stage.title}>
        <h4>{stage.title}</h4>
        <ul className="task-list">
          {shown.map((item) => {
            const due = currentWeek !== null && item.week <= currentWeek && !done.has(item.id)
            const date = shortDate(weekStart(dueDate, item.week))
            return <li key={item.id} className={done.has(item.id) ? 'is-done' : ''}>
              <input type="checkbox" id={`task-${item.id}`} checked={done.has(item.id)} onChange={() => toggle(item.id)} />
              <div>
                <label htmlFor={`task-${item.id}`}>{item.title}</label>
                {item.detail && <p>{item.detail}</p>}
                <div className="task-meta">
                  <span>Week {item.week}{date && ` · from ${date}`}</span>
                  {due && <span className="badge">Due</span>}
                  {item.source && <SourceLink id={item.source} />}
                </div>
              </div>
              {item.custom && <button type="button" className="icon-only" aria-label={`Remove ${item.title}`}
                onClick={() => onChange({ done: plan.done.filter((id) => id !== item.id), custom: plan.custom.filter((task) => task.id !== item.id) })}>
                <Trash2 size={15} /></button>}
            </li>
          })}
        </ul>
      </section>
    })}
    <form className="plan-add" onSubmit={(event) => {
      event.preventDefault()
      if (!title.trim() || plan.custom.length >= limits.customItems) return
      onChange({ ...plan, custom: [...plan.custom, { id: newId('task'), title: title.trim(), week: Math.max(1, Math.min(42, Number(week) || 1)) }] })
      setTitle('')
    }}>
      <label>Add your own task<input value={title} maxLength={limits.title} onChange={(event) => setTitle(event.target.value)} placeholder="For example: Tell my employer" /></label>
      <label className="narrow">Week<input type="number" min={1} max={42} value={week} onChange={(event) => setWeek(event.target.value)} /></label>
      <button type="submit" className="plan-button" disabled={!title.trim() || plan.custom.length >= limits.customItems}><Plus size={15} /> Add</button>
    </form>
  </div>
}
