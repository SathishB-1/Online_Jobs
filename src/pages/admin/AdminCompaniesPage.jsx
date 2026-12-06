import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Plus,
  Power,
  Trash2,
  Upload,
} from 'lucide-react'
import { AdminNav } from '../../components/admin/AdminNav'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { CompanyLogo } from '../../components/discovery/CompanyLogo'
import {
  createCompany,
  fetchAllCompanies,
  removeCompanyLogo,
  slugify,
  updateCompany,
  uploadCompanyLogo,
  validateLogoFile,
} from '../../lib/admin'

const emptyForm = {
  name: '',
  slug: '',
  tagline: '',
  description: '',
  website_url: '',
  headquarters: '',
  is_featured: false,
  is_active: true,
}

export function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [logoFile, setLogoFile] = useState(null)
  const [currentLogoPath, setCurrentLogoPath] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadCompanies = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await fetchAllCompanies()
      setCompanies(data)
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to load companies.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCompanies()
  }, [])

  const openNewForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setLogoFile(null)
    setCurrentLogoPath(null)
    setShowForm(true)
    setErrorMsg('')
    setSuccessMsg('')
  }

  const openEditForm = (company) => {
    setEditingId(company.id)
    setForm({
      name: company.name || '',
      slug: company.slug || '',
      tagline: company.tagline || '',
      description: company.description || '',
      website_url: company.website_url || '',
      headquarters: company.headquarters || '',
      is_featured: Boolean(company.is_featured),
      is_active: Boolean(company.is_active),
    })
    setLogoFile(null)
    setCurrentLogoPath(company.logo_path || null)
    setShowForm(true)
    setErrorMsg('')
    setSuccessMsg('')
  }

  const handleLogoPick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const err = validateLogoFile(file)
    if (err) {
      setErrorMsg(err)
      return
    }
    setErrorMsg('')
    setLogoFile(file)
  }

  const handleRemoveLogo = async () => {
    if (!currentLogoPath || !editingId) {
      setLogoFile(null)
      setCurrentLogoPath(null)
      return
    }
    setSaving(true)
    setErrorMsg('')
    try {
      await updateCompany(editingId, { logo_path: null })
      await removeCompanyLogo(currentLogoPath)
      setCurrentLogoPath(null)
      setLogoFile(null)
      setSuccessMsg('Company logo removed.')
      await loadCompanies()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to remove logo.')
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    const name = form.name.trim()
    const slug = slugify(form.slug || name)
    if (!name || !slug) {
      setErrorMsg('Company name and a valid slug are required.')
      return
    }
    if (form.website_url.trim() && !/^https?:\/\//i.test(form.website_url.trim())) {
      setErrorMsg('Website URL must start with http:// or https://')
      return
    }

    setSaving(true)
    try {
      let nextLogoPath = currentLogoPath
      if (logoFile) {
        nextLogoPath = await uploadCompanyLogo(logoFile, slug, currentLogoPath)
      }

      const payload = {
        name,
        slug,
        tagline: form.tagline.trim() || null,
        description: form.description.trim() || null,
        website_url: form.website_url.trim() || null,
        headquarters: form.headquarters.trim() || null,
        logo_path: nextLogoPath,
        is_featured: Boolean(form.is_featured),
        is_active: Boolean(form.is_active),
      }

      if (editingId) {
        await updateCompany(editingId, payload)
        setSuccessMsg(`Updated ${name}.`)
      } else {
        await createCompany(payload)
        setSuccessMsg(`Created ${name}.`)
      }

      setShowForm(false)
      setLogoFile(null)
      await loadCompanies()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to save company.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (company) => {
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await updateCompany(company.id, { is_active: !company.is_active })
      setSuccessMsg(
        `${company.name} ${company.is_active ? 'deactivated' : 'reactivated'}.`
      )
      await loadCompanies()
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to update company status.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Companies
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, feature, or deactivate partner companies and manage logos.
          </p>
        </div>
        <Button variant="primary" onClick={openNewForm}>
          <Plus className="h-4 w-4" />
          Add Company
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
            {editingId ? 'Edit Company' : 'Add New Company'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Company name"
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value
                  setForm((prev) => ({
                    ...prev,
                    name: val,
                    slug: editingId ? prev.slug : slugify(val),
                  }))
                }}
                placeholder="Acme Remote"
                required
              />
              <Input
                label="URL Slug"
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                }
                placeholder="acme-remote"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Tagline"
                value={form.tagline}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tagline: e.target.value }))
                }
                placeholder="Building distributed developer tools"
              />
              <Input
                label="Headquarters"
                value={form.headquarters}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, headquarters: e.target.value }))
                }
                placeholder="Remote-first (US / EU)"
              />
            </div>

            <Input
              label="Website URL"
              type="url"
              value={form.website_url}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, website_url: e.target.value }))
              }
              placeholder="https://example.com"
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Logo Upload */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CompanyLogo
                  name={form.name || 'C'}
                  logoPath={currentLogoPath}
                  size="md"
                />
                <div className="text-xs text-slate-600">
                  <p className="font-medium text-slate-900">Company Logo</p>
                  <p>
                    {logoFile
                      ? `Selected: ${logoFile.name}`
                      : currentLogoPath
                      ? 'Logo uploaded'
                      : 'PNG, JPG, WEBP, or SVG (max 2 MB)'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {currentLogoPath && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLogo}
                    className="text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                )}
                <label className="inline-flex">
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    onChange={handleLogoPick}
                    className="sr-only"
                  />
                  <span className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {currentLogoPath ? 'Replace Logo' : 'Upload Logo'}
                  </span>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_featured: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Featured on homepage
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Active (visible publicly)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {editingId ? 'Save Changes' : 'Create Company'}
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
      ) : companies.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm text-slate-600">
            No companies created yet. Click &ldquo;Add Company&rdquo; to get started.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {companies.map((company) => (
            <Card
              key={company.id}
              padding="p-4 sm:p-5"
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <CompanyLogo
                  name={company.name}
                  logoPath={company.logo_path}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900 truncate">
                      {company.name}
                    </h3>
                    <Badge variant={company.is_active ? 'emerald' : 'neutral'}>
                      {company.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    {company.is_featured && <Badge variant="indigo">Featured</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    /{company.slug} &bull; {company.headquarters || 'Remote-first'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditForm(company)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggleActive(company)}
                  className={
                    company.is_active
                      ? 'text-amber-700 hover:bg-amber-50'
                      : 'text-emerald-700 hover:bg-emerald-50'
                  }
                >
                  <Power className="h-3.5 w-3.5" />
                  {company.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
