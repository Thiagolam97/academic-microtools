import type { GrantItem } from '../shared/types'
import { fetchJson, orgMatchesInstitution, parsePiName, todayIso } from './utils'

interface NihProject {
  appl_id?: number
  core_project_num?: string
  project_num?: string
  project_title?: string
  award_amount?: number | null
  project_start_date?: string | null
  project_end_date?: string | null
  is_active?: boolean
  organization?: { org_name?: string }
  project_detail_url?: string | null
}

function isoDate(s?: string | null): string {
  if (!s) return ''
  return s.slice(0, 10)
}

export async function fetchNihGrants(
  displayName: string,
  alternatives: string[],
  institution: string
): Promise<GrantItem[]> {
  const parsed = parsePiName(displayName, alternatives)
  const curYear = Math.min(new Date().getUTCFullYear(), 2026)
  const fiscalYears = Array.from({ length: 8 }, (_, i) => curYear - 7 + i)

  const piNames: { first_name: string; last_name: string }[] = [
    { first_name: parsed.first, last_name: parsed.last },
  ]
  if (parsed.altPair) {
    piNames.push({ first_name: parsed.altPair.first, last_name: parsed.altPair.last })
  }

  const body = {
    criteria: {
      pi_names: piNames,
      fiscal_years: fiscalYears,
    },
    offset: 0,
    limit: 50,
    sort_field: 'project_end_date',
    sort_order: 'desc',
  }

  const data = await fetchJson<{ results?: NihProject[] }>(
    'https://api.reporter.nih.gov/v2/projects/search',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    8500
  )

  const all = data.results ?? []
  if (all.length === 0) return []

  // Prefer projects matching the PI's institution to avoid homonyms.
  // If institution-matching projects exist, keep those (and affiliated institutes only when rare name).
  const matched = institution
    ? all.filter((p) => orgMatchesInstitution(p.organization?.org_name ?? '', institution))
    : all
  const rows = matched.length > 0 ? matched : institution ? [] : all

  const today = todayIso()
  // Deduplicate by core_project_num, keeping the latest/active record
  const byCore = new Map<string, GrantItem>()

  for (const p of rows) {
    const core = p.core_project_num || p.project_num || String(p.appl_id ?? '')
    if (!core) continue
    const start = isoDate(p.project_start_date)
    const end = isoDate(p.project_end_date)
    const active = Boolean(p.is_active) || (Boolean(end) && end >= today)
    const amt = typeof p.award_amount === 'number' && p.award_amount > 0 ? p.award_amount : 0
    const url =
      p.project_detail_url ||
      (p.appl_id ? `https://reporter.nih.gov/project-details/${p.appl_id}` : 'https://reporter.nih.gov/')

    const prev = byCore.get(core)
    if (!prev) {
      byCore.set(core, {
        id: `nih-${core}`,
        source: 'NIH',
        projectNum: p.project_num || core,
        title: p.project_title || 'Untitled NIH Project',
        amount: amt,
        startDate: start,
        endDate: end,
        isActive: active,
        organization: p.organization?.org_name ?? '',
        url,
      })
    } else {
      // Keep the longest end date, active status if any record is active, and latest non-zero amount
      if (end > prev.endDate) prev.endDate = end
      if (start && (!prev.startDate || start < prev.startDate)) prev.startDate = start
      if (active) prev.isActive = true
      if (prev.amount === 0 && amt > 0) prev.amount = amt
    }
  }

  return Array.from(byCore.values()).sort((a, b) => (b.endDate || '').localeCompare(a.endDate || ''))
}
