import type { PIReport } from '../shared/types'
import { fmtUsd, type Lang } from './i18n'

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const lines: string[] = []
  let line = ''
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = ch
      if (lines.length === maxLines) break
    } else {
      line = test
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  if (lines.length === maxLines && text.length > lines.join('').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'
  }
  return lines
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function exportReportCardPng(report: PIReport, lang: Lang): void {
  const W = 1200
  const H = 1600
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const zh = lang === 'zh'
  const font = zh
    ? '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif'
    : 'Inter, system-ui, -apple-system, sans-serif'

  // Background
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, W, H)

  // Header gradient banner
  const grad = ctx.createLinearGradient(0, 0, W, 300)
  grad.addColorStop(0, '#09152b')
  grad.addColorStop(1, '#16356b')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, 300)

  // Brand tag
  ctx.fillStyle = '#34d399'
  ctx.font = `700 24px ${font}`
  ctx.fillText('PI RADAR · ' + (zh ? '导师经费与产出避坑体检卡' : 'MENTOR FUNDING & OUTPUT REPORT'), 64, 72)

  // PI Name & Institution
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 56px ${font}`
  ctx.fillText(report.profile.name, 64, 152)

  ctx.fillStyle = '#cbd5e1'
  ctx.font = `500 28px ${font}`
  const instLine = `${report.profile.institution}${report.profile.countryCode ? ` (${report.profile.countryCode})` : ''}`
  ctx.fillText(instLine, 64, 204)

  ctx.fillStyle = '#94a3b8'
  ctx.font = `500 22px ${font}`
  const topics = report.profile.topics.slice(0, 3).join(' · ')
  if (topics) ctx.fillText(topics, 64, 250)

  // KPI 4-box grid
  const kpis = [
    {
      label: zh ? 'h-index' : 'h-index',
      val: String(report.profile.hIndex),
      sub: `${report.profile.worksCount} ${zh ? '篇总发文' : 'total works'}`,
      accent: '#1d4ed8',
    },
    {
      label: zh ? '在研 NIH/NSF 经费' : 'Active NIH/NSF',
      val: fmtUsd(report.funding.activeTotalUsd),
      sub: `${report.funding.activeGrantCount} ${zh ? '项在研' : 'active grants'}`,
      accent: report.funding.activeGrantCount > 0 ? '#059669' : '#d97706',
    },
    {
      label: zh ? '最晚经费到期' : 'Grant Runway',
      val: report.funding.latestEndDate ? report.funding.latestEndDate.slice(0, 7) : 'N/A',
      sub:
        report.funding.runwayMonths !== null
          ? `${report.funding.runwayMonths} ${zh ? '个月剩余' : 'mo left'}`
          : zh
            ? '未检出联邦在研'
            : 'No active federal',
      accent:
        report.funding.runwayMonths !== null && report.funding.runwayMonths >= 12
          ? '#059669'
          : '#d97706',
    },
    {
      label: zh ? '近 5 年独立一作' : 'Unique 1st Authors',
      val: String(report.publications.uniqueFirstAuthors5y),
      sub: `${zh ? '通讯/末位占比' : 'Senior share'} ${report.publications.lastOrCorrespondingPct}%`,
      accent: '#1d4ed8',
    },
  ]

  const kpiY = 336
  const kpiW = 252
  const kpiH = 160
  const kpiGap = 21
  kpis.forEach((k, idx) => {
    const x = 64 + idx * (kpiW + kpiGap)
    ctx.fillStyle = '#ffffff'
    roundRect(ctx, x, kpiY, kpiW, kpiH, 18)
    ctx.fill()
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#64748b'
    ctx.font = `600 20px ${font}`
    ctx.fillText(k.label, x + 22, kpiY + 42)

    ctx.fillStyle = k.accent
    ctx.font = `800 42px ${font}`
    ctx.fillText(k.val, x + 22, kpiY + 102)

    ctx.fillStyle = '#64748b'
    ctx.font = `500 18px ${font}`
    ctx.fillText(k.sub, x + 22, kpiY + 138)
  })

  // Signals Section
  let curY = 540
  ctx.fillStyle = '#0f2347'
  ctx.font = `700 28px ${font}`
  ctx.fillText(zh ? '核心避坑信号 · Health Signals' : 'Lab Health Signals', 64, curY)
  curY += 22

  const levelStyles = {
    green: { bg: '#ecfdf5', border: '#a7f3d0', dot: '#059669', text: '#065f46' },
    yellow: { bg: '#fffbeb', border: '#fde68a', dot: '#d97706', text: '#92400e' },
    red: { bg: '#fff1f2', border: '#fecdd3', dot: '#e11d48', text: '#9f1239' },
  }

  for (const sig of report.signals.slice(0, 4)) {
    const st = levelStyles[sig.level]
    ctx.fillStyle = st.bg
    roundRect(ctx, 64, curY, W - 128, 92, 16)
    ctx.fill()
    ctx.strokeStyle = st.border
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = st.dot
    ctx.beginPath()
    ctx.arc(96, curY + 34, 9, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = st.text
    ctx.font = `700 23px ${font}`
    ctx.fillText(zh ? sig.titleZh : sig.titleEn, 120, curY + 42)

    ctx.fillStyle = '#475569'
    ctx.font = `500 18px ${font}`
    const detailLines = wrapText(ctx, zh ? sig.detailZh : sig.detailEn, W - 210, 1)
    ctx.fillText(detailLines[0] ?? '', 120, curY + 74)

    curY += 108
  }

  // 5-Year Trend Chart Box (Left) + Top Venues (Right)
  curY += 16
  const boxH = 340
  const leftW = 540
  const rightW = W - 128 - leftW - 24

  // Left box: 5-year chart
  ctx.fillStyle = '#ffffff'
  roundRect(ctx, 64, curY, leftW, boxH, 18)
  ctx.fill()
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = '#0f2347'
  ctx.font = `700 24px ${font}`
  ctx.fillText(
    zh ? `近 5 年发文趋势（共 ${report.publications.total5y} 篇）` : `5-Year Output (${report.publications.total5y} papers)`,
    90,
    curY + 46
  )

  const yearly = report.publications.yearly
  const maxW = Math.max(1, ...yearly.map((y) => y.works))
  const barAreaY = curY + 86
  const barAreaH = 190
  const barW = 62
  const barGap = 32
  yearly.forEach((y, i) => {
    const bx = 104 + i * (barW + barGap)
    const bh = Math.max(8, (y.works / maxW) * barAreaH)
    const by = barAreaY + (barAreaH - bh)
    ctx.fillStyle = '#2563eb'
    roundRect(ctx, bx, by, barW, bh, 8)
    ctx.fill()

    ctx.fillStyle = '#0f172a'
    ctx.font = `700 20px ${font}`
    ctx.textAlign = 'center'
    ctx.fillText(String(y.works), bx + barW / 2, by - 10)

    ctx.fillStyle = '#64748b'
    ctx.font = `600 18px ${font}`
    ctx.fillText(String(y.year), bx + barW / 2, barAreaY + barAreaH + 30)
  })
  ctx.textAlign = 'left'

  // Right box: Top Venues
  const rx = 64 + leftW + 24
  ctx.fillStyle = '#ffffff'
  roundRect(ctx, rx, curY, rightW, boxH, 18)
  ctx.fill()
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.fillStyle = '#0f2347'
  ctx.font = `700 24px ${font}`
  ctx.fillText(zh ? '高频发表期刊 Top 5' : 'Top 5 Venues', rx + 26, curY + 46)

  const venues = report.publications.topVenues.slice(0, 5)
  if (venues.length === 0) {
    ctx.fillStyle = '#94a3b8'
    ctx.font = `500 20px ${font}`
    ctx.fillText(zh ? '暂无数据' : 'No data', rx + 26, curY + 100)
  } else {
    venues.forEach((v, idx) => {
      const vy = curY + 96 + idx * 48
      ctx.fillStyle = '#eef4ff'
      roundRect(ctx, rx + 24, vy - 26, rightW - 48, 38, 10)
      ctx.fill()
      ctx.fillStyle = '#1e3a8a'
      ctx.font = `600 19px ${font}`
      const vName = wrapText(ctx, v.name, rightW - 140, 1)[0] ?? v.name
      ctx.fillText(vName, rx + 38, vy)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#2563eb'
      ctx.font = `700 19px ${font}`
      ctx.fillText(`${v.count}`, rx + rightW - 38, vy)
      ctx.textAlign = 'left'
    })
  }

  // Footer disclaimer
  const footY = H - 120
  ctx.fillStyle = '#e2e8f0'
  ctx.fillRect(64, footY - 24, W - 128, 2)

  ctx.fillStyle = '#64748b'
  ctx.font = `500 18px ${font}`
  const disc = zh
    ? '数据实时取自 NIH RePORTER · NSF · OpenAlex 公开库（不含企业赞助/ERC/NSFC等），仅供选导师客观参考。'
    : 'Live public data from NIH RePORTER · NSF · OpenAlex (excludes industry/ERC/NSFC). For objective reference only.'
  ctx.fillText(disc, 64, footY + 14)

  ctx.fillStyle = '#0f2347'
  ctx.font = `700 20px ${font}`
  ctx.fillText(`PI Radar · ${report.generatedAt.slice(0, 10)}`, 64, footY + 56)

  canvas.toBlob((blob) => {
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    const slug = report.profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    a.download = `piradar-${slug}.png`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }, 'image/png')
}
