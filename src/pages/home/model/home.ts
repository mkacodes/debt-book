import { combine, createEffect, createEvent, createStore, sample } from 'effector'
import { $pavilionsById } from '@/entities/pavilion'
import { $shops, searchShops } from '@/entities/shop'
import { getDebts, listRecentShopIds } from '@/entities/transaction'

const RECENT_LIMIT = 10
const RESULTS_LIMIT = 30

export const homeOpened = createEvent()
export const queryChanged = createEvent<string>()

export const $query = createStore('').on(queryChanged, (_, query) => query)

const loadRecentFx = createEffect(async () => {
  const ids = await listRecentShopIds(RECENT_LIMIT)
  return { ids, debts: await getDebts(ids) }
})
const loadResultDebtsFx = createEffect((ids: readonly string[]) => getDebts(ids))

export const $recentShopIds = createStore<readonly string[]>([]).on(
  loadRecentFx.doneData,
  (_, { ids }) => ids,
)

/** Долги магазинов, видимых на главном экране (недавние + результаты поиска). */
export const $debts = createStore<ReadonlyMap<string, number>>(new Map())
  .on(loadRecentFx.doneData, (current, { debts }) => new Map([...current, ...debts]))
  .on(loadResultDebtsFx.doneData, (current, debts) => new Map([...current, ...debts]))

export const $results = combine($shops, $pavilionsById, $query, (shops, pavilions, query) =>
  searchShops(shops, query, (id) => pavilions.get(id)?.name ?? '').slice(0, RESULTS_LIMIT),
)

sample({ clock: homeOpened, target: loadRecentFx })
sample({
  clock: $results,
  filter: (results) => results.length > 0,
  fn: (results) => results.map((shop) => shop.id),
  target: loadResultDebtsFx,
})
