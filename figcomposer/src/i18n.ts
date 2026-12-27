export type Lang = 'zh' | 'en'
const D = {
  title: ['FigComposer 科研多图拼版器', 'FigComposer · Journal Figure Composer'],
  subtitle: ['一键按顶刊栏宽拼版、体检 DPI、模拟色盲、导出 300/600 DPI PNG 与 SVG', 'Compose multi-panel figures at journal widths, check DPI, simulate colorblindness, export 300/600 DPI PNG & SVG'],
  images: ['1 · 子图', '1 · Panels'],
  drop: ['拖拽图片到此处，或点击选择（PNG / JPEG / WebP / SVG）', 'Drop images here or click to browse (PNG / JPEG / WebP / SVG)'],
  sample: ['加载示例实验图', 'Load Sample Lab Figures'],
  clear: ['清空', 'Clear'], up: ['上移', 'Move up'], down: ['下移', 'Move down'], del: ['删除', 'Remove'],
  empty: ['还没有图片。点上方“加载示例实验图”立刻体验。', 'No images yet. Click “Load Sample Lab Figures” to try it instantly.'],
  journal: ['2 · 期刊与宽度', '2 · Journal & width'], customW: ['自定义宽度 (mm)', 'Custom width (mm)'],
  single: ['单栏', 'single column'], double: ['双栏', 'double column'], w1: ['1 栏', '1 column'], w2: ['2 栏', '2 columns'], w3: ['3 栏(全宽)', 'full width'], mid: ['中等', 'mid'],
  layout: ['3 · 网格与标号', '3 · Grid & labels'], cols: ['列数', 'Columns'], gap: ['间距 (mm)', 'Gap (mm)'], margin: ['边距 (mm)', 'Margin (mm)'],
  labelStyle: ['标号样式', 'Label style'], labelSize: ['标号字号 (pt)', 'Label size (pt)'], labelPos: ['标号位置', 'Label position'], inside: ['图内左上', 'Inside top-left'], outside: ['图外左上', 'Outside top-left'],
  cvd: ['4 · 色盲模拟', '4 · Colorblind simulator'], normal: ['正常', 'Normal'], deuteranopia: ['绿盲', 'Deuteranopia'], protanopia: ['红盲', 'Protanopia'], tritanopia: ['蓝盲', 'Tritanopia'], grayscale: ['灰度打印', 'Grayscale'],
  cvdNote: ['仅影响预览，导出文件保持原色。', 'Preview only — exports keep original colors.'],
  preview: ['实时预览', 'Live preview'], check: ['规格体检', 'Spec check'], total: ['总尺寸', 'Total size'],
  vector: ['矢量', 'vector'], pass: ['达标', 'Pass'], warn: ['警告', 'Warning'], fail: ['不合格', 'Fail'],
  checkHint: ['≥300 DPI 绿 · 150–299 黄 · <150 红', '≥300 DPI green · 150–299 yellow · <150 red'],
  effDpi: ['有效 DPI', 'Effective DPI'], px: ['像素', 'Pixels'], at: ['成品宽', 'Printed width'],
  export: ['5 · 本地导出', '5 · Export locally'], png300: ['导出 PNG 300 DPI', 'Export PNG 300 DPI'], png600: ['导出 PNG 600 DPI', 'Export PNG 600 DPI'], svg: ['导出矢量 SVG', 'Export vector SVG'],
  exportNote: ['PNG 内嵌 pHYs 元数据，Word / Photoshop / 投稿系统识别为真实 DPI。', 'PNG embeds a pHYs chunk so Word / Photoshop / submission systems read the true DPI.'],
  privacy: ['100% 本地浏览器处理，未发表实验数据绝不上传服务器', '100% processed locally in your browser. Unpublished data is never uploaded.'],
  tooBig: ['画布过大，浏览器可能无法导出，请降低 DPI 或宽度', 'Canvas too large; browser may fail. Lower DPI or width.'],
  lowWarn: ['有子图 DPI 不足：请换更高分辨率原图，或选更窄的栏宽。', 'Some panels are below target DPI: use higher-res sources or a narrower column.'],
  lang: ['English', '中文'],
} as const
export type Key = keyof typeof D
export const tr = (l: Lang, k: Key) => D[k][l === 'zh' ? 0 : 1]
export const detectLang = (): Lang => (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en'
