import { Briefcase, CalendarClock, Cloud, HardDrive, ListChecks, NotebookPen } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { emptyPlans, type PlanKind, type Plans } from '../lib/plans'
import { Appointments } from './planner/Appointments'
import { BirthPlanForm } from './planner/BirthPlanForm'
import { Checklist } from './planner/Checklist'
import { HospitalBag } from './planner/HospitalBag'

export type PlanStore = {
  synced: boolean
  read(): Promise<Partial<Plans>>
  save<K extends PlanKind>(kind: K, plan: Plans[K]): Promise<void>
}

const tabs = [
  { kind: 'checklist', label: 'Checklist', icon: ListChecks },
  { kind: 'appointments', label: 'Appointments', icon: CalendarClock },
  { kind: 'birthPlan', label: 'Birth plan', icon: NotebookPen },
  { kind: 'hospitalBag', label: 'Hospital bag', icon: Briefcase },
] as const satisfies readonly { kind: PlanKind; label: string; icon: unknown }[]

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function Planner({ store, dueDate, currentWeek }: { store: PlanStore; dueDate: string | null; currentWeek: number | null }) {
  const [plans, setPlans] = useState<Plans>(emptyPlans)
  const [loaded, setLoaded] = useState<'loading' | 'ready' | 'error'>('loading')
  const [active, setActive] = useState<PlanKind>('checklist')
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [saveError, setSaveError] = useState('')
  const timers = useRef<Partial<Record<PlanKind, number>>>({})
  const pending = useRef(new Set<PlanKind>())

  useEffect(() => {
    let current = true
    store.read().then((saved) => {
      if (!current) return
      setPlans({ ...emptyPlans(), ...saved })
      setLoaded('ready')
    }, () => current && setLoaded('error'))
    return () => { current = false }
  }, [store])

  // Save edits that are still waiting when the page is hidden or closed.
  const savers = useRef<Partial<Record<PlanKind, () => Promise<void>>>>({})
  useEffect(() => {
    const leave = () => {
      if (document.visibilityState !== 'hidden') return
      for (const kind of pending.current) {
        window.clearTimeout(timers.current[kind])
        void savers.current[kind]?.()
      }
    }
    document.addEventListener('visibilitychange', leave)
    return () => document.removeEventListener('visibilitychange', leave)
  }, [])

  function update<K extends PlanKind>(kind: K, plan: Plans[K]) {
    setPlans((all) => ({ ...all, [kind]: plan }))
    pending.current.add(kind)
    window.clearTimeout(timers.current[kind])
    const save = async () => {
      pending.current.delete(kind)
      setSaveState('saving')
      try {
        await store.save(kind, plan)
        if (!pending.current.size) setSaveState('saved')
      } catch (error) {
        setSaveState('error')
        setSaveError(error instanceof Error && error.message.startsWith('This plan') ? error.message
          : store.synced ? 'Your change couldn’t be saved to your account. Check your connection and try again.' : 'Your change couldn’t be saved on this device.')
      }
    }
    savers.current[kind] = save
    timers.current[kind] = window.setTimeout(() => void save(), 700)
  }

  function moveTab(event: KeyboardEvent) {
    const index = tabs.findIndex((tab) => tab.kind === active)
    const next = event.key === 'ArrowRight' ? index + 1 : event.key === 'ArrowLeft' ? index - 1
      : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null
    if (next === null) return
    event.preventDefault()
    const target = tabs[(next + tabs.length) % tabs.length].kind
    setActive(target)
    document.getElementById(`plan-tab-${target}`)?.focus()
  }

  const panelId = `plan-panel-${active}`
  const StoreIcon = store.synced ? Cloud : HardDrive

  return <section id="plan" className="planner" aria-labelledby="plan-title">
    <div className="section-heading">
      <div>
        <div className="eyebrow"><ListChecks size={15} /> PLAN YOUR PREGNANCY</div>
        <h2 id="plan-title">Your plan</h2>
        <p>{dueDate ? 'Dates are worked out from your estimated due date.' : 'Set your dates to see when each step falls.'}</p>
      </div>
      <p className="save-status" role="status">
        <StoreIcon size={14} />
        {saveState === 'saving' ? 'Saving…'
          : saveState === 'error' ? saveError
          : store.synced ? 'Saved to your account' : 'Saved on this device'}
      </p>
    </div>
    <div className="plan-tabs" role="tablist" aria-label="Plan sections" onKeyDown={moveTab}>
      {tabs.map(({ kind, label, icon: Icon }) => <button key={kind} type="button" role="tab" id={`plan-tab-${kind}`}
        aria-selected={active === kind} aria-controls={`plan-panel-${kind}`} tabIndex={active === kind ? 0 : -1}
        onClick={() => setActive(kind)}><Icon size={16} /><span>{label}</span></button>)}
    </div>
    <div className="plan-panel" role="tabpanel" id={panelId} aria-labelledby={`plan-tab-${active}`} tabIndex={0}>
      {loaded === 'loading' ? <p className="plan-intro" role="status">Loading your plan…</p>
        : loaded === 'error' ? <p className="plan-intro" role="alert">Your plan couldn’t load. Try reloading when you’re online.</p>
        : active === 'checklist' ? <Checklist plan={plans.checklist} onChange={(plan) => update('checklist', plan)} dueDate={dueDate} currentWeek={currentWeek} />
        : active === 'appointments' ? <Appointments plan={plans.appointments} onChange={(plan) => update('appointments', plan)} dueDate={dueDate} currentWeek={currentWeek} />
        : active === 'birthPlan' ? <BirthPlanForm plan={plans.birthPlan} onChange={(plan) => update('birthPlan', plan)} panelId={panelId} />
        : <HospitalBag plan={plans.hospitalBag} onChange={(plan) => update('hospitalBag', plan)} panelId={panelId} />}
    </div>
  </section>
}
