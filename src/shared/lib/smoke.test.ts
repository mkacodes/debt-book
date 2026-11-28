import { describe, expect, it } from 'vitest'

// Временный тест: проверяет, что Vitest настроен. Удалим на шаге 2,
// когда появятся настоящие тесты домена.
describe('test pipeline', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2)
  })
})
