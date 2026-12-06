import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Edit3, Plus, Power } from 'lucide-react'
import { AdminNav } from '../../components/admin/AdminNav'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import {
  createJob,
  fetchAllCompanies,
  fetchAllJobs,
  slugify,
  updateJob,
} from '../../lib/admin'

const emptyJobForm = {
  company_id: '',
  title: '',
  slug: '',
  category: 'Engineering',
  experience_level: 'Mid',
  employment_type: 'Full-time',
  countriesText: 'Global',
  skillsText: '',
  salary_min: '',
  salary_max: '',
  salary_currency: 'USD',
  description: '',
  requirements: '',
  is_active: true,
}

export function AdminJobsPage() {
  const [jobs, setJobs] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyJobForm)
  const [saving, setSaving] = useState(false)

  const loadData = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const [jobsData, companiesData] = await Promise.all([
        fetchAllJobs(),
        fetchAllCompanies(),
      ])
      setJobs(jobsData)
      setCompanies(companiesData)
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to load jobs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const openNewForm = () => {
    setEditingId(null)
    setForm({
      ...emptyJobForm,
      company_id: companies[0]?.id || '',
    })
    setShowForm(true)
    setErrorMsg('')
    setSuccessMsg('')
  }

  const openEditForm = (job) => {
    setEditingId(job.id)
    setForm({
      company_id: job.company_id || '',
      title: job.title || '',
      slug: job.slug || '',
      category: job.category || 'Engineering',
      experience_level: job.experience_level || 'Mid',
      employment_type: job.employment_type || 'Full-time',
      countriesText: (job.countries || ['Global']).join(', '),
      skillsText: (job.skills || []).join(', '),
      salary_min:
        job.salary_min !== null && job.salary_min !== undefined
          ? String(job.salary_min)
          : '',
      salary_max:
        job.salary_max !== null && job.salary_max !== undefined
          ? String(job.salary_max)
          : '',
      salary_currency: job.salary_currency || 'USD',
      description: job.description || '',
      requirements: job.requirements || '',
      is_active: Boolean(job.is_active),
    })
    setShowForm(true)
    setErrorMsg('')
    setSuccessMsg('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    const title = form.title.trim()
    const slug = slugify(form.slug || title)
    if (!form.company_id || !title || !slug || !form.description.trim()) {
      setErrorMsg('Company, title, slug, and description are required.')
      return
    }

    const sMin = form.salary_min !== '' ? Number(form.salary_min) : null
    const sMax = form.salary_max !== '' ? Number(form.salary_max) : null
    if (sMin !== null && sMin < 0) {
      setErrorMsg('Minimum salary cannot be negative.')
      return
    }
    if (sMax !== null && sMax < 0) {
      setErrorMsg('Maximum salary cannot be negative.')
      return
    }
    if (sMin !== null && sMax !== null && sMin > sMax) {
      setErrorMsg('Minimum salary cannot exceed maximum salary.')
      return
    }

    const countries = form.countriesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (countries.length === 0) {
      setErrorMsg('Please specify at least one eligible country or Global.')
      return
    }

    const skills = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      company_id: form.company_id,
      title,
      slug,
      category: form.category.trim() || 'Engineering',
      experience_level: form.experience_level,
      employment_type: form.employment_type,
      countries,
      skills,
      salary_min: sMin,
      salary_max: sMax,
      salary_currency: (form.salary_currency || 'USD').trim().toUpperCase(),
      description: form.description.trim(),
      requirements: form.requirements.trim() || null,
      is_active: Boolean(form.is_active),
    }

    setSaving(true)
    try {
      if (editingId) {
        await updateJob(editingId, payload)
        setSuccessMsg(`Updated job "${title}".`)
      } else {
        await createJob(payload)
        setSuccessMsg(`Created job "${title}".`)
      }
      setShowForm(false)
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to save job.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (job) => {
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await updateJob(job.id, { is_active: !job.is_active })
      setSuccessMsg(
        `"${job.title}" ${job.is_active ? 'unpublished/deactivated' : 'published'}.`
      )
      await loadData()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to update job status.')
    }
  }

  const selectClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Jobs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, publish, unpublish, and deactivate remote roles.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={openNewForm}
          disabled={companies.length === 0}
        >
          <Plus className="h-4 w-4" />
          Add Job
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

      {showForm && (
        <Card className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-5">
            {editingId ? 'Edit Job' : 'Create New Job'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Company
                </label>
                <select
                  value={form.company_id}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, company_id: e.target.value }))
                  }
                  className={selectClass}
                  required
                >
                  <option value="">Select company...</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {!c.is_active ? '(Inactive)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Category"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                placeholder="Engineering, Product, AI Data..."
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Job Title"
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value
                  setForm((prev) => ({
                    ...prev,
                    title: val,
                    slug: editingId ? prev.slug : slugify(val),
                  }))
                }}
                placeholder="Senior Frontend Engineer"
                required
              />
              <Input
                label="URL Slug"
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                }
                placeholder="senior-frontend-engineer"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Experience Level
                </label>
                <select
                  value={form.experience_level}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      experience_level: e.target.value,
                    }))
                  }
                  className={selectClass}
                >
                  <option value="Entry">Entry</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Employment Type
                </label>
                <select
                  value={form.employment_type}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      employment_type: e.target.value,
                    }))
                  }
                  className={selectClass}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Eligible Countries (comma-separated)"
                value={form.countriesText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, countriesText: e.target.value }))
                }
                placeholder="Global, India, United States"
                required
              />
              <Input
                label="Skills (comma-separated)"
                value={form.skillsText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, skillsText: e.target.value }))
                }
                placeholder="React, Tailwind, PostgreSQL"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Salary Min (optional)"
                type="number"
                min="0"
                value={form.salary_min}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, salary_min: e.target.value }))
                }
                placeholder="80000"
              />
              <Input
                label="Salary Max (optional)"
                type="number"
                min="0"
                value={form.salary_max}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, salary_max: e.target.value }))
                }
                placeholder="120000"
              />
              <Input
                label="Currency (3-letter)"
                value={form.salary_currency}
                maxLength={3}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    salary_currency: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="USD"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Job Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Requirements (optional)
              </label>
              <textarea
                rows={3}
                value={form.requirements}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, requirements: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Published (active)
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {editingId ? 'Save Job' : 'Publish Job'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-24 animate-pulse bg-slate-100/70" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm text-slate-600">
            No jobs listed yet. Add a company first, then create a job.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card
              key={job.id}
              padding="p-4 sm:p-5"
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {job.title}
                  </h3>
                  <Badge variant={job.is_active ? 'emerald' : 'neutral'}>
                    {job.is_active ? 'Published' : 'Unpublished'}
                  </Badge>
                  <Badge variant="indigo">{job.category}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {job.company?.name || 'Unknown Company'} &bull;{' '}
                  {job.experience_level} &bull; {job.employment_type} &bull;{' '}
                  {(job.countries || ['Global']).join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditForm(job)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggleActive(job)}
                  className={
                    job.is_active
                      ? 'text-amber-700 hover:bg-amber-50'
                      : 'text-emerald-700 hover:bg-emerald-50'
                  }
                >
                  <Power className="h-3.5 w-3.5" />
                  {job.is_active ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
