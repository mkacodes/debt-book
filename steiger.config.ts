import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Сущности (shop, transaction, …) появляются раньше экранов, которые их используют.
    // Вернуть правило на шаге 5, когда страницы начнут импортировать слайсы.
    rules: {
      'fsd/insignificant-slice': 'off',
    },
  },
])
