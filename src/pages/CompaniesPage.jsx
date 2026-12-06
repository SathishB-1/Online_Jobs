import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Building2, Search, X } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { CompanyCard } from '../components/discovery/CompanyCard'
import { fetchActiveCompanies } from '../lib/discovery'

export function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [query, setQuery] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchActiveCompanies()
        if (!active) return
        setCompanies(data)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load companies right now.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filteredCompanies = useMemo(() => {
    const qLower = query.trim().toLowerCase()
    return companies.filter((c) => {
      if (featuredOnly && !c.is_featured) return false
      if (!qLower) return true
      const haystack = [c.name, c.tagline, c.headquarters, c.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(qLower)
    })
  }, [companies, query, featuredOnly])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Company Directory
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore curated remote-first companies hiring on RemoteBridge.
          </p>
        </div>

        <Button
          variant={featuredOnly ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setFeaturedOnly((prev) => !prev)}
        >
          {featuredOnly ? 'Showing Featured Only' : 'Filter: Featured Only'}
        </Button>
      </div>

      <div className="mb-6 relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search companies by name, focus, or headquarters..."
          aria-label="Search companies"
          className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Card key={n} className="h-48 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : filteredCompanies.length === 0 ? (
        <Card className="py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No companies found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {query || featuredOnly
              ? 'Try clearing your search or featured filter.'
              : 'No active companies are currently listed.'}
          </p>
          {(query || featuredOnly) && (
            <div className="mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('')
                  setFeaturedOnly(false)
                }}
              >
                Reset filters
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>
      )}
    </div>
  )
}
