import { useUnit } from 'effector-react'
import { useState } from 'react'
import { $pavilionsById } from '@/entities/pavilion'
import { $persons } from '@/entities/person'
import { $shopsById } from '@/entities/shop'
import {
  $personStats,
  DebtHero,
  DebtLabel,
  debtStatus,
  personStatus,
  statsOf,
  totalsFor,
} from '@/entities/transaction'
import { back, navigate } from '@/shared/lib/router'
import { countLabel, initials } from '@/shared/lib/text'
import { Avatar, IconPlus, ListRow, Screen } from '@/shared/ui'

export function ShopPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, pavilionsById, persons, stats, go, goBack] = useUnit([
    $shopsById,
    $pavilionsById,
    $persons,
    $personStats,
    navigate,
    back,
  ])
  const [now] = useState(() => Date.now())
  const shop = shopsById.get(shopId)
  if (!shop) {
    return (
      <Screen title="Магазин" onBack={goBack}>
        <p className="empty">Магазин не найден.</p>
      </Screen>
    )
  }

  // Сначала должники (больший долг выше), затем остальные по имени.
  const people = persons
    .filter((p) => p.shopId === shopId)
    .map((person) => ({ person, stats: statsOf(stats, person.id) }))
    .sort(
      (a, b) =>
        Math.max(b.stats.debt, 0) - Math.max(a.stats.debt, 0) ||
        a.person.name.localeCompare(b.person.name, 'ru'),
    )
  const totals = totalsFor(
    people.map((p) => p.person.id),
    stats,
  )

  return (
    <Screen title={shop.name} subtitle={pavilionsById.get(shop.pavilionId)?.name} onBack={goBack}>
      <DebtHero debt={totals.debt} caption="Долг по магазину" align="start">
        {totals.people === 0
          ? 'Людей пока нет'
          : `${countLabel(totals.debtors, ['должник', 'должника', 'должников'])} из ${countLabel(totals.people, ['человека', 'человек', 'человек'])}`}
      </DebtHero>

      <section className="group">
        <h2 className="group__title group__title--ink">Кто должен</h2>
        {people.length === 0 ? (
          <p className="empty">Добавьте человека, который берёт в долг.</p>
        ) : (
          <ul className="list">
            {people.map(({ person, stats: s }) => (
              <ListRow
                key={person.id}
                leading={<Avatar text={initials(person.name)} tone={debtStatus(s.debt).kind} />}
                title={person.name}
                subtitle={personStatus(s, now)}
                trailing={<DebtLabel debt={s.debt} />}
                onClick={() => go({ name: 'person', personId: person.id })}
              />
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="btn btn--dashed btn--add"
        onClick={() => go({ name: 'newPerson', shopId })}
      >
        <IconPlus size={20} /> Добавить человека
      </button>
    </Screen>
  )
}
