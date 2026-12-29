import type { GrantItem, PIReport, SourceStatus } from '../shared/types'
import { buildHealthSignals } from '../shared/signals'
import {
  fetchAuthorProfile,
  fetchAuthorWorks,
  searchAuthors,
  shortOaId,
  type AuthorProfileRaw,
} from './openalex'
import { fetchNihGrants } from './nih'
import { fetchNsfGrants } from './nsf'
import { monthsBetween, todayIso } from './utils'

interface Env {
  ASSETS: Fetcher
  OPENALEX_API_KEY?: string
}

function jsonResponse(data: unknown, status = 200, maxAge = 0): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  }
  if (maxAge > 0) {
    headers['Cache-Control'] = `public, max-age=${maxAge}`
  }
  return new Response(JSON.stringify(data), { status, headers })
}

async function handleSearchPi(url: URL, env: Env): Promise<Response> {
  const q = (url.searchParams.get('q') ?? '').trim()
  const inst = (url.searchParams.get('inst') ?? '').trim()
  if (q.length < 2) {
    return jsonResponse({ error: 'Query parameter q must be at least 2 characters' }, 400)
  }
  try {
    const candidates = await searchAuthors(q, inst || undefined, env.OPENALEX_API_KEY)
    return jsonResponse({ query: q, inst, candidates }, 200, 600)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OpenAlex search failed'
    return jsonResponse({ error: message }, 502)
  }
}

