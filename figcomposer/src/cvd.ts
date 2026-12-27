import type { CVD } from './presets'
// Machado et al. 2009, severity 1.0, applied in linear RGB
const M: Record<Exclude<CVD, 'normal' | 'grayscale'>, number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
}
const toLin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) })
const toSrgb = (v: number) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)) }
export function applyCVD(ctx: CanvasRenderingContext2D, w: number, h: number, mode: CVD) {
  if (mode === 'normal') return
  const img = ctx.getImageData(0, 0, w, h), d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const r = toLin[d[i]], g = toLin[d[i + 1]], b = toLin[d[i + 2]]
    if (mode === 'grayscale') { const y = toSrgb(0.2126 * r + 0.7152 * g + 0.0722 * b); d[i] = d[i + 1] = d[i + 2] = y; continue }
    const m = M[mode]
    d[i] = toSrgb(m[0] * r + m[1] * g + m[2] * b)
    d[i + 1] = toSrgb(m[3] * r + m[4] * g + m[5] * b)
    d[i + 2] = toSrgb(m[6] * r + m[7] * g + m[8] * b)
  }
  ctx.putImageData(img, 0, 0)
}
