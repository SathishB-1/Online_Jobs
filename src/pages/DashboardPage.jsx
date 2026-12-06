import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  FileText,
  UserCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'

export function DashboardPage() {
  const { user, profile, role, isAdmin } = useAuth()
  const [counts, setCounts] = useState({ saved: 0, applications: 0 })
  const [loadingCounts, setLoadingCounts] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function loadSummary() {
      if (!user?.id) return
      setLoadingCounts(true)
      setErrorMsg('')
      try {
        const [savedRes, appsRes] = await Promise.all([
          supabase
            .from('saved_jobs')
            .select('id', { count: 'exact', head: true })
            .eq('candidate_id', user.id),
          supabase
            .from('applications')
            .select('id', { count: 'exact', head: true })
            .eq('candidate_id', user.id),
        ])

        if (!active) return
        if (savedRes.error) throw savedRes.error
        if (appsRes.error) throw appsRes.error

        setCounts({
          saved: savedRes.count || 0,
          applications: appsRes.count || 0,
        })
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load dashboard summary.')
      } finally {
        if (active) setLoadingCounts(false)
      }
    }

    loadSummary()
    return () => {
      active = false
    }
  }, [user?.id])

  const cards = [
    {
      icon: UserCheck,
      title: 'Candidate Profile & Resume',
      description: profile?.resume_path
        ? `Resume on file: ${profile.resume_filename || 'Uploaded'}`
        : 'Add your skills, experience, and upload a PDF/DOCX resume.',
      badgeText: profile?.resume_path ? 'Resume Ready' : 'Incomplete',
      badgeVariant: profile?.resume_path ? 'emerald' : 'amber',
      to: '/profile',
      cta: 'Manage Profile',
    },
    {
      icon: Bookmark,
      title: 'Saved Jobs',
      description: 'Review remote opportunities you have bookmarked.',
      badgeText: loadingCounts ? '...' : `${counts.saved} saved`,
      badgeVariant: 'indigo',
      to: '/saved-jobs',
      cta: 'View Saved Jobs',
    },
    {
      icon: FileText,
      title: 'My Applications',
      description:
        'Track your Express Interest submissions and status updates.',
      badgeText: loadingCounts ? '...' : `${counts.applications} submitted`,
      badgeVariant: 'indigo',
      to: '/applications',
      cta: 'Track Applications',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Candidate Dashboard
            </h1>
            <Badge variant={isAdmin ? 'indigo' : 'emerald'}>
              Role: {role || 'candidate'}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Signed in as{' '}
            <span className="font-medium text-slate-900">
              {profile?.full_name || user?.email}
            </span>{' '}
            ({user?.email})
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/jobs">
            <Button variant="primary">Browse Remote Jobs</Button>
          </Link>
          {isAdmin && (
            <Link to="/admin">
              <Button variant="outline">Open Admin Dashboard</Button>
            </Link>
          )}
        </div>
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant={card.badgeVariant}>{card.badgeText}</Badge>
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {card.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link to={card.to}>
                  <Button variant="outline" size="sm" className="w-full">
                    {card.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
