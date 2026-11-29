import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import {
  $lastSentDay,
  $telegramConfig,
  $todayReport,
  loadTodayReportFx,
  ReportPreview,
} from '@/features/send-report'
import { dayKey, formatDate } from '@/shared/lib/date'
import { errorMessage } from '@/shared/lib/errors'
import { back, navigate } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { Button, Screen } from '@/shared/ui'
import { sendReportWithBackupFx } from '../model/report'

export function ReportPage() {
  const [report, config, lastSentDay, load, send, sending, goBack, go] = useUnit([
    $todayReport,
    $telegramConfig,
    $lastSentDay,
    loadTodayReportFx,
    sendReportWithBackupFx,
    sendReportWithBackupFx.pending,
    back,
    navigate,
  ])

  // «Сегодня» фиксируем при открытии экрана.
  const [today] = useState(() => new Date())

  useEffect(() => {
    void load(today.getTime())
  }, [load, today])

  async function onSend() {
    try {
      await send()
      showToast({ text: 'Отчёт отправлен в Telegram' })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  const sentToday = lastSentDay === dayKey(today)

  return (
    <Screen title="Отчёт за сегодня" subtitle={formatDate(today)} onBack={goBack}>
      {report ? <ReportPreview report={report} /> : <p className="muted">Загрузка…</p>}

      {config ? (
        <div className="form">
          {sentToday && <p className="text-success">✓ Сегодня отчёт уже отправлялся</p>}
          <Button size="big" disabled={sending} onClick={() => void onSend()}>
            {sending ? 'Отправляю…' : '📤 Отправить в Telegram'}
          </Button>
          <p className="muted">Будут отправлены Excel-отчёт и бэкап всей базы.</p>
        </div>
      ) : (
        <div className="warning">
          <p>Чтобы отправлять отчёт, укажите бота Telegram в настройках.</p>
          <Button size="big" onClick={() => go({ name: 'settings' })}>
            Открыть настройки
          </Button>
        </div>
      )}
    </Screen>
  )
}
