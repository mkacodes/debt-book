import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { $employeesById } from '@/entities/employee'
import { $pavilionsById } from '@/entities/pavilion'
import { $shopsById } from '@/entities/shop'
import {
  $lastActiveTransaction,
  $shopDebt,
  $shopTransactions,
  DebtLabel,
  shopOpened,
  TransactionRow,
} from '@/entities/transaction'
import { back, navigate } from '@/shared/lib/router'
import { Button, Screen } from '@/shared/ui'

const HISTORY_PREVIEW = 20

export function ShopPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, pavilionsById, employeesById, transactions, debt, last] = useUnit([
    $shopsById,
    $pavilionsById,
    $employeesById,
    $shopTransactions,
    $shopDebt,
    $lastActiveTransaction,
  ])
  const [open, go, goBack] = useUnit([shopOpened, navigate, back])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    open(shopId)
  }, [open, shopId])

  const shop = shopsById.get(shopId)
  if (!shop) {
    return (
      <Screen title="Магазин" onBack={goBack}>
        <p className="muted">Магазин не найден.</p>
      </Screen>
    )
  }

  const visible = showAll ? transactions : transactions.slice(0, HISTORY_PREVIEW)

  return (
    <Screen
      title={shop.name}
      subtitle={
        <>
          {pavilionsById.get(shop.pavilionId)?.name}
          {shop.phone && (
            <>
              {' · '}
              <a href={`tel:${shop.phone.replace(/[^\d+]/g, '')}`}>📞 {shop.phone}</a>
            </>
          )}
        </>
      }
      onBack={goBack}
    >
      <div className="debt-card">
        <DebtLabel debt={debt} size="big" />
      </div>

      <div className="actions actions--row">
        <Button variant="taken" size="big" onClick={() => go({ name: 'taken', shopId })}>
          Взял товар
        </Button>
        <Button variant="payment" size="big" onClick={() => go({ name: 'payment', shopId })}>
          Оплата
        </Button>
      </div>

      {last && (
        <Button variant="ghost" onClick={() => go({ name: 'cancel', shopId })}>
          ↩︎ Отменить последнюю операцию
        </Button>
      )}

      <h2 className="section-title">История</h2>
      {transactions.length === 0 ? (
        <p className="muted">Операций пока нет.</p>
      ) : (
        <ul className="list">
          {visible.map((t) => (
            <TransactionRow
              key={t.id}
              transaction={t}
              employeeName={t.employeeId ? employeesById.get(t.employeeId)?.name : undefined}
            />
          ))}
        </ul>
      )}
      {!showAll && transactions.length > HISTORY_PREVIEW && (
        <Button variant="ghost" onClick={() => setShowAll(true)}>
          Показать всю историю ({transactions.length})
        </Button>
      )}
    </Screen>
  )
}
