import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  Search,
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { CompanyCard } from '../components/discovery/CompanyCard'
import { JobCard } from '../components/discovery/JobCard'
import { fetchActiveCompanies, fetchActiveJobs } from '../lib/discovery'

export function HomePage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [featuredCompanies, setFeaturedCompanies] = useState([])
  const [latestJobs, setLatestJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let active = true

    async function loadHomeData() {
      setLoading(true)
      setErrorMsg('')
      try {
        const [companies, jobs] = await Promise.all([
          fetchActiveCompanies(),
          fetchActiveJobs({ limit: 6 }),
        ])
        if (!active) return
        setFeaturedCompanies(companies.filter((c) => c.is_featured).slice(0, 6))
        setLatestJobs(jobs)
      } catch (err) {
        if (!active) return
        setErrorMsg(
          err?.message || 'Unable to load companies and remote jobs right now.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadHomeData()
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    navigate(trimmed ? `/jobs?q=${encodeURIComponent(trimmed)}` : '/jobs')
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mx-auto max-w-3xl text-center"
          >
            <Badge variant="indigo">Curated Remote Discovery</Badge>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Find vetted remote roles at{' '}
              <span className="text-indigo-600">focused companies</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Browse remote opportunities from 10–20 curated companies on one
              clean platform. Filter by country, skill, category, and
              experience—no account required to explore.
            </p>

            {/* Job Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search role title, skill (e.g. React, Python), or company..."
                  aria-label="Search remote jobs"
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" className="h-12 px-6">
                Search Jobs
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link to="/jobs">
                <Button variant="outline" size="sm">
                  <Briefcase className="h-4 w-4 text-slate-500" />
                  Browse All Jobs
                </Button>
              </Link>
              <Link to="/companies">
                <Button variant="outline" size="sm">
                  <Building2 className="h-4 w-4 text-slate-500" />
                  Company Directory
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {errorMsg && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <div
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Featured Companies */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Featured Companies
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Remote-first teams actively hiring across global regions.
            </p>
          </div>
          <Link
            to="/companies"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all companies
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="h-48 animate-pulse bg-slate-100/70" />
            ))}
          </div>
        ) : featuredCompanies.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-sm text-slate-600">
              No featured companies are currently published.
            </p>
            <div className="mt-4">
              <Link to="/companies">
                <Button variant="outline" size="sm">
                  Browse Company Directory
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCompanies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        )}
      </section>

      {/* Latest Remote Jobs */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Latest Remote Jobs
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Newest verified remote openings, sorted newest first.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Explore all remote jobs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <Card key={n} className="h-44 animate-pulse bg-slate-100/70" />
            ))}
          </div>
        ) : latestJobs.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-sm text-slate-600">
              No active remote jobs are listed yet. Check back soon.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Candidate CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Card
          className="bg-slate-900 border-slate-900 text-white"
          padding="p-8 sm:p-10"
        >
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight">
                Ready to save roles and express interest?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Create a free candidate account to bookmark jobs, upload your
                resume, and track your application status.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Create Candidate Account
                </Button>
              </Link>
              <Link to="/jobs">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-slate-700 bg-transparent text-white hover:bg-slate-800"
                >
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  )
}
