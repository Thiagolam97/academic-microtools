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
import { fetchJson } from './utils'

export { shortOaId, type AuthorProfileRaw, type WorksSummary }

export async function searchAuthors(
  q: string,
  inst?: string,
  apiKey?: string
): Promise<CandidatePI[]> {
  const url = oaUrl('/authors', { search: q, 'per-page': '12' }, apiKey)
  const data = await fetchJson<{ results?: OaAuthor[] }>(url)
  return mapSearchResults(data.results ?? [], inst)
}

export async function fetchAuthorProfile(
  authorId: string,
  apiKey?: string
): Promise<AuthorProfileRaw> {
  const id = shortOaId(authorId)
  const url = oaUrl(`/authors/${encodeURIComponent(id)}`, {}, apiKey)
  const a = await fetchJson<OaAuthor>(url)
  return mapAuthorProfile(a)
}

export async function fetchAuthorWorks(
  authorId: string,
  apiKey?: string
): Promise<WorksSummary> {
  const id = shortOaId(authorId)
  const curYear = Math.min(new Date().getUTCFullYear(), 2026)
  const startYear = curYear - 4

  const select = 'id,title,publication_year,cited_by_count,is_retracted,authorships,primary_location,doi'
  const worksUrl = oaUrl(
    '/works',
    {
      filter: `author.id:${id},publication_year:${startYear}-${curYear}`,
      'per-page': '200',
      sort: 'publication_year:desc',
      select,
    },
    apiKey
  )
  const retractedUrl = oaUrl(
    '/works',
    {
      filter: `author.id:${id},is_retracted:true`,
      'per-page': '10',
      sort: 'publication_year:desc',
      select: 'id,title,publication_year,doi',
    },
    apiKey
  )

  const [worksRes, retractedRes] = await Promise.all([
    fetchJson<{ meta?: { count?: number }; results?: OaWork[] }>(worksUrl),
    fetchJson<{ meta?: { count?: number }; results?: OaWork[] }>(retractedUrl).catch(() => ({
      meta: { count: 0 },
      results: [] as OaWork[],
    })),
  ])

  return mapWorksSummary(id, startYear, curYear, worksRes, retractedRes)
}
