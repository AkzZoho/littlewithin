import { birthPlanQuestions } from '../../data/planning'
import { limits, type BirthPlan } from '../../lib/plans'
import { PrintButton, SourceLink } from './shared'

export function BirthPlanForm({ plan, onChange, panelId }: { plan: BirthPlan; onChange: (plan: BirthPlan) => void; panelId: string }) {
  const answered = birthPlanQuestions.filter(({ id }) => {
    const value = plan[id]
    return Array.isArray(value) ? value.length > 0 : !!value?.trim()
  }).length

  return <div className="plan-panel-body">
    <div className="plan-toolbar">
      <p className="plan-intro">Your preferences for labour and birth, to talk through with your midwife. {answered} of {birthPlanQuestions.length} answered.</p>
      <PrintButton target={panelId} label="Print birth plan" />
    </div>
    <h4 className="print-only">My birth plan</h4>
    <div className="birth-plan">
      {birthPlanQuestions.map((question) => {
        const value = plan[question.id]
        const fieldId = `birth-${question.id}`
        if (question.kind === 'text') {
          return <div key={question.id} className="birth-question">
            <label htmlFor={fieldId}>{question.title}</label>
            {question.hint && <p id={`${fieldId}-hint`}>{question.hint}</p>}
            <textarea id={fieldId} rows={2} maxLength={limits.answer} aria-describedby={question.hint ? `${fieldId}-hint` : undefined}
              value={typeof value === 'string' ? value : ''} onChange={(event) => onChange({ ...plan, [question.id]: event.target.value })} />
          </div>
        }
        const selected = Array.isArray(value) ? value : typeof value === 'string' && value ? [value] : []
        return <fieldset key={question.id} className="birth-question">
          <legend>{question.title}</legend>
          {question.hint && <p>{question.hint}</p>}
          <div className="birth-options">
            {question.options!.map((option) => <label key={option.id} className={selected.includes(option.id) ? 'is-selected' : ''}>
              <input type={question.kind === 'choice' ? 'radio' : 'checkbox'} name={fieldId} checked={selected.includes(option.id)}
                onChange={() => onChange({ ...plan, [question.id]: question.kind === 'choice' ? option.id
                  : selected.includes(option.id) ? selected.filter((id) => id !== option.id) : [...selected, option.id] })} />
              <span><strong>{option.label}</strong>{option.detail && <small>{option.detail}</small>}</span>
            </label>)}
          </div>
        </fieldset>
      })}
    </div>
    <p className="plan-sources">Based on <SourceLink id="birthPlan" />, <SourceLink id="whereToGiveBirth" /> and <SourceLink id="painRelief" />.</p>
  </div>
}
