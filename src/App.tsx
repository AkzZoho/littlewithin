import {
  ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, ChevronRight,
  CircleHelp, Feather, Heart, Leaf, LockKeyhole, Ruler, Scale, Sparkles, Sprout,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DateDialog } from './components/DateDialog'
import { Guides } from './components/Guides'
import { Planner, type PlanStore } from './components/Planner'
import { SignInPage } from './components/SignInPage'
import { Viewer } from './components/Viewer'
import { developmentReferences, weeks } from './data/weeks'
import { estimatePregnancy, formatDate, trimesterFor, type PregnancyPreference } from './lib/pregnancy'
import { hasCatalystAccount, readCatalystAccount, type CatalystAccount } from './lib/catalystAuth'
import { readLocalPlans, readPreference, saveLocalPlan, savePreference } from './lib/preferences'

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
const trimesterNames = ['First', 'Second', 'Third']

function Brand() {
  return <a href="#journey" className="brand"><span className="brand-mark"><Sprout size={22} strokeWidth={1.65} /></span>
    <span>Little<span className="brand-accent">Within</span></span></a>
}

export default function App() {
  const [preference, setPreference] = useState<PregnancyPreference | null>(null)
  const [week, setWeek] = useState(20)
  const [dateOpen, setDateOpen] = useState(false)
  const [account, setAccount] = useState<CatalystAccount | null>(null)
  const [deviceDate, setDeviceDate] = useState<PregnancyPreference | null>(null)
  const [accountLoading, setAccountLoading] = useState(hasCatalystAccount)
  const [accountMessage, setAccountMessage] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
  const [installHelp, setInstallHelp] = useState(false)
  const [activeNav, setActiveNav] = useState('journey')
  const weeksTrack = useRef<HTMLDivElement>(null)
  const interacted = useRef(false)
  const current = weeks[week - 1]
  const estimate = preference && estimatePregnancy(preference)
  const progress = Math.round(week / 40 * 100)
  // Signed-in users keep their plan in their Catalyst account; otherwise it stays on this device.
  const planStore = useMemo<PlanStore>(() => account
    ? { synced: true, read: account.readPlans, save: account.savePlan }
    : { synced: false, read: readLocalPlans, save: saveLocalPlan }, [account])

  useEffect(() => {
    let active = true
    async function restorePreference() {
      const signedIn = await readCatalystAccount().catch(() => null)
      if (!active) return
      setAccount(signedIn)
      // On the Catalyst preview, signed-out visitors see the sign-in page instead.
      if (hasCatalystAccount && !signedIn) { setAccountLoading(false); return }
      try {
        const local = await readPreference().catch(() => undefined)
        const saved = signedIn ? await signedIn.read() : local
        if (!active) return
        setDeviceDate(local ?? null)
        if (!saved) return
        setPreference(saved)
        const restored = estimatePregnancy(saved)
        if (!interacted.current && restored) setWeek(Math.max(1, Math.min(40, restored.weeks)))
      } catch {
        if (active && signedIn) setAccountMessage('Your synced date could not load. Try reloading when you’re online.')
      } finally {
        if (active) setAccountLoading(false)
      }
    }
    void restorePreference()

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
    if (account) await account.save(value)
    else {
      await savePreference(value)
      setDeviceDate(value)
    }
    interacted.current = true
    setPreference(value)
    const updated = value && estimatePregnancy(value)
    if (updated) selectWeek(updated.weeks)
  }

  async function signOut() {
    if (!account) return
    setSigningOut(true)
    setDateOpen(false)
    try {
      await account.signOut()
    } catch {
      setSigningOut(false)
      setAccountMessage('Sign-out did not finish. Please try again.')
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

  if (hasCatalystAccount && accountLoading) {
    return <div className="app-splash" role="status"><span className="brand-mark"><Sprout size={22} strokeWidth={1.65} /></span>Opening LittleWithin…</div>
  }
  // In development, /?signin previews the sign-in layout (the Catalyst form only loads on the preview).
  if ((hasCatalystAccount && !account) || (import.meta.env.DEV && location.search === '?signin')) return <SignInPage />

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
            <a href="#plan" aria-current={activeNav === 'plan' ? 'location' : undefined}
              onClick={() => setActiveNav('plan')}>Plan</a>
            <a href="#guides" aria-current={activeNav === 'guides' ? 'location' : undefined}
              onClick={() => setActiveNav('guides')}>Guides</a>
            {account && <button className="account-action" type="button" disabled={signingOut}
              onClick={() => void signOut()}>Sign out</button>}
          </nav>
          <button type="button" className="header-button" disabled={accountLoading || signingOut} onClick={() => setDateOpen(true)}>
            <CalendarDays size={16} /><span>{preference ? 'Edit my dates' : 'Set my dates'}</span>
          </button>
        </div>
      </header>

      <main className="page-width" id="main-content">
        {accountMessage && <p role="status">{accountMessage}</p>}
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

        {estimate && !signingOut && <section className="pregnancy-summary" aria-label="Your estimated pregnancy">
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
            <a className="text-button" href="#viewer"><ArrowLeft size={15} /> Back to the viewer</a>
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

        <Planner store={planStore} dueDate={estimate?.dueDate ?? null} currentWeek={estimate?.weeks ?? null} />
        <Guides week={week} />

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

      {dateOpen && <DateDialog preference={preference} synced={!!account} deviceDate={deviceDate}
        onClose={() => setDateOpen(false)} onSave={changePreference} />}
    </>
  )
}
