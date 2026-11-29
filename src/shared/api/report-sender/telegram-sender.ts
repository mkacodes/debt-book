import type { ReportFile, ReportSender } from './report-sender'

export interface TelegramConfig {
  /** Токен бота от @BotFather. */
  readonly token: string
  /** Id чата, куда бот шлёт отчёт. */
  readonly chatId: string
}

type Fetch = typeof globalThis.fetch

export class TelegramError extends Error {
  override name = 'TelegramError'
}

const API = 'https://api.telegram.org'

async function call(fetchFn: Fetch, config: TelegramConfig, method: string, body: FormData) {
  let response: Response
  try {
    response = await fetchFn(`${API}/bot${config.token}/${method}`, { method: 'POST', body })
  } catch {
    throw new TelegramError('Нет связи с Telegram. Проверьте интернет и попробуйте ещё раз.')
  }
  const json = (await response.json().catch(() => null)) as {
    ok?: boolean
    description?: string
  } | null
  if (!response.ok || !json?.ok) {
    throw new TelegramError(explain(response.status, json?.description))
  }
}

function explain(status: number, description = ''): string {
  if (status === 401 || status === 404) return 'Telegram: неверный токен бота. Проверьте настройки.'
  if (/chat not found/i.test(description)) return 'Telegram: чат не найден. Проверьте id чата.'
  if (/bot was blocked|forbidden/i.test(description)) {
    return 'Telegram: бот не может писать в этот чат. Напишите боту /start или добавьте его в группу.'
  }
  return `Telegram: ошибка ${status}${description ? ` — ${description}` : ''}`
}

/** Отправка через Telegram Bot API: по одному sendDocument на файл, подпись — у первого. */
export function createTelegramSender(config: TelegramConfig, fetchFn: Fetch = fetch): ReportSender {
  return {
    async send(files, caption) {
      for (const [index, file] of files.entries()) {
        const form = new FormData()
        form.append('chat_id', config.chatId)
        form.append('document', file.blob, file.name)
        if (index === 0 && caption) form.append('caption', caption)
        await call(fetchFn, config, 'sendDocument', form)
      }
    },
  }
}

/** Тестовое сообщение — проверить токен и чат из настроек. */
export async function sendTelegramTestMessage(
  config: TelegramConfig,
  text: string,
  fetchFn: Fetch = fetch,
): Promise<void> {
  const form = new FormData()
  form.append('chat_id', config.chatId)
  form.append('text', text)
  await call(fetchFn, config, 'sendMessage', form)
}

export type { ReportFile }
