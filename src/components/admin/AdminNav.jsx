import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  Users,
} from 'lucide-react'

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: BarChart3, end: true },
  { to: '/admin/companies', label: 'Companies', icon: Building2 },
  { to: '/admin/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/admin/candidates', label: 'Candidates', icon: Users },
  { to: '/admin/applications', label: 'Applications', icon: ClipboardList },
]

export function AdminNav() {
  return (
    <nav
      aria-label="Admin sections"
      className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4"
    >
      {adminLinks.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        )
      })}
    </nav>
  )
}
