import { useUnit } from 'effector-react'
import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import {
  $dbEmpty,
  clearAllFx,
  downloadExampleFx,
  importExcelFx,
  settingsOpened,
} from '../model/demo'

/** Загрузка должников из Excel (в пустую базу) и полная очистка. */
export function DemoDataPanel() {
  const [empty, opened, downloadExample, importExcel, importing, clear, clearing] = useUnit([
    $dbEmpty,
    settingsOpened,
    downloadExampleFx,
    importExcelFx,
    importExcelFx.pending,
    clearAllFx,
    clearAllFx.pending,
  ])
  const [confirming, setConfirming] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    opened()
  }, [opened])

  async function run<T>(action: () => Promise<T>, success: (result: T) => string) {
    try {
      showToast({ text: success(await action()) })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    } finally {
      setConfirming(false)
    }
  }

  return (
    <section className="card form">
      <h2 className="card__title">Загрузка из Excel</h2>
      <p className="muted">
        Таблица: павильон, магазин, человек, телефон, долг — одна строка на человека. Скачайте
        пример: его можно загрузить сразу, чтобы попробовать, или вписать туда свою тетрадь.
      </p>
      <Button
        variant="secondary"
        size="big"
        onClick={() => void run(downloadExample, () => 'Пример скачан')}
      >
        Скачать пример Excel
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file)
            void run(
              () => importExcel(file),
              (count) => `Загружено людей: ${count}`,
            )
        }}
      />
      {empty === true && (
        <Button size="big" disabled={importing} onClick={() => inputRef.current?.click()}>
          {importing ? 'Загружаю…' : 'Загрузить из Excel'}
        </Button>
      )}

      {empty === false &&
        (confirming ? (
          <div className="warning">
            <p>
              Будут <b>удалены все</b> павильоны, магазины, люди и операции. Это нельзя отменить.
              Если данные настоящие — сначала скачайте бэкап.
            </p>
            <Button
              variant="danger"
              size="big"
              disabled={clearing}
              onClick={() => void run(clear, () => 'Все данные удалены')}
            >
              Да, удалить всё
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Отмена
            </Button>
          </div>
        ) : (
          <>
            <p className="muted">
              Загрузить из Excel можно только в пустую базу. Закончили пробовать? Удалите все данные
              и начните настоящий учёт.
            </p>
            <Button variant="dashed" onClick={() => setConfirming(true)}>
              Удалить все данные
            </Button>
          </>
        ))}
    </section>
  )
}
