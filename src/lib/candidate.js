import { supabase } from './supabase'

const MAX_RESUME_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_EXTENSIONS = ['pdf', 'docx']
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

export function validateResumeFile(file) {
  if (!file) return 'Please select a file to upload.'
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    return 'Only PDF and DOCX files are allowed.'
  }
  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return 'Invalid file type. Please upload a valid PDF or DOCX document.'
  }
  if (file.size > MAX_RESUME_BYTES) {
    return 'File size must be 5 MB or smaller.'
  }
  return ''
}

export async function updateCandidateProfile(userId, payload) {
  // Only include columns granted in column-level UPDATE policy
  const safePayload = {
    full_name: payload.full_name?.trim() || null,
    country: payload.country?.trim() || null,
    experience_years:
      payload.experience_years === '' || payload.experience_years === null
        ? null
        : Number(payload.experience_years),
    skills: Array.isArray(payload.skills) ? payload.skills : [],
    bio: payload.bio?.trim() || null,
    linkedin_url: payload.linkedin_url?.trim() || null,
    portfolio_url: payload.portfolio_url?.trim() || null,
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(safePayload)
    .eq('id', userId)
    .select(
      'id, role, full_name, email, country, experience_years, skills, bio, linkedin_url, portfolio_url, resume_path, resume_filename'
    )
    .single()

  if (error) throw error
  return data
}

export async function uploadCandidateResume(userId, file, previousResumePath) {
  const validationError = validateResumeFile(file)
  if (validationError) {
    throw new Error(validationError)
  }

  const ext = file.name.split('.').pop().toLowerCase()
  const uniqueId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2)
  const filePath = `${userId}/${Date.now()}_${uniqueId}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('resumes')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    })

  if (uploadError) throw uploadError

  const { data: updatedProfile, error: profileError } = await supabase
    .from('profiles')
    .update({
      resume_path: filePath,
      resume_filename: file.name,
    })
    .eq('id', userId)
    .select(
      'id, role, full_name, email, country, experience_years, skills, bio, linkedin_url, portfolio_url, resume_path, resume_filename'
    )
    .single()

  if (profileError) throw profileError

  // Best-effort cleanup of previous unreferenced resume; RLS blocks if referenced by an application snapshot
  if (previousResumePath && previousResumePath !== filePath) {
    await supabase.storage.from('resumes').remove([previousResumePath])
  }

  return updatedProfile
}

export async function getSignedResumeUrl(resumePath) {
  if (!resumePath) return null
  const { data, error } = await supabase.storage
    .from('resumes')
    .createSignedUrl(resumePath, 60)

  if (error) throw error
  return data?.signedUrl || null
}

export async function fetchSavedJobs(userId) {
  const { data, error } = await supabase
    .from('saved_jobs')
    .select(
      `
      id,
      created_at,
      job:jobs!inner (
        id,
        company_id,
        title,
        slug,
        category,
        experience_level,
        employment_type,
        countries,
        skills,
        salary_min,
        salary_max,
        salary_currency,
        created_at,
        is_active,
        company:companies!inner (
          id,
          name,
          slug,
          logo_path,
          headquarters,
          is_active
        )
      )
    `
    )
    .eq('candidate_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

export async function isJobSaved(userId, jobId) {
  const { data, error } = await supabase
    .from('saved_jobs')
    .select('id')
    .eq('candidate_id', userId)
    .eq('job_id', jobId)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

export async function toggleSaveJob(userId, jobId, currentlySaved) {
  if (currentlySaved) {
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('candidate_id', userId)
      .eq('job_id', jobId)
    if (error) throw error
    return false
  }

  const { error } = await supabase.from('saved_jobs').insert({
    candidate_id: userId,
    job_id: jobId,
  })
  if (error) throw error
  return true
}

export async function fetchApplicationForJob(userId, jobId) {
  const { data, error } = await supabase
    .from('applications')
    .select('id, status, closure_outcome, candidate_note, resume_path_snapshot, created_at')
    .eq('candidate_id', userId)
    .eq('job_id', jobId)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function submitExpressInterest({
  userId,
  jobId,
  candidateNote,
  resumePathSnapshot,
}) {
  const { data, error } = await supabase
    .from('applications')
    .insert({
      candidate_id: userId,
      job_id: jobId,
      candidate_note: candidateNote?.trim() || null,
      resume_path_snapshot: resumePathSnapshot || null,
    })
    .select('id, status, closure_outcome, candidate_note, resume_path_snapshot, created_at')
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already expressed interest in this role.')
    }
    throw error
  }
  return data
}

export async function fetchMyApplications(userId) {
  const { data, error } = await supabase
    .from('applications')
    .select(
      `
      id,
      status,
      closure_outcome,
      candidate_note,
      resume_path_snapshot,
      created_at,
      updated_at,
      job:jobs (
        id,
        title,
        slug,
        category,
        experience_level,
        employment_type,
        countries,
        company:companies (
          id,
          name,
          slug,
          logo_path
        )
      ),
      history:application_status_history (
        id,
        old_status,
        new_status,
        closure_outcome,
        created_at
      )
    `
    )
    .eq('candidate_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}
