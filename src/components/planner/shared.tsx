import { ExternalLink, Printer } from 'lucide-react'
import { sources, type SourceId } from '../../data/sources'
import { parseDate } from '../../lib/pregnancy'

const day = 86_400_000

/** The calendar date on which a gestational week starts, given the estimated due date. */
export function weekStart(dueDate: string | null, week: number) {
  const due = dueDate ? parseDate(dueDate) : null
  return due === null ? null : new Date(due - (40 - week) * 7 * day).toISOString().slice(0, 10)
}

/** The last day of a gestational week. */
export function weekEnd(dueDate: string | null, week: number) {
  const start = weekStart(dueDate, week)
  return start && new Date(parseDate(start)! + 6 * day).toISOString().slice(0, 10)
}

export function shortDate(value: string | null) {
  const date = value ? parseDate(value) : null
  return date === null ? '' : new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date)
}

export function SourceLink({ id }: { id: SourceId }) {
  const source = sources[id]
  return <a className="source-link" href={source.url} target="_blank" rel="noreferrer">
    {source.label}<ExternalLink size={11} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
}

/** Prints only the given panel. */
export function PrintButton({ target, label }: { target: string; label: string }) {
  return <button type="button" className="plan-button" onClick={() => {
    const panel = document.getElementById(target)
    if (!panel) return
    panel.dataset.print = 'true'
    window.addEventListener('afterprint', () => { delete panel.dataset.print }, { once: true })
    window.print()
  }}><Printer size={15} /> {label}</button>
}

export function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  return <div className="plan-progress">
    <span>{done} of {total} {label}</span>
    <div role="progressbar" aria-label={`${done} of ${total} ${label}`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <span style={{ width: `${total ? done / total * 100 : 0}%` }} />
    </div>
  </div>
}
