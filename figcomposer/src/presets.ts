export interface Journal { id: string; name: string; widths: { mm: number; key: 'single' | 'double' | 'mid' | 'w1' | 'w2' | 'w3' }[] }
export const JOURNALS: Journal[] = [
  { id: 'nature', name: 'Nature', widths: [{ mm: 89, key: 'single' }, { mm: 183, key: 'double' }] },
  { id: 'science', name: 'Science', widths: [{ mm: 55, key: 'w1' }, { mm: 120, key: 'w2' }, { mm: 174, key: 'w3' }] },
  { id: 'cell', name: 'Cell', widths: [{ mm: 85, key: 'single' }, { mm: 174, key: 'double' }] },
  { id: 'ieee', name: 'IEEE', widths: [{ mm: 88.9, key: 'single' }, { mm: 181.8, key: 'double' }] },
  { id: 'elsevier', name: 'Elsevier', widths: [{ mm: 90, key: 'single' }, { mm: 190, key: 'double' }] },
  { id: 'custom', name: 'Custom', widths: [] },
]
export const GRIDS: { r: number; c: number }[] = [
  { r: 1, c: 2 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 1, c: 3 }, { r: 2, c: 3 }, { r: 3, c: 2 }, { r: 1, c: 4 }, { r: 3, c: 3 },
]
export type CVD = 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia' | 'grayscale'
export const CVDS: CVD[] = ['normal', 'deuteranopia', 'protanopia', 'tritanopia', 'grayscale']
