import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  ExternalLink,
  MapPin,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageLoader } from '../components/ui/Spinner'
import { CompanyLogo } from '../components/discovery/CompanyLogo'
import { JobCard } from '../components/discovery/JobCard'
import { fetchCompanyBySlug } from '../lib/discovery'

export function CompanyDetailPage() {
  const { slug } = useParams()
  const [company, setCompany] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const result = await fetchCompanyBySlug(slug)
        if (!active) return
        if (result) {
          setCompany(result.company)
          setJobs(result.jobs)
        } else {
          setCompany(null)
          setJobs([])
        }
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load company details.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return <PageLoader label="Loading company profile..." />
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card className="text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Company not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This company profile is unavailable or no longer active.
          </p>
          <div className="mt-6">
            <Link to="/companies">
              <Button variant="primary">Back to Company Directory</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/companies"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Company Directory
      </Link>

      <Card className="mb-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <CompanyLogo
              name={company.name}
              logoPath={company.logo_path}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {company.name}
                </h1>
                {company.is_featured && <Badge variant="indigo">Featured</Badge>}
              </div>
              {company.tagline && (
                <p className="mt-1.5 text-base text-slate-600">
                  {company.tagline}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {company.headquarters || 'Remote-first'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                  {jobs.length} {jobs.length === 1 ? 'open role' : 'open roles'}
                </span>
              </div>
            </div>
          </div>

          {company.website_url && (
            <a
              href={company.website_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                Visit Website
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </a>
          )}
        </div>

        {company.description && (
          <div className="mt-6 border-t border-slate-100 pt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {company.description}
          </div>
        )}
      </Card>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Open Remote Roles at {company.name}
        </h2>
        <Badge variant={jobs.length > 0 ? 'emerald' : 'neutral'}>
          {jobs.length} active
        </Badge>
      </div>

      {jobs.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm text-slate-600">
            {company.name} has no open remote roles right now.
          </p>
          <div className="mt-4">
            <Link to="/jobs">
              <Button variant="outline" size="sm">
                Browse all remote jobs
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  )
}
