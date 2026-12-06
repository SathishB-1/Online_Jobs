import { Link } from 'react-router-dom'

export function BrandLogo({ to = '/', size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
  const textSize = size === 'sm' ? 'text-base' : 'text-lg'

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 focus:outline-none"
    >
      <span
        className={`${iconSize} inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4.5 w-4.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 17h18" />
          <path d="M5 17V11a7 7 0 0 1 14 0v6" />
          <path d="M9 17v-3a3 3 0 0 1 6 0v3" />
        </svg>
      </span>
      <span className={textSize}>
        Remote<span className="text-indigo-600">Bridge</span>
      </span>
    </Link>
  )
}
