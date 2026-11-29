import { useUnit } from 'effector-react'
import { RecordOperation } from '@/features/record-operation'
import { back } from '@/shared/lib/router'

export function PaymentPage({ personId }: { readonly personId: string }) {
  const goBack = useUnit(back)
  return <RecordOperation type="payment" personId={personId} onBack={goBack} onDone={goBack} />
}
