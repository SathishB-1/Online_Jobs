import { Loader2 } from 'lucide-react'

export function Spinner({ size = 'md', className = '' }) {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'
  return (
    <Loader2
      className={`animate-spin text-indigo-600 ${sizeClass} ${className}`}
      aria-label="Loading"
    />
  )
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4">
      <Spinner size="lg" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  )
}
