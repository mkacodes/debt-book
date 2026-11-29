import { useUnit } from 'effector-react'
import { $employeesById } from '@/entities/employee'
import { $shopsById } from '@/entities/shop'
import {
  $lastActiveTransaction,
  $shopDebt,
  cancelTransactionFx,
  debtStatus,
  describeTransaction,
} from '@/entities/transaction'
import { formatWhen } from '@/shared/lib/date'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney } from '@/shared/lib/money'
import { back } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconUndo, Screen } from '@/shared/ui'

function debtText(debt: number): string {
  const status = debtStatus(debt)
  if (status.kind === 'debt') return formatMoney(status.amount)
  if (status.kind === 'overpaid') return `переплата ${formatMoney(status.amount)}`
  return 'долга нет'
}

/** Подтверждение отмены последней операции магазина: что, сумма, магазин, время. */
export function CancelLastPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, employeesById, last, debt, cancel, pending, goBack] = useUnit([
    $shopsById,
    $employeesById,
    $lastActiveTransaction,
    $shopDebt,
    cancelTransactionFx,
    cancelTransactionFx.pending,
    back,
  ])
  const shop = shopsById.get(shopId)

  if (!shop || !last) {
    return (
      <Screen title="Отмена операции" onBack={goBack}>
        <p className="empty">У этого магазина нет операций, которые можно отменить.</p>
      </Screen>
    )
  }

  const transaction = last
  const employee = transaction.employeeId ? employeesById.get(transaction.employeeId) : undefined
  const debtAfter = debt - (transaction.type === 'taken' ? transaction.amount : -transaction.amount)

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
        <dd>{describeTransaction(transaction)}</dd>
        <dt>Сумма</dt>
        <dd className={`details__amount details__amount--${transaction.type}`}>
          {formatMoney(transaction.amount)}
        </dd>
        <dt>Магазин</dt>
        <dd>{shop.name}</dd>
        <dt>Время</dt>
        <dd>{formatWhen(transaction.createdAt)}</dd>
        {employee && (
          <>
            <dt>Кто</dt>
            <dd>{employee.name}</dd>
          </>
        )}
      </dl>

      <div className="after">
        <span>Долг после отмены</span>
        <b>{debtText(debtAfter)}</b>
      </div>
    </Screen>
  )
}
