import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Search,
  Users,
} from 'lucide-react'
import { AdminNav } from '../../components/admin/AdminNav'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { fetchAllCandidates } from '../../lib/admin'
import { getSignedResumeUrl } from '../../lib/candidate'

export function AdminCandidatesPage() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [openingId, setOpeningId] = useState(null)

  const [query, setQuery] = useState('')
  const [countryFilter, setCountryFilter] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [minExp, setMinExp] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchAllCandidates()
        if (!active) return
        setCandidates(data)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load candidates.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filterOptions = useMemo(() => {
    const countries = new Set()
    const skills = new Set()
    for (const c of candidates) {
      if (c.country) countries.add(c.country)
      ;(c.skills || []).forEach((s) => skills.add(s))
    }
    return {
      countries: Array.from(countries).sort(),
      skills: Array.from(skills).sort(),
    }
  }, [candidates])

  const filteredCandidates = useMemo(() => {
    const qLower = query.trim().toLowerCase()
    const minExpNum = minExp !== '' ? Number(minExp) : null

    return candidates.filter((c) => {
      if (qLower) {
        const hay = [c.full_name, c.email, c.country, c.bio, ...(c.skills || [])]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(qLower)) return false
      }
      if (countryFilter && c.country !== countryFilter) return false
      if (skillFilter && !(c.skills || []).includes(skillFilter)) return false
      if (
        minExpNum !== null &&
        (c.experience_years === null ||
          c.experience_years === undefined ||
          c.experience_years < minExpNum)
      ) {
        return false
      }
      return true
    })
  }, [candidates, query, countryFilter, skillFilter, minExp])

  const handleViewResume = async (candidate) => {
    if (!candidate.resume_path) return
    setOpeningId(candidate.id)
    setErrorMsg('')
    try {
      const signedUrl = await getSignedResumeUrl(candidate.resume_path)
      if (signedUrl) {
        window.open(signedUrl, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to open candidate resume.')
    } finally {
      setOpeningId(null)
    }
  }

  const selectClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Candidate Directory
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search candidate profiles and securely view private resumes via
          short-lived signed URLs.
        </p>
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

      {/* Search & Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, skill..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by country"
          >
            <option value="">All countries</option>
            {filterOptions.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by skill"
          >
            <option value="">All skills</option>
            {filterOptions.skills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            max="70"
            value={minExp}
            onChange={(e) => setMinExp(e.target.value)}
            placeholder="Min years experience"
            className={selectClass}
            aria-label="Minimum years of experience"
          />
        </div>
      </Card>

      <p className="mb-4 text-sm text-slate-600">
        Showing{' '}
        <span className="font-semibold text-slate-900">
          {filteredCandidates.length}
        </span>{' '}
        {filteredCandidates.length === 1 ? 'candidate' : 'candidates'}
      </p>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-28 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : filteredCandidates.length === 0 ? (
        <Card className="py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No candidates match your filters
          </h2>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCandidates.map((c) => (
            <Card key={c.id}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {c.full_name || 'Unnamed Candidate'}
                    </h2>
                    {c.country && <Badge variant="neutral">{c.country}</Badge>}
                    {c.experience_years !== null &&
                      c.experience_years !== undefined && (
                        <Badge variant="indigo">
                          {c.experience_years} yrs exp
                        </Badge>
                      )}
                  </div>
                  <p className="text-xs text-slate-500">{c.email}</p>
                  {c.bio && (
                    <p className="text-sm text-slate-700 pt-1 max-w-2xl">
                      {c.bio}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {c.linkedin_url && (
                    <a
                      href={c.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="sm">
                        LinkedIn
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                  {c.portfolio_url && (
                    <a
                      href={c.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="sm">
                        Portfolio
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                  {c.resume_path ? (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={openingId === c.id}
                      onClick={() => handleViewResume(c)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Resume
                    </Button>
                  ) : (
                    <Badge variant="neutral">No resume</Badge>
                  )}
                </div>
              </div>

              {(c.skills || []).length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  {c.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
