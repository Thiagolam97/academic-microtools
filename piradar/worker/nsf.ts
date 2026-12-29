import type { GrantItem } from '../shared/types'
import { extractInstKeywords, fetchJson, orgMatchesInstitution, parsePiName, todayIso } from './utils'

interface NsfAward {
  id?: string
  title?: string
  fundsObligatedAmt?: string | number
  estimatedTotalAmt?: string | number
  startDate?: string
  expDate?: string
  awardeeName?: string
  piFirstName?: string
  piLastName?: string
  activeAwd?: string | boolean
}

function parseNsfDate(s?: string): string {
  if (!s) return ''
  // MM/DD/YYYY -> YYYY-MM-DD
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return s.slice(0, 10)
  return `${m[3]}-${m[1]}-${m[2]}`
}

export async function fetchNsfGrants(
  displayName: string,
  alternatives: string[],
  institution: string
): Promise<GrantItem[]> {
  const parsed = parsePiName(displayName, alternatives)
  const instKeys = extractInstKeywords(institution)
  const awardeeHint = instKeys[0] ?? ''

  const params = new URLSearchParams({
    pdPIName: parsed.full,
    printFields:
      'id,title,fundsObligatedAmt,estimatedTotalAmt,startDate,expDate,awardeeName,piFirstName,piLastName,activeAwd',
    rpp: '25',
  })
  if (awardeeHint) {
    params.set('awardeeName', awardeeHint)
  }

  const url = `https://api.nsf.gov/services/v1/awards.json?${params.toString()}`
  const data = await fetchJson<{ response?: { award?: NsfAward[] } }>(url, undefined, 8500)
  const awards = data.response?.award ?? []
  if (awards.length === 0) return []

  const today = todayIso()
  const cutoffYear = Math.min(new Date().getUTCFullYear(), 2026) - 8
  const targetLast = parsed.last.toLowerCase()
  const targetFirstPrefix = parsed.first.toLowerCase().slice(0, 3)

  const filtered = awards.filter((a) => {
    const aLast = (a.piLastName ?? '').toLowerCase()
    const aFirst = (a.piFirstName ?? '').toLowerCase()
    if (aLast && aLast !== targetLast) return false
    if (aFirst && targetFirstPrefix && !aFirst.startsWith(targetFirstPrefix)) return false
    if (institution && a.awardeeName && !orgMatchesInstitution(a.awardeeName, institution)) {
      return false
    }
    const end = parseNsfDate(a.expDate)
    const endYear = end ? Number(end.slice(0, 4)) : 0
    return endYear === 0 || endYear >= cutoffYear
  })

  return filtered
    .map((a): GrantItem => {
      const id = String(a.id ?? '')
      const startDate = parseNsfDate(a.startDate)
      const endDate = parseNsfDate(a.expDate)
      const rawAmt = Number(a.fundsObligatedAmt ?? a.estimatedTotalAmt ?? 0)
      const isActive =
        a.activeAwd === true ||
        a.activeAwd === 'true' ||
        (Boolean(endDate) && endDate >= today)
      return {
        id: `nsf-${id}`,
        source: 'NSF',
        projectNum: `NSF-${id}`,
        title: a.title || 'Untitled NSF Award',
        amount: Number.isFinite(rawAmt) ? rawAmt : 0,
        startDate,
        endDate,
        isActive,
        organization: a.awardeeName ?? '',
        url: id ? `https://www.nsf.gov/awardsearch/showAward?AWD_ID=${id}` : 'https://www.nsf.gov/awardsearch/',
      }
    })
    .sort((a, b) => (b.endDate || '').localeCompare(a.endDate || ''))
}
