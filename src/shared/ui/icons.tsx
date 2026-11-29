import type { ReactNode } from 'react'

interface IconProps {
  readonly size?: number
  readonly strokeWidth?: number
}

function icon(paths: ReactNode, defaultStroke = 2) {
  return function Icon({ size = 24, strokeWidth = defaultStroke }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {paths}
      </svg>
    )
  }
}

export const IconBack = icon(<path d="M15 18l-6-6 6-6" />, 2.4)
export const IconSearch = icon(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </>,
  2.2,
)
export const IconPlus = icon(<path d="M12 5v14M5 12h14" />, 2.4)
export const IconMinus = icon(<path d="M5 12h14" />, 2.4)
export const IconCheck = icon(<path d="M5 12l5 5L20 7" />, 2.6)
export const IconSend = icon(
  <>
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4z" />
  </>,
)
export const IconBell = icon(
  <>
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </>,
)
export const IconSettings = icon(
  <>
    <path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M21 18h-1" />
    <circle cx="16" cy="6" r="2.5" />
    <circle cx="10" cy="12" r="2.5" />
    <circle cx="18" cy="18" r="2.5" />
  </>,
)
export const IconPhone = icon(
  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
)
export const IconBox = icon(
  <>
    <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
    <path d="M3 8l9 5 9-5" />
    <path d="M12 13v8" />
  </>,
)
export const IconWallet = icon(
  <>
    <rect x="2" y="6" width="20" height="13" rx="2.5" />
    <path d="M2 10.5h20" />
    <path d="M16 15h2" />
  </>,
)
export const IconUndo = icon(
  <>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
  </>,
  2.2,
)
export const IconSheet = icon(
  <>
    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <path d="M14 3v6h6" />
    <path d="M9 13l6 5M15 13l-6 5" />
  </>,
)
export const IconDatabase = icon(
  <>
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </>,
)
export const IconChevron = icon(<path d="M9 18l6-6-6-6" />, 2.4)
export const IconDebt = icon(
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 7.5v9M7.5 12h9" />
  </>,
  2.2,
)
