import { createEffect, createEvent, createStore, sample } from 'effector'

export interface Toast {
  readonly id: number
  readonly text: string
  readonly kind: 'success' | 'error'
}

const TOAST_MS = 3500

/** Короткое сообщение внизу экрана: «Записано», «Ошибка …». */
export const showToast = createEvent<{ text: string; kind?: Toast['kind'] }>()
export const hideToast = createEvent<number>()

const waitFx = createEffect(
  (id: number) => new Promise<number>((resolve) => setTimeout(() => resolve(id), TOAST_MS)),
)

export const $toast = createStore<Toast | null>(null)
  .on(showToast, (current, { text, kind = 'success' }) => ({
    id: (current?.id ?? 0) + 1,
    text,
    kind,
  }))
  .on(hideToast, (current, id) => (current?.id === id ? null : current))

sample({ clock: $toast.updates.filterMap((toast) => toast?.id), target: waitFx })
sample({ clock: waitFx.doneData, target: hideToast })
