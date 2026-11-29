import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import { $pavilions, $pavilionsById } from '@/entities/pavilion'
import type { Shop } from '@/entities/shop'
import { $shops, $shopsById } from '@/entities/shop'
import { DebtLabel } from '@/entities/transaction'
import { ReportReminder } from '@/features/send-report'
import { navigate } from '@/shared/lib/router'
import { Button, Screen } from '@/shared/ui'
import { $debts, $query, $recentShopIds, $results, homeOpened, queryChanged } from '../model/home'

export function HomePage() {
  const [query, results, recentIds, debts, shops, shopsById, pavilions, pavilionsById] = useUnit([
    $query,
    $results,
    $recentShopIds,
    $debts,
    $shops,
    $shopsById,
    $pavilions,
    $pavilionsById,
  ])
  const [onOpened, onQuery, go] = useUnit([homeOpened, queryChanged, navigate])
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    onOpened()
  }, [onOpened])

  const openShop = (shop: Shop) => go({ name: 'shop', shopId: shop.id })
  const recent = recentIds.flatMap((id) => shopsById.get(id) ?? [])
  const hasQuery = query.trim() !== ''

  const renderShop = (shop: Shop) => (
    <li key={shop.id}>
      <button type="button" className="shop-item" onClick={() => openShop(shop)}>
        <span className="shop-item__name">
          {shop.name}
          <span className="shop-item__pavilion">{pavilionsById.get(shop.pavilionId)?.name}</span>
        </span>
        {debts.has(shop.id) && <DebtLabel debt={debts.get(shop.id) ?? 0} />}
      </button>
    </li>
  )

  return (
    <Screen title="Тетрадь долгов">
      <ReportReminder onOpen={() => go({ name: 'report' })} />
      <input
        className="search"
        type="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder="🔍 Найти магазин"
        aria-label="Найти магазин"
        autoComplete="off"
      />

      {hasQuery && (
        <section>
          {results.length > 0 ? (
            <ul className="list">{results.map(renderShop)}</ul>
          ) : (
            <p className="muted">Магазин «{query.trim()}» не найден.</p>
          )}
          <Button
            variant="secondary"
            size="big"
            onClick={() => go({ name: 'newShop', initialName: query.trim() })}
          >
            + Создать магазин «{query.trim()}»
          </Button>
        </section>
      )}

      {!hasQuery && (
        <>
          {recent.length > 0 && (
            <section>
              <h2 className="section-title">Недавние</h2>
              <ul className="list">{recent.map(renderShop)}</ul>
            </section>
          )}

          {shops.length === 0 && (
            <p className="muted">Магазинов пока нет. Создайте первый магазин.</p>
          )}

          {shops.length > 0 && (
            <section>
              <Button variant="ghost" onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Скрыть список' : `Все магазины (${shops.length})`}
              </Button>
              {showAll &&
                pavilions.map((pavilion) => {
                  const inPavilion = shops.filter((s) => s.pavilionId === pavilion.id)
                  if (inPavilion.length === 0) return null
                  return (
                    <div key={pavilion.id}>
                      <h2 className="section-title">{pavilion.name}</h2>
                      <ul className="list">{inPavilion.map(renderShop)}</ul>
                    </div>
                  )
                })}
            </section>
          )}

          <div className="actions">
            <Button size="big" onClick={() => go({ name: 'newShop' })}>
              + Новый магазин
            </Button>
            <Button variant="secondary" size="big" onClick={() => go({ name: 'report' })}>
              📤 Отправить отчёт
            </Button>
            <Button variant="ghost" onClick={() => go({ name: 'settings' })}>
              ⚙️ Настройки и бэкап
            </Button>
          </div>
        </>
      )}
    </Screen>
  )
}
