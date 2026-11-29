import { createEvent, createStore } from 'effector'

/** Все экраны приложения. Один экран — одно действие. */
export type Route =
  | { readonly name: 'home' }
  | { readonly name: 'pavilion'; readonly pavilionId: string }
  | { readonly name: 'shop'; readonly shopId: string }
  | { readonly name: 'person'; readonly personId: string }
  | { readonly name: 'taken'; readonly personId: string }
  | { readonly name: 'payment'; readonly personId: string }
  | { readonly name: 'cancel'; readonly personId: string }
  | { readonly name: 'newPavilion' }
  | { readonly name: 'newShop'; readonly pavilionId: string }
  | { readonly name: 'newPerson'; readonly shopId: string }
  | { readonly name: 'report' }
  | { readonly name: 'settings' }

const HOME: Route = { name: 'home' }

/** Перейти на экран (с возможностью вернуться назад). */
export const navigate = createEvent<Route>()
/** Заменить текущий экран (например, «Новый магазин» → экран созданного магазина). */
export const replace = createEvent<Route>()
export const back = createEvent()
export const goHome = createEvent()

export const $history = createStore<readonly Route[]>([HOME])
  .on(navigate, (stack, route) => [...stack, route])
  .on(replace, (stack, route) => [...stack.slice(0, -1), route])
  .on(back, (stack) => (stack.length > 1 ? stack.slice(0, -1) : stack))
  .on(goHome, () => [HOME])

export const $route = $history.map((stack) => stack.at(-1) ?? HOME)
export const $canGoBack = $history.map((stack) => stack.length > 1)
