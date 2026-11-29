import { createEffect, createEvent, createStore, sample } from 'effector'
import { loadEmployeesFx } from '@/entities/employee'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadShopsFx } from '@/entities/shop'
import { requestPersistentStorage } from '@/shared/lib/storage'

export const appStarted = createEvent()

const persistFx = createEffect(() => requestPersistentStorage())

// Справочники маленькие — грузим целиком при старте.
const loadDirectoriesFx = createEffect(async () => {
  await Promise.all([loadPavilionsFx(), loadShopsFx(), loadEmployeesFx()])
})

export const $persisted = createStore<boolean | null>(null).on(persistFx.doneData, (_, v) => v)
export const $ready = createStore(false).on(loadDirectoriesFx.done, () => true)
export const $startError = createStore<string | null>(null).on(
  loadDirectoriesFx.failData,
  (_, e) => (e instanceof Error ? e.message : String(e)),
)

sample({ clock: appStarted, target: [persistFx, loadDirectoriesFx] })
