import { brand } from '../../data/home'

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const small = size === 'sm'

  return (
    <span className={`inline-flex items-center ${small ? 'gap-1.5' : 'gap-2.5'}`}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        aria-hidden="true"
        className={small ? 'h-5 w-5' : 'h-8 w-8'}
      >
        <path d="M13 3.4a13 13 0 0 0 0 25.2" />
        <path d="M19 3.4a13 13 0 0 1 0 25.2" />
      </svg>
      <span className={`font-medium tracking-tight ${small ? 'text-sm' : 'text-2xl'}`}>
        {brand}.
      </span>
    </span>
  )
}
