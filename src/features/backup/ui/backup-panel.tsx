import { useUnit } from 'effector-react'
import { useRef, useState } from 'react'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { downloadBackupFx, restoreBackupFx } from '../model/backup'

export function BackupPanel() {
  const [download, restore, restoring] = useUnit([
    downloadBackupFx,
    restoreBackupFx,
    restoreBackupFx.pending,
  ])
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<File | null>(null)

  async function confirmRestore(file: File) {
    try {
      const data = await restore(file)
      showToast({
        text: `Восстановлено: ${data.shops.length} магазинов, ${data.transactions.length} операций`,
      })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    } finally {
      setPending(null)
    }
  }

  return (
    <section className="card form">
      <h2 className="card__title">Бэкап</h2>
      <Button
        variant="secondary"
        size="big"
        onClick={() =>
          download().catch((error: unknown) =>
            showToast({ text: errorMessage(error), kind: 'error' }),
          )
        }
      >
        💾 Скачать бэкап
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          setPending(event.target.files?.[0] ?? null)
          event.target.value = ''
        }}
      />
      {pending ? (
        <div className="warning">
          <p>
            Все текущие данные будут <b>заменены</b> данными из файла «{pending.name}». Продолжить?
          </p>
          <Button
            variant="danger"
            size="big"
            disabled={restoring}
            onClick={() => void confirmRestore(pending)}
          >
            Да, восстановить
          </Button>
          <Button variant="secondary" onClick={() => setPending(null)}>
            Отмена
          </Button>
        </div>
      ) : (
        <Button variant="ghost" onClick={() => inputRef.current?.click()}>
          📂 Восстановить из бэкапа
        </Button>
      )}
    </section>
  )
}
