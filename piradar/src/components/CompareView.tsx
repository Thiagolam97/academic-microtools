import type { PIReport } from '../../shared/types'
import { fmtUsd, tr, type Lang } from '../i18n'

interface Props {
  items: PIReport[]
  lang: Lang
  onRemove: (id: string) => void
  onOpen: (report: PIReport) => void
}

export function CompareView({ items, lang, onRemove, onOpen }: Props) {
  if (items.length === 0) {
    return (
      <div className="card py-12 text-center">
        <p className="text-base font-medium text-slate-600">{tr(lang, 'compareEmpty')}</p>
      </div>
    )
  }

  const [a, b] = items

  const rows: {
    label: string
    va: string
    vb: string
    winA?: boolean
    winB?: boolean
  }[] = [
    {
      label: tr(lang, 'activeFunding'),
      va: fmtUsd(a.funding.activeTotalUsd),
      vb: b ? fmtUsd(b.funding.activeTotalUsd) : '—',
      winA: b ? a.funding.activeTotalUsd > b.funding.activeTotalUsd : false,
      winB: b ? b.funding.activeTotalUsd > a.funding.activeTotalUsd : false,
    },
    {
      label: tr(lang, 'fundingRunway'),
      va: a.funding.latestEndDate ? `${a.funding.latestEndDate.slice(0, 7)} (${a.funding.runwayMonths ?? 0} ${tr(lang, 'monthsLeft')})` : 'N/A',
      vb: b
        ? b.funding.latestEndDate
          ? `${b.funding.latestEndDate.slice(0, 7)} (${b.funding.runwayMonths ?? 0} ${tr(lang, 'monthsLeft')})`
          : 'N/A'
        : '—',
      winA: b ? (a.funding.runwayMonths ?? -1) > (b.funding.runwayMonths ?? -1) : false,
      winB: b ? (b.funding.runwayMonths ?? -1) > (a.funding.runwayMonths ?? -1) : false,
    },
    {
      label: tr(lang, 'hIndex'),
      va: String(a.profile.hIndex),
      vb: b ? String(b.profile.hIndex) : '—',
      winA: b ? a.profile.hIndex > b.profile.hIndex : false,
      winB: b ? b.profile.hIndex > a.profile.hIndex : false,
    },
    {
      label: tr(lang, 'total5y'),
      va: String(a.publications.total5y),
      vb: b ? String(b.publications.total5y) : '—',
      winA: b ? a.publications.total5y > b.publications.total5y : false,
      winB: b ? b.publications.total5y > a.publications.total5y : false,
    },
    {
      label: tr(lang, 'uniqueFirstAuthors'),
      va: String(a.publications.uniqueFirstAuthors5y),
      vb: b ? String(b.publications.uniqueFirstAuthors5y) : '—',
      winA: b ? a.publications.uniqueFirstAuthors5y > b.publications.uniqueFirstAuthors5y : false,
      winB: b ? b.publications.uniqueFirstAuthors5y > a.publications.uniqueFirstAuthors5y : false,
    },
    {
      label: tr(lang, 'lastAuthorShare'),
      va: `${a.publications.lastOrCorrespondingPct}%`,
      vb: b ? `${b.publications.lastOrCorrespondingPct}%` : '—',
      winA: b ? a.publications.lastOrCorrespondingPct > b.publications.lastOrCorrespondingPct : false,
      winB: b ? b.publications.lastOrCorrespondingPct > a.publications.lastOrCorrespondingPct : false,
    },
    {
      label: tr(lang, 'retractionCheck'),
      va: a.publications.retractedCount === 0 ? tr(lang, 'noRetraction') : `${a.publications.retractedCount} ${tr(lang, 'retractedFound')}`,
      vb: b
        ? b.publications.retractedCount === 0
          ? tr(lang, 'noRetraction')
          : `${b.publications.retractedCount} ${tr(lang, 'retractedFound')}`
        : '—',
      winA: b ? a.publications.retractedCount < b.publications.retractedCount : false,
      winB: b ? b.publications.retractedCount < a.publications.retractedCount : false,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-radar-800">⚔️ {tr(lang, 'compareTitle')}</h2>
          {items.length === 1 && (
            <span className="badge-yellow">{tr(lang, 'compareNeedOneMore')}</span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="w-44 py-3 pr-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {tr(lang, 'metric')}
                </th>
                {[a, b].map((pi, idx) => (
                  <th key={idx} className="px-3 py-3">
                    {pi ? (
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <button
                            className="text-left text-base font-bold text-radar-700 hover:underline"
                            onClick={() => onOpen(pi)}
                          >
                            {pi.profile.name}
                          </button>
                          <div className="text-xs font-normal text-slate-500">{pi.profile.institution}</div>
                        </div>
                        <button
                          className="rounded-lg border border-slate-200 px-2 py-0.5 text-xs font-normal text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          onClick={() => onRemove(pi.profile.id)}
                        >
                          {tr(lang, 'remove')}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-normal text-slate-400">PI #2</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-3 font-medium text-slate-600">{r.label}</td>
                  <td className={`px-3 py-3 font-semibold ${r.winA ? 'bg-emerald-50/70 text-emerald-800' : 'text-slate-900'}`}>
                    {r.va} {r.winA ? '★' : ''}
                  </td>
                  <td className={`px-3 py-3 font-semibold ${r.winB ? 'bg-emerald-50/70 text-emerald-800' : 'text-slate-900'}`}>
                    {r.vb} {r.winB ? '★' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
