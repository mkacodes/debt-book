import { useUnit } from 'effector-react'
import { useState } from 'react'
import { $pavilions, $pavilionsById } from '@/entities/pavilion'
import { $persons, searchPersons } from '@/entities/person'
import { $shops, $shopsById } from '@/entities/shop'
import {
  $personStats,
  $transactions,
  DebtHero,
  DebtLabel,
  debtStatus,
  statsOf,
  summarizeTransactions,
  totalsFor,
} from '@/entities/transaction'
import { ReportReminder } from '@/features/send-report'
import { dayRange, formatLongDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { navigate } from '@/shared/lib/router'
import { badgeText, countLabel, initials } from '@/shared/lib/text'
import { Avatar, IconPlus, IconSearch, IconSend, IconSettings, ListRow, Screen } from '@/shared/ui'

const RESULTS_LIMIT = 30

export function HomePage() {
  const [pavilions, pavilionsById, shops, shopsById, persons, stats, transactions, go] = useUnit([
    $pavilions,
    $pavilionsById,
    $shops,
    $shopsById,
    $persons,
    $personStats,
    $transactions,
    navigate,
  ])
  const [query, setQuery] = useState('')
  const [today] = useState(() => new Date())

  const summary = summarizeTransactions(transactions, dayRange(today))
  const placeOf = (shopId: string) => {
    const shop = shopsById.get(shopId)
    const pavilion = shop ? pavilionsById.get(shop.pavilionId) : undefined
    return [shop?.name, pavilion?.name].filter(Boolean).join(' · ')
  }
  const results = searchPersons(persons, query, (p) => placeOf(p.shopId)).slice(0, RESULTS_LIMIT)
  const hasQuery = query.trim() !== ''

  return (
    <Screen
      title="Тетрадь долгов"
      subtitle={formatLongDate(today)}
      actions={
        <button
          type="button"
          className="icon-btn"
          aria-label="Настройки и бэкап"
          onClick={() => go({ name: 'settings' })}
        >
          <IconSettings />
        </button>
      }
      footer={
        <div className="footer-row">
          <button
            type="button"
            className="btn btn--secondary btn--big"
            onClick={() => go({ name: 'newPavilion' })}
          >
            <IconPlus size={22} /> Павильон
          </button>
          <button
            type="button"
            className="btn btn--ink btn--big"
            onClick={() => go({ name: 'report' })}
          >
            <IconSend size={22} /> Отчёт
          </button>
        </div>
      }
    >
      <DebtHero debt={summary.debt} caption="Вам должны всего" align="start">
        Сегодня в долг <b className="on-dark-taken">{formatAmount(summary.takenToday)}</b>
        {' · '}
        оплатили <b className="on-dark-payment">{formatAmount(summary.paidToday)}</b>
      </DebtHero>

      <ReportReminder onOpen={() => go({ name: 'report' })} />

      <label className="search">
        <IconSearch />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти человека"
          aria-label="Найти человека"
          autoComplete="off"
        />
      </label>

      {hasQuery ? (
        <section className="group">
          {results.length > 0 ? (
            <ul className="list">
              {results.map((person) => {
                const debt = statsOf(stats, person.id).debt
                return (
                  <ListRow
                    key={person.id}
                    leading={<Avatar text={initials(person.name)} tone={debtStatus(debt).kind} />}
                    title={person.name}
                    subtitle={placeOf(person.shopId)}
                    trailing={<DebtLabel debt={debt} />}
                    onClick={() => go({ name: 'person', personId: person.id })}
                  />
                )
              })}
            </ul>
          ) : (
            <p className="empty">Никого не нашли по запросу «{query.trim()}».</p>
          )}
        </section>
      ) : (
        <section className="group">
          <h2 className="group__title group__title--ink">Павильоны</h2>
          {pavilions.length === 0 ? (
            <p className="empty">
              Павильонов пока нет. Нажмите «Павильон» внизу, чтобы добавить первый, или загрузите
              таблицу Excel в{' '}
              <button type="button" className="link-btn" onClick={() => go({ name: 'settings' })}>
                настройках
              </button>
              .
            </p>
          ) : (
            <ul className="list">
              {pavilions.map((pavilion) => {
                const shopIds = new Set(
                  shops.filter((s) => s.pavilionId === pavilion.id).map((s) => s.id),
                )
                const totals = totalsFor(
                  persons.filter((p) => shopIds.has(p.shopId)).map((p) => p.id),
                  stats,
                )
                const debtors =
                  totals.debtors > 0
                    ? countLabel(totals.debtors, ['должник', 'должника', 'должников'])
                    : 'никто не должен'
                return (
                  <ListRow
                    key={pavilion.id}
                    leading={
                      <Avatar
                        text={badgeText(pavilion.name)}
                        tone={totals.debt > 0 ? 'ink' : 'settled'}
                      />
                    }
                    title={pavilion.name}
                    subtitle={`${countLabel(shopIds.size, ['магазин', 'магазина', 'магазинов'])} · ${debtors}`}
                    trailing={<DebtLabel debt={totals.debt} />}
                    onClick={() => go({ name: 'pavilion', pavilionId: pavilion.id })}
                  />
                )
              })}
            </ul>
          )}
        </section>
      )}
    </Screen>
  )
}
