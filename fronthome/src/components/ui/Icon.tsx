import type { ReactNode } from 'react'

const paths = {
  chevron: <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M8 2.5V7M16 2.5V7M3.5 10.5h17M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 17.5h.01M12 17.5h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </>
  ),
  inbox: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="4" />
      <path d="M3.5 12.5H8c.6 2 2 3 4 3s3.4-1 4-3h4.5" />
    </>
  ),
  share: (
    <>
      <circle cx="15.5" cy="6.5" r="3" />
      <circle cx="7" cy="13" r="3" />
      <circle cx="16" cy="18" r="2.5" />
      <path d="m9.5 11.2 3.6-2.8M9.8 14.2l4 2.5" />
    </>
  ),
  overview: (
    <g fill="currentColor" stroke="none">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </g>
  ),
  students: (
    <>
      <path d="m12 4 10 5-10 5L2 9l10-5Z" />
      <path d="M6 11.5V16c1.6 1.7 3.6 2.5 6 2.5s4.4-.8 6-2.5v-4.5M22 9v6" />
    </>
  ),
  teachers: (
    <>
      <rect x="3" y="3.5" width="18" height="12" rx="2" />
      <path d="M7 8h6M7 11.5h4M12 15.5V18M8 21l4-3 4 3" />
    </>
  ),
  parents: (
    <>
      <circle cx="8.5" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.5 2.5-6 6-6s6 2.5 6 6" />
      <path d="M15.5 5a3.5 3.5 0 0 1 0 6.5M17.5 14.5c2.5.8 4 2.9 4 5.5" />
    </>
  ),
  admin: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </>
  ),
  trendUp: <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />,
  trendDown: <path d="m3 7 6 6 4-4 8 8M15 17h6v-6" />,
  assignment: (
    <>
      <path d="M6 3.5h8l4.5 4.5V20.5H6Z" />
      <path d="M9.5 12h5.5M9.5 16h5.5" />
    </>
  ),
  more: (
    <g fill="currentColor" stroke="none">
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </g>
  ),
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, className = 'h-4 w-4' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {paths[name]}
    </svg>
  )
}
