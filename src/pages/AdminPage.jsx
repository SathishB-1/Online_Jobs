import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  ClipboardList,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { AdminNav } from '../components/admin/AdminNav'
import { fetchAdminAnalytics } from '../lib/admin'

export function AdminPage() {
  const { user, profile, role } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchAdminAnalytics()
        if (!active) return
        setAnalytics(data)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load admin analytics.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const summaryCards = [
    {
      label: 'Total Candidates',
      value: analytics?.totalCandidates ?? 0,
      icon: Users,
      to: '/admin/candidates',
    },
    {
      label: 'Active Companies',
      value: analytics?.activeCompanies ?? 0,
      icon: Building2,
      to: '/admin/companies',
    },
    {
      label: 'Active Jobs',
      value: analytics?.activeJobs ?? 0,
      icon: Briefcase,
      to: '/admin/jobs',
    },
    {
      label: 'Express Interest Submissions',
      value: analytics?.totalApplications ?? 0,
      icon: ClipboardList,
      to: '/admin/applications',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Admin Dashboard
            </h1>
            <Badge variant="indigo">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role: {role}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as{' '}
            <span className="font-medium text-slate-900">
              {profile?.full_name || user?.email}
            </span>
          </p>
        </div>

        <Link to="/dashboard">
          <Button variant="outline" size="sm">
            Candidate View
          </Button>
        </Link>
      </div>

      <AdminNav />

      {errorMsg && (
        <div
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {summaryCards.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.label} to={item.to} className="block group">
              <Card className="h-full transition-colors group-hover:border-indigo-300">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {item.label}
                  </span>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? '—' : item.value}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-indigo-600">
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Application Status Breakdown */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Applications by Stage
          </h2>
          <Link
            to="/admin/applications"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Review all submissions
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {Object.entries(
            analytics?.statusCounts || {
              Submitted: 0,
              'Under Review': 0,
              Shortlisted: 0,
              Interviewing: 0,
              Closed: 0,
            }
          ).map(([stage, count]) => (
            <div
              key={stage}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center"
            >
              <p className="text-xs font-medium text-slate-600">{stage}</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">
                {loading ? '—' : count}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
