import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  Upload,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import {
  getSignedResumeUrl,
  updateCandidateProfile,
  uploadCandidateResume,
  validateResumeFile,
} from '../lib/candidate'

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()

  const [fullName, setFullName] = useState('')
  const [country, setCountry] = useState('')
  const [experienceYears, setExperienceYears] = useState('')
  const [skillsText, setSkillsText] = useState('')
  const [bio, setBio] = useState('')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')

  const [savingProfile, setSavingProfile] = useState(false)
  const [uploadingResume, setUploadingResume] = useState(false)
  const [openingResume, setOpeningResume] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (!profile) return
    setFullName(profile.full_name || '')
    setCountry(profile.country || '')
    setExperienceYears(
      profile.experience_years !== null && profile.experience_years !== undefined
        ? String(profile.experience_years)
        : ''
    )
    setSkillsText((profile.skills || []).join(', '))
    setBio(profile.bio || '')
    setLinkedinUrl(profile.linkedin_url || '')
    setPortfolioUrl(profile.portfolio_url || '')
  }, [profile])

  const validateForm = () => {
    if (experienceYears !== '') {
      const yrs = Number(experienceYears)
      if (!Number.isInteger(yrs) || yrs < 0 || yrs > 70) {
        return 'Experience years must be a whole number between 0 and 70.'
      }
    }
    if (linkedinUrl.trim() && !/^https?:\/\//i.test(linkedinUrl.trim())) {
      return 'LinkedIn URL must start with http:// or https://'
    }
    if (portfolioUrl.trim() && !/^https?:\/\//i.test(portfolioUrl.trim())) {
      return 'Portfolio URL must start with http:// or https://'
    }
    return ''
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    const validationError = validateForm()
    if (validationError) {
      setErrorMsg(validationError)
      return
    }

    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    setSavingProfile(true)
    try {
      await updateCandidateProfile(user.id, {
        full_name: fullName,
        country,
        experience_years: experienceYears,
        skills,
        bio,
        linkedin_url: linkedinUrl,
        portfolio_url: portfolioUrl,
      })
      await refreshProfile()
      setSuccessMsg('Profile updated successfully.')
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to save profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setErrorMsg('')
    setSuccessMsg('')

    const fileError = validateResumeFile(file)
    if (fileError) {
      setErrorMsg(fileError)
      return
    }

    setUploadingResume(true)
    try {
      await uploadCandidateResume(user.id, file, profile?.resume_path)
      await refreshProfile()
      setSuccessMsg('Resume uploaded to private storage successfully.')
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to upload resume.')
    } finally {
      setUploadingResume(false)
    }
  }

  const handleViewResume = async () => {
    if (!profile?.resume_path) return
    setErrorMsg('')
    setOpeningResume(true)
    try {
      const signedUrl = await getSignedResumeUrl(profile.resume_path)
      if (signedUrl) {
        window.open(signedUrl, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to generate resume link.')
    } finally {
      setOpeningResume(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Candidate Profile
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Keep your details and resume up to date to auto-fill Express Interest
          submissions.
        </p>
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

      {successMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{successMsg}</p>
        </div>
      )}

      <div className="space-y-6">
        {/* Resume Upload Card */}
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-900">Resume</h2>
                <Badge variant={profile?.resume_path ? 'emerald' : 'neutral'}>
                  {profile?.resume_path ? 'Uploaded' : 'Not uploaded'}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Private PDF or DOCX file (max 5 MB). Stored securely and shared
                only when you express interest.
              </p>
              {profile?.resume_filename && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <FileText className="h-3.5 w-3.5 text-indigo-600" />
                  Current file: {profile.resume_filename}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {profile?.resume_path && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleViewResume}
                  loading={openingResume}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Resume
                </Button>
              )}

              <label className="inline-flex">
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeChange}
                  disabled={uploadingResume}
                  className="sr-only"
                />
                <span className="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-700">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingResume
                    ? 'Uploading...'
                    : profile?.resume_path
                    ? 'Replace Resume'
                    : 'Upload Resume'}
                </span>
              </label>
            </div>
          </div>
        </Card>

        {/* Profile Form */}
        <Card>
          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            Personal &amp; Professional Details
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Full name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Rivera"
              />
              <Input
                label="Email address"
                type="email"
                value={profile?.email || user?.email || ''}
                disabled
                className="bg-slate-50 text-slate-500 cursor-not-allowed"
                hint="Managed through your login account."
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. India, Germany, United States"
              />
              <Input
                label="Years of experience"
                type="number"
                min="0"
                max="70"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                placeholder="e.g. 4"
              />
            </div>

            <Input
              label="Skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="React, TypeScript, Python, SQL"
              hint="Separate multiple skills with commas."
            />

            <div>
              <label
                htmlFor="candidate-bio"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Short bio
              </label>
              <textarea
                id="candidate-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Briefly summarize your background, remote work experience, and what roles you're looking for..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="LinkedIn URL"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/yourname"
              />
              <Input
                label="Portfolio / GitHub URL"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" loading={savingProfile}>
                Save Profile
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
