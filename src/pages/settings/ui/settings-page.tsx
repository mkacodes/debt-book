import { useUnit } from 'effector-react'
import { BackupPanel } from '@/features/backup'
import { TelegramSettings } from '@/features/send-report'
import { back } from '@/shared/lib/router'
import { Screen } from '@/shared/ui'
import { DemoDataPanel } from './demo-data-panel'

export function SettingsPage({ persisted }: { readonly persisted: boolean | null }) {
  const goBack = useUnit(back)
  return (
    <Screen title="Настройки" onBack={goBack}>
      <TelegramSettings />
      <BackupPanel />
      <DemoDataPanel />
      {persisted === false && (
        <p className="muted">
          Браузер не подтвердил постоянное хранение данных. Регулярно отправляйте отчёт — к нему
          прикладывается бэкап.
        </p>
      )}
    </Screen>
  )
}
