import { describe, expect, it, vi } from 'vitest'
import { requestPersistentStorage } from './request-persistent-storage'

function storage(persisted: boolean, persist: boolean): StorageManager {
  return {
    persisted: vi.fn<() => Promise<boolean>>(async () => persisted),
    persist: vi.fn<() => Promise<boolean>>(async () => persist),
  } as unknown as StorageManager
}

describe('requestPersistentStorage', () => {
  it('без Storage API — false', async () => {
    expect(await requestPersistentStorage(undefined)).toBe(false)
  })

  it('уже постоянное — не спрашивает повторно', async () => {
    const s = storage(true, false)
    expect(await requestPersistentStorage(s)).toBe(true)
    expect(s.persist).not.toHaveBeenCalled()
  })

  it('спрашивает и возвращает ответ браузера', async () => {
    expect(await requestPersistentStorage(storage(false, true))).toBe(true)
    expect(await requestPersistentStorage(storage(false, false))).toBe(false)
  })

  it('ошибка браузера — false, без исключения', async () => {
    const s = {
      persisted: async () => {
        throw new Error('boom')
      },
      persist: async () => true,
    } as unknown as StorageManager
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await requestPersistentStorage(s)).toBe(false)
  })
})
