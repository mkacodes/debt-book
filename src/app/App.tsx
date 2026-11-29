import { useUnit } from 'effector-react'
import { useEffect } from 'react'
import { CancelLastPage } from '@/pages/cancel-last'
import { HomePage } from '@/pages/home'
import { NewShopPage } from '@/pages/new-shop'
import { PaymentPage } from '@/pages/payment'
import { ReportPage } from '@/pages/report'
import { SettingsPage } from '@/pages/settings'
import { ShopPage } from '@/pages/shop'
import { TakenPage } from '@/pages/taken'
import { $route } from '@/shared/lib/router'
import type { Route } from '@/shared/lib/router'
import { ToastView } from '@/shared/ui'
import { bindBrowserBack } from './model/browser-back'
import { $persisted, $ready, $startError, appStarted } from './model/init'

function CurrentPage({ route, persisted }: { route: Route; persisted: boolean | null }) {
  switch (route.name) {
    case 'home':
      return <HomePage />
    case 'shop':
      return <ShopPage key={route.shopId} shopId={route.shopId} />
    case 'taken':
      return <TakenPage shopId={route.shopId} />
    case 'payment':
      return <PaymentPage shopId={route.shopId} />
    case 'cancel':
      return <CancelLastPage shopId={route.shopId} />
    case 'newShop':
      return <NewShopPage initialName={route.initialName} />
    case 'report':
      return <ReportPage />
    case 'settings':
      return <SettingsPage persisted={persisted} />
  }
}

export function App() {
  const [route, ready, startError, persisted, start] = useUnit([
    $route,
    $ready,
    $startError,
    $persisted,
    appStarted,
  ])

  useEffect(() => {
    start()
    return bindBrowserBack()
  }, [start])

  if (startError) {
    return (
      <div className="screen">
        <main className="screen__body">
          <p className="text-error">Не удалось открыть базу: {startError}</p>
        </main>
      </div>
    )
  }
  if (!ready) return null

  return (
    <>
      <CurrentPage route={route} persisted={persisted} />
      <ToastView />
    </>
  )
}
