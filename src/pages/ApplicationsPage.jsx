import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Clock, FileText } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { CompanyLogo } from '../components/discovery/CompanyLogo'
import { fetchMyApplications } from '../lib/candidate'

const statusBadgeVariant = {
  Submitted: 'neutral',
  'Under Review': 'indigo',
  Shortlisted: 'amber',
  Interviewing: 'indigo',
  Closed: 'neutral',
}

export function ApplicationsPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      if (!user?.id) return
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchMyApplications(user.id)
        if (!active) return
        setApplications(data)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load your applications.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [user?.id])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            My Applications
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track your RemoteBridge Express Interest submissions and status
            updates.
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="outline" size="sm">
            Explore Remote Jobs
          </Button>
        </Link>
      </div>

      {errorMsg && (
        <div
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-36 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card className="py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Express Interest submissions yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Browse active remote roles and click Express Interest to submit your
            profile to RemoteBridge.
          </p>
          <div className="mt-6">
            <Link to="/jobs">
              <Button variant="primary">Browse Remote Jobs</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const sortedHistory = [...(app.history || [])].sort(
              (a, b) => new Date(a.created_at) - new Date(b.created_at)
            )

            return (
              <Card key={app.id}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <CompanyLogo
                      name={app.job?.company?.name}
                      logoPath={app.job?.company?.logo_path}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">
                        {app.job?.company?.name || 'Partner Company'}
                      </p>
                      {app.job?.slug ? (
                        <Link
                          to={`/jobs/${app.job.slug}`}
                          className="mt-0.5 block text-lg font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                        >
                          {app.job.title}
                        </Link>
                      ) : (
                        <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
                          {app.job?.title || 'Remote Role'}
                        </h2>
                      )}
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        Submitted{' '}
                        {new Date(app.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadgeVariant[app.status] || 'neutral'}>
                      {app.status}
                    </Badge>
                    {app.status === 'Closed' && app.closure_outcome && (
                      <Badge
                        variant={
                          app.closure_outcome === 'Selected' ? 'emerald' : 'rose'
                        }
                      >
                        {app.closure_outcome}
                      </Badge>
                    )}
                  </div>
                </div>

                {app.candidate_note && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">
                      Your note:{' '}
                    </span>
                    {app.candidate_note}
                  </div>
                )}

                {sortedHistory.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Status History
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sortedHistory.map((h) => (
                        <span
                          key={h.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                        >
                          <span className="font-medium">{h.new_status}</span>
                          {h.closure_outcome && (
                            <span className="text-slate-500">
                              ({h.closure_outcome})
                            </span>
                          )}
                          <span className="text-slate-400">
                            &bull;{' '}
                            {new Date(h.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
