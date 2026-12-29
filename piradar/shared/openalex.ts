import type { CandidatePI, RetractedPaper, VenueStat, YearStat } from './types'

export const MAILTO = 'piradar@thiago-tools.dev'

export interface OaInstitution {
  display_name?: string
  country_code?: string
}

export interface OaAuthor {
  id: string
  display_name: string
  display_name_alternatives?: string[]
  orcid?: string | null
  works_count?: number
  cited_by_count?: number
  summary_stats?: { h_index?: number; i10_index?: number }
  last_known_institutions?: OaInstitution[]
  affiliations?: { institution?: OaInstitution }[]
  topics?: { display_name?: string }[]
}

export interface OaWork {
  id: string
  title?: string
  publication_year?: number
  cited_by_count?: number
  is_retracted?: boolean
  doi?: string | null
  primary_location?: {
    source?: { display_name?: string; type?: string } | null
  } | null
  authorships?: {
    author_position?: string
    is_corresponding?: boolean
    author?: { id?: string; display_name?: string }
  }[]
}

export interface AuthorProfileRaw {
  id: string
  name: string
  alternatives: string[]
  institution: string
  countryCode: string
  orcid: string | null
  hIndex: number
  i10Index: number
  worksCount: number
  citedByCount: number
  topics: string[]
  openAlexUrl: string
}

export interface WorksSummary {
  windowYears: [number, number]
  total5y: number
  citations5y: number
  yearly: YearStat[]
  lastOrCorrespondingCount: number
  lastOrCorrespondingPct: number
  uniqueFirstAuthors5y: number
  topVenues: VenueStat[]
  retractedCount: number
  retractedPapers: RetractedPaper[]
}

export function shortOaId(raw: string): string {
  const m = raw.trim().match(/(A\d+)$/i)
  return m ? m[1].toUpperCase() : raw.trim()
}

export function oaUrl(path: string, params: Record<string, string>, apiKey?: string): string {
  const usp = new URLSearchParams(params)
  usp.set('mailto', MAILTO)
  if (apiKey && apiKey.trim()) {
    usp.set('api_key', apiKey.trim())
  }
  return `https://api.openalex.org${path}?${usp.toString()}`
}

function getInstitution(a: OaAuthor): { name: string; countryCode: string } {
  const first = a.last_known_institutions?.[0] ?? a.affiliations?.[0]?.institution
  return {
    name: first?.display_name ?? 'Unknown Institution',
    countryCode: (first?.country_code ?? '').toUpperCase(),
  }
}

export function mapSearchResults(raw: OaAuthor[], inst?: string): CandidatePI[] {
  const mapped: CandidatePI[] = raw.map((a) => {
    const { name: institution, countryCode } = getInstitution(a)
    const topics = (a.topics ?? [])
      .map((t) => t.display_name)
      .filter((x): x is string => Boolean(x))
      .slice(0, 3)
    return {
      id: shortOaId(a.id),
      name: a.display_name,
      institution,
      countryCode,
      hIndex: a.summary_stats?.h_index ?? 0,
      worksCount: a.works_count ?? 0,
      citedByCount: a.cited_by_count ?? 0,
      topics,
    }
  })

  if (inst && inst.trim()) {
    const kw = inst.trim().toLowerCase()
    const matched = mapped.filter((c) => c.institution.toLowerCase().includes(kw))
    const rest = mapped.filter((c) => !c.institution.toLowerCase().includes(kw))
    return [...matched, ...rest].slice(0, 8)
  }

  return mapped.slice(0, 8)
}

export function mapAuthorProfile(a: OaAuthor): AuthorProfileRaw {
  const id = shortOaId(a.id)
  const { name: institution, countryCode } = getInstitution(a)
  return {
    id,
    name: a.display_name,
    alternatives: a.display_name_alternatives ?? [],
    institution,
    countryCode,
    orcid: a.orcid ?? null,
    hIndex: a.summary_stats?.h_index ?? 0,
    i10Index: a.summary_stats?.i10_index ?? 0,
    worksCount: a.works_count ?? 0,
    citedByCount: a.cited_by_count ?? 0,
    topics: (a.topics ?? [])
      .map((t) => t.display_name)
      .filter((x): x is string => Boolean(x))
      .slice(0, 5),
    openAlexUrl: `https://openalex.org/${id}`,
  }
}

export function mapWorksSummary(
  authorId: string,
  startYear: number,
  curYear: number,
  worksRes: { meta?: { count?: number }; results?: OaWork[] },
  retractedRes: { meta?: { count?: number }; results?: OaWork[] }
): WorksSummary {
  const id = shortOaId(authorId)
  const works = worksRes.results ?? []
  const yearMap = new Map<number, { works: number; citations: number }>()
  for (let y = startYear; y <= curYear; y++) {
    yearMap.set(y, { works: 0, citations: 0 })
  }

  let citations5y = 0
  let lastOrCorrespondingCount = 0
  const firstAuthorSet = new Set<string>()
  const venueCounts = new Map<string, number>()

  for (const w of works) {
    const y = w.publication_year ?? 0
    const cites = w.cited_by_count ?? 0
    citations5y += cites
    const bucket = yearMap.get(y)
    if (bucket) {
      bucket.works += 1
      bucket.citations += cites
    }

    const venue = w.primary_location?.source?.display_name
    if (venue) {
      venueCounts.set(venue, (venueCounts.get(venue) ?? 0) + 1)
    }

    const authorships = w.authorships ?? []
    for (const au of authorships) {
      const auId = au.author?.id ? shortOaId(au.author.id) : ''
      if (auId === id) {
        if (au.author_position === 'last' || au.is_corresponding) {
          lastOrCorrespondingCount += 1
        }
      } else if (au.author_position === 'first') {
        const key = auId || (au.author?.display_name ?? '').toLowerCase().trim()
        if (key) firstAuthorSet.add(key)
      }
    }
  }

  const yearly: YearStat[] = []
  for (let y = startYear; y <= curYear; y++) {
    const b = yearMap.get(y)!
    yearly.push({ year: y, works: b.works, citations: b.citations })
  }

  const topVenues: VenueStat[] = Array.from(venueCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  const retractedPapers: RetractedPaper[] = (retractedRes.results ?? []).map((r) => ({
    id: r.id,
    title: r.title ?? 'Untitled retracted paper',
    year: r.publication_year ?? 0,
    url: r.doi ? (r.doi.startsWith('http') ? r.doi : `https://doi.org/${r.doi}`) : r.id,
  }))

  const totalSampled = works.length
  const total5y = worksRes.meta?.count ?? totalSampled
  const lastOrCorrespondingPct =
    totalSampled > 0 ? Math.round((lastOrCorrespondingCount / totalSampled) * 100) : 0

  return {
    windowYears: [startYear, curYear],
    total5y,
    citations5y,
    yearly,
    lastOrCorrespondingCount,
    lastOrCorrespondingPct,
    uniqueFirstAuthors5y: firstAuthorSet.size,
    topVenues,
    retractedCount: retractedRes.meta?.count ?? retractedPapers.length,
    retractedPapers,
  }
}
