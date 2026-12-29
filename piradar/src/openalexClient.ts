import type { CandidatePI } from '../shared/types'
import {
  mapAuthorProfile,
  mapSearchResults,
  mapWorksSummary,
  oaUrl,
  shortOaId,
  type AuthorProfileRaw,
  type OaAuthor,
  type OaWork,
  type WorksSummary,
} from '../shared/openalex'

async function getJson<T>(url: string, timeoutMs = 10000): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`OpenAlex HTTP ${res.status}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export async function browserSearchAuthors(q: string, inst?: string): Promise<CandidatePI[]> {
  const url = oaUrl('/authors', { search: q, 'per-page': '12' })
  const data = await getJson<{ results?: OaAuthor[] }>(url)
  return mapSearchResults(data.results ?? [], inst)
}

export async function browserFetchProfile(authorId: string): Promise<AuthorProfileRaw> {
  const id = shortOaId(authorId)
  const url = oaUrl(`/authors/${encodeURIComponent(id)}`, {})
  const a = await getJson<OaAuthor>(url)
  return mapAuthorProfile(a)
}

export async function browserFetchWorks(authorId: string): Promise<WorksSummary> {
  const id = shortOaId(authorId)
  const curYear = Math.min(new Date().getUTCFullYear(), 2026)
  const startYear = curYear - 4

  const select = 'id,title,publication_year,cited_by_count,is_retracted,authorships,primary_location,doi'
  const worksUrl = oaUrl('/works', {
    filter: `author.id:${id},publication_year:${startYear}-${curYear}`,
    'per-page': '200',
    sort: 'publication_year:desc',
    select,
  })
  const retractedUrl = oaUrl('/works', {
    filter: `author.id:${id},is_retracted:true`,
    'per-page': '10',
    sort: 'publication_year:desc',
    select: 'id,title,publication_year,doi',
  })

  const [worksRes, retractedRes] = await Promise.all([
    getJson<{ meta?: { count?: number }; results?: OaWork[] }>(worksUrl),
    getJson<{ meta?: { count?: number }; results?: OaWork[] }>(retractedUrl).catch(() => ({
      meta: { count: 0 },
      results: [] as OaWork[],
    })),
  ])

  return mapWorksSummary(id, startYear, curYear, worksRes, retractedRes)
}
