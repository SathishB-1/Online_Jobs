import { getCompanyLogoUrl } from '../../lib/discovery'

export function CompanyLogo({ name, logoPath, size = 'md' }) {
  const url = getCompanyLogoUrl(logoPath)
  const sizeClass =
    size === 'lg'
      ? 'h-14 w-14 text-lg rounded-2xl'
      : size === 'sm'
      ? 'h-9 w-9 text-xs rounded-lg'
      : 'h-11 w-11 text-sm rounded-xl'

  if (url) {
    return (
      <img
        src={url}
        alt={`${name} logo`}
        className={`${sizeClass} shrink-0 border border-slate-200 bg-white object-contain p-1`}
        loading="lazy"
      />
    )
  }

  const initials = (name || 'R')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className={`${sizeClass} shrink-0 inline-flex items-center justify-center border border-indigo-100 bg-indigo-50 font-semibold text-indigo-700`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
