import { FormEvent, useEffect, useState } from 'react'
import type { CandidatePI, PIReport } from '../shared/types'
import { buildHealthSignals } from '../shared/signals'
import { browserFetchProfile, browserFetchWorks, browserSearchAuthors } from './openalexClient'
import { detectLang, tr, type Lang } from './i18n'
import { ReportView } from './components/ReportView'
import { CompareView } from './components/CompareView'

const FEATURED_PIS = [
  { id: 'A5067184382', name: 'Jennifer Doudna', inst: 'UC Berkeley', tag: 'CRISPR · NIH' },
  { id: 'A5053192926', name: 'David Baker', inst: 'Univ. of Washington', tag: 'Protein Design · NIH' },
  { id: 'A5100450462', name: 'Fei-Fei Li', inst: 'Stanford University', tag: 'AI / Vision · NSF' },
]

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang)
  const [query, setQuery] = useState('')
  const [inst, setInst] = useState('')
  const [candidates, setCandidates] = useState<CandidatePI[]>([])
  const [searched, setSearched] = useState(false)
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [loadingReport, setLoadingReport] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState<PIReport | null>(null)
  const [compareList, setCompareList] = useState<PIReport[]>([])
  const [view, setView] = useState<'report' | 'compare'>('report')

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])

  const loadReport = async (authorId: string) => {
    setError('')
    setLoadingReport(true)
    setView('report')
    try {
      const res = await fetch(`/api/pi-report?id=${encodeURIComponent(authorId)}`)
      let data: PIReport | null = null

      if (res.ok) {
        data = (await res.json()) as PIReport
      } else {
        // Fallback when Worker's OpenAlex profile call was rate-limited (429):
        // fetch profile directly in browser, then ask Worker for NIH/NSF grants using hints.
        const bProfile = await browserFetchProfile(authorId)
        const qs = new URLSearchParams({
          id: bProfile.id,
          name: bProfile.name,
          inst: bProfile.institution,
          country: bProfile.countryCode,
        })
        const r2 = await fetch(`/api/pi-report?${qs.toString()}`)
        if (!r2.ok) {
          const errBody = (await r2.json().catch(() => ({}))) as { error?: string }
          throw new Error(errBody.error || `HTTP ${r2.status}`)
        }
        data = (await r2.json()) as PIReport
        data = {
          ...data,
          profile: {
            id: bProfile.id,
            name: bProfile.name,
            institution: bProfile.institution,
            countryCode: bProfile.countryCode,
            orcid: bProfile.orcid,
            hIndex: bProfile.hIndex,
            i10Index: bProfile.i10Index,
            worksCount: bProfile.worksCount,
            citedByCount: bProfile.citedByCount,
            topics: bProfile.topics,
            openAlexUrl: bProfile.openAlexUrl,
          },
        }
      }

      // If Worker's OpenAlex works call was rate-limited (429), fill works directly from browser!
      if (data && !data.sources.openalex.ok) {
        try {
          const works = await browserFetchWorks(authorId)
          const activeGrants = data.funding.grants.filter((g) => g.isActive)
          data = {
            ...data,
            publications: works,
            sources: {
              ...data.sources,
              openalex: { ok: true, count: works.total5y },
            },
            signals: buildHealthSignals({
              isUsInstitution: data.funding.isUsInstitution,
              activeGrants,
              activeTotalUsd: data.funding.activeTotalUsd,
              latestEndDate: data.funding.latestEndDate,
              runwayMonths: data.funding.runwayMonths,
              works,
            }),
          }
        } catch {
          // Keep Worker's partial report gracefully if browser OpenAlex also fails
        }
      }

      setReport(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PI report')
    } finally {
      setLoadingReport(false)
    }
  }

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    if (query.trim().length < 2) return
    setError('')
    setSearched(true)
    setLoadingSearch(true)
    setCandidates([])
    setView('report')
    try {
      const params = new URLSearchParams({ q: query.trim() })
      if (inst.trim()) params.set('inst', inst.trim())
      const res = await fetch(`/api/search-pi?${params.toString()}`)
      let list: CandidatePI[]
      if (res.ok) {
        const data = (await res.json()) as { candidates?: CandidatePI[] }
        list = data.candidates ?? []
      } else {
        // Fallback to direct browser OpenAlex search when Worker IP hits 429
        list = await browserSearchAuthors(query.trim(), inst.trim() || undefined)
      }
      setCandidates(list)
      if (list.length === 1) {
        void loadReport(list[0].id)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setLoadingSearch(false)
    }
  }

  const toggleCompare = (rep: PIReport) => {
    setCompareList((prev) => {
      if (prev.some((x) => x.profile.id === rep.profile.id)) {
        return prev.filter((x) => x.profile.id !== rep.profile.id)
      }
      if (prev.length >= 2) return prev
      return [...prev, rep]
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <header className="sticky top-0 z-20 border-b border-radar-800/40 bg-radar-900 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5">
          <button
            className="flex items-center gap-2.5 text-left"
            onClick={() => setView('report')}
          >
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-base font-extrabold tracking-tight sm:text-lg">{tr(lang, 'brand')}</div>
              <div className="hidden text-xs text-slate-300 sm:block">{tr(lang, 'tagline')}</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              className={`btn !text-xs sm:!text-sm ${
                view === 'compare'
                  ? '!border-emerald-400 !bg-emerald-500 !text-white'
                  : '!border-white/25 !bg-white/10 !text-white hover:!bg-white/20'
              }`}
              onClick={() => setView(view === 'compare' ? 'report' : 'compare')}
            >
              ⚔️ {view === 'compare' ? tr(lang, 'backToReport') : tr(lang, 'compareTab')}
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs font-bold">
                {compareList.length}/2
              </span>
            </button>
            <button
              className="btn !border-white/25 !bg-transparent !text-xs !text-white hover:!bg-white/10 sm:!text-sm"
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            >
              🌐 {tr(lang, 'langSwitch')}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Search Hero */}
        <section className="card border-radar-100 bg-gradient-to-b from-white to-radar-50/40">
          <h1 className="text-xl font-extrabold tracking-tight text-radar-900 sm:text-2xl">
            {tr(lang, 'heroTitle')}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">{tr(lang, 'heroSub')}</p>

          <form onSubmit={handleSearch} className="mt-4 grid gap-2.5 sm:grid-cols-[1fr_240px_auto]">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr(lang, 'namePlaceholder')}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-radar-500 focus:outline-none focus:ring-2 focus:ring-radar-500/20"
            />
            <input
              type="text"
              value={inst}
              onChange={(e) => setInst(e.target.value)}
              placeholder={tr(lang, 'instPlaceholder')}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-radar-500 focus:outline-none focus:ring-2 focus:ring-radar-500/20"
            />
            <button type="submit" disabled={loadingSearch || query.trim().length < 2} className="btn btn-primary !py-2.5 !px-5">
              🔍 {loadingSearch ? tr(lang, 'searching') : tr(lang, 'searchBtn')}
            </button>
          </form>

          {/* Featured PIs */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">{tr(lang, 'quickTry')}</span>
            {FEATURED_PIS.map((fp) => (
              <button
                key={fp.id}
                type="button"
                disabled={loadingReport}
                onClick={() => {
                  setQuery(fp.name)
                  setInst(fp.inst)
                  setCandidates([])
                  setSearched(false)
                  void loadReport(fp.id)
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-radar-200 bg-white px-3 py-1 text-xs font-semibold text-radar-800 shadow-sm transition hover:border-radar-500 hover:bg-radar-50"
              >
                <span>{fp.name}</span>
                <span className="font-normal text-slate-400">· {fp.inst}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Error banner */}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            ⚠️ {error}
          </div>
        )}

        {/* Candidate Picker */}
        {view === 'report' && searched && !loadingSearch && candidates.length > 0 && (
          <section className="card">
            <h2 className="mb-3 text-sm font-bold text-radar-800">{tr(lang, 'pickCandidate')}</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {candidates.map((c) => {
                const selected = report?.profile.id === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => void loadReport(c.id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-radar-600 bg-radar-50/70 ring-1 ring-radar-500'
                        : 'border-slate-200 bg-white hover:border-radar-400 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{c.name}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-radar-700">
                        h={c.hIndex}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600">
                      {c.institution} {c.countryCode ? `(${c.countryCode})` : ''}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{c.worksCount.toLocaleString()} {tr(lang, 'works')}</span>
                      <span>·</span>
                      <span>{c.citedByCount.toLocaleString()} {tr(lang, 'citations')}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {view === 'report' && searched && !loadingSearch && candidates.length === 0 && !error && (
          <div className="card text-center text-sm text-slate-500">{tr(lang, 'noCandidate')}</div>
        )}

        {/* Loading Report Skeleton */}
        {loadingReport && (
          <div className="card flex items-center justify-center gap-3 py-14 text-sm font-medium text-radar-700">
            <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-radar-600 border-t-transparent" />
            {tr(lang, 'loadingReport')}
          </div>
        )}

        {/* Main Content: Report or Compare */}
        {!loadingReport && view === 'compare' && (
          <CompareView
            items={compareList}
            lang={lang}
            onRemove={(id) => setCompareList((p) => p.filter((x) => x.profile.id !== id))}
            onOpen={(rep) => {
              setReport(rep)
              setView('report')
            }}
          />
        )}

        {!loadingReport && view === 'report' && report && (
          <ReportView
            report={report}
            lang={lang}
            inCompare={compareList.some((x) => x.profile.id === report.profile.id)}
            compareFull={compareList.length >= 2}
            onToggleCompare={toggleCompare}
          />
        )}
      </main>
    </div>
  )
}
