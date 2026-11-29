import { useUnit } from 'effector-react'
import { $employeesById } from '@/entities/employee'
import type { Shop } from '@/entities/shop'
import {
  $lastActiveTransaction,
  cancelTransactionFx,
  describeTransaction,
} from '@/entities/transaction'
import { formatWhen } from '@/shared/lib/date'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney } from '@/shared/lib/money'
import { showToast } from '@/shared/lib/toast'
import { Button } from '@/shared/ui'

interface CancelLastConfirmProps {
  readonly shop: Shop
  readonly onDone: () => void
}

/** Подтверждение отмены последней операции магазина: что, сумма, магазин, время. */
export function CancelLastConfirm({ shop, onDone }: CancelLastConfirmProps) {
  const [last, employeesById, cancel, pending] = useUnit([
    $lastActiveTransaction,
    $employeesById,
    cancelTransactionFx,
    cancelTransactionFx.pending,
  ])

  if (!last) {
    return (
      <div className="form">
        <p className="muted">У этого магазина нет операций, которые можно отменить.</p>
        <Button variant="secondary" size="big" onClick={onDone}>
          Назад
        </Button>
      </div>
    )
  }

  const transaction = last
  const employee = transaction.employeeId ? employeesById.get(transaction.employeeId) : undefined

  async function confirm() {
    try {
      await cancel(transaction.id)
      showToast({ text: 'Операция отменена' })
      onDone()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <div className="form">
      <p className="confirm__question">Отменить эту операцию?</p>
      <dl className="confirm">
        <dt>Что</dt>
        <dd>{describeTransaction(transaction)}</dd>
        <dt>Сумма</dt>
        <dd className="text-strong">{formatMoney(transaction.amount)}</dd>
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
      <Button variant="danger" size="big" disabled={pending} onClick={() => void confirm()}>
        Да, отменить
      </Button>
      <Button variant="secondary" size="big" onClick={onDone}>
        Нет
      </Button>
    </div>
  )
}
