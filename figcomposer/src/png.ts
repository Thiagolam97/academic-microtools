// Insert a pHYs chunk (pixels per metre) right after IHDR so the PNG reports true DPI.
const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 } return t })()
function crc32(b: Uint8Array) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
export function setPngDpi(png: Uint8Array, dpi: number): Uint8Array {
  const ppm = Math.round(dpi / 0.0254)
  const chunk = new Uint8Array(21), dv = new DataView(chunk.buffer)
  dv.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4) // 'pHYs'
  dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1
  dv.setUint32(17, crc32(chunk.subarray(4, 17)))
  // strip any existing pHYs, then insert after IHDR (8 sig + 25 IHDR)
  const parts: Uint8Array[] = [png.subarray(0, 33), chunk]
  let p = 33
  const v = new DataView(png.buffer, png.byteOffset, png.byteLength)
  while (p < png.length) {
    const len = v.getUint32(p), type = String.fromCharCode(...png.subarray(p + 4, p + 8)), end = p + 12 + len
    if (type !== 'pHYs') parts.push(png.subarray(p, end))
    p = end
  }
  const out = new Uint8Array(parts.reduce((s, a) => s + a.length, 0)); let o = 0
  for (const a of parts) { out.set(a, o); o += a.length }
  return out
}
