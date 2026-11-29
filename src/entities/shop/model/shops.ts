import { createEffect, createStore, sample } from 'effector'
import { createShop, listShops } from '../api/shop-repo'
import type { Shop } from './types'

export const loadShopsFx = createEffect(listShops)
export const createShopFx = createEffect(createShop)

export const $shops = createStore<readonly Shop[]>([]).on(loadShopsFx.doneData, (_, list) => list)

export const $shopsById = $shops.map((list) => new Map(list.map((s) => [s.id, s])))

sample({ clock: createShopFx.done, target: loadShopsFx })
