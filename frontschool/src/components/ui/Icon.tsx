import type { ReactNode } from 'react'

const paths = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  bell: <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5H4.5L6 16.5ZM10 20.5c.5.6 1.2 1 2 1s1.5-.4 2-1" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
    </>
  ),
  moon: <path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z" />,
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  students: (
    <>
      <path d="m12 4 10 5-10 5L2 9l10-5Z" />
      <path d="M6 11.5V16c1.6 1.7 3.6 2.5 6 2.5s4.4-.8 6-2.5v-4.5M22 9v6" />
    </>
  ),
  teachers: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.500 20c1-3.800 3.900-5.500 7.500-5.500s6.500 1.700 7.500 5.500" />
    </>
  ),
  parents: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 19.500c.8-3.400 3.300-5 6.500-5s5.700 1.600 6.500 5M16 5a3.500 3.500 0 0 1 0 6.500M18.500 15c1.700.8 2.700 2.300 3 4.500" />
    </>
  ),
  classes: (
    <>
      <rect x="3.500" y="4" width="17" height="12" rx="3" />
      <path d="M12 16v4M8 20h8" />
    </>
  ),
  announcements: <path d="M4 10v4h3l8 4.500v-13L7 10H4ZM18.500 9.500a4 4 0 0 1 0 5" />,
  payments: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3 10h18M7 14.5h3.5" />
    </>
  ),
  settings: <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4" />,
  logout: <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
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
