import { supabase } from './supabase'

export function getCompanyLogoUrl(logoPath) {
  if (!logoPath) return null
  const { data } = supabase.storage.from('company-logos').getPublicUrl(logoPath)
  return data?.publicUrl || null
}

export function formatSalaryRange(salaryMin, salaryMax, currency = 'USD') {
  const hasMin = typeof salaryMin === 'number' && salaryMin > 0
  const hasMax = typeof salaryMax === 'number' && salaryMax > 0
  if (!hasMin && !hasMax) return null

  const fmt = (val) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(val)

  if (hasMin && hasMax) {
    return `${fmt(salaryMin)} – ${fmt(salaryMax)} ${currency}`
  }
  if (hasMin) {
    return `From ${fmt(salaryMin)} ${currency}`
  }
  return `Up to ${fmt(salaryMax)} ${currency}`
}

export function formatPostedDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays <= 0) return 'Today'
  if (diffDays === 1) return '1d ago'
  if (diffDays < 30) return `${diffDays}d ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export async function fetchActiveCompanies() {
  const [companiesRes, jobsRes] = await Promise.all([
    supabase
      .from('companies')
      .select(
        'id, name, slug, tagline, description, website_url, headquarters, logo_path, is_featured, created_at'
      )
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('name', { ascending: true }),
    supabase
      .from('jobs')
      .select('id, company_id')
      .eq('is_active', true),
  ])

  if (companiesRes.error) {
    throw companiesRes.error
  }

  const counts = {}
  if (!jobsRes.error && jobsRes.data) {
    for (const job of jobsRes.data) {
      counts[job.company_id] = (counts[job.company_id] || 0) + 1
    }
  }

  return (companiesRes.data || []).map((company) => ({
    ...company,
    open_jobs_count: counts[company.id] || 0,
  }))
}

export async function fetchCompanyBySlug(slug) {
  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select(
      'id, name, slug, tagline, description, website_url, headquarters, logo_path, is_featured, created_at'
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle()

  if (companyError) throw companyError
  if (!company) return null

  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select(
      'id, company_id, title, slug, category, experience_level, employment_type, countries, skills, salary_min, salary_max, salary_currency, description, requirements, created_at'
    )
    .eq('company_id', company.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (jobsError) throw jobsError

  const enrichedJobs = (jobs || []).map((job) => ({
    ...job,
    company: {
      id: company.id,
      name: company.name,
      slug: company.slug,
      logo_path: company.logo_path,
      headquarters: company.headquarters,
    },
  }))

  return { company, jobs: enrichedJobs }
}

export async function fetchActiveJobs({ limit } = {}) {
  let query = supabase
    .from('jobs')
    .select(
      `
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
      description,
      requirements,
      created_at,
      company:companies!inner (
        id,
        name,
        slug,
        logo_path,
        headquarters,
        is_active
      )
    `
    )
    .eq('is_active', true)
    .eq('company.is_active', true)
    .order('created_at', { ascending: false })

  if (limit) {
    query = query.limit(limit)
  }

  const { data, error } = await query
  if (error) throw error
  return data || []
}

export async function fetchJobBySlug(slug) {
  const { data, error } = await supabase
    .from('jobs')
    .select(
      `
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
      description,
      requirements,
      created_at,
      company:companies!inner (
        id,
        name,
        slug,
        tagline,
        website_url,
        headquarters,
        logo_path,
        is_active
      )
    `
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .eq('company.is_active', true)
    .maybeSingle()

  if (error) throw error
  return data
}
