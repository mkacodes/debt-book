import { useUnit } from 'effector-react'
import { $shopsById } from '@/entities/shop'
import { $shopDebt, DebtLabel } from '@/entities/transaction'
import { PaymentForm } from './payment-form'
import { back } from '@/shared/lib/router'
import { Screen } from '@/shared/ui'

export function PaymentPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, debt, goBack] = useUnit([$shopsById, $shopDebt, back])
  return (
    <Screen
      title="Оплата"
      subtitle={
        <>
          {shopsById.get(shopId)?.name} · <DebtLabel debt={debt} />
        </>
      }
      onBack={goBack}
    >
      <PaymentForm shopId={shopId} onDone={goBack} />
    </Screen>
  )
}
