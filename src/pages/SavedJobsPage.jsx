import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Bookmark, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { JobCard } from '../components/discovery/JobCard'
import { fetchSavedJobs, toggleSaveJob } from '../lib/candidate'

export function SavedJobsPage() {
  const { user } = useAuth()
  const [savedItems, setSavedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [removingId, setRemovingId] = useState(null)

  useEffect(() => {
    let active = true

    async function load() {
      if (!user?.id) return
      setLoading(true)
      setErrorMsg('')
      try {
        const data = await fetchSavedJobs(user.id)
        if (!active) return
        setSavedItems(data)
      } catch (err) {
        if (!active) return
        setErrorMsg(err?.message || 'Unable to load saved jobs.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [user?.id])

  const handleUnsave = async (jobId) => {
    setRemovingId(jobId)
    setErrorMsg('')
    try {
      await toggleSaveJob(user.id, jobId, true)
      setSavedItems((prev) => prev.filter((item) => item.job?.id !== jobId))
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to remove saved job.')
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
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
            Saved Jobs
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Remote opportunities you have bookmarked for review.
          </p>
        </div>
        <Link to="/jobs">
          <Button variant="outline" size="sm">
            Browse More Jobs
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <Card key={n} className="h-44 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : savedItems.length === 0 ? (
        <Card className="py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No saved jobs yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            When you find an interesting remote role, click Save Job to keep it
            organized here.
          </p>
          <div className="mt-6">
            <Link to="/jobs">
              <Button variant="primary">Explore Remote Jobs</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {savedItems.map((item) => (
            <div key={item.id} className="space-y-2">
              <JobCard job={item.job} />
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  loading={removingId === item.job?.id}
                  onClick={() => handleUnsave(item.job?.id)}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove from saved
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
