import type { ReactNode } from 'react'

const paths = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  bell: <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5H4.5L6 16.5ZM10 20.5c.5.6 1.2 1 2 1s1.5-.4 2-1" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
    </>
  ),
  moon: <path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500Z" />,
  home: <path d="M4 10.5 12 4l8 6.500V19a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1v-8.500Z" />,
  classes: (
    <>
      <rect x="3.500" y="4" width="17" height="12" rx="3" />
      <path d="M12 16v4M8 20h8" />
    </>
  ),
  chat: <path d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6.500a3 3 0 0 1-3 3h-5.500L7 20.500v-4a3 3 0 0 1-3-3V7Z" />,
  account: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.500 20c1-3.800 3.900-5.500 7.500-5.500s6.500 1.700 7.500 5.500" />
    </>
  ),
  attendance: (
    <>
      <rect x="4" y="4.500" width="16" height="16" rx="3" />
      <path d="M8 2.500v4M16 2.500v4M8.500 13l2.500 2.500 4.500-5" />
    </>
  ),
  marks: (
    <>
      <path d="M6 3.500h9l4 4V19a1.500 1.500 0 0 1-1.500 1.500h-11.500A1.500 1.500 0 0 1 4.500 19V5A1.500 1.500 0 0 1 6 3.500Z" />
      <path d="M8.500 12.500l2 2 4.500-4.500" />
    </>
  ),
  preview: (
    <>
      <path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  file: <path d="M13.500 3.500H7A1.500 1.500 0 0 0 5.500 5v14A1.500 1.500 0 0 0 7 20.500h10a1.500 1.500 0 0 0 1.500-1.500V8.500l-5-5ZM13.500 3.500v5h5" />,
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
