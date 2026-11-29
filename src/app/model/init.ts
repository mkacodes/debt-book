import { createEffect, createEvent, createStore, sample } from 'effector'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadPersonsFx } from '@/entities/person'
import { loadShopsFx } from '@/entities/shop'
import { loadTransactionsFx } from '@/entities/transaction'
import { requestPersistentStorage } from '@/shared/lib/storage'

export const appStarted = createEvent()

const persistFx = createEffect(() => requestPersistentStorage())

// Справочники и лог операций держим в памяти целиком: долги считаются из них.
const loadDirectoriesFx = createEffect(async () => {
  await Promise.all([loadPavilionsFx(), loadShopsFx(), loadPersonsFx(), loadTransactionsFx()])
})

export const $persisted = createStore<boolean | null>(null).on(persistFx.doneData, (_, v) => v)
export const $ready = createStore(false).on(loadDirectoriesFx.done, () => true)
export const $startError = createStore<string | null>(null).on(
  loadDirectoriesFx.failData,
  (_, e) => (e instanceof Error ? e.message : String(e)),
)

sample({ clock: appStarted, target: [persistFx, loadDirectoriesFx] })
