import { BookOpen, Search, Siren } from 'lucide-react'
import { useState } from 'react'
import { guides, urgentSigns } from '../data/guides'
import { SourceLink } from './planner/shared'

export function Guides({ week }: { week: number }) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<'week' | 'all'>('week')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = guides.filter((guide) => {
    if (words.length) {
      const text = [guide.title, guide.summary, guide.topic, ...guide.points].join(' ').toLowerCase()
      return words.every((word) => text.includes(word))
    }
    return scope === 'all' || (week >= guide.weeks[0] && week <= guide.weeks[1])
  })

  return <section id="guides" className="guides" aria-labelledby="guides-title">
    <div className="section-heading">
      <div>
        <div className="eyebrow"><BookOpen size={15} /> KNOW MORE</div>
        <h2 id="guides-title">Guides</h2>
        <p>Short, practical guides drawn from the NHS.</p>
      </div>
    </div>

    <aside className="urgent-card" aria-labelledby="urgent-title">
      <Siren size={20} aria-hidden="true" />
      <div>
        <h3 id="urgent-title">Get help straight away if you notice</h3>
        <ul>{urgentSigns.points.map((point) => <li key={point}>{point}</li>)}</ul>
        <p>Call your midwife or maternity unit straight away, even at night (before 12 weeks, your GP or early pregnancy unit). If you think it’s a life-threatening emergency, call your local emergency number (999 in the UK).</p>
        <p className="plan-sources">From {urgentSigns.sources.map((id, index) => <span key={id}>{index > 0 && ', '}<SourceLink id={id} /></span>)}</p>
      </div>
    </aside>

    <div className="guide-tools">
      <label className="guide-search"><Search size={16} aria-hidden="true" /><span className="sr-only">Search guides</span>
        <input type="search" value={query} placeholder="Search guides, for example caffeine" onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="guide-scope" role="group" aria-label="Which guides to show">
        <button type="button" aria-pressed={scope === 'week'} onClick={() => setScope('week')}>For week {week}</button>
        <button type="button" aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All guides</button>
      </div>
    </div>

    {shown.length === 0 ? <p className="plan-intro" role="status">No guides match “{query}”.</p>
      : <div className="guide-list">
        {shown.map((guide) => <details key={guide.id} className="guide">
          <summary><span className="guide-topic">{guide.topic}</span><strong>{guide.title}</strong><span>{guide.summary}</span></summary>
          <ul>{guide.points.map((point) => <li key={point}>{point}</li>)}</ul>
          <p className="plan-sources">Source: {guide.sources.map((id, index) => <span key={id}>{index > 0 && ', '}<SourceLink id={id} /></span>)}</p>
        </details>)}
      </div>}
    <p className="guide-note">General information only, pending clinical review. Care differs between countries; your midwife or doctor’s advice comes first.</p>
  </section>
}
