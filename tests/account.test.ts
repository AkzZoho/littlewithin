import { afterEach, expect, it, vi } from 'vitest'
import { loadAccount, saveAccountPreference } from '../src/lib/account'

afterEach(() => vi.unstubAllGlobals())

it('distinguishes signed-out, signed-in, and invalid account responses', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ account: '123', preference: { method: 'edd', date: '2026-10-17' } }))
    .mockResolvedValueOnce(Response.json({ account: '123', preference: { method: 'edd', date: '2026-02-29' } }))
  vi.stubGlobal('fetch', fetchMock)
  await expect(loadAccount()).resolves.toBeNull()
  await expect(loadAccount()).resolves.toEqual({ id: '123', preference: { method: 'edd', date: '2026-10-17' } })
  await expect(loadAccount()).rejects.toThrow('Invalid saved date')
})

it('sends the expected account on explicit save and delete requests only', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 409 }))
  vi.stubGlobal('fetch', fetchMock)
  await saveAccountPreference('123', { method: 'lmp', date: '2026-06-02' })
  expect(fetchMock).toHaveBeenNthCalledWith(1, '/api/littlewithin/pregnancy', expect.objectContaining({
    method: 'PUT',
    headers: expect.objectContaining({ 'X-LittleWithin-Account': '123' }),
    body: '{"method":"lmp","date":"2026-06-02"}',
  }))
  await expect(saveAccountPreference('123', null)).rejects.toThrow('Account save failed')
  expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/littlewithin/pregnancy', expect.objectContaining({
    method: 'DELETE',
    cache: 'no-store',
  }))
})
