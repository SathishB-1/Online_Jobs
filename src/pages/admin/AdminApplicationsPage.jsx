import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Lock,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { AdminNav } from '../../components/admin/AdminNav'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import {
  addAdminNote,
  deleteAdminNote,
  exportApplicationsCsv,
  fetchAllApplications,
  fetchAllCompanies,
  fetchAllJobs,
  updateAdminNote,
  updateApplicationStatus,
} from '../../lib/admin'
import { getSignedResumeUrl } from '../../lib/candidate'

const STATUS_STAGES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interviewing',
  'Closed',
]

export function AdminApplicationsPage() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [companies, setCompanies] = useState([])
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Filters
  const [candidateQuery, setCandidateQuery] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')
  const [jobFilter, setJobFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  // Per-row interactive state
  const [statusDrafts, setStatusDrafts] = useState({})
  const [savingStatusId, setSavingStatusId] = useState(null)
  const [newNotes, setNewNotes] = useState({})
  const [savingNoteId, setSavingNoteId] = useState(null)
  const [editingNote, setEditingNote] = useState({ id: null, text: '' })
  const [openingResumeId, setOpeningResumeId] = useState(null)

  const loadData = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const [appsData, companiesData, jobsData] = await Promise.all([
        fetchAllApplications(),
        fetchAllCompanies(),
        fetchAllJobs(),
      ])
      setApplications(appsData)
      setCompanies(companiesData)
      setJobs(jobsData)

      const drafts = {}
      for (const app of appsData) {
        drafts[app.id] = {
          status: app.status,
          closure_outcome: app.closure_outcome || 'Not Selected',
        }
      }
      setStatusDrafts(drafts)
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to load applications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredApplications = useMemo(() => {
    const qLower = candidateQuery.trim().toLowerCase()
    return applications.filter((app) => {
      if (qLower) {
        const hay = [
          app.candidate?.full_name,
          app.candidate?.email,
          app.candidate?.country,
          app.job?.title,
          app.job?.company?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(qLower)) return false
      }
      if (companyFilter && app.job?.company?.id !== companyFilter) return false
      if (jobFilter && app.job?.id !== jobFilter) return false
      if (statusFilter && app.status !== statusFilter) return false
      return true
    })
  }, [applications, candidateQuery, companyFilter, jobFilter, statusFilter])

  const handleStatusUpdate = async (appId) => {
    const draft = statusDrafts[appId]
    if (!draft) return

    setSavingStatusId(appId)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await updateApplicationStatus(
        appId,
        draft.status,
        draft.status === 'Closed' ? draft.closure_outcome : null
      )
      setSuccessMsg('Application status updated and logged to history.')
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to update application status.')
    } finally {
      setSavingStatusId(null)
    }
  }

  const handleAddNote = async (appId) => {
    const text = (newNotes[appId] || '').trim()
    if (!text) return

    setSavingNoteId(appId)
    setErrorMsg('')
    try {
      await addAdminNote(appId, user.id, text)
      setNewNotes((prev) => ({ ...prev, [appId]: '' }))
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to save private admin note.')
    } finally {
      setSavingNoteId(null)
    }
  }

  const handleSaveEditedNote = async () => {
    if (!editingNote.id || !editingNote.text.trim()) return
    setErrorMsg('')
    try {
      await updateAdminNote(editingNote.id, editingNote.text)
      setEditingNote({ id: null, text: '' })
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to update note.')
    }
  }

  const handleDeleteNote = async (noteId) => {
    setErrorMsg('')
    try {
      await deleteAdminNote(noteId)
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to delete note.')
    }
  }

  const handleViewResume = async (app) => {
    const path = app.resume_path_snapshot || app.candidate?.resume_path
    if (!path) return
    setOpeningResumeId(app.id)
    setErrorMsg('')
    try {
      const signedUrl = await getSignedResumeUrl(path)
      if (signedUrl) {
        window.open(signedUrl, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to generate resume signed URL.')
    } finally {
      setOpeningResumeId(null)
    }
  }

  const selectClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Express Interest Submissions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review candidates, update 5-stage statuses, manage private admin
            notes, and export CSVs.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => exportApplicationsCsv(filteredApplications)}
          disabled={filteredApplications.length === 0}
        >
          <Download className="h-4 w-4" />
          Export CSV ({filteredApplications.length})
        </Button>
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

      {successMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{successMsg}</p>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={candidateQuery}
              onChange={(e) => setCandidateQuery(e.target.value)}
              placeholder="Search candidate, email..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by company"
          >
            <option value="">All companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by job"
          >
            <option value="">All jobs</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={selectClass}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUS_STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-44 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : filteredApplications.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm text-slate-600">
            No applications match the selected filters.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {filteredApplications.map((app) => {
            const draft = statusDrafts[app.id] || {
              status: app.status,
              closure_outcome: app.closure_outcome || 'Not Selected',
            }
            const resumePath =
              app.resume_path_snapshot || app.candidate?.resume_path
            const sortedHistory = [...(app.history || [])].sort(
              (a, b) => new Date(a.created_at) - new Date(b.created_at)
            )
            const sortedNotes = [...(app.notes || [])].sort(
              (a, b) => new Date(b.created_at) - new Date(a.created_at)
            )

            return (
              <Card key={app.id}>
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">
                        {app.candidate?.full_name || 'Candidate'}
                      </h2>
                      <Badge variant="indigo">{app.status}</Badge>
                      {app.status === 'Closed' && app.closure_outcome && (
                        <Badge
                          variant={
                            app.closure_outcome === 'Selected'
                              ? 'emerald'
                              : 'rose'
                          }
                        >
                          {app.closure_outcome}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {app.candidate?.email} &bull;{' '}
                      {app.candidate?.country || 'Country not set'} &bull;{' '}
                      Applied for{' '}
                      <strong className="text-slate-900">
                        {app.job?.title}
                      </strong>{' '}
                      at{' '}
                      <strong className="text-slate-900">
                        {app.job?.company?.name}
                      </strong>
                    </p>
                    {app.candidate_note && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                        <strong className="text-slate-900">
                          Candidate note:{' '}
                        </strong>
                        {app.candidate_note}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {resumePath ? (
                      <Button
                        variant="outline"
                        size="sm"
                        loading={openingResumeId === app.id}
                        onClick={() => handleViewResume(app)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Resume Snapshot
                      </Button>
                    ) : (
                      <Badge variant="neutral">No resume attached</Badge>
                    )}
                  </div>
                </div>

                {/* Status Update Controls */}
                <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-slate-100 pt-4">
                  <div className="w-48">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Stage
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({
                          ...prev,
                          [app.id]: {
                            ...draft,
                            status: e.target.value,
                          },
                        }))
                      }
                      className={selectClass}
                    >
                      {STATUS_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {draft.status === 'Closed' && (
                    <div className="w-44">
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Closure Outcome
                      </label>
                      <select
                        value={draft.closure_outcome}
                        onChange={(e) =>
                          setStatusDrafts((prev) => ({
                            ...prev,
                            [app.id]: {
                              ...draft,
                              closure_outcome: e.target.value,
                            },
                          }))
                        }
                        className={selectClass}
                      >
                        <option value="Selected">Selected</option>
                        <option value="Not Selected">Not Selected</option>
                      </select>
                    </div>
                  )}

                  <Button
                    variant="primary"
                    size="md"
                    loading={savingStatusId === app.id}
                    onClick={() => handleStatusUpdate(app.id)}
                  >
                    Update Status
                  </Button>
                </div>

                {/* Status History */}
                {sortedHistory.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Status History
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sortedHistory.map((h) => (
                        <span
                          key={h.id}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                        >
                          {h.old_status ? `${h.old_status} → ` : ''}
                          <strong>{h.new_status}</strong>
                          {h.closure_outcome ? ` (${h.closure_outcome})` : ''}
                          {' • '}
                          {new Date(h.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Private Admin Notes */}
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900 mb-2.5">
                    <Lock className="h-3.5 w-3.5 text-amber-700" />
                    Private Admin Notes (Never visible to candidates)
                  </div>

                  {sortedNotes.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {sortedNotes.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start justify-between gap-3 rounded-lg bg-white p-2.5 text-xs border border-amber-200/70"
                        >
                          {editingNote.id === n.id ? (
                            <div className="flex-1 flex gap-2">
                              <input
                                type="text"
                                value={editingNote.text}
                                onChange={(e) =>
                                  setEditingNote({
                                    id: n.id,
                                    text: e.target.value,
                                  })
                                }
                                className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={handleSaveEditedNote}
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setEditingNote({ id: null, text: '' })
                                }
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <>
                              <p className="text-slate-700 whitespace-pre-line">
                                {n.note}
                              </p>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingNote({ id: n.id, text: n.note })
                                  }
                                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                                  aria-label="Edit note"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNote(n.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  aria-label="Delete note"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNotes[app.id] || ''}
                      onChange={(e) =>
                        setNewNotes((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      placeholder="Add a private internal note..."
                      className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={savingNoteId === app.id}
                      onClick={() => handleAddNote(app.id)}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Note
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
