export function Card({ children, className = '', padding = 'p-6' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-xs ${padding} ${className}`}
    >
      {children}
    </div>
  )
}
