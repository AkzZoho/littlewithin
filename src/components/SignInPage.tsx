import { HeartHandshake, LockKeyhole, RotateCcw, Sparkles, Sprout } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { mountSignIn } from '../lib/catalystAuth'

const frameId = 'littlewithin-signin'

/** The full-page sign-in screen shown to signed-out visitors on the Catalyst preview. */
export function SignInPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  const start = useCallback(() => {
    setStatus('loading')
    document.getElementById(frameId)?.replaceChildren()
    mountSignIn(frameId).then(() => setStatus('ready'), () => setStatus('failed'))
  }, [])

  useEffect(() => { start() }, [start])

  return (
    <main className="signin-page">
      <section className="signin-story" aria-hidden="true">
        <div className="viewer-atmosphere"><i /><i /><i /><i /></div>
        <span className="signin-brand"><span className="brand-mark"><Sprout size={22} strokeWidth={1.65} /></span>
          <span>Little<span className="brand-accent">Within</span></span></span>
        <div className="signin-story-copy">
          <div className="eyebrow"><Sparkles size={15} /> YOUR PREGNANCY COMPANION</div>
          <p className="signin-headline">A little life.<br /><em>A beautiful journey.</em></p>
          <p>Explore all 40 weeks, one extraordinary week at a time.</p>
        </div>
        <div className="signin-orb"><span /><span /><span /></div>
      </section>

      <section className="signin-panel" aria-labelledby="signin-title">
        <span className="signin-brand signin-brand-compact"><span className="brand-mark"><Sprout size={22} strokeWidth={1.65} /></span>
          <span>Little<span className="brand-accent">Within</span></span></span>
        <div className="signin-card">
          <span className="card-icon"><HeartHandshake size={20} /></span>
          <h1 id="signin-title">Welcome back</h1>
          <p>Sign in to continue your journey.</p>
          <div id={frameId} className="signin-frame" aria-busy={status === 'loading'} />
          {status === 'loading' && <p className="signin-status" role="status">Preparing secure sign-in…</p>}
          {status === 'failed' && <div className="signin-status" role="alert">
            <p>Sign-in couldn’t load. Check your connection and try again.</p>
            <button type="button" className="primary-button" onClick={start}><RotateCcw size={15} /> Try again</button>
          </div>}
        </div>
        <p className="signin-note"><LockKeyhole size={14} /> LittleWithin is invite-only during the preview. Your date is saved to your account only when you choose.</p>
      </section>
    </main>
  )
}
