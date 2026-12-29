import type { PIReport } from '../../shared/types'
import { fmtUsd, tr, type Lang } from '../i18n'
import { exportReportCardPng } from '../exportCard'
import { TrendChart } from './TrendChart'

interface Props {
  report: PIReport
  lang: Lang
  inCompare: boolean
  compareFull: boolean
  onToggleCompare: (report: PIReport) => void
}

export function ReportView({ report, lang, inCompare, compareFull, onToggleCompare }: Props) {
  const { profile, publications, funding, signals, sources } = report
  const zh = lang === 'zh'

  const signalStyle = {
    green: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
    yellow: 'border-amber-200 bg-amber-50/70 text-amber-950',
    red: 'border-rose-200 bg-rose-50/80 text-rose-950',
  }
  const signalIcon = { green: '🟢', yellow: '🟡', red: '🔴' }

  return (
    <div className="space-y-5">
      {/* Header Banner Card */}
      <section className="overflow-hidden rounded-2xl border border-radar-800/20 bg-gradient-to-br from-radar-900 via-radar-800 to-radar-700 p-6 text-white shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{profile.name}</h2>
              {profile.countryCode && (
                <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold">
                  {profile.countryCode}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-200 sm:text-base">{profile.institution}</p>
            {profile.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {profile.topics.slice(0, 4).map((topic) => (
                  <span key={topic} className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-200">
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className="btn !border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
              disabled={!inCompare && compareFull}
              title={!inCompare && compareFull ? tr(lang, 'compareFull') : undefined}
              onClick={() => onToggleCompare(report)}
            >
              {inCompare ? `✓ ${tr(lang, 'inCompare')}` : `⚔️ ${tr(lang, 'addToCompare')}`}
            </button>
            <button
              className="btn !border-emerald-400/50 !bg-emerald-500 !text-white hover:!bg-emerald-600"
              onClick={() => exportReportCardPng(report, lang)}
            >
              📥 {tr(lang, 'exportPng')}
            </button>
          </div>
        </div>
      </section>

      {/* Top 5 KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr(lang, 'hIndex')}</div>
          <div className="mt-1.5 text-3xl font-extrabold text-radar-700">{profile.hIndex}</div>
          <div className="mt-1 text-xs text-slate-500">
            {profile.worksCount.toLocaleString()} {tr(lang, 'works')}
          </div>
        </div>

        <div className="card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr(lang, 'activeFunding')}</div>
          <div className={`mt-1.5 text-3xl font-extrabold ${funding.activeGrantCount > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
            {fmtUsd(funding.activeTotalUsd)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {funding.activeGrantCount > 0
              ? `${funding.activeGrantCount} ${tr(lang, 'activeGrantsSub')}`
              : funding.isUsInstitution
                ? tr(lang, 'noActiveGrants')
                : tr(lang, 'nonUsShort')}
          </div>
        </div>

        <div className="card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr(lang, 'fundingRunway')}</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {funding.latestEndDate ? funding.latestEndDate.slice(0, 7) : 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {funding.runwayMonths !== null
              ? `${funding.runwayMonths} ${tr(lang, 'monthsLeft')}`
              : '—'}
          </div>
        </div>

        <div className="card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr(lang, 'uniqueFirstAuthors')}</div>
          <div className="mt-1.5 text-3xl font-extrabold text-radar-700">{publications.uniqueFirstAuthors5y}</div>
          <div className="mt-1 text-xs text-slate-500">
            {tr(lang, 'lastAuthorShare')}: {publications.lastOrCorrespondingPct}%
          </div>
        </div>

        <div className="card col-span-2 sm:col-span-1">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr(lang, 'retractionCheck')}</div>
          <div className="mt-2">
            {publications.retractedCount === 0 ? (
              <span className="badge-green text-sm">🟢 {tr(lang, 'noRetraction')}</span>
            ) : (
              <span className="badge-red text-sm">
                🔴 {publications.retractedCount} {tr(lang, 'retractedFound')}
              </span>
            )}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            <a
              href={profile.openAlexUrl}
              target="_blank"
              rel="noreferrer"
              className="text-radar-600 hover:underline"
            >
              OpenAlex Profile ↗
            </a>
          </div>
        </div>
      </section>

      {/* Lab Health Signals */}
      <section className="card">
        <h3 className="mb-3 text-base font-bold text-radar-800">📡 {tr(lang, 'signalsTitle')}</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {signals.map((s, idx) => (
            <div key={idx} className={`rounded-xl border p-3.5 ${signalStyle[s.level]}`}>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-sm">{signalIcon[s.level]}</span>
                <div>
                  <div className="text-sm font-bold">{zh ? s.titleZh : s.titleEn}</div>
                  <p className="mt-1 text-xs leading-relaxed opacity-85">{zh ? s.detailZh : s.detailEn}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Retraction Alert List if > 0 */}
      {publications.retractedPapers.length > 0 && (
        <section className="rounded-2xl border border-rose-300 bg-rose-50 p-5">
          <h3 className="mb-2 text-base font-bold text-rose-900">⚠️ {tr(lang, 'retractionAlertTitle')}</h3>
          <ul className="space-y-1.5 text-sm">
            {publications.retractedPapers.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3">
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-rose-800 underline hover:text-rose-950"
                >
                  {p.title}
                </a>
                <span className="shrink-0 text-xs text-rose-700">{p.year || ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 5-Year Trend + Top Venues */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-3 text-base font-bold text-radar-800">
            📊 {tr(lang, 'trendTitle')} ({publications.windowYears[0]}–{publications.windowYears[1]})
          </h3>
          <TrendChart yearly={publications.yearly} lang={lang} />
        </div>

        <div className="card">
          <h3 className="mb-3 text-base font-bold text-radar-800">🏛️ {tr(lang, 'topVenues')}</h3>
          {publications.topVenues.length === 0 ? (
            <p className="text-sm text-slate-400">{tr(lang, 'noVenues')}</p>
          ) : (
            <div className="space-y-2.5">
              {publications.topVenues.map((v) => {
                const maxC = publications.topVenues[0].count || 1
                const pct = Math.max(12, Math.round((v.count / maxC) * 100))
                return (
                  <div key={v.name}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-slate-800">{v.name}</span>
                      <span className="shrink-0 rounded-full bg-radar-50 px-2 py-0.5 text-xs font-bold text-radar-700">
                        {v.count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-radar-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Verifiable Grants Table */}
      <section className="card">
        <h3 className="mb-3 text-base font-bold text-radar-800">💰 {tr(lang, 'grantsTitle')}</h3>
        {funding.grants.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{tr(lang, 'noGrantsMsg')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">{tr(lang, 'grantSource')}</th>
                  <th className="py-2 pr-3">{tr(lang, 'grantNum')}</th>
                  <th className="py-2 pr-3">{tr(lang, 'grantTitle')}</th>
                  <th className="py-2 pr-3 text-right">{tr(lang, 'grantAmount')}</th>
                  <th className="py-2 pr-3">{tr(lang, 'grantPeriod')}</th>
                  <th className="py-2">{tr(lang, 'grantStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {funding.grants.map((g) => (
                  <tr key={g.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          g.source === 'NIH' ? 'bg-blue-50 text-blue-700' : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {g.source}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs">
                      <a
                        href={g.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-radar-600 hover:underline"
                      >
                        {g.projectNum} ↗
                      </a>
                    </td>
                    <td className="max-w-sm py-2.5 pr-3">
                      <div className="line-clamp-2 text-slate-800">{g.title}</div>
                      {g.organization && <div className="mt-0.5 text-xs text-slate-400">{g.organization}</div>}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-slate-900">
                      {g.amount > 0 ? `$${g.amount.toLocaleString()}` : '—'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-xs text-slate-600">
                      {g.startDate || '?'} → {g.endDate || '?'}
                    </td>
                    <td className="py-2.5">
                      {g.isActive ? (
                        <span className="badge-green">{tr(lang, 'statusActive')}</span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                          {tr(lang, 'statusEnded')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Live Source Status + Disclaimer */}
      <section className="rounded-2xl border border-slate-200 bg-slate-100/70 p-4 text-xs text-slate-600">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-700">{tr(lang, 'sourcesTitle')}:</span>
          {([
            ['OpenAlex', sources.openalex],
            ['NIH RePORTER', sources.nih],
            ['NSF Awards', sources.nsf],
          ] as const).map(([label, st]) => (
            <span
              key={label}
              className={`rounded-full px-2.5 py-0.5 font-medium ${
                st.ok ? 'bg-emerald-100/80 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {st.ok ? '✓' : '⚠'} {label} ({st.ok ? st.count : st.error || 'degraded'})
            </span>
          ))}
        </div>
        <p className="leading-relaxed">{tr(lang, 'disclaimer')}</p>
      </section>
    </div>
  )
}
