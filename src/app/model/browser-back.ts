import { $canGoBack, $route, back } from '@/shared/lib/router'

/**
 * Системная кнопка «Назад» телефона в браузере возвращает на предыдущий экран приложения,
 * а не уводит со страницы. Держим одну «запасную» запись в истории браузера.
 */
export function bindBrowserBack(): () => void {
  const arm = () => window.history.pushState({ debtBook: true }, '')
  arm()
  const onPopState = () => {
    if ($canGoBack.getState()) {
      back()
      arm()
    }
  }
  window.addEventListener('popstate', onPopState)
  // Новый экран открывается с самого верха.
  const unwatch = $route.updates.watch(() => window.scrollTo(0, 0))
  return () => {
    window.removeEventListener('popstate', onPopState)
    unwatch()
  }
}
