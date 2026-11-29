import { useUnit } from 'effector-react'
import { $pavilionsById } from '@/entities/pavilion'
import { $personsById } from '@/entities/person'
import { $shopsById } from '@/entities/shop'
import {
  $personStats,
  $transactions,
  cancelTransactionFx,
  debtText,
  findLastActive,
  statsOf,
} from '@/entities/transaction'
import { formatWhen } from '@/shared/lib/date'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney } from '@/shared/lib/money'
import { back } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconUndo, Screen } from '@/shared/ui'

/** Подтверждение отмены последней операции человека: что, сумма, кто, где, время. */
export function CancelLastPage({ personId }: { readonly personId: string }) {
  const [personsById, shopsById, pavilionsById, transactions, stats, cancel, pending, goBack] =
    useUnit([
      $personsById,
      $shopsById,
      $pavilionsById,
      $transactions,
      $personStats,
      cancelTransactionFx,
      cancelTransactionFx.pending,
      back,
    ])
  const person = personsById.get(personId)
  const last = findLastActive(transactions, personId)

  if (!person || !last) {
    return (
      <Screen title="Отмена операции" onBack={goBack}>
        <p className="empty">Нет операций, которые можно отменить.</p>
      </Screen>
    )
  }

  const transaction = last
  const shop = shopsById.get(person.shopId)
  const pavilion = shop ? pavilionsById.get(shop.pavilionId) : undefined
  const debt = statsOf(stats, personId).debt
  const debtAfter =
    transaction.type === 'taken' ? debt - transaction.amount : debt + transaction.amount

  async function confirm() {
    try {
      await cancel(transaction.id)
      showToast({ text: 'Операция отменена' })
      goBack()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Отмена операции"
      onBack={goBack}
      footer={
        <div className="footer-col">
          <button
            type="button"
            className="btn btn--danger btn--big"
            disabled={pending}
            onClick={() => void confirm()}
          >
            Да, отменить
          </button>
          <button type="button" className="btn btn--secondary btn--big" onClick={goBack}>
            Нет, оставить
          </button>
        </div>
      }
    >
      <div className="confirm-head">
        <span className="confirm-head__icon">
          <IconUndo size={34} />
        </span>
        <h2 className="confirm-head__title">Отменить эту операцию?</h2>
        <p className="muted">Она останется в истории как отменённая, долг пересчитается сам.</p>
      </div>

      <dl className="details">
        <dt>Что</dt>
        <dd>
          {transaction.type === 'taken' ? 'Долг' : 'Оплата'}
          {transaction.note && `: ${transaction.note}`}
        </dd>
        <dt>Сумма</dt>
        <dd className={`details__amount details__amount--${transaction.type}`}>
          {formatMoney(transaction.amount)}
        </dd>
        <dt>Кто</dt>
        <dd>{person.name}</dd>
        <dt>Где</dt>
        <dd>{[shop?.name, pavilion?.name].filter(Boolean).join(', ')}</dd>
        <dt>Время</dt>
        <dd>{formatWhen(transaction.createdAt)}</dd>
      </dl>

      <div className="after">
        <span>После отмены</span>
        <b>{debtText(debtAfter)}</b>
      </div>
    </Screen>
  )
}
