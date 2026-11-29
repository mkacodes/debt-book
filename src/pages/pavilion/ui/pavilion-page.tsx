import { useUnit } from 'effector-react'
import { $pavilionsById } from '@/entities/pavilion'
import { $persons } from '@/entities/person'
import { $shops } from '@/entities/shop'
import { $personStats, DebtHero, DebtLabel, totalsFor } from '@/entities/transaction'
import { back, navigate } from '@/shared/lib/router'
import { badgeText, countLabel } from '@/shared/lib/text'
import { Avatar, IconPlus, ListRow, Screen } from '@/shared/ui'

export function PavilionPage({ pavilionId }: { readonly pavilionId: string }) {
  const [pavilionsById, shops, persons, stats, go, goBack] = useUnit([
    $pavilionsById,
    $shops,
    $persons,
    $personStats,
    navigate,
    back,
  ])
  const pavilion = pavilionsById.get(pavilionId)
  if (!pavilion) {
    return (
      <Screen title="Павильон" onBack={goBack}>
        <p className="empty">Павильон не найден.</p>
      </Screen>
    )
  }

  const inPavilion = shops
    .filter((s) => s.pavilionId === pavilionId)
    .map((shop) => ({
      shop,
      totals: totalsFor(
        persons.filter((p) => p.shopId === shop.id).map((p) => p.id),
        stats,
      ),
    }))
  const debt = inPavilion.reduce((sum, s) => sum + s.totals.debt, 0)
  const debtors = inPavilion.reduce((sum, s) => sum + s.totals.debtors, 0)
  const shopsWithDebtors = inPavilion.filter((s) => s.totals.debtors > 0).length

  return (
    <Screen
      title={pavilion.name}
      subtitle={countLabel(inPavilion.length, ['магазин', 'магазина', 'магазинов'])}
      onBack={goBack}
    >
      <DebtHero debt={debt} caption="Долг по павильону" align="start">
        {debtors > 0
          ? `${countLabel(debtors, ['должник', 'должника', 'должников'])} в ${countLabel(shopsWithDebtors, ['магазине', 'магазинах', 'магазинах'])}`
          : 'Никто не должен'}
      </DebtHero>

      <section className="group">
        <h2 className="group__title group__title--ink">Магазины</h2>
        {inPavilion.length === 0 ? (
          <p className="empty">В этом павильоне пока нет магазинов.</p>
        ) : (
          <ul className="list">
            {inPavilion.map(({ shop, totals }) => (
              <ListRow
                key={shop.id}
                leading={
                  <Avatar text={badgeText(shop.name)} tone={totals.debt > 0 ? 'ink' : 'settled'} />
                }
                title={shop.name}
                subtitle={
                  totals.people === 0
                    ? 'людей пока нет'
                    : totals.debtors > 0
                      ? countLabel(totals.debtors, ['должник', 'должника', 'должников'])
                      : 'никто не должен'
                }
                trailing={<DebtLabel debt={totals.debt} />}
                onClick={() => go({ name: 'shop', shopId: shop.id })}
              />
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="btn btn--dashed btn--add"
        onClick={() => go({ name: 'newShop', pavilionId })}
      >
        <IconPlus size={20} /> Добавить магазин
      </button>
    </Screen>
  )
}
