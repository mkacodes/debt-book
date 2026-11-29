import { useUnit } from 'effector-react'
import { useState } from 'react'
import { sendTelegramTestMessage } from '@/shared/api'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button, TextField } from '@/shared/ui'
import { $telegramConfig, telegramConfigSaved } from '../model/send-report'

/** Токен бота и id чата для отправки отчёта. */
export function TelegramSettings() {
  const [config, save] = useUnit([$telegramConfig, telegramConfigSaved])
  const [token, setToken] = useState(config?.token ?? '')
  const [chatId, setChatId] = useState(config?.chatId ?? '')
  const [testing, setTesting] = useState(false)
  const filled = token.trim() !== '' && chatId.trim() !== ''

  async function saveAndTest() {
    const next = { token: token.trim(), chatId: chatId.trim() }
    save(next)
    setTesting(true)
    try {
      await sendTelegramTestMessage(next, '✅ Тетрадь долгов: бот подключён')
      showToast({ text: 'Сохранено. Проверочное сообщение отправлено' })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    } finally {
      setTesting(false)
    }
  }

  return (
    <section className="card form">
      <h2 className="card__title">Telegram</h2>
      <TextField
        label="Токен бота"
        value={token}
        onChange={setToken}
        placeholder="123456:ABC…"
        spellCheck={false}
      />
      <TextField
        label="Id чата"
        value={chatId}
        onChange={setChatId}
        inputMode="numeric"
        placeholder="123456789"
        hint="Узнать id можно у бота @userinfobot"
      />
      <Button size="big" disabled={!filled || testing} onClick={() => void saveAndTest()}>
        Сохранить и проверить
      </Button>
    </section>
  )
}
