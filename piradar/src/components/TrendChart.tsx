import type { YearStat } from '../../shared/types'
import { tr, type Lang } from '../i18n'

export function TrendChart({ yearly, lang }: { yearly: YearStat[]; lang: Lang }) {
  const maxWorks = Math.max(1, ...yearly.map((y) => y.works))
  const totalCites = yearly.reduce((s, y) => s + y.citations, 0)

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between text-xs text-slate-500">
        <span>{tr(lang, 'papersLabel')}</span>
        <span>
          {tr(lang, 'citesLabel')}: <strong className="text-slate-800">{totalCites.toLocaleString()}</strong>
        </span>
      </div>
      <svg viewBox="0 0 420 175" className="w-full overflow-visible" role="img" aria-label={tr(lang, 'trendTitle')}>
        {[0, 0.5, 1].map((f) => {
          const y = 135 - f * 105
          return (
            <line
              key={f}
              x1="12"
              x2="408"
              y1={y}
              y2={y}
              stroke="#e2e8f0"
              strokeDasharray={f === 0 ? undefined : '4 4'}
            />
          )
        })}
        {yearly.map((item, idx) => {
          const colW = 78
          const x = 22 + idx * colW
          const barW = 42
          const h = Math.max(4, (item.works / maxWorks) * 102)
          const y = 135 - h
          return (
            <g key={item.year}>
              <rect x={x} y={y} width={barW} height={h} rx={6} className="fill-radar-600" />
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                className="fill-slate-800 text-[12px] font-bold"
              >
                {item.works}
              </text>
              <text
                x={x + barW / 2}
                y={154}
                textAnchor="middle"
                className="fill-slate-600 text-[12px] font-medium"
              >
                {item.year}
              </text>
              <text
                x={x + barW / 2}
                y={169}
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                {item.citations > 999 ? `${(item.citations / 1000).toFixed(1)}k` : item.citations}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
