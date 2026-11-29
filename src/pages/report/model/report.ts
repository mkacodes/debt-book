import { attach } from 'effector'
import { createBackupFile } from '@/features/backup'
import { sendReportFx } from '@/features/send-report'

/** Отчёт за сегодня + JSON-бэкап всей базы одной отправкой. */
export const sendReportWithBackupFx = attach({
  effect: sendReportFx,
  mapParams: () => ({
    now: Date.now(),
    extraFiles: async (now: number) => [await createBackupFile(now)],
  }),
})
