import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Info,
  Upload,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import {
  submitExpressInterest,
  uploadCandidateResume,
  validateResumeFile,
} from '../../lib/candidate'

export function ExpressInterestModal({ job, isOpen, onClose, onSubmitted }) {
  const { user, profile, refreshProfile } = useAuth()

  const [note, setNote] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!isOpen || !job) return null

  const handleFilePick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    setErrorMsg('')
    if (!file) return

    const err = validateResumeFile(file)
    if (err) {
      setErrorMsg(err)
      return
    }
    setSelectedFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    let resumeSnapshot = profile?.resume_path || null

    setSubmitting(true)
    try {
      if (selectedFile) {
        const updatedProfile = await uploadCandidateResume(
          user.id,
          selectedFile,
          profile?.resume_path
        )
        resumeSnapshot = updatedProfile.resume_path
        await refreshProfile()
      }

      const application = await submitExpressInterest({
        userId: user.id,
        jobId: job.id,
        candidateNote: note,
        resumePathSnapshot: resumeSnapshot,
      })

      onSubmitted(application)
      onClose()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to submit Express Interest.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="express-interest-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="express-interest-title"
              className="text-xl font-bold text-slate-900"
            >
              Express Interest
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {job.title} at{' '}
              <span className="font-medium text-slate-900">
                {job.company?.name}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Clear disclosure */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs leading-relaxed text-indigo-900">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" />
          <p>
            <strong>Important:</strong> Submitting Express Interest shares your
            candidate profile and resume with <strong>RemoteBridge</strong> for
            internal review. This is <strong>not</strong> an automated or
            official employer application.
          </p>
        </div>

        {errorMsg && (
          <div
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Auto-filled profile summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold uppercase tracking-wider text-slate-500">
                Your Profile Summary
              </span>
              <Link
                to="/profile"
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Edit profile
              </Link>
            </div>
            <p className="text-slate-700">
              <span className="font-medium text-slate-900">Name:</span>{' '}
              {profile?.full_name || 'Not set'}
            </p>
            <p className="text-slate-700">
              <span className="font-medium text-slate-900">Email:</span>{' '}
              {profile?.email || user?.email}
            </p>
            <p className="text-slate-700">
              <span className="font-medium text-slate-900">Country:</span>{' '}
              {profile?.country || 'Not set'}
            </p>
            {(profile?.skills || []).length > 0 && (
              <p className="text-slate-700">
                <span className="font-medium text-slate-900">Skills:</span>{' '}
                {profile.skills.join(', ')}
              </p>
            )}
          </div>

          {/* Resume selection / inline upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Resume (PDF or DOCX, max 5 MB)
            </label>

            {selectedFile ? (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <span className="inline-flex items-center gap-1.5 font-medium truncate">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  New file selected: {selectedFile.name}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="ml-2 text-emerald-700 underline hover:text-emerald-900 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : profile?.resume_path ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                  Using profile resume:{' '}
                  <strong className="text-slate-900">
                    {profile.resume_filename || 'Resume on file'}
                  </strong>
                </span>
                <label className="ml-3 shrink-0 font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFilePick}
                    className="sr-only"
                  />
                  Upload new
                </label>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors">
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFilePick}
                  className="sr-only"
                />
                <Upload className="h-4 w-4 text-indigo-600" />
                Upload PDF or DOCX resume (optional, max 5 MB)
              </label>
            )}
          </div>

          {/* Optional note */}
          <div>
            <label
              htmlFor="interest-note"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Short note <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="interest-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share why you're interested in this role or highlight relevant experience..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Express Interest
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
