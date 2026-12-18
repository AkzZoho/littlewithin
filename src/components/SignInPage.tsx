import { HeartHandshake, LockKeyhole, MailCheck, RotateCcw, Sparkles, Sprout, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { mountSignIn, signUp } from '../lib/catalystAuth'

const frameId = 'littlewithin-signin'

function errorMessage(error: unknown) {
  const message = typeof error === 'object' && error && 'message' in error ? String(error.message) : ''
  if (/already|exist/i.test(message)) return 'An account with this email already exists. Sign in instead.'
  if (/email/i.test(message)) return 'Enter a valid email address.'
  return 'Your account couldn’t be created. Check your connection and try again.'
}

function SignUpForm({ onSignIn }: { onSignIn: () => void }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setState('sending')
    try {
      await signUp({ firstName, lastName, email })
      setState('sent')
    } catch (reason) {
      setError(errorMessage(reason))
      setState('idle')
    }
  }

  if (state === 'sent') {
    return <div className="signup-done" role="status">
      <span className="card-icon"><MailCheck size={20} /></span>
      <h2>Check your email</h2>
      <p>We sent a link to <strong>{email.trim()}</strong>. Open it to confirm your account and set a password, then sign in.</p>
      <button type="button" className="primary-button" onClick={onSignIn}>Back to sign in</button>
    </div>
  }

  return <form className="signup-form" onSubmit={(event) => void submit(event)}>
    <fieldset disabled={state === 'sending'}>
      <div className="signup-names">
        <label>First name<input autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} /></label>
        <label>Last name<input required autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} /></label>
      </div>
      <label>Email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="primary-button">{state === 'sending' ? 'Creating your account…' : 'Create account'}</button>
    </fieldset>
  </form>
}

/** The full-page sign-in and sign-up screen shown to signed-out visitors on the Catalyst preview. */
export function SignInPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  const start = useCallback(() => {
    setStatus('loading')
    document.getElementById(frameId)?.replaceChildren()
    mountSignIn(frameId).then(() => setStatus('ready'), () => setStatus('failed'))
  }, [])

  useEffect(() => { start() }, [start])

  const signingIn = mode === 'signin'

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
          <div className="signin-tabs" role="tablist" aria-label="Account">
            <button type="button" role="tab" aria-selected={signingIn} onClick={() => setMode('signin')}>Sign in</button>
            <button type="button" role="tab" aria-selected={!signingIn} onClick={() => setMode('signup')}>Create account</button>
          </div>
          <span className="card-icon">{signingIn ? <HeartHandshake size={20} /> : <UserPlus size={20} />}</span>
          <h1 id="signin-title">{signingIn ? 'Welcome back' : 'Start your journey'}</h1>
          <p>{signingIn ? 'Sign in to continue your journey.' : 'Create a free account to explore every week.'}</p>
          {/* The Catalyst iframe stays mounted so switching tabs doesn't reload it. */}
          <div hidden={!signingIn}>
            <div id={frameId} className="signin-frame" aria-busy={status === 'loading'} />
            {status === 'loading' && <p className="signin-status" role="status">Preparing secure sign-in…</p>}
            {status === 'failed' && <div className="signin-status" role="alert">
              <p>Sign-in couldn’t load. Check your connection and try again.</p>
              <button type="button" className="primary-button" onClick={start}><RotateCcw size={15} /> Try again</button>
            </div>}
          </div>
          {!signingIn && <SignUpForm onSignIn={() => setMode('signin')} />}
        </div>
        <p className="signin-note"><LockKeyhole size={14} /> Your date is saved to your account only when you choose. LittleWithin is for education and doesn’t give medical advice.</p>
      </section>
    </main>
  )
}
