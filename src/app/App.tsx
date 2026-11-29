import { useUnit } from 'effector-react'
import { useEffect } from 'react'
import { CancelLastPage } from '@/pages/cancel-last'
import { HomePage } from '@/pages/home'
import { NewPavilionPage } from '@/pages/new-pavilion'
import { NewPersonPage } from '@/pages/new-person'
import { NewShopPage } from '@/pages/new-shop'
import { PavilionPage } from '@/pages/pavilion'
import { PaymentPage } from '@/pages/payment'
import { PersonPage } from '@/pages/person'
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
    case 'pavilion':
      return <PavilionPage pavilionId={route.pavilionId} />
    case 'shop':
      return <ShopPage shopId={route.shopId} />
    case 'person':
      return <PersonPage key={route.personId} personId={route.personId} />
    case 'taken':
      return <TakenPage personId={route.personId} />
    case 'payment':
      return <PaymentPage personId={route.personId} />
    case 'cancel':
      return <CancelLastPage personId={route.personId} />
    case 'newPavilion':
      return <NewPavilionPage />
    case 'newShop':
      return <NewShopPage pavilionId={route.pavilionId} />
    case 'newPerson':
      return <NewPersonPage shopId={route.shopId} />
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
