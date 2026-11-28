# debt-book

Тетрадь долгов для оптовой торговли на рынке. Офлайн-приложение для Android
(React + TypeScript + Vite, позже — Dexie, Effector, Capacitor).

Контекст, правила и план разработки — в [CLAUDE.md](./CLAUDE.md).

## Команды

| Команда              | Что делает                                   |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | dev-сервер                                   |
| `npm run build`      | проверка типов + production-сборка в `dist/` |
| `npm test`           | тесты (Vitest, один прогон)                  |
| `npm run test:watch` | тесты в watch-режиме                         |
| `npm run typecheck`  | только TypeScript                            |
| `npm run lint`       | oxlint (предупреждения тоже валят проверку)  |
| `npm run lint:fsd`   | Steiger — правила Feature-Sliced Design      |
| `npm run format`     | Prettier                                     |
| `npm run check`      | всё сразу: типы, линт, FSD, формат, тесты    |

Требуется Node 22 (см. `.nvmrc`).
