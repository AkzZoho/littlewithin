import {
  ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, ChevronRight,
  CircleHelp, Feather, Heart, Leaf, LockKeyhole, Ruler, Scale, Sparkles, Sprout,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DateDialog } from './components/DateDialog'
import { Viewer } from './components/Viewer'
import { developmentReferences, weeks } from './data/weeks'
import { estimatePregnancy, formatDate, trimesterFor, type PregnancyPreference } from './lib/pregnancy'
import { readPreference, savePreference } from './lib/preferences'
import { loadAccount, saveAccountPreference, signInUrl, signOut, syncEnabled } from './lib/account'

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
const trimesterNames = ['First', 'Second', 'Third']

function Brand() {
  return <a href="#journey" className="brand"><span className="brand-mark"><Sprout size={22} strokeWidth={1.65} /></span>
    <span>Little<span className="brand-accent">Within</span></span></a>
}

export default function App() {
  const [local, setLocal] = useState<PregnancyPreference | null>(null)
  const [account, setAccount] = useState<Awaited<ReturnType<typeof loadAccount>>>(null)
  const [accountStatus, setAccountStatus] = useState(syncEnabled ? 'loading' : 'disabled')
  const [signOutError, setSignOutError] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const preference = account ? account.preference : local
  const [week, setWeek] = useState(20)
  const [dateOpen, setDateOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  const [installHelp, setInstallHelp] = useState(false)
  const [activeNav, setActiveNav] = useState('journey')
  const weeksTrack = useRef<HTMLDivElement>(null)
  const interacted = useRef(false)
  const current = weeks[week - 1]
  const estimate = preference && estimatePregnancy(preference)
  const progress = Math.round(week / 40 * 100)

  useEffect(() => {
    let active = true
    void readPreference().then((saved) => {
      if (!active || interacted.current || !saved) return
      setLocal(saved)
      const restored = estimatePregnancy(saved)
      if (restored) setWeek(Math.max(1, Math.min(40, restored.weeks)))
    }).catch(() => { /* Browsing remains available without IndexedDB. */ })

    function installReady(event: Event) {
      event.preventDefault()
      setInstallPrompt(event as InstallPrompt)
    }
    function installed() {
      setInstallPrompt(null)
      setInstallHelp(false)
    }
    window.addEventListener('beforeinstallprompt', installReady)
    window.addEventListener('appinstalled', installed)
    return () => {
      active = false
      window.removeEventListener('beforeinstallprompt', installReady)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  useEffect(() => {
    if (!syncEnabled) return
    let active = true
    void loadAccount().then((loaded) => {
      if (!active) return
      setAccount(loaded)
      setAccountStatus('ready')
      const restored = loaded?.preference && estimatePregnancy(loaded.preference)
      if (restored && !interacted.current) setWeek(Math.max(1, Math.min(40, restored.weeks)))
    }).catch(() => {
      if (active) setAccountStatus('unavailable')
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const track = weeksTrack.current
    if (!track) return
    const timeline = track
    function centerSelected() {
      const selected = timeline.querySelector<HTMLButtonElement>('[aria-current="true"]')
      if (selected) {
        timeline.scrollLeft += selected.getBoundingClientRect().left - timeline.getBoundingClientRect().left
          - (timeline.clientWidth - selected.clientWidth) / 2
      }
    }
    centerSelected()
    const resize = new ResizeObserver(centerSelected)
    resize.observe(timeline)
    return () => resize.disconnect()
  }, [week])

  function selectWeek(value: number) {
    interacted.current = true
    setWeek(Math.max(1, Math.min(40, value)))
  }

  async function changePreference(value: PregnancyPreference | null) {
    if (account) {
      await saveAccountPreference(account.id, value)
      setAccount({ ...account, preference: value })
    } else {
      await savePreference(value)
      setLocal(value)
    }
    interacted.current = true
    const updated = value && estimatePregnancy(value)
    if (updated) selectWeek(updated.weeks)
  }

  async function endSession() {
    setSignOutError(false)
    setSigningOut(true)
    try {
      await signOut()
    } catch {
      setSignOutError(true)
      setSigningOut(false)
    }
  }

  async function install() {
    if (!installPrompt) { setInstallHelp((open) => !open); return }
    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
    } catch {
      setInstallHelp(true)
    } finally {
      setInstallPrompt(null)
    }
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="page-width header-inner">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="#journey" aria-current={activeNav === 'journey' ? 'location' : undefined}
              onClick={() => setActiveNav('journey')}>My journey</a>
            <a href="#timeline" aria-current={activeNav === 'timeline' ? 'location' : undefined}
              onClick={() => setActiveNav('timeline')}>Week by week</a>
          </nav>
          <div className="header-actions">
            {syncEnabled && accountStatus === 'ready' && (account
              ? <button type="button" className="header-button" disabled={signingOut}
                  onClick={() => void endSession()}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
              : <a className="header-button" href={signInUrl}>Sign in</a>)}
            <button type="button" className="header-button" disabled={accountStatus === 'loading'} onClick={() => setDateOpen(true)}>
              <CalendarDays size={16} /><span>{preference ? 'Edit my dates' : 'Set my dates'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-width" id="main-content">
        {accountStatus === 'unavailable' && <p className="account-notice" role="status">
          Account sync is unavailable. Dates saved here stay on this device.
        </p>}
        {signOutError && <p className="account-notice" role="alert">Sign-out failed. Please try again.</p>}
        <section id="journey" className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> YOUR PREGNANCY COMPANION</div>
            <h1>A little life.<br /><em>A beautiful<br className="desktop-break" /> journey.</em></h1>
            <p>Meet the little life growing within you. Explore your pregnancy, one extraordinary week at a time.</p>
            <div className="hero-actions">
              <a href="#timeline" className="primary-button" onClick={() => setActiveNav('timeline')}>Explore the weeks <ArrowDown size={16} /></a>
              <span><LockKeyhole size={14} /> Private by design</span>
            </div>
          </div>
          <Viewer week={week} onSample={() => selectWeek(20)} />
        </section>

        {estimate && <section className="pregnancy-summary" aria-label="Your estimated pregnancy">
          <div><span>ESTIMATED GESTATIONAL AGE</span><strong>{estimate.weeks} weeks, {estimate.days} days</strong></div>
          <div><span>ESTIMATED DUE DATE</span><strong>{formatDate(estimate.dueDate)}</strong></div>
          <div><span>TIME TO ESTIMATED DUE DATE</span><strong>
            {estimate.daysUntilDue === 0 ? 'Today' : estimate.daysUntilDue > 0
              ? `${estimate.daysUntilDue} days` : `${-estimate.daysUntilDue} days past`}
          </strong></div>
          <div><span>TRIMESTER</span><strong>{trimesterNames[estimate.trimester - 1]}</strong></div>
          <button type="button" className="text-button" onClick={() => selectWeek(estimate.weeks)}>View my week <ArrowRight size={15} /></button>
        </section>}

        <section className="timeline-section" id="timeline" aria-labelledby="timeline-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><CalendarDays size={15} /> THE TIMELINE</div>
              <h2 id="timeline-title">Week by week</h2>
              <p>Choose a week to explore what’s developing.</p>
            </div>
            <div className="trimester"><span />{trimesterNames[trimesterFor(week) - 1]} trimester</div>
          </div>
          <div className="timeline-track">
            <button type="button" className="icon-button" aria-label="Previous week" disabled={week === 1} onClick={() => selectWeek(week - 1)}><ChevronLeft size={21} /></button>
            <div ref={weeksTrack} className="week-options" aria-label="Gestational weeks"
              onKeyDown={(event) => {
                const next = event.key === 'ArrowLeft' ? week - 1 : event.key === 'ArrowRight' ? week + 1
                  : event.key === 'Home' ? 1 : event.key === 'End' ? 40 : null
                if (next === null) return
                event.preventDefault()
                const target = Math.max(1, Math.min(40, next))
                selectWeek(target)
                weeksTrack.current?.querySelector<HTMLButtonElement>(`[data-week="${target}"]`)?.focus({ preventScroll: true })
              }}>
              {weeks.map(({ week: option }) => <button className="week-button" type="button" key={option}
                data-week={option} tabIndex={option === week ? 0 : -1} aria-label={`Week ${option}`}
                aria-current={option === week ? 'true' : undefined} onClick={() => selectWeek(option)}>{option}</button>)}
            </div>
            <button type="button" className="icon-button" aria-label="Next week" disabled={week === 40} onClick={() => selectWeek(week + 1)}><ChevronRight size={21} /></button>
          </div>
        </section>

        <section className="week-details" aria-labelledby="week-title">
          <article className="detail-card progress-card">
            <span className="card-icon"><Heart size={19} /></span>
            <div className="detail-label">GESTATIONAL WEEK</div>
            <h2 id="week-title">Week {week}</h2>
            <div className="progress-line" role="progressbar" aria-label="Selected week along the 40-week timeline" aria-valuemin={0} aria-valuemax={40} aria-valuenow={week}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <span className="card-note">{week} of 40 weeks</span>
          </article>
          <article className="detail-card milestone-card" aria-live="polite">
            <span className="card-icon"><Leaf size={19} /></span>
            <div className="detail-label">DEVELOPMENT</div>
            <h3>{current.title}</h3>
            <p>{current.description}</p>
            <a className="text-button" href="#viewer"><ArrowLeft size={15} /> Back to the 3D viewer</a>
          </article>
          <article className="detail-card growth-card">
            <span className="card-icon"><Ruler size={19} /></span>
            <div className="detail-label">REFERENCE GROWTH</div>
            <h3>Size &amp; weight</h3>
            {current.size ? (
              <div className="measurements">
                <div><Ruler size={16} /><span>Length</span><strong>{current.size.length}</strong></div>
                {current.size.weight && <div><Scale size={16} /><span>Weight</span><strong>{current.size.weight}</strong></div>}
                <span className="card-note">Approximate reference average</span>
              </div>
            ) : <p>{week < 3 ? 'There is no fetal growth measurement at this stage.' : 'Reference figures are available for selected weeks.'}</p>}
          </article>
        </section>

        <aside className="medical-note" aria-label="Educational information">
          <CircleHelp size={19} />
          <div><strong>A note on these estimates</strong><p>LittleWithin is for education only and cannot diagnose a pregnancy condition or assess fetal health. Dates are estimates and development varies. Summaries and figures are pending clinical review. See the <a href={developmentReferences.nhs}>NHS week-by-week guide</a> and <a href={developmentReferences.acog}>ACOG fetal development guide</a>.</p></div>
        </aside>
      </main>

      <footer className="site-footer">
        <div className="page-width footer-inner">
          <Brand />
          <span><Feather size={15} /> A free, private pregnancy companion</span>
          <button type="button" className="text-button" aria-expanded={installHelp} onClick={() => void install()}><ArrowDownToLine size={17} /> Install LittleWithin</button>
        </div>
        {installHelp && <p className="page-width install-help" role="status">Use your browser’s <strong>Install app</strong> option. In Safari on iPhone or iPad, choose <strong>Share → Add to Home Screen</strong>.</p>}
      </footer>

      {dateOpen && <DateDialog preference={preference} localDate={account ? local : null} synced={!!account}
        onClose={() => setDateOpen(false)} onSave={changePreference} />}
    </>
  )
}
