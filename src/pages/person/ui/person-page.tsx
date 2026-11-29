import { useUnit } from 'effector-react'
import { useState } from 'react'
import { $pavilionsById } from '@/entities/pavilion'
import { $personsById } from '@/entities/person'
import { $shopsById } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import {
  $personStats,
  $transactions,
  DebtHero,
  findLastActive,
  statsOf,
  TransactionRow,
} from '@/entities/transaction'
import { dayLabel, formatTime, formatWhen } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { back, navigate } from '@/shared/lib/router'
import { IconDebt, IconPhone, IconUndo, IconWallet, Screen } from '@/shared/ui'

const HISTORY_PREVIEW = 20

/** Операции (новые сверху) → группы по дням: «Сегодня», «Вчера», дата. */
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

export function PersonPage({ personId }: { readonly personId: string }) {
  const [personsById, shopsById, pavilionsById, transactions, stats, go, goBack] = useUnit([
    $personsById,
    $shopsById,
    $pavilionsById,
    $transactions,
    $personStats,
    navigate,
    back,
  ])
  const [showAll, setShowAll] = useState(false)
  const [now] = useState(() => Date.now())

  const person = personsById.get(personId)
  if (!person) {
    return (
      <Screen title="Человек" onBack={goBack}>
        <p className="empty">Человек не найден.</p>
      </Screen>
    )
  }

  const shop = shopsById.get(person.shopId)
  const pavilion = shop ? pavilionsById.get(shop.pavilionId) : undefined
  const { debt, lastPayment } = statsOf(stats, personId)
  const history = transactions
    .filter((t) => t.personId === personId)
    .sort((a, b) => b.createdAt - a.createdAt)
  const visible = showAll ? history : history.slice(0, HISTORY_PREVIEW)
  const phone = person.phone.replace(/[^\d+]/g, '')

  return (
    <Screen
      title={person.name}
      subtitle={[shop?.name, pavilion?.name].filter(Boolean).join(' · ')}
      onBack={goBack}
      actions={
        phone && (
          <a
            className="icon-btn icon-btn--payment"
            href={`tel:${phone}`}
            aria-label={`Позвонить: ${person.phone}`}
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
          onClick={() => go({ name: 'taken', personId })}
        >
          <IconDebt size={32} />
          <span className="tile__text">
            <span className="tile__title">Долг</span>
            <span className="tile__hint">дал в долг</span>
          </span>
        </button>
        <button
          type="button"
          className="tile tile--payment"
          onClick={() => go({ name: 'payment', personId })}
        >
          <IconWallet size={32} />
          <span className="tile__text">
            <span className="tile__title">Оплата</span>
            <span className="tile__hint">вернул деньги</span>
          </span>
        </button>
      </div>

      {findLastActive(transactions, personId) && (
        <button
          type="button"
          className="btn btn--dashed"
          onClick={() => go({ name: 'cancel', personId })}
        >
          <IconUndo size={20} /> Отменить последнюю операцию
        </button>
      )}

      {history.length === 0 ? (
        <p className="empty">Операций пока нет.</p>
      ) : (
        groupByDay(visible, now).map((group) => (
          <section key={group.label} className="group">
            <h2 className="group__title">{group.label}</h2>
            <ul className="list">
              {group.items.map((t) => (
                <TransactionRow key={t.id} transaction={t} when={formatTime(t.createdAt)} />
              ))}
            </ul>
          </section>
        ))
      )}
      {!showAll && history.length > HISTORY_PREVIEW && (
        <button type="button" className="link-btn" onClick={() => setShowAll(true)}>
          Показать всю историю ({history.length})
        </button>
      )}
    </Screen>
  )
}
