import { shopInitials } from '../lib/initials'

interface ShopAvatarProps {
  readonly name: string
  /** Оттенок по состоянию долга. */
  readonly tone: 'debt' | 'overpaid' | 'settled'
}

export function ShopAvatar({ name, tone }: ShopAvatarProps) {
  return (
    <span className={`avatar avatar--${tone}`} aria-hidden="true">
      {shopInitials(name)}
    </span>
  )
}
