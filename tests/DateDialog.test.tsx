import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DateDialog } from '../src/components/DateDialog'

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') },
  })
})
afterEach(() => { cleanup(); vi.useRealTimers(); })

it('saves a valid due date and closes the dialog', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 5, 2, 12))
  const onSave = vi.fn().mockResolvedValue(undefined)
  const onClose = vi.fn()
  render(<DateDialog preference={null} onClose={onClose} onSave={onSave} />)
  fireEvent.change(screen.getByLabelText('Estimated due date', { selector: 'input[type=date]' }), { target: { value: '2026-10-17' } })
  await userEvent.click(screen.getByRole('button', { name: 'Save my date' }))
  expect(onSave).toHaveBeenCalledWith({ method: 'edd', date: '2026-10-17' })
  expect(onClose).toHaveBeenCalledOnce()
})

it('displays a readable error if local preferences cannot be saved', async () => {
  const onSave = vi.fn().mockRejectedValue(new Error('storage unavailable'))
  render(<DateDialog preference={{ method: 'edd', date: '2026-10-17' }} onClose={vi.fn()} onSave={onSave} />)
  await userEvent.click(screen.getByRole('button', { name: 'Remove saved date' }))
  expect(await screen.findByRole('alert')).toHaveProperty('textContent',
    'This browser could not save your date. You can still explore every week.')
})
