import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, Globe2, Wallet } from 'lucide-react'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { CompanyLogo } from './CompanyLogo'
import { formatPostedDate, formatSalaryRange } from '../../lib/discovery'

export function JobCard({ job }) {
  const salaryText = formatSalaryRange(
    job.salary_min,
    job.salary_max,
    job.salary_currency
  )
  const posted = formatPostedDate(job.created_at)
  const visibleSkills = (job.skills || []).slice(0, 4)
  const extraSkills = Math.max(0, (job.skills || []).length - 4)
  const countriesText = (job.countries || ['Global']).slice(0, 3).join(', ')
  const extraCountries = Math.max(0, (job.countries || []).length - 3)

  return (
    <Link to={`/jobs/${job.slug}`} className="block group focus:outline-none">
      <Card className="h-full transition-all duration-150 group-hover:border-indigo-300 group-hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyLogo
              name={job.company?.name}
              logoPath={job.company?.logo_path}
              size="md"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">
                {job.company?.name || 'Partner Company'}
              </p>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                {job.title}
              </h3>
            </div>
          </div>

          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge variant="indigo">{job.category}</Badge>
          <Badge variant="neutral">{job.experience_level}</Badge>
          <Badge variant="neutral">{job.employment_type}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5 text-slate-400" />
            {countriesText}
            {extraCountries > 0 ? ` +${extraCountries}` : ''}
          </span>

          {salaryText && (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <Wallet className="h-3.5 w-3.5 text-emerald-600" />
              {salaryText}
            </span>
          )}

          {posted && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {posted}
            </span>
          )}
        </div>

        {visibleSkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
              >
                {skill}
              </span>
            ))}
            {extraSkills > 0 && (
              <span className="rounded-md bg-slate-50 px-2 py-0.5 text-xs text-slate-500">
                +{extraSkills}
              </span>
            )}
          </div>
        )}
      </Card>
    </Link>
  )
}
