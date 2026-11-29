import { createEffect, createEvent, createStore, sample } from 'effector'
import { loadEmployeesFx } from '@/entities/employee'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadShopsFx } from '@/entities/shop'
import { goHome } from '@/shared/lib/router'
import { clearAllData, isDbEmpty, seedDemoData } from '../api/demo-repo'

export const settingsOpened = createEvent()

const checkEmptyFx = createEffect(isDbEmpty)
export const seedDemoFx = createEffect(() => seedDemoData())
export const clearAllFx = createEffect(clearAllData)

/** `null` — ещё не проверили. */
export const $dbEmpty = createStore<boolean | null>(null)
  .on(checkEmptyFx.doneData, (_, empty) => empty)
  .on(seedDemoFx.done, () => false)
  .on(clearAllFx.done, () => true)

sample({ clock: settingsOpened, target: checkEmptyFx })

// После любой массовой замены — перечитываем справочники и уходим на главный экран.
sample({
  clock: [seedDemoFx.done, clearAllFx.done],
  target: [loadPavilionsFx, loadShopsFx, loadEmployeesFx, goHome],
})
