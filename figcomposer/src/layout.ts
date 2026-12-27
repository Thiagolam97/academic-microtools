export interface Item { id: string; name: string; url: string; w: number; h: number; vector: boolean; el: HTMLImageElement }
export interface Opts {
  widthMm: number; cols: number; gap: number; margin: number
  labelStyle: 'A' | 'a' | '(a)'; labelPt: number; labelPos: 'inside' | 'outside'
}
export interface Cell { x: number; y: number; w: number; h: number; label: string; item: Item }
export const PT = 25.4 / 72
export const labelOf = (i: number, s: Opts['labelStyle']) => {
  const ch = String.fromCharCode(97 + (i % 26))
  return s === 'A' ? ch.toUpperCase() : s === 'a' ? ch : `(${ch})`
}
export function layout(items: Item[], o: Opts) {
  const cols = Math.max(1, Math.min(o.cols, items.length || 1))
  const cw = (o.widthMm - 2 * o.margin - (cols - 1) * o.gap) / cols
  const lh = o.labelPos === 'outside' ? o.labelPt * PT * 1.1 : 0
  const cells: Cell[] = []
  let y = o.margin
  for (let r = 0; r * cols < items.length; r++) {
    const row = items.slice(r * cols, r * cols + cols)
    const hs = row.map((it) => (cw * it.h) / it.w)
    y += lh
    row.forEach((item, c) => cells.push({ x: o.margin + c * (cw + o.gap), y, w: cw, h: hs[c], label: labelOf(r * cols + c, o.labelStyle), item }))
    y += Math.max(...hs) + o.gap
  }
  const heightMm = items.length ? y - o.gap + o.margin : o.margin * 2 + 20
  return { cells, cw, heightMm }
}
export const dpiOf = (it: Item, cwMm: number) => (it.w / cwMm) * 25.4
export function labelPos(c: Cell, o: Opts) {
  const f = o.labelPt * PT
  return o.labelPos === 'inside' ? { x: c.x + 1, y: c.y + 1 + f * 0.8 } : { x: c.x, y: c.y - f * 0.2 }
}
export function render(ctx: CanvasRenderingContext2D, cells: Cell[], o: Opts, W: number, H: number, s: number) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W * s, H * s)
  ctx.imageSmoothingQuality = 'high'
  for (const c of cells) ctx.drawImage(c.item.el, c.x * s, c.y * s, c.w * s, c.h * s)
  ctx.fillStyle = '#000'; ctx.textBaseline = 'alphabetic'
  ctx.font = `bold ${o.labelPt * PT * s}px Arial, Helvetica, sans-serif`
  for (const c of cells) { const p = labelPos(c, o); ctx.fillText(c.label, p.x * s, p.y * s) }
}
export function toSVG(cells: Cell[], o: Opts, W: number, H: number) {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const imgs = cells.map((c) => `<image x="${c.x.toFixed(3)}" y="${c.y.toFixed(3)}" width="${c.w.toFixed(3)}" height="${c.h.toFixed(3)}" preserveAspectRatio="xMidYMid meet" href="${c.item.url}"/>`).join('\n')
  const txt = cells.map((c) => { const p = labelPos(c, o); return `<text x="${p.x.toFixed(3)}" y="${p.y.toFixed(3)}" font-family="Arial, Helvetica, sans-serif" font-weight="bold" font-size="${(o.labelPt * PT).toFixed(3)}">${esc(c.label)}</text>` }).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H.toFixed(2)}mm" viewBox="0 0 ${W} ${H.toFixed(3)}">\n<rect width="${W}" height="${H.toFixed(3)}" fill="#fff"/>\n${imgs}\n${txt}\n</svg>`
}
