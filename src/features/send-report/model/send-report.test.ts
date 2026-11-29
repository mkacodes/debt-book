import { allSettled, fork } from 'effector'
import { read } from 'xlsx'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadPersonsFx } from '@/entities/person'
import { loadShopsFx } from '@/entities/shop'
import { clearDb, db } from '@/shared/api'
import {
  $lastSentDay,
  $telegramConfig,
  $todayReport,
  loadTodayReportFx,
  sendReportFx,
  telegramConfigSaved,
} from './send-report'

const now = new Date(2026, 10, 29, 19, 30).getTime()

beforeEach(async () => {
  await clearDb()
  await db.table('pavilions').put({ id: 'p', name: 'Павильон 1' })
  await db.table('shops').put({ id: 's', pavilionId: 'p', name: 'Магазин №14' })
  await db.table('persons').put({ id: 'h', shopId: 's', name: 'Ахмад ака', phone: '' })
  await db.table('transactions').bulkPut([
    { id: '1', personId: 'h', type: 'taken', amount: 300_000, createdAt: now - 25 * 3600_000 },
    { id: '2', personId: 'h', type: 'payment', amount: 100_000, createdAt: now - 3600_000 },
  ])
})

afterEach(() => {
  vi.unstubAllGlobals()
})

async function readyScope() {
  const scope = fork()
  await allSettled(loadPavilionsFx, { scope })
  await allSettled(loadShopsFx, { scope })
  await allSettled(loadPersonsFx, { scope })
  return scope
}

describe('модель отправки отчёта', () => {
  it('предпросмотр отчёта за сегодня', async () => {
    const scope = await readyScope()
    await allSettled(loadTodayReportFx, { scope, params: now })
    expect(scope.getState($todayReport)?.total).toStrictEqual({
      takenToday: 0,
      paidToday: 100_000,
      debt: 200_000,
    })
  })

  it('без настроек Telegram — понятная ошибка', async () => {
    const scope = await readyScope()
    const result = await allSettled(sendReportFx, {
      scope,
      params: { now, extraFiles: async () => [] },
    })
    expect(result.status).toBe('fail')
    expect(String((result as { value: unknown }).value)).toContain('настройках')
  })

  it('отправляет Excel и доп. файлы, запоминает день', async () => {
    const bodies: FormData[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async (_url, init) => {
        bodies.push(init?.body as FormData)
        return new Response(JSON.stringify({ ok: true }), { status: 200 })
      }),
    )
    const scope = await readyScope()
    await allSettled(telegramConfigSaved, { scope, params: { token: ' t ', chatId: ' 1 ' } })
    expect(scope.getState($telegramConfig)).toStrictEqual({ token: 't', chatId: '1' })

    const result = await allSettled(sendReportFx, {
      scope,
      params: {
        now,
        extraFiles: async () => [{ name: 'backup-2026-11-29.json', blob: new Blob(['{}']) }],
      },
    })
    expect(result.status).toBe('done')
    expect(scope.getState($lastSentDay)).toBe('2026-11-29')

    const [first, second] = bodies
    if (!first || !second) throw new Error('ожидалось два запроса')
    const excel = first.get('document') as File
    expect(excel.name).toBe('otchet-2026-11-29.xlsx')
    expect(first.get('caption')).toContain('Отчёт за 29.11.2026')
    expect(read(await excel.arrayBuffer()).SheetNames).toStrictEqual(['Павильон 1'])
    expect((second.get('document') as File).name).toBe('backup-2026-11-29.json')
  })
})
