import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CalendarDays, LockKeyhole, X } from 'lucide-react'
import { estimatePregnancy, type DateMethod, type PregnancyPreference } from '../lib/pregnancy'

type Props = {
  preference: PregnancyPreference | null
  localDate?: PregnancyPreference | null
  synced?: boolean
  onClose: () => void
  onSave: (value: PregnancyPreference | null) => Promise<void>
}

export function DateDialog({ preference, localDate, synced = false, onClose, onSave }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [method, setMethod] = useState<DateMethod>(preference?.method ?? 'edd')
  const [date, setDate] = useState(preference?.date ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  async function save(value: PregnancyPreference | null) {
    setSaving(true)
    setError('')
    try {
      await onSave(value)
      onClose()
    } catch {
      setError(synced
        ? 'Your account date could not be saved. Reopen the app to check your sign-in and try again.'
        : 'This browser could not save your date. You can still explore every week.')
      setSaving(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = { method, date }
    if (!estimatePregnancy(value)) {
      setError('Enter a date that places you within gestational weeks 0–42.')
      return
    }
    void save(value)
  }

  return (
    <dialog
      ref={dialog}
      className="date-dialog"
      aria-labelledby="date-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current && !saving) dialog.current?.close() }}
      onCancel={(event) => { if (saving) event.preventDefault() }}
    >
      <div className="dialog-inner">
        <button className="icon-button dialog-close" type="button" aria-label="Close" disabled={saving}
          onClick={() => dialog.current?.close()}><X size={19} /></button>
        <span className="card-icon"><CalendarDays size={21} /></span>
        <h2 id="date-title">Make it your journey</h2>
        <p>Add a date to see an estimated pregnancy week and due date.</p>
        <form onSubmit={submit}>
          <fieldset disabled={saving}>
            <legend>Choose a date</legend>
            <div className="date-options">
              {([['edd', 'Estimated due date'], ['lmp', 'Last menstrual period']] as const).map(([value, label]) => (
                <label key={value}>
                  <input type="radio" name="method" checked={method === value} onChange={() => {
                    setMethod(value)
                    setDate(value === preference?.method ? preference.date : '')
                    setError('')
                  }} />
                  {label}
                </label>
              ))}
            </div>
            <label className="date-label" htmlFor="pregnancy-date">
              {method === 'edd' ? 'Estimated due date' : 'First day of your last period'}
            </label>
            <input id="pregnancy-date" type="date" value={date} onChange={(event) => {
              setDate(event.target.value)
              setError('')
            }} required aria-invalid={!!error} aria-describedby={error ? 'date-error' : undefined} />
          </fieldset>
          {error && <p id="date-error" role="alert" className="form-error">{error}</p>}
          {synced && !preference && localDate && <button type="button" className="text-button" disabled={saving}
            onClick={() => { setMethod(localDate.method); setDate(localDate.date); setError('') }}>Use the date saved on this device</button>}
          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? 'Saving…' : synced ? 'Save to my account' : 'Save my date'}
          </button>
        </form>
        {preference && <button type="button" className="text-button" disabled={saving}
          onClick={() => void save(null)}>Remove saved date</button>}
        <small><LockKeyhole size={14} /> {synced
          ? 'Saving uploads this date to your account so it can be used on your other devices.'
          : 'Your date stays in this browser.'}</small>
      </div>
    </dialog>
  )
}
