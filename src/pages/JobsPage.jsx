import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { JobCard } from '../components/discovery/JobCard'
import { fetchActiveCompanies, fetchActiveJobs } from '../lib/discovery'

const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead']
const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract']

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const filters = {
    q: searchParams.get('q') || '',
    company: searchParams.get('company') || '',
    country: searchParams.get('country') || '',
    category: searchParams.get('category') || '',
    skill: searchParams.get('skill') || '',
    level: searchParams.get('level') || '',
    type: searchParams.get('type') || '',
    sort: searchParams.get('sort') || 'newest',
  }

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const [jobsData, companiesData] = await Promise.all([
          fetchActiveJobs(),
          fetchActiveCompanies(),
        ])
        if (!active) return
        setJobs(jobsData)
        setCompanies(companiesData)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load remote jobs right now.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const filterOptions = useMemo(() => {
    const countriesSet = new Set()
    const categoriesSet = new Set()
    const skillsSet = new Set()

    for (const job of jobs) {
      ;(job.countries || []).forEach((c) => countriesSet.add(c))
      if (job.category) categoriesSet.add(job.category)
      ;(job.skills || []).forEach((s) => skillsSet.add(s))
    }

    return {
      countries: Array.from(countriesSet).sort((a, b) => a.localeCompare(b)),
      categories: Array.from(categoriesSet).sort((a, b) => a.localeCompare(b)),
      skills: Array.from(skillsSet).sort((a, b) => a.localeCompare(b)),
    }
  }, [jobs])

  const filteredJobs = useMemo(() => {
    const qLower = filters.q.trim().toLowerCase()

    const list = jobs.filter((job) => {
      if (qLower) {
        const haystack = [
          job.title,
          job.category,
          job.description,
          job.company?.name,
          ...(job.skills || []),
          ...(job.countries || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(qLower)) return false
      }

      if (filters.company && job.company?.slug !== filters.company) return false
      if (
        filters.country &&
        !(job.countries || []).includes(filters.country)
      ) {
        return false
      }
      if (filters.category && job.category !== filters.category) return false
      if (filters.skill && !(job.skills || []).includes(filters.skill)) {
        return false
      }
      if (filters.level && job.experience_level !== filters.level) return false
      if (filters.type && job.employment_type !== filters.type) return false

      return true
    })

    if (filters.sort === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title))
    }

    return [...list].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    )
  }, [jobs, filters])

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.company ||
      filters.country ||
      filters.category ||
      filters.skill ||
      filters.level ||
      filters.type
  )

  const selectClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100'

  const FilterControls = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Company
        </label>
        <select
          value={filters.company}
          onChange={(e) => updateFilter('company', e.target.value)}
          className={selectClass}
        >
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Country / Region
        </label>
        <select
          value={filters.country}
          onChange={(e) => updateFilter('country', e.target.value)}
          className={selectClass}
        >
          <option value="">All countries</option>
          {filterOptions.countries.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Job Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className={selectClass}
        >
          <option value="">All categories</option>
          {filterOptions.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Skill
        </label>
        <select
          value={filters.skill}
          onChange={(e) => updateFilter('skill', e.target.value)}
          className={selectClass}
        >
          <option value="">All skills</option>
          {filterOptions.skills.map((skill) => (
            <option key={skill} value={skill}>
              {skill}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Experience Level
        </label>
        <select
          value={filters.level}
          onChange={(e) => updateFilter('level', e.target.value)}
          className={selectClass}
        >
          <option value="">All levels</option>
          {EXPERIENCE_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Employment Type
        </label>
        <select
          value={filters.type}
          onChange={(e) => updateFilter('type', e.target.value)}
          className={selectClass}
        >
          <option value="">All types</option>
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={clearFilters}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset all filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Remote Job Listings
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Discover curated remote roles across {companies.length || 'partner'}{' '}
            companies.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="jobs-sort"
              className="text-xs font-medium text-slate-600 whitespace-nowrap"
            >
              Sort by
            </label>
            <select
              id="jobs-sort"
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="newest">Newest first</option>
              <option value="az">Title (A–Z)</option>
            </select>
          </div>

          <Button
            variant="outline"
            size="md"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => updateFilter('q', e.target.value)}
            placeholder="Search by job title, company, skill, or keyword..."
            aria-label="Filter jobs by keyword"
            className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => updateFilter('q', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <Card className="mb-6 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Filter className="h-4 w-4 text-indigo-600" />
              Filter Roles
            </span>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="text-slate-500 hover:text-slate-900 cursor-pointer"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <FilterControls />
        </Card>
      )}

      {errorMsg && (
        <div
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Main Grid: Sidebar + Results */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <Card className="sticky top-24">
            <div className="mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
            </div>
            <FilterControls />
          </Card>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {filteredJobs.length}
              </span>{' '}
              {filteredJobs.length === 1 ? 'role' : 'roles'}
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-1.5">
                {filters.country && <Badge variant="indigo">{filters.country}</Badge>}
                {filters.category && <Badge variant="indigo">{filters.category}</Badge>}
                {filters.skill && <Badge variant="indigo">{filters.skill}</Badge>}
                {filters.level && <Badge variant="indigo">{filters.level}</Badge>}
                {filters.type && <Badge variant="indigo">{filters.type}</Badge>}
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Card key={n} className="h-44 animate-pulse bg-slate-100/70" />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <Card className="py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <Briefcase className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">
                No matching remote jobs found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {hasActiveFilters
                  ? 'Try adjusting or clearing your active filters to see more opportunities.'
                  : 'No active remote jobs are currently published.'}
              </p>
              {hasActiveFilters && (
                <div className="mt-6">
                  <Button variant="outline" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
