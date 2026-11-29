import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import {
  $lastSentAt,
  $telegramConfig,
  $todayReport,
  loadTodayReportFx,
  ReportPreview,
} from '@/features/send-report'
import { dayKey, formatTime, formatWhen } from '@/shared/lib/date'
import { errorMessage } from '@/shared/lib/errors'
import { back, navigate } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, IconDatabase, IconSend, IconSheet, Screen } from '@/shared/ui'
import { sendReportWithBackupFx } from '../model/report'

const longDay = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export function ReportPage() {
  const [report, config, lastSentAt, load, send, sending, goBack, go] = useUnit([
    $todayReport,
    $telegramConfig,
    $lastSentAt,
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

  const sentToday = lastSentAt !== null && dayKey(new Date(lastSentAt)) === dayKey(today)

  const footer = config ? (
    <div className="footer-col">
      {sentToday && lastSentAt !== null ? (
        <div className="sent-badge">
          <IconCheck size={22} /> Отправлено в {formatTime(lastSentAt)}
        </div>
      ) : null}
      <button
        type="button"
        className="btn btn--ink btn--big"
        disabled={sending}
        onClick={() => void onSend()}
      >
        <IconSend size={22} />
        {sending ? 'Отправляю…' : sentToday ? 'Отправить ещё раз' : 'Отправить в Telegram'}
      </button>
      {lastSentAt !== null && !sentToday && (
        <span className="footer-note">Прошлый отчёт: {formatWhen(lastSentAt)}</span>
      )}
    </div>
  ) : (
    <button
      type="button"
      className="btn btn--ink btn--big"
      onClick={() => go({ name: 'settings' })}
    >
      Подключить Telegram
    </button>
  )

  return (
    <Screen
      title="Отчёт за сегодня"
      subtitle={longDay.format(today)}
      onBack={goBack}
      footer={footer}
    >
      {report ? <ReportPreview report={report} /> : <p className="muted">Загрузка…</p>}

      {config ? (
        <section className="card form form--tight">
          <h2 className="card__title">Уйдёт в Telegram</h2>
          <div className="file-line">
            <span className="file-line__icon file-line__icon--sheet">
              <IconSheet size={20} />
            </span>
            Excel-отчёт по павильонам
          </div>
          <div className="file-line">
            <span className="file-line__icon">
              <IconDatabase size={20} />
            </span>
            Бэкап всей базы
          </div>
        </section>
      ) : (
        <div className="warning">Чтобы отправлять отчёт, укажите бота Telegram в настройках.</div>
      )}
    </Screen>
  )
}
