import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { CompanyLogo } from './CompanyLogo'

export function CompanyCard({ company }) {
  const roleCount = company.open_jobs_count ?? 0

  return (
    <Link
      to={`/companies/${company.slug}`}
      className="block group focus:outline-none"
    >
      <Card className="h-full flex flex-col justify-between transition-all duration-150 group-hover:border-indigo-300 group-hover:shadow-md">
        <div>
          <div className="flex items-start justify-between gap-3">
            <CompanyLogo
              name={company.name}
              logoPath={company.logo_path}
              size="lg"
            />
            <div className="flex flex-wrap gap-1.5 justify-end">
              {company.is_featured && <Badge variant="indigo">Featured</Badge>}
              <Badge variant={roleCount > 0 ? 'emerald' : 'neutral'}>
                {roleCount} {roleCount === 1 ? 'open role' : 'open roles'}
              </Badge>
            </div>
          </div>

          <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
            {company.name}
          </h3>

          {company.tagline && (
            <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
              {company.tagline}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {company.headquarters || 'Remote-first'}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-indigo-600 group-hover:translate-x-0.5 transition-transform">
            View profile
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Card>
    </Link>
  )
}
