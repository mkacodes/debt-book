import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { $employeesById } from '@/entities/employee'
import { $pavilionsById } from '@/entities/pavilion'
import { $shopsById } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import {
  $lastActiveTransaction,
  $shopDebt,
  $shopTransactions,
  DebtHero,
  findLastPayment,
  shopOpened,
  TransactionRow,
} from '@/entities/transaction'
import { dayLabel, formatTime, formatWhen } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { back, navigate } from '@/shared/lib/router'
import { IconBox, IconPhone, IconUndo, IconWallet, Screen } from '@/shared/ui'

const HISTORY_PREVIEW = 20

/** Операции (новые сверху) → группы по дням с заголовками «Сегодня», «Вчера», дата. */
function groupByDay(list: readonly Transaction[], now: number) {
  const groups: { label: string; items: Transaction[] }[] = []
  for (const t of list) {
    const label = dayLabel(t.createdAt, now)
    const last = groups.at(-1)
    if (last?.label === label) last.items.push(t)
    else groups.push({ label, items: [t] })
  }
  return groups
}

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
  const [now] = useState(() => Date.now())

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

  const lastPayment = findLastPayment(transactions)
  const visible = showAll ? transactions : transactions.slice(0, HISTORY_PREVIEW)
  const phone = shop.phone.replace(/[^\d+]/g, '')

  return (
    <Screen
      title={shop.name}
      subtitle={pavilionsById.get(shop.pavilionId)?.name}
      onBack={goBack}
      actions={
        phone && (
          <a
            className="icon-btn icon-btn--payment"
            href={`tel:${phone}`}
            aria-label={`Позвонить: ${shop.phone}`}
          >
            <IconPhone size={22} />
          </a>
        )
      }
    >
      <DebtHero debt={debt}>
        {lastPayment
          ? `Последняя оплата: ${formatWhen(lastPayment.createdAt, now)}, ${formatMoney(lastPayment.amount)}`
          : 'Оплат пока не было'}
      </DebtHero>

      <div className="tiles">
        <button
          type="button"
          className="tile tile--taken"
          onClick={() => go({ name: 'taken', shopId })}
        >
          <IconBox size={32} />
          <span className="tile__text">
            <span className="tile__title">Взял товар</span>
            <span className="tile__hint">долг растёт</span>
          </span>
        </button>
        <button
          type="button"
          className="tile tile--payment"
          onClick={() => go({ name: 'payment', shopId })}
        >
          <IconWallet size={32} />
          <span className="tile__text">
            <span className="tile__title">Оплата</span>
            <span className="tile__hint">долг меньше</span>
          </span>
        </button>
      </div>

      {last && (
        <button
          type="button"
          className="btn btn--dashed"
          onClick={() => go({ name: 'cancel', shopId })}
        >
          <IconUndo size={20} /> Отменить последнюю операцию
        </button>
      )}

      {transactions.length === 0 ? (
        <p className="empty">Операций пока нет.</p>
      ) : (
        groupByDay(visible, now).map((group) => (
          <section key={group.label} className="group">
            <h2 className="group__title">{group.label}</h2>
            <ul className="list">
              {group.items.map((t) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  when={formatTime(t.createdAt)}
                  employeeName={t.employeeId ? employeesById.get(t.employeeId)?.name : undefined}
                />
              ))}
            </ul>
          </section>
        ))
      )}
      {!showAll && transactions.length > HISTORY_PREVIEW && (
        <button type="button" className="link-btn" onClick={() => setShowAll(true)}>
          Показать всю историю ({transactions.length})
        </button>
      )}
    </Screen>
  )
}
