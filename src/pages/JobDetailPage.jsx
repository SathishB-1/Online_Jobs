import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe2,
  Send,
  Wallet,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PageLoader } from '../components/ui/Spinner'
import { CompanyLogo } from '../components/discovery/CompanyLogo'
import { ExpressInterestModal } from '../components/candidate/ExpressInterestModal'
import { useAuth } from '../context/AuthContext'
import {
  fetchJobBySlug,
  formatPostedDate,
  formatSalaryRange,
} from '../lib/discovery'
import {
  fetchApplicationForJob,
  isJobSaved,
  toggleSaveJob,
} from '../lib/candidate'

export function JobDetailPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [saved, setSaved] = useState(false)
  const [savingToggle, setSavingToggle] = useState(false)
  const [existingApplication, setExistingApplication] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadJob() {
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchJobBySlug(slug)
        if (!active) return
        setJob(data)

        if (data && user?.id) {
          const [savedState, appState] = await Promise.all([
            isJobSaved(user.id, data.id),
            fetchApplicationForJob(user.id, data.id),
          ])
          if (!active) return
          setSaved(savedState)
          setExistingApplication(appState)
        } else {
          setSaved(false)
          setExistingApplication(null)
        }
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load job details.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadJob()
    return () => {
      active = false
    }
  }, [slug, user?.id])

  const handleSaveToggle = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    setSavingToggle(true)
    setErrorMsg('')
    try {
      const nextSaved = await toggleSaveJob(user.id, job.id, saved)
      setSaved(nextSaved)
      setActionMessage(
        nextSaved ? 'Job saved to your dashboard.' : 'Job removed from saved.'
      )
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to update saved job.')
    } finally {
      setSavingToggle(false)
    }
  }

  const handleOpenExpressInterest = () => {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }
    setModalOpen(true)
  }

  if (loading) {
    return <PageLoader label="Loading job details..." />
  }

  if (errorMsg && !job) {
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

  if (!job) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Card className="text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Job not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This role may have been filled or is no longer active.
          </p>
          <div className="mt-6">
            <Link to="/jobs">
              <Button variant="primary">Browse active jobs</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  const salaryText = formatSalaryRange(
    job.salary_min,
    job.salary_max,
    job.salary_currency
  )
  const posted = formatPostedDate(job.created_at)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Remote Jobs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-start gap-4">
              <CompanyLogo
                name={job.company?.name}
                logoPath={job.company?.logo_path}
                size="lg"
              />
              <div className="min-w-0">
                <Link
                  to={`/companies/${job.company?.slug}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {job.company?.name}
                </Link>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge variant="indigo">{job.category}</Badge>
              <Badge variant="neutral">{job.experience_level}</Badge>
              <Badge variant="neutral">{job.employment_type}</Badge>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-slate-400" />
                {(job.countries || ['Global']).join(', ')}
              </span>

              {salaryText && (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  {salaryText}
                </span>
              )}

              {posted && (
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Posted {posted}
                </span>
              )}
            </div>

            {errorMsg && (
              <div
                className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
                role="alert"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{errorMsg}</p>
              </div>
            )}

            {actionMessage && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                <p>{actionMessage}</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {existingApplication ? (
                <Link to="/applications">
                  <Button variant="secondary" size="lg">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Interest Submitted ({existingApplication.status})
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleOpenExpressInterest}
                >
                  <Send className="h-4 w-4" />
                  {user ? 'Express Interest' : 'Sign in to Express Interest'}
                </Button>
              )}

              <Button
                variant={saved ? 'secondary' : 'outline'}
                size="lg"
                loading={savingToggle}
                onClick={handleSaveToggle}
              >
                <Bookmark className="h-4 w-4" />
                {!user
                  ? 'Sign in to Save'
                  : saved
                  ? 'Saved'
                  : 'Save Job'}
              </Button>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900">
              About the Role
            </h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {job.description}
            </div>

            {job.requirements && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Requirements
                </h2>
                <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {job.requirements}
                </div>
              </div>
            )}

            {(job.skills || []).length > 0 && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Skills
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Link
                      key={skill}
                      to={`/jobs?skill=${encodeURIComponent(skill)}`}
                      className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      {skill}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Company Sidebar */}
        <aside className="space-y-6">
          <Card>
            <div className="flex items-center gap-3">
              <CompanyLogo
                name={job.company?.name}
                logoPath={job.company?.logo_path}
                size="md"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Company</p>
                <h2 className="text-base font-semibold text-slate-900">
                  {job.company?.name}
                </h2>
              </div>
            </div>

            {job.company?.tagline && (
              <p className="mt-3 text-sm text-slate-600">
                {job.company.tagline}
              </p>
            )}

            {job.company?.headquarters && (
              <p className="mt-3 text-xs text-slate-500">
                HQ: {job.company.headquarters}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <Link to={`/companies/${job.company?.slug}`}>
                <Button variant="outline" className="w-full" size="sm">
                  <Building2 className="h-4 w-4" />
                  View Company &amp; Roles
                </Button>
              </Link>
              {job.company?.website_url && (
                <a
                  href={job.company.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="ghost" className="w-full" size="sm">
                    Company Website
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              )}
            </div>
          </Card>
        </aside>
      </div>

      <ExpressInterestModal
        job={job}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={(app) => {
          setExistingApplication(app)
          setActionMessage(
            'Express Interest submitted to RemoteBridge! Track status in My Applications.'
          )
        }}
      />
    </div>
  )
}
