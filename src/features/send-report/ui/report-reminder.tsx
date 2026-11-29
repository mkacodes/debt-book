import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { dayKey } from '@/shared/lib/date'
import { IconBell } from '@/shared/ui'
import { isReminderDue } from '../lib/report-text'
import { $lastSentDay } from '../model/send-report'

const TICK_MS = 60_000

/** После 19:00, пока отчёт за сегодня не отправлен, — баннер на главном экране. */
export function ReportReminder({ onOpen }: { readonly onOpen: () => void }) {
  const lastSentDay = useUnit($lastSentDay)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), TICK_MS)
    return () => clearInterval(timer)
  }, [])

  if (!isReminderDue(now, lastSentDay, dayKey(now))) return null
  return (
    <div className="reminder">
      <IconBell />
      <span className="reminder__text">Пора отправить отчёт</span>
      <button type="button" className="btn btn--ink" onClick={onOpen}>
        Отправить
      </button>
    </div>
  )
}
