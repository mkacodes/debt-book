import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'
import { $dbEmpty, clearAllFx, seedDemoFx, settingsOpened } from '../model/demo'

/** Пример для знакомства с приложением и полная очистка перед настоящей работой. */
export function DemoDataPanel() {
  const [empty, opened, seed, seeding, clear, clearing] = useUnit([
    $dbEmpty,
    settingsOpened,
    seedDemoFx,
    seedDemoFx.pending,
    clearAllFx,
    clearAllFx.pending,
  ])
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    opened()
  }, [opened])

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action()
      showToast({ text: success })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    } finally {
      setConfirming(false)
    }
  }

  return (
    <section className="card form">
      <h2 className="card__title">Пример и очистка</h2>
      {empty === true && (
        <>
          <p className="muted">
            Чтобы попробовать приложение, загрузите пример: 3 павильона, 9 магазинов, 18 человек и
            история за две недели.
          </p>
          <Button
            variant="secondary"
            size="big"
            disabled={seeding}
            onClick={() => void run(seed, 'Пример загружен')}
          >
            Загрузить пример
          </Button>
        </>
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
              onClick={() => void run(clear, 'Все данные удалены')}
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
              Закончили пробовать на примере? Удалите все данные и начните вести настоящий учёт.
            </p>
            <Button variant="dashed" onClick={() => setConfirming(true)}>
              Удалить все данные
            </Button>
          </>
        ))}
    </section>
  )
}
