import { describe, expect, it, vi } from 'vitest'
import { createTelegramSender, sendTelegramTestMessage, TelegramError } from './telegram-sender'

const config = { token: '123:ABC', chatId: '-100500' }
const ok = () => new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 })

function mockFetch(...responses: (() => Response | Promise<Response>)[]) {
  const queue = [...responses]
  return vi.fn<typeof fetch>(async () => {
    const next = queue.shift()
    if (!next) throw new Error('лишний запрос')
    return next()
  })
}

describe('createTelegramSender', () => {
  it('отправляет каждый файл через sendDocument, подпись — только у первого', async () => {
    const fetchFn = mockFetch(ok, ok)
    const sender = createTelegramSender(config, fetchFn)
    await sender.send(
      [
        { name: 'otchet.xlsx', blob: new Blob(['x']) },
        { name: 'backup.json', blob: new Blob(['{}']) },
      ],
      'Отчёт за 29.11.2026',
    )

    expect(fetchFn).toHaveBeenCalledTimes(2)
    const [url, init] = fetchFn.mock.calls[0] ?? []
    expect(url).toBe('https://api.telegram.org/bot123:ABC/sendDocument')
    const first = init?.body as FormData
    expect(first.get('chat_id')).toBe('-100500')
    expect(first.get('caption')).toBe('Отчёт за 29.11.2026')
    expect((first.get('document') as File).name).toBe('otchet.xlsx')
    const second = fetchFn.mock.calls[1]?.[1]?.body as FormData
    expect(second.get('caption')).toBeNull()
    expect((second.get('document') as File).name).toBe('backup.json')
  })

  it('понятные ошибки: токен, чат, сеть', async () => {
    const files = [{ name: 'a', blob: new Blob(['a']) }]
    const fail = (status: number, description: string) => () =>
      new Response(JSON.stringify({ ok: false, description }), { status })

    await expect(
      createTelegramSender(config, mockFetch(fail(401, 'Unauthorized'))).send(files, ''),
    ).rejects.toThrow('неверный токен')
    await expect(
      createTelegramSender(config, mockFetch(fail(400, 'Bad Request: chat not found'))).send(
        files,
        '',
      ),
    ).rejects.toThrow('чат не найден')
    await expect(
      createTelegramSender(
        config,
        mockFetch(() => Promise.reject(new TypeError('Failed to fetch'))),
      ).send(files, ''),
    ).rejects.toBeInstanceOf(TelegramError)
  })

  it('останавливается на первой ошибке', async () => {
    const fetchFn = mockFetch(
      () => new Response(JSON.stringify({ ok: false }), { status: 500 }),
      ok,
    )
    await expect(
      createTelegramSender(config, fetchFn).send(
        [
          { name: 'a', blob: new Blob(['a']) },
          { name: 'b', blob: new Blob(['b']) },
        ],
        '',
      ),
    ).rejects.toThrow('500')
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })
})

describe('sendTelegramTestMessage', () => {
  it('шлёт sendMessage', async () => {
    const fetchFn = mockFetch(ok)
    await sendTelegramTestMessage(config, 'Проверка', fetchFn)
    const [url, init] = fetchFn.mock.calls[0] ?? []
    expect(url).toBe('https://api.telegram.org/bot123:ABC/sendMessage')
    const body = init?.body as FormData
    expect(body.get('text')).toBe('Проверка')
  })
})