async function handlePiReport(url: URL, env: Env): Promise<{ response: Response; cacheable: boolean }> {
  const rawId = (url.searchParams.get('id') ?? '').trim()
  if (!rawId) {
    return { response: jsonResponse({ error: 'Missing required parameter: id' }, 400), cacheable: false }
  }
  const authorId = shortOaId(rawId)
  if (!/^A\d+$/.test(authorId)) {
    return {
      response: jsonResponse({ error: 'Invalid OpenAlex author ID format (expected A...)' }, 400),
      cacheable: false,
    }
  }

  // Optional fallback profile hints sent by browser if OpenAlex profile endpoint was 429'd
  const hintName = (url.searchParams.get('name') ?? '').trim()
  const hintInst = (url.searchParams.get('inst') ?? '').trim()
  const hintCountry = (url.searchParams.get('country') ?? '').trim().toUpperCase()

  let profile: AuthorProfileRaw
  try {
    profile = await fetchAuthorProfile(authorId, env.OPENALEX_API_KEY)
  } catch (err) {
    if (hintName) {
      profile = {
        id: authorId,
        name: hintName,
        alternatives: [],
        institution: hintInst || 'Unknown Institution',
        countryCode: hintCountry,
        orcid: null,
        hIndex: 0,
        i10Index: 0,
        worksCount: 0,
        citedByCount: 0,
        topics: [],
        openAlexUrl: `https://openalex.org/${authorId}`,
      }
    } else {
      const message = err instanceof Error ? err.message : 'Failed to fetch author profile'
      return { response: jsonResponse({ error: message }, 502), cacheable: false }
    }
  }

  const [worksRes, nihRes, nsfRes] = await Promise.allSettled([
    fetchAuthorWorks(authorId, env.OPENALEX_API_KEY),
    fetchNihGrants(profile.name, profile.alternatives, profile.institution),
    fetchNsfGrants(profile.name, profile.alternatives, profile.institution),
  ])

  const openalexStatus: SourceStatus =
    worksRes.status === 'fulfilled'
      ? { ok: true, count: worksRes.value.total5y }
      : {
          ok: false,
          count: 0,
          error: worksRes.reason instanceof Error ? worksRes.reason.message : 'OpenAlex works error',
        }

  const nihStatus: SourceStatus =
    nihRes.status === 'fulfilled'
      ? { ok: true, count: nihRes.value.length }
      : {
          ok: false,
          count: 0,
          error: nihRes.reason instanceof Error ? nihRes.reason.message : 'NIH RePORTER error',
        }

  const nsfStatus: SourceStatus =
    nsfRes.status === 'fulfilled'
      ? { ok: true, count: nsfRes.value.length }
      : {
          ok: false,
          count: 0,
          error: nsfRes.reason instanceof Error ? nsfRes.reason.message : 'NSF API error',
        }

  const curYear = Math.min(new Date().getUTCFullYear(), 2026)
  const fallbackWorks = {
    windowYears: [curYear - 4, curYear] as [number, number],
    total5y: 0,
    citations5y: 0,
    yearly: Array.from({ length: 5 }, (_, i) => ({ year: curYear - 4 + i, works: 0, citations: 0 })),
    lastOrCorrespondingCount: 0,
    lastOrCorrespondingPct: 0,
    uniqueFirstAuthors5y: 0,
    topVenues: [],
    retractedCount: 0,
    retractedPapers: [],
  }

  const works = worksRes.status === 'fulfilled' ? worksRes.value : fallbackWorks
  const nihGrants: GrantItem[] = nihRes.status === 'fulfilled' ? nihRes.value : []
  const nsfGrants: GrantItem[] = nsfRes.status === 'fulfilled' ? nsfRes.value : []

  const allGrants = [...nihGrants, ...nsfGrants].sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1
    return (b.endDate || '').localeCompare(a.endDate || '')
  })

  const activeGrants = allGrants.filter((g) => g.isActive)
  const activeTotalUsd = activeGrants.reduce((sum, g) => sum + g.amount, 0)
  const endDates = activeGrants
    .map((g) => g.endDate)
    .filter(Boolean)
    .sort()
  const latestEndDate = endDates.length > 0 ? endDates[endDates.length - 1] : null
  const runwayMonths = latestEndDate ? Math.max(0, monthsBetween(todayIso(), latestEndDate)) : null
  const isUsInstitution = profile.countryCode === 'US'

  const signals = buildHealthSignals({
    isUsInstitution,
    activeGrants,
    activeTotalUsd,
    latestEndDate,
    runwayMonths,
    works,
  })

  const report: PIReport = {
    generatedAt: new Date().toISOString(),
    profile: {
      id: profile.id,
      name: profile.name,
      institution: profile.institution,
      countryCode: profile.countryCode,
      orcid: profile.orcid,
      hIndex: profile.hIndex,
      i10Index: profile.i10Index,
      worksCount: profile.worksCount,
      citedByCount: profile.citedByCount,
      topics: profile.topics,
      openAlexUrl: profile.openAlexUrl,
    },
    publications: works,
    funding: {
      activeGrantCount: activeGrants.length,
      activeTotalUsd,
      totalGrantsFound: allGrants.length,
      latestEndDate,
      runwayMonths,
      grants: allGrants.slice(0, 30),
      isUsInstitution,
    },
    signals,
    sources: {
      openalex: openalexStatus,
      nih: nihStatus,
      nsf: nsfStatus,
    },
  }

  // Only long-cache full responses where OpenAlex succeeded
  const cacheable = openalexStatus.ok
  return {
    response: jsonResponse(report, 200, cacheable ? 3600 : 0),
    cacheable,
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'OPTIONS' && url.pathname.startsWith('/api/')) {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })
    }

    if (url.pathname === '/api/search-pi') {
      const cfCache = (caches as unknown as { default?: Cache }).default
      const cacheKey = new Request(url.toString(), { method: 'GET' })
      const cached = cfCache ? await cfCache.match(cacheKey) : undefined
      if (cached) return cached

      const response = await handleSearchPi(url, env)
      if (response.status === 200 && cfCache) {
        ctx.waitUntil(cfCache.put(cacheKey, response.clone()))
      }
      return response
    }

    if (url.pathname === '/api/pi-report') {
      const cfCache = (caches as unknown as { default?: Cache }).default
      const cacheKey = new Request(url.toString(), { method: 'GET' })
      const cached = cfCache ? await cfCache.match(cacheKey) : undefined
      if (cached) return cached

      const { response, cacheable } = await handlePiReport(url, env)
      if (cacheable && response.status === 200 && cfCache) {
        ctx.waitUntil(cfCache.put(cacheKey, response.clone()))
      }
      return response
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Not found' }, 404)
    }

    return env.ASSETS.fetch(request)
  },
}
