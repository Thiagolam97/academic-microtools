import { useEffect, useMemo, useRef, useState } from 'react'
import { CVDS, GRIDS, JOURNALS, type CVD } from './presets'
import { detectLang, tr, type Key, type Lang } from './i18n'
import { applyCVD } from './cvd'
import { setPngDpi } from './png'
import { dpiOf, layout, render, toSVG, type Item, type Opts } from './layout'
import { makeSamples } from './sample'

let uid = 0
const loadItem = (name: string, url: string, vector = false) => new Promise<Item>((res, rej) => {
  const el = new Image()
  el.onload = () => res({ id: 'i' + uid++, name, url, el, vector, w: el.naturalWidth || 1000, h: el.naturalHeight || 750 })
  el.onerror = () => rej(new Error(name))
  el.src = url
})
const readFile = (f: File) => new Promise<Item>((res, rej) => {
  const r = new FileReader()
  r.onload = () => loadItem(f.name, r.result as string, f.type === 'image/svg+xml').then(res, rej)
  r.onerror = () => rej(new Error(f.name)); r.readAsDataURL(f)
})
const download = (blob: Blob, name: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
const fmt = (n: number) => (Math.round(n * 10) / 10).toString()

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang)
  const t = (k: Key) => tr(lang, k)
  const [items, setItems] = useState<Item[]>([])
  const [jid, setJid] = useState('nature'); const [wIdx, setWIdx] = useState(1); const [custom, setCustom] = useState(120)
  const [cols, setCols] = useState(2); const [gap, setGap] = useState(3); const [margin, setMargin] = useState(2)
  const [labelStyle, setLabelStyle] = useState<Opts['labelStyle']>('a'); const [labelPt, setLabelPt] = useState(8); const [labelPos, setLabelPos] = useState<Opts['labelPos']>('inside')
  const [cvd, setCvd] = useState<CVD>('normal'); const [msg, setMsg] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => { document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en' }, [lang])

  const journal = JOURNALS.find((j) => j.id === jid)!
  const widthMm = jid === 'custom' ? Math.max(20, custom || 20) : journal.widths[Math.min(wIdx, journal.widths.length - 1)].mm
  const o: Opts = { widthMm, cols, gap, margin, labelStyle, labelPt, labelPos }
  const lay = useMemo(() => layout(items, o), [items, widthMm, cols, gap, margin, labelStyle, labelPt, labelPos]) // eslint-disable-line
  const H = lay.heightMm

  useEffect(() => {
    const c = canvas.current; if (!c) return
    const s = Math.min(8, 1400 / widthMm)
    c.width = Math.round(widthMm * s); c.height = Math.round(H * s)
    const g = c.getContext('2d', { willReadFrequently: true })!
    render(g, lay.cells, o, widthMm, H, s); applyCVD(g, c.width, c.height, cvd)
  }, [lay, cvd, H]) // eslint-disable-line

  const addFiles = async (fl: FileList | File[]) => {
    const ok = Array.from(fl).filter((f) => /^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type))
    const res = await Promise.allSettled(ok.map(readFile))
    setItems((p) => [...p, ...res.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))])
  }
  const loadSamples = async () => {
    const s = await makeSamples()
    const r = await Promise.all(s.map((x) => loadItem(x.name, x.url)))
    setItems(r); setCols(2)
  }
  const move = (i: number, d: number) => setItems((p) => { const a = [...p], j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })

  const exportPng = (dpi: number) => {
    const W = Math.round((widthMm / 25.4) * dpi), Hp = Math.round((H / 25.4) * dpi)
    if (W * Hp > 2.2e8) { setMsg(t('tooBig')); return }
    const c = document.createElement('canvas'); c.width = W; c.height = Hp
    render(c.getContext('2d')!, lay.cells, o, widthMm, H, W / widthMm)
    c.toBlob(async (b) => { if (!b) return setMsg(t('tooBig')); setMsg(''); download(new Blob([setPngDpi(new Uint8Array(await b.arrayBuffer()), dpi) as BlobPart], { type: 'image/png' }), `figure_${widthMm}mm_${dpi}dpi.png`) }, 'image/png')
  }
  const exportSvg = () => download(new Blob([toSVG(lay.cells, o, widthMm, H)], { type: 'image/svg+xml' }), `figure_${widthMm}mm.svg`)

  const rows = lay.cells.map((c) => ({ c, dpi: dpiOf(c.item, c.w) }))
  const status = (it: Item, d: number) => it.vector ? 'pass' : d >= 300 ? 'pass' : d >= 150 ? 'warn' : 'fail'
  const colr = { pass: 'bg-emerald-100 text-emerald-800', warn: 'bg-amber-100 text-amber-800', fail: 'bg-red-100 text-red-800' }
  const anyBad = rows.some((r) => status(r.c.item, r.dpi) !== 'pass')
  const num = (v: number, set: (n: number) => void, step = 0.5, min = 0) => <input type="number" className="inp" step={step} min={min} value={v} onChange={(e) => set(parseFloat(e.target.value) || 0)} />

  return (
    <div className="min-h-screen">
      <header className="bg-navy-800 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4">
          <div><h1 className="text-lg font-bold sm:text-2xl">{t('title')}</h1><p className="mt-1 hidden text-sm text-slate-300 sm:block">{t('subtitle')}</p></div>
          <button className="btn !bg-transparent !text-white !border-white/50 hover:!bg-white/10" onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>🌐 {t('lang')}</button>
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <section className="card">
            <h2 className="mb-3 font-bold text-navy-700">{t('images')}</h2>
            <button className="btn btn-primary mb-3 w-full !py-2.5 !text-base" onClick={loadSamples}>🧪 {t('sample')}</button>
            <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files) }}
              className="block cursor-pointer rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 hover:border-navy-600 hover:bg-navy-50">
              {t('drop')}<input type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = '' }} />
            </label>
            {items.length === 0 ? <p className="mt-3 text-sm text-slate-400">{t('empty')}</p> : <>
              <ul className="mt-3 space-y-2">
                {items.map((it, i) => (
                  <li key={it.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-1.5">
                    <span className="w-5 text-center text-xs font-bold text-navy-700">{lay.cells[i]?.label}</span>
                    <img src={it.url} alt="" className="h-10 w-12 rounded bg-slate-100 object-cover" />
                    <span className="min-w-0 flex-1 truncate text-xs">{it.name}<br /><span className="text-slate-400">{it.vector ? t('vector') : `${it.w}×${it.h}`}</span></span>
                    <button className="btn !px-2 !py-1" title={t('up')} aria-label={t('up')} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                    <button className="btn !px-2 !py-1" title={t('down')} aria-label={t('down')} disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                    <button className="btn !px-2 !py-1 text-red-600" title={t('del')} aria-label={t('del')} onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))}>✕</button>
                  </li>))}
              </ul>
              <button className="btn mt-2" onClick={() => setItems([])}>{t('clear')}</button></>}
          </section>

          <section className="card">
            <h2 className="mb-3 font-bold text-navy-700">{t('journal')}</h2>
            <div className="flex flex-wrap gap-1.5">{JOURNALS.map((j) => <button key={j.id} className={`chip ${jid === j.id ? 'chip-on' : ''}`} onClick={() => { setJid(j.id); setWIdx(Math.min(1, j.widths.length - 1)) }}>{j.id === 'custom' ? t('customW').split(' ')[0] : j.name}</button>)}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {jid === 'custom' ? <div className="w-full"><span className="lbl">{t('customW')}</span>{num(custom, setCustom, 1, 20)}</div>
                : journal.widths.map((w, i) => <button key={i} className={`chip ${wIdx === i ? 'chip-on' : ''}`} onClick={() => setWIdx(i)}>{t(w.key)} · {w.mm} mm</button>)}
            </div>
          </section>

          <section className="card">
            <h2 className="mb-3 font-bold text-navy-700">{t('layout')}</h2>
            <div className="flex flex-wrap gap-1.5">{GRIDS.map((g) => <button key={g.r + 'x' + g.c} className={`chip ${cols === g.c && Math.ceil(items.length / cols) === g.r ? 'chip-on' : ''}`} onClick={() => setCols(g.c)}>{g.r}×{g.c}</button>)}</div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div><span className="lbl">{t('cols')}</span>{num(cols, (n) => setCols(Math.max(1, Math.round(n))), 1, 1)}</div>
              <div><span className="lbl">{t('gap')}</span>{num(gap, setGap)}</div>
              <div><span className="lbl">{t('margin')}</span>{num(margin, setMargin)}</div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div><span className="lbl">{t('labelStyle')}</span><select className="inp" value={labelStyle} onChange={(e) => setLabelStyle(e.target.value as Opts['labelStyle'])}><option value="A">A, B, C</option><option value="a">a, b, c</option><option value="(a)">(a), (b), (c)</option></select></div>
              <div><span className="lbl">{t('labelSize')}</span>{num(labelPt, setLabelPt, 1, 4)}</div>
              <div className="col-span-2"><span className="lbl">{t('labelPos')}</span><select className="inp" value={labelPos} onChange={(e) => setLabelPos(e.target.value as Opts['labelPos'])}><option value="inside">{t('inside')}</option><option value="outside">{t('outside')}</option></select></div>
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="card">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-navy-700">{t('preview')} · {fmt(widthMm)} × {fmt(H)} mm</h2>
              <div className="flex flex-wrap items-center gap-1.5"><span className="text-xs font-semibold text-navy-700">{t('cvd')}:</span>
                {CVDS.map((c) => <button key={c} className={`chip ${cvd === c ? 'chip-on' : ''}`} onClick={() => setCvd(c)}>{t(c)}</button>)}</div>
            </div>
            {cvd !== 'normal' && <p className="mb-2 text-xs text-slate-500">{t('cvdNote')}</p>}
            <div className="overflow-auto rounded-lg border border-slate-200 bg-slate-100 p-3">
              <canvas ref={canvas} className="mx-auto h-auto max-w-full bg-white shadow" />
            </div>
          </section>

          <section className="card">
            <h2 className="font-bold text-navy-700">{t('check')}</h2>
            <p className="mb-3 text-xs text-slate-500">{t('checkHint')} · {t('total')}: {fmt(widthMm)}×{fmt(H)} mm → 300 DPI: {Math.round(widthMm / 25.4 * 300)}×{Math.round(H / 25.4 * 300)} px · 600 DPI: {Math.round(widthMm / 25.4 * 600)}×{Math.round(H / 25.4 * 600)} px</p>
            {rows.length === 0 ? <p className="text-sm text-slate-400">{t('empty')}</p> : <div className="overflow-x-auto"><table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-slate-500"><th className="py-1">#</th><th>{t('images').slice(4)}</th><th>{t('px')}</th><th>{t('at')}</th><th>{t('effDpi')}</th><th></th></tr></thead>
              <tbody>{rows.map(({ c, dpi }) => { const s = status(c.item, dpi); return <tr key={c.item.id} className="border-t border-slate-100">
                <td className="py-1.5 font-bold">{c.label}</td><td className="max-w-[10rem] truncate">{c.item.name}</td>
                <td>{c.item.vector ? t('vector') : `${c.item.w}×${c.item.h}`}</td><td>{fmt(c.w)} mm</td><td>{c.item.vector ? '∞' : Math.round(dpi)}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colr[s]}`}>{s === 'pass' ? '🟢' : s === 'warn' ? '🟡' : '🔴'} {t(s)}</span></td></tr> })}</tbody></table></div>}
            {anyBad && <p className="mt-2 text-sm text-amber-700">⚠ {t('lowWarn')}</p>}
          </section>

          <section className="card">
            <h2 className="mb-3 font-bold text-navy-700">{t('export')}</h2>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary" disabled={!items.length} onClick={() => exportPng(300)}>{t('png300')}</button>
              <button className="btn btn-primary" disabled={!items.length} onClick={() => exportPng(600)}>{t('png600')}</button>
              <button className="btn" disabled={!items.length} onClick={exportSvg}>{t('svg')}</button>
            </div>
            <p className="mt-2 text-xs text-slate-500">{t('exportNote')}</p>
            {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
          </section>
        </div>
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-600">🔒 {t('privacy')}</footer>
    </div>
  )
}
