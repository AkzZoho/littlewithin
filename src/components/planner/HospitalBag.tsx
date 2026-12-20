import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { hospitalBag } from '../../data/planning'
import { limits, newId, type HospitalBagPlan } from '../../lib/plans'
import { PrintButton, Progress, SourceLink } from './shared'

export function HospitalBag({ plan, onChange, panelId }: { plan: HospitalBagPlan; onChange: (plan: HospitalBagPlan) => void; panelId: string }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const packed = new Set(plan.packed)
  const groups = hospitalBag.map((group) => ({
    ...group,
    items: [
      ...group.items.map((item) => ({ id: `${group.id}-${item.id}`, title: item.title, custom: false })),
      ...plan.custom.filter((item) => item.group === group.id).map((item) => ({ ...item, custom: true })),
    ],
  }))
  const all = groups.flatMap((group) => group.items)
  const toggle = (id: string) => onChange({ ...plan, packed: packed.has(id) ? plan.packed.filter((item) => item !== id) : [...plan.packed, id] })

  return <div className="plan-panel-body">
    <div className="plan-toolbar">
      <Progress done={all.filter((item) => packed.has(item.id)).length} total={all.length} label="packed" />
      <PrintButton target={panelId} label="Print list" />
    </div>
    <p className="plan-intro">Pack at least 3 weeks before your due date. Suggested items from <SourceLink id="bag" />.</p>
    <h4 className="print-only">Hospital bag</h4>
    <div className="bag-groups">
      {groups.map((group) => <section key={group.id} className="plan-group" aria-label={group.title}>
        <h4>{group.title}</h4>
        <ul className="bag-list">
          {group.items.map((item) => <li key={item.id} className={packed.has(item.id) ? 'is-done' : ''}>
            <input type="checkbox" id={`bag-${item.id}`} checked={packed.has(item.id)} onChange={() => toggle(item.id)} />
            <label htmlFor={`bag-${item.id}`}>{item.title}</label>
            {item.custom && <button type="button" className="icon-only" aria-label={`Remove ${item.title}`}
              onClick={() => onChange({ packed: plan.packed.filter((id) => id !== item.id), custom: plan.custom.filter((other) => other.id !== item.id) })}>
              <Trash2 size={14} /></button>}
          </li>)}
        </ul>
        <form className="plan-add compact" onSubmit={(event) => {
          event.preventDefault()
          const title = drafts[group.id]?.trim()
          if (!title || plan.custom.length >= limits.customItems) return
          onChange({ ...plan, custom: [...plan.custom, { id: newId('bag'), group: group.id, title }] })
          setDrafts({ ...drafts, [group.id]: '' })
        }}>
          <label><span className="sr-only">Add an item {group.title.toLowerCase()}</span>
            <input value={drafts[group.id] ?? ''} maxLength={limits.title} placeholder="Add an item"
              onChange={(event) => setDrafts({ ...drafts, [group.id]: event.target.value })} /></label>
          <button type="submit" className="plan-button" aria-label={`Add item ${group.title.toLowerCase()}`} disabled={!drafts[group.id]?.trim()}><Plus size={15} /></button>
        </form>
      </section>)}
    </div>
  </div>
}
