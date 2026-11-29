import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { $pavilions, $pavilionsById } from '@/entities/pavilion'
import type { Shop } from '@/entities/shop'
import { $shops, $shopsById, ShopAvatar } from '@/entities/shop'
import { DebtHero, DebtLabel, debtStatus } from '@/entities/transaction'
import { ReportReminder } from '@/features/send-report'
import { formatLongDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { navigate } from '@/shared/lib/router'
import { IconPlus, IconSearch, IconSend, IconSettings, Screen } from '@/shared/ui'
import {
  $debts,
  $query,
  $recentShopIds,
  $results,
  $summary,
  homeOpened,
  queryChanged,
} from '../model/home'

export function HomePage() {
  const [query, results, recentIds, debts, summary, shops, shopsById, pavilions, pavilionsById] =
    useUnit([
      $query,
      $results,
      $recentShopIds,
      $debts,
      $summary,
      $shops,
      $shopsById,
      $pavilions,
      $pavilionsById,
    ])
  const [onOpened, onQuery, go] = useUnit([homeOpened, queryChanged, navigate])
  const [showAll, setShowAll] = useState(false)
  const [today] = useState(() => new Date())

  useEffect(() => {
    onOpened(today.getTime())
  }, [onOpened, today])

  const recent = recentIds.flatMap((id) => shopsById.get(id) ?? [])
  const hasQuery = query.trim() !== ''

  const renderShop = (shop: Shop) => {
    const debt = debts.get(shop.id)
    return (
      <li key={shop.id}>
        <button
          type="button"
          className="shop-row"
          onClick={() => go({ name: 'shop', shopId: shop.id })}
        >
          <ShopAvatar
            name={shop.name}
            tone={debt === undefined ? 'settled' : debtStatus(debt).kind}
          />
          <span className="shop-row__text">
            <span className="shop-row__name">{shop.name}</span>
            <span className="shop-row__meta">{pavilionsById.get(shop.pavilionId)?.name}</span>
          </span>
          {debt !== undefined && <DebtLabel debt={debt} />}
        </button>
      </li>
    )
  }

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
            onClick={() => go({ name: 'newShop' })}
          >
            <IconPlus size={22} /> Магазин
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
      {summary && (
        <DebtHero debt={summary.debt} caption="Вам должны всего" align="start">
          Сегодня взяли <b className="on-dark-taken">{formatAmount(summary.takenToday)}</b>
          {' · '}
          оплатили <b className="on-dark-payment">{formatAmount(summary.paidToday)}</b>
        </DebtHero>
      )}

      <ReportReminder onOpen={() => go({ name: 'report' })} />

      <label className="search">
        <IconSearch />
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Найти магазин"
          aria-label="Найти магазин"
          autoComplete="off"
        />
      </label>

      {hasQuery && (
        <section className="group">
          {results.length > 0 ? (
            <ul className="list">{results.map(renderShop)}</ul>
          ) : (
            <p className="muted">Магазин «{query.trim()}» не найден.</p>
          )}
          <button
            type="button"
            className="btn btn--dashed btn--big"
            onClick={() => go({ name: 'newShop', initialName: query.trim() })}
          >
            <IconPlus size={22} /> Создать магазин «{query.trim()}»
          </button>
        </section>
      )}

      {!hasQuery && (
        <>
          {shops.length === 0 && (
            <p className="empty">
              Магазинов пока нет. Нажмите «Магазин» внизу, чтобы добавить первый, или загрузите
              пример в{' '}
              <button type="button" className="link-btn" onClick={() => go({ name: 'settings' })}>
                настройках
              </button>
              .
            </p>
          )}

          {recent.length > 0 && (
            <section className="group">
              <div className="group__head">
                <h2 className="group__title group__title--ink">Недавние</h2>
                {!showAll && (
                  <button type="button" className="link-btn" onClick={() => setShowAll(true)}>
                    Все магазины
                  </button>
                )}
              </div>
              <ul className="list">{recent.map(renderShop)}</ul>
            </section>
          )}

          {shops.length > 0 && recent.length === 0 && !showAll && (
            <button type="button" className="link-btn" onClick={() => setShowAll(true)}>
              Все магазины ({shops.length})
            </button>
          )}

          {showAll &&
            pavilions.map((pavilion) => {
              const inPavilion = shops.filter((s) => s.pavilionId === pavilion.id)
              if (inPavilion.length === 0) return null
              return (
                <section key={pavilion.id} className="group">
                  <h2 className="group__title">{pavilion.name}</h2>
                  <ul className="list">{inPavilion.map(renderShop)}</ul>
                </section>
              )
            })}
        </>
      )}
    </Screen>
  )
}
