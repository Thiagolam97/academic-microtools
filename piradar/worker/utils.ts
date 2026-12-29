export const MAILTO = 'piradar@thiago-tools.dev'
export const UA = `PIRadar/1.0 (mailto:${MAILTO})`

export async function fetchJson<T>(url: string, init?: RequestInit, timeoutMs = 8500): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
    })
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export interface ParsedName {
  first: string
  last: string
  full: string
  altPair?: { first: string; last: string }
}

/**
 * Extracts first & last name from OpenAlex display_name and alternatives.
 * Handles middle initials ("Jennifer A. Doudna") and surname-first ("Li Fei-Fei").
 */
export function parsePiName(displayName: string, alternatives: string[] = []): ParsedName {
  const clean = (s: string) =>
    s
      .replace(/,/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

  const tokens = clean(displayName).split(' ').filter(Boolean)
  if (tokens.length === 1) {
    return { first: tokens[0], last: tokens[0], full: tokens[0] }
  }

  let first = tokens[0]
  let last = tokens[tokens.length - 1]

  // Detect surname-first (e.g. "Li Fei-Fei" when alternative has "Fei-Fei Li")
  const swappedFull = `${last} ${first}`.toLowerCase()
  const hasSwappedAlt = alternatives.some((a) => clean(a).toLowerCase() === swappedFull)
  if (tokens.length === 2 && hasSwappedAlt && last.includes('-')) {
    const tmp = first
    first = last
    last = tmp
  }

  const altPair =
    tokens.length === 2 && first !== last
      ? { first: last, last: first }
      : undefined

  return { first, last, full: `${first} ${last}`, altPair }
}

const STOP_WORDS = new Set([
  'university',
  'of',
  'the',
  'at',
  'in',
  'and',
  'for',
  'institute',
  'college',
  'school',
  'center',
  'centre',
  'medical',
  'health',
  'science',
  'sciences',
  'technology',
  'state',
  'national',
  'system',
  'california',
  'new',
])

export function extractInstKeywords(inst: string): string[] {
  if (!inst) return []
  const cleaned = inst.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
  const words = cleaned.split(/\s+/).filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  return Array.from(new Set(words))
}

export function orgMatchesInstitution(orgName: string, institution: string): boolean {
  if (!institution || !orgName) return true
  const org = orgName.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
  const instLower = institution.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
  if (org.includes(instLower) || instLower.includes(org)) return true
  const keys = extractInstKeywords(institution)
  if (keys.length === 0) return true
  return keys.some((k) => org.includes(k))
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function monthsBetween(fromIso: string, toIso: string): number {
  const a = new Date(fromIso)
  const b = new Date(toIso)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24 * 30.4375))
}
