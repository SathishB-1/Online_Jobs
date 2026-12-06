import { supabase } from './supabase'

const MAX_LOGO_BYTES = 2 * 1024 * 1024 // 2 MB
const ALLOWED_LOGO_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'svg']
const ALLOWED_LOGO_MIMES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]

export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function validateLogoFile(file) {
  if (!file) return 'Please choose an image file.'
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!ext || !ALLOWED_LOGO_EXTS.includes(ext)) {
    return 'Logo must be PNG, JPG, JPEG, WEBP, or SVG.'
  }
  if (file.type && !ALLOWED_LOGO_MIMES.includes(file.type)) {
    return 'Invalid image MIME type.'
  }
  if (file.size > MAX_LOGO_BYTES) {
    return 'Logo file size must be 2 MB or smaller.'
  }
  return ''
}

export async function fetchAdminAnalytics() {
  const [candidatesRes, companiesRes, jobsRes, appsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'candidate'),
    supabase
      .from('companies')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),
    supabase
      .from('jobs')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true),
    supabase
      .from('applications')
      .select('id, status, closure_outcome'),
  ])

  if (candidatesRes.error) throw candidatesRes.error
  if (companiesRes.error) throw companiesRes.error
  if (jobsRes.error) throw jobsRes.error
  if (appsRes.error) throw appsRes.error

  const statusCounts = {
    Submitted: 0,
    'Under Review': 0,
    Shortlisted: 0,
    Interviewing: 0,
    Closed: 0,
  }

  for (const app of appsRes.data || []) {
    if (statusCounts[app.status] !== undefined) {
      statusCounts[app.status] += 1
    }
  }

  return {
    totalCandidates: candidatesRes.count || 0,
    activeCompanies: companiesRes.count || 0,
    activeJobs: jobsRes.count || 0,
    totalApplications: (appsRes.data || []).length,
    statusCounts,
  }
}

// ============================================================
// COMPANIES
// ============================================================
export async function fetchAllCompanies() {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .order('is_active', { ascending: false })
    .order('name', { ascending: true })

  if (error) throw error
  return data || []
}

export async function createCompany(payload) {
  const { data, error } = await supabase
    .from('companies')
    .insert(payload)
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function updateCompany(id, payload) {
  const { data, error } = await supabase
    .from('companies')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function uploadCompanyLogo(file, slugBase, previousLogoPath) {
  const err = validateLogoFile(file)
  if (err) throw new Error(err)

  const ext = file.name.split('.').pop().toLowerCase()
  const safeBase = slugify(slugBase) || 'company'
  const filePath = `${safeBase}-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('company-logos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    })

  if (uploadError) throw uploadError

  if (previousLogoPath && previousLogoPath !== filePath) {
    await supabase.storage.from('company-logos').remove([previousLogoPath])
  }

  return filePath
}

export async function removeCompanyLogo(logoPath) {
  if (!logoPath) return
  await supabase.storage.from('company-logos').remove([logoPath])
}

// ============================================================
// JOBS
// ============================================================
export async function fetchAllJobs() {
  const { data, error } = await supabase
    .from('jobs')
    .select(
      `
      *,
      company:companies (
        id,
        name,
        slug,
        is_active
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function createJob(payload) {
  const { data, error } = await supabase
    .from('jobs')
    .insert(payload)
    .select(
      `
      *,
      company:companies (
        id,
        name,
        slug,
        is_active
      )
    `
    )
    .single()

  if (error) throw error
  return data
}

export async function updateJob(id, payload) {
  const { data, error } = await supabase
    .from('jobs')
    .update(payload)
    .eq('id', id)
    .select(
      `
      *,
      company:companies (
        id,
        name,
        slug,
        is_active
      )
    `
    )
    .single()

  if (error) throw error
  return data
}

// ============================================================
// CANDIDATES
// ============================================================
export async function fetchAllCandidates() {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, role, full_name, email, country, experience_years, skills, bio, linkedin_url, portfolio_url, resume_path, resume_filename, created_at'
    )
    .eq('role', 'candidate')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

// ============================================================
// APPLICATIONS, STATUS HISTORY & ADMIN NOTES
// ============================================================
export async function fetchAllApplications() {
  const { data, error } = await supabase
    .from('applications')
    .select(
      `
      id,
      candidate_id,
      job_id,
      status,
      closure_outcome,
      candidate_note,
      resume_path_snapshot,
      created_at,
      updated_at,
      candidate:profiles (
        id,
        full_name,
        email,
        country,
        experience_years,
        skills,
        linkedin_url,
        portfolio_url,
        resume_path,
        resume_filename
      ),
      job:jobs (
        id,
        title,
        slug,
        category,
        company:companies (
          id,
          name,
          slug
        )
      ),
      history:application_status_history (
        id,
        old_status,
        new_status,
        closure_outcome,
        changed_by,
        created_at
      ),
      notes:admin_application_notes (
        id,
        admin_id,
        note,
        created_at,
        updated_at
      )
    `
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function updateApplicationStatus(applicationId, status, closureOutcome) {
  if (status === 'Closed' && !closureOutcome) {
    throw new Error('Please select Selected or Not Selected when closing an application.')
  }

  const payload = {
    status,
    closure_outcome: status === 'Closed' ? closureOutcome : null,
  }

  const { data, error } = await supabase
    .from('applications')
    .update(payload)
    .eq('id', applicationId)
    .select('id, status, closure_outcome, updated_at')
    .single()

  if (error) throw error
  return data
}

export async function addAdminNote(applicationId, adminId, note) {
  const { data, error } = await supabase
    .from('admin_application_notes')
    .insert({
      application_id: applicationId,
      admin_id: adminId,
      note: note.trim(),
    })
    .select('id, admin_id, note, created_at, updated_at')
    .single()

  if (error) throw error
  return data
}

export async function updateAdminNote(noteId, note) {
  const { data, error } = await supabase
    .from('admin_application_notes')
    .update({ note: note.trim() })
    .eq('id', noteId)
    .select('id, admin_id, note, created_at, updated_at')
    .single()

  if (error) throw error
  return data
}

export async function deleteAdminNote(noteId) {
  const { error } = await supabase
    .from('admin_application_notes')
    .delete()
    .eq('id', noteId)

  if (error) throw error
}

// ============================================================
// CSV EXPORT
// ============================================================
function escapeCsv(val) {
  const str = val === null || val === undefined ? '' : String(val)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportApplicationsCsv(applications) {
  const headers = [
    'Application ID',
    'Candidate Name',
    'Candidate Email',
    'Country',
    'Experience (Years)',
    'Skills',
    'Company',
    'Job Title',
    'Status',
    'Closure Outcome',
    'Submitted At',
    'Candidate Note',
  ]

  const rows = applications.map((app) => [
    app.id,
    app.candidate?.full_name || '',
    app.candidate?.email || '',
    app.candidate?.country || '',
    app.candidate?.experience_years ?? '',
    (app.candidate?.skills || []).join('; '),
    app.job?.company?.name || '',
    app.job?.title || '',
    app.status,
    app.closure_outcome || '',
    app.created_at,
    app.candidate_note || '',
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute(
    'download',
    `remotebridge-applications-${new Date().toISOString().slice(0, 10)}.csv`
  )
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
