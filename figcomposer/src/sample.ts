// Generates 4 realistic lab-style charts on canvas.
let seed = 42
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd())
const W = 900, H = 675, L = 110, R = 40, T = 60, B = 100
function base(title: string, xl: string, yl: string) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#111'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText(title, W / 2, 40)
  g.font = '26px Arial'; g.fillText(xl, (L + W - R) / 2, H - 25)
  g.save(); g.translate(32, (T + H - B) / 2); g.rotate(-Math.PI / 2); g.fillText(yl, 0, 0); g.restore()
  g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(L, T); g.lineTo(L, H - B); g.lineTo(W - R, H - B); g.stroke()
  return { c, g }
}
const px = (v: number, a: number, b: number, p0: number, p1: number) => p0 + ((v - a) / (b - a)) * (p1 - p0)
function ticksY(g: CanvasRenderingContext2D, a: number, b: number, n: number) {
  g.font = '20px Arial'; g.textAlign = 'right'; g.fillStyle = '#111'
  for (let i = 0; i <= n; i++) { const v = a + ((b - a) * i) / n, y = px(v, a, b, H - B, T); g.fillText(v.toFixed(b <= 1 ? 1 : 0), L - 10, y + 7); g.beginPath(); g.moveTo(L - 6, y); g.lineTo(L, y); g.stroke() }
}
const COL = ['#0072B2', '#D55E00', '#009E73', '#CC79A7']
export function makeSamples(): Promise<{ name: string; url: string }[]> {
  seed = 42
  const out: { name: string; url: string }[] = []
  { // line + error bars
    const { c, g } = base('Growth kinetics', 'Time (h)', 'OD600')
    ticksY(g, 0, 2, 4)
    for (let s = 0; s < 3; s++) {
      g.strokeStyle = g.fillStyle = COL[s]; g.lineWidth = 3.5; g.beginPath()
      const pts: [number, number, number][] = []
      for (let t = 0; t <= 8; t++) pts.push([t, 1.9 / (1 + Math.exp(-(t - 3 - s * 0.9) * 0.9)) * (1 - s * 0.12) + 0.05, 0.05 + rnd() * 0.1])
      pts.forEach(([t, v], i) => { const x = px(t, 0, 8, L, W - R), y = px(v, 0, 2, H - B, T); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.stroke()
      pts.forEach(([t, v, e]) => { const x = px(t, 0, 8, L, W - R); g.lineWidth = 2; g.beginPath(); g.moveTo(x, px(v - e, 0, 2, H - B, T)); g.lineTo(x, px(v + e, 0, 2, H - B, T)); g.stroke(); g.beginPath(); g.arc(x, px(v, 0, 2, H - B, T), 6, 0, 7); g.fill() })
      g.fillRect(W - 230, T + 10 + s * 32, 28, 6); g.fillStyle = '#111'; g.font = '20px Arial'; g.textAlign = 'left'; g.fillText(['WT', 'ΔgeneA', 'ΔgeneB'][s], W - 192, T + 20 + s * 32)
    }
    for (let t = 0; t <= 8; t += 2) { g.fillStyle = '#111'; g.textAlign = 'center'; g.fillText(String(t), px(t, 0, 8, L, W - R), H - B + 30) }
    out.push({ name: 'sample-growth-curve.png', url: c.toDataURL('image/png') })
  }
  { // boxplot with significance
    const { c, g } = base('Expression level', 'Group', 'Relative mRNA')
    ticksY(g, 0, 10, 5)
    const mus = [3, 4.2, 6.5, 8]; const bw = 90
    mus.forEach((m, i) => {
      const d = Array.from({ length: 30 }, () => m + gauss() * 0.9).sort((a, b) => a - b)
      const q = (p: number) => d[Math.floor(p * (d.length - 1))], Y = (v: number) => px(v, 0, 10, H - B, T)
      const x = L + 110 + i * 180
      g.fillStyle = COL[i] + 'aa'; g.strokeStyle = '#111'; g.lineWidth = 2.5
      g.fillRect(x - bw / 2, Y(q(0.75)), bw, Y(q(0.25)) - Y(q(0.75))); g.strokeRect(x - bw / 2, Y(q(0.75)), bw, Y(q(0.25)) - Y(q(0.75)))
      g.beginPath(); g.moveTo(x - bw / 2, Y(q(0.5))); g.lineTo(x + bw / 2, Y(q(0.5))); g.moveTo(x, Y(q(0.75))); g.lineTo(x, Y(q(1))); g.moveTo(x, Y(q(0.25))); g.lineTo(x, Y(q(0))); g.stroke()
      g.fillStyle = '#111'; g.font = '22px Arial'; g.textAlign = 'center'; g.fillText(['Ctrl', 'Low', 'Mid', 'High'][i], x, H - B + 32)
      d.forEach((v) => { g.beginPath(); g.arc(x + (rnd() - 0.5) * 50, Y(v), 3.5, 0, 7); g.fill() })
    })
    const br = (a: number, b: number, y: number, s: string) => { const xa = L + 110 + a * 180, xb = L + 110 + b * 180; g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(xa, y + 10); g.lineTo(xa, y); g.lineTo(xb, y); g.lineTo(xb, y + 10); g.stroke(); g.font = 'bold 24px Arial'; g.fillStyle = '#111'; g.fillText(s, (xa + xb) / 2, y - 6) }
    br(0, 1, 120, 'ns'); br(0, 2, 90, '**'); br(0, 3, 62, '***')
    out.push({ name: 'sample-boxplot.png', url: c.toDataURL('image/png') })
  }
  { // heatmap
    const { c, g } = base('Gene correlation', 'Samples', 'Genes')
    const n = 10, cw = (W - R - L) / n, ch = (H - B - T) / n
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = i === j ? 1 : Math.max(-1, Math.min(1, Math.exp(-Math.abs(i - j) / 3) * (i % 3 === j % 3 ? 1 : -0.5) + gauss() * 0.12))
      const t = (v + 1) / 2 // viridis-ish
      g.fillStyle = `rgb(${Math.round(68 + t * (253 - 68))},${Math.round(1 + t * (231 - 1) * (0.4 + 0.6 * t))},${Math.round(84 + (1 - t) * 70 - t * 50)})`
      g.fillRect(L + j * cw, T + i * ch, cw - 1, ch - 1)
    }
    g.fillStyle = '#111'; g.font = '18px Arial'; g.textAlign = 'center'
    for (let i = 0; i < n; i++) { g.fillText('S' + (i + 1), L + i * cw + cw / 2, H - B + 24); g.textAlign = 'right'; g.fillText('G' + (i + 1), L - 8, T + i * ch + ch / 2 + 6); g.textAlign = 'center' }
    out.push({ name: 'sample-heatmap.png', url: c.toDataURL('image/png') })
  }
  { // scatter regression
    const { c, g } = base('Dose–response', 'Dose (µM)', 'Response (a.u.)')
    ticksY(g, 0, 100, 5)
    const pts = Array.from({ length: 60 }, () => { const x = rnd() * 10; return [x, 10 + 8 * x + gauss() * 9] })
    pts.forEach(([x, y], i) => { g.fillStyle = COL[i % 2 ? 0 : 1] + 'cc'; g.beginPath(); g.arc(px(x, 0, 10, L, W - R), px(y, 0, 100, H - B, T), 8, 0, 7); g.fill() })
    g.strokeStyle = '#111'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(px(0, 0, 10, L, W - R), px(10, 0, 100, H - B, T)); g.lineTo(px(10, 0, 10, L, W - R), px(90, 0, 100, H - B, T)); g.stroke()
    g.fillStyle = '#111'; g.font = '24px Arial'; g.textAlign = 'left'; g.fillText('R² = 0.93, p < 0.001', L + 30, T + 40)
    for (let t = 0; t <= 10; t += 2) { g.textAlign = 'center'; g.font = '20px Arial'; g.fillText(String(t), px(t, 0, 10, L, W - R), H - B + 30) }
    out.push({ name: 'sample-regression.png', url: c.toDataURL('image/png') })
  }
  return Promise.resolve(out)
}
