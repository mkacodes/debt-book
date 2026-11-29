import { attach, combine, createEffect, createEvent, createStore, sample } from 'effector'
import { $pavilions } from '@/entities/pavilion'
import type { Pavilion } from '@/entities/pavilion'
import { $persons } from '@/entities/person'
import type { Person } from '@/entities/person'
import { $shops } from '@/entities/shop'
import type { Shop } from '@/entities/shop'
import { listAllTransactions } from '@/entities/transaction'
import { createTelegramSender } from '@/shared/api'
import type { ReportFile, ReportSender, TelegramConfig } from '@/shared/api'
import { dayKey, dayRange, formatDate } from '@/shared/lib/date'
import { readJson, writeJson } from '@/shared/lib/local-storage'
import { buildDailyReport } from '../lib/build-report'
import type { DailyReport } from '../lib/build-report'
import { reportCaption } from '../lib/report-text'

const CONFIG_KEY = 'debt-book:telegram'
const LAST_SENT_KEY = 'debt-book:last-report-at'

function readConfig(): TelegramConfig | null {
  const raw = readJson(CONFIG_KEY) as Partial<TelegramConfig> | null
  return raw &&
    typeof raw.token === 'string' &&
    typeof raw.chatId === 'string' &&
    raw.token &&
    raw.chatId
    ? { token: raw.token, chatId: raw.chatId }
    : null
}

/** Единственное место, где выбирается способ отправки. Серверная отправка — заменить здесь. */
export function createReportSender(config: TelegramConfig): ReportSender {
  return createTelegramSender(config)
}

// ── Настройки Telegram ────────────────────────────────────────────────
export const telegramConfigSaved = createEvent<TelegramConfig>()
export const $telegramConfig = createStore<TelegramConfig | null>(readConfig(), {
  serialize: 'ignore',
}).on(telegramConfigSaved, (_, config) => ({
  token: config.token.trim(),
  chatId: config.chatId.trim(),
}))
const saveConfigFx = createEffect((config: TelegramConfig | null) => writeJson(CONFIG_KEY, config))
sample({ clock: telegramConfigSaved, source: $telegramConfig, target: saveConfigFx })

// ── Отчёт за сегодня ──────────────────────────────────────────────────
interface Directory {
  readonly pavilions: readonly Pavilion[]
  readonly shops: readonly Shop[]
  readonly persons: readonly Person[]
}

async function buildReportFor(directory: Directory, date: Date): Promise<DailyReport> {
  const transactions = await listAllTransactions()
  return buildDailyReport({ ...directory, transactions, range: dayRange(date) })
}

const $directory = combine({ pavilions: $pavilions, shops: $shops, persons: $persons })

/** Предпросмотр отчёта на экране перед отправкой. Параметр — «сейчас» (мс). */
export const loadTodayReportFx = attach({
  source: $directory,
  mapParams: (now: number, directory) => ({ directory, now }),
  effect: createEffect(({ directory, now }: { directory: Directory; now: number }) =>
    buildReportFor(directory, new Date(now)),
  ),
})

export const $todayReport = createStore<DailyReport | null>(null).on(
  loadTodayReportFx.doneData,
  (_, report) => report,
)

// ── Отправка ──────────────────────────────────────────────────────────
export interface SendReportParams {
  readonly now: number
  /** Дополнительные файлы к отчёту (JSON-бэкап) — собираются в момент отправки. */
  readonly extraFiles: (now: number) => Promise<readonly ReportFile[]>
}

interface SendReportContext extends SendReportParams {
  readonly directory: Directory
  readonly config: TelegramConfig | null
}

/** Формирует Excel за сегодня и отправляет его вместе с `extraFiles`. Возвращает время отправки. */
export const sendReportFx = attach({
  source: { directory: $directory, config: $telegramConfig },
  mapParams: (params: SendReportParams, source) => ({ ...params, ...source }),
  effect: createEffect(async ({ directory, config, now, extraFiles }: SendReportContext) => {
    if (!config) throw new Error('Сначала укажите бота и чат Telegram в настройках')
    const date = new Date(now)
    const report = await buildReportFor(directory, date)
    // SheetJS тяжёлый — грузим только при отправке, а не при старте приложения.
    const { buildWorkbook, XLSX_MIME } = await import('../lib/build-workbook')
    const excel: ReportFile = {
      name: `otchet-${dayKey(date)}.xlsx`,
      blob: new Blob([buildWorkbook(report, formatDate(date))], { type: XLSX_MIME }),
    }
    await createReportSender(config).send(
      [excel, ...(await extraFiles(now))],
      reportCaption(report, formatDate(date)),
    )
    return now
  }),
})

function readLastSentAt(): number | null {
  const value = readJson(LAST_SENT_KEY)
  return typeof value === 'number' && Number.isSafeInteger(value) ? value : null
}

/** Когда отчёт отправлялся в последний раз (мс). */
export const $lastSentAt = createStore<number | null>(readLastSentAt(), {
  serialize: 'ignore',
}).on(sendReportFx.doneData, (_, at) => at)

/** День («2026-11-29»), за который отчёт уже отправлен. Для напоминания после 19:00. */
export const $lastSentDay = $lastSentAt.map((at) => (at === null ? null : dayKey(new Date(at))))

const saveLastSentFx = createEffect((at: number) => writeJson(LAST_SENT_KEY, at))
sample({ clock: sendReportFx.doneData, target: saveLastSentFx })
