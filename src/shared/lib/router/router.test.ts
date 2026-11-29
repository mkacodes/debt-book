import { allSettled, fork } from 'effector'
import { describe, expect, it } from 'vitest'
import { $canGoBack, $route, back, goHome, navigate, replace } from './router'

describe('router', () => {
  it('вперёд, замена, назад, домой', async () => {
    const scope = fork()
    expect(scope.getState($route)).toStrictEqual({ name: 'home' })
    expect(scope.getState($canGoBack)).toBe(false)

    await allSettled(navigate, { scope, params: { name: 'newPavilion' } })
    await allSettled(replace, { scope, params: { name: 'shop', shopId: 's' } })
    await allSettled(navigate, { scope, params: { name: 'payment', personId: 's' } })
    expect(scope.getState($route)).toStrictEqual({ name: 'payment', personId: 's' })

    await allSettled(back, { scope })
    expect(scope.getState($route)).toStrictEqual({ name: 'shop', shopId: 's' })
    await allSettled(back, { scope })
    expect(scope.getState($route)).toStrictEqual({ name: 'home' })
    await allSettled(back, { scope })
    expect(scope.getState($route)).toStrictEqual({ name: 'home' })

    await allSettled(navigate, { scope, params: { name: 'settings' } })
    await allSettled(goHome, { scope })
    expect(scope.getState($canGoBack)).toBe(false)
  })
})
