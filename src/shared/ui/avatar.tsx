interface AvatarProps {
  readonly text: string
  /** ink — значок павильона/магазина; debt/overpaid/settled — по долгу. */
  readonly tone: 'ink' | 'debt' | 'overpaid' | 'settled'
}

export function Avatar({ text, tone }: AvatarProps) {
  return (
    <span className={`avatar avatar--${tone}`} aria-hidden="true">
      {text}
    </span>
  )
}
