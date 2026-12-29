export type Lang = 'zh' | 'en'

const D = {
  brand: ['PI Radar', 'PI Radar'],
  tagline: [
    '欧美导师 / 课题组「经费与产出避坑雷达」',
    'PI Funding Runway & Lab Output Intelligence',
  ],
  heroTitle: [
    '套磁 / 申博 / 博后前，10 秒看清导师真实经费与带学生产出',
    'Check a PI’s real grant runway, student output & retraction record in 10 seconds',
  ],
  heroSub: [
    '实时直连 NIH RePORTER、NSF 与 OpenAlex 官方公开数据库，拒绝传言，用一手数据避坑。',
    'Live aggregation from NIH RePORTER, NSF Award Search, and OpenAlex — verifiable links, zero rumors.',
  ],
  namePlaceholder: ['输入导师英文姓名（如 Jennifer Doudna）', 'Enter PI name (e.g., Jennifer Doudna)'],
  instPlaceholder: ['学校关键词（可选，防重名）', 'Institution (optional, avoids homonyms)'],
  searchBtn: ['扫描导师', 'Scan PI'],
  searching: ['正在检索候选导师…', 'Searching OpenAlex…'],
  loadingReport: ['正在并行拉取 OpenAlex + NIH + NSF 实时数据…', 'Querying OpenAlex + NIH RePORTER + NSF in parallel…'],
  quickTry: ['一键体验知名导师（真实实时数据）：', 'Try live reports instantly:'],
  pickCandidate: ['找到多位候选人，请选择目标导师（避免重名查错）：', 'Multiple matches found — pick the right PI:'],
  noCandidate: ['未找到匹配导师，请检查英文拼写或去掉学校关键词重试。', 'No matching PIs found. Check spelling or broaden institution.'],
  works: ['篇论文', 'works'],
  citations: ['引用', 'citations'],
  compareTab: ['双导师 PK 对比', 'Compare PIs'],
  backToReport: ['返回体检报告', 'Back to Report'],
  addToCompare: ['加入 PK 对比', 'Add to Compare'],
  inCompare: ['已加入 PK', 'In Compare'],
  compareFull: ['对比栏已满（最多 2 位），点击右上角查看 PK', 'Compare tray full (max 2) — open Compare view'],
  exportPng: ['导出 3:4 体检长图 (PNG)', 'Export 3:4 Report Card (PNG)'],
  exporting: ['正在生成长图…', 'Rendering PNG…'],
  hIndex: ['h-index', 'h-index'],
  activeFunding: ['在研 NIH/NSF 经费', 'Active NIH/NSF Funding'],
  fundingRunway: ['最晚经费到期', 'Funding Runway'],
  uniqueFirstAuthors: ['近 5 年独立一作', 'Unique 1st Authors (5y)'],
  retractionCheck: ['撤稿核查', 'Retraction Check'],
  noRetraction: ['0 撤稿 · 绿灯', '0 Retractions'],
  retractedFound: ['篇撤稿 · 红灯', 'Retracted'],
  activeGrantsSub: ['项在研项目', 'active grant(s)'],
  noActiveGrants: ['无美国联邦在研项目', 'No active US federal grants'],
  monthsLeft: ['个月剩余', 'mo left'],
  nonUsShort: ['非美国机构', 'Non-US'],
  signalsTitle: ['课题组健康与避坑信号', 'Lab Health & Risk Signals'],
  trendTitle: ['近 5 年发文趋势与引用', '5-Year Publication & Citation Trend'],
  papersLabel: ['发文数', 'Papers'],
  citesLabel: ['累计引用', 'Citations'],
  lastAuthorShare: ['末位 / 通讯作者占比', 'Last / Corresponding Author'],
  topVenues: ['近 5 年高频发表期刊 / 会议 Top 5', 'Top 5 Publication Venues (5y)'],
  noVenues: ['暂无期刊统计', 'No venue data'],
  retractionAlertTitle: ['检测到撤稿记录（点击核查官方声明）', 'Retracted Papers Detected (Verify Notice)'],
  grantsTitle: ['NIH / NSF 官方经费明细（点击编号可直达官网核验）', 'NIH / NSF Grant Details (Click to Verify Officially)'],
  grantSource: ['来源', 'Source'],
  grantNum: ['项目编号', 'Grant #'],
  grantTitle: ['项目标题', 'Project Title'],
  grantAmount: ['金额 (USD)', 'Amount (USD)'],
  grantPeriod: ['起止时间', 'Period'],
  grantStatus: ['状态', 'Status'],
  statusActive: ['在研', 'Active'],
  statusEnded: ['已结题', 'Ended'],
  noGrantsMsg: [
    '未在 NIH RePORTER 或 NSF 公开库中检索到该导师近 8 年的匹配项目。',
    'No matching NIH RePORTER or NSF awards found in the past 8 years.',
  ],
  sourcesTitle: ['数据源实时状态', 'Live Data Sources'],
  disclaimer: [
    '客观免责声明：经费数据实时取自美国 NIH RePORTER 与 NSF 公开数据库，不含企业赞助（如 AI 大厂资助）、HHMI、国防部 DARPA、欧洲 ERC、英国 UKRI 或中国国自然等其他渠道；学术指标取自 OpenAlex。仅供选导师客观参考，请在套磁/面试中进一步核实。',
    'Objective Disclaimer: Funding data is fetched live from US NIH RePORTER and NSF public APIs and does not include industry gifts, HHMI, DoD/DARPA, ERC, UKRI, or NSFC grants. Publication metrics come from OpenAlex. Use as an objective starting point and verify in interviews.',
  ],
  compareTitle: ['双导师同屏 PK 对比', 'Side-by-Side PI Comparison'],
  compareEmpty: [
    '请先搜索或点击首页示例导师，在报告页点击「加入 PK 对比」（支持 2 位导师同屏对比）。',
    'Search or open any PI report and click "Add to Compare" (up to 2 PIs) to compare side by side.',
  ],
  compareNeedOneMore: [
    '已添加 1 位导师，再添加 1 位即可开启双导师同屏 PK！',
    '1 PI added — add 1 more PI to compare side by side!',
  ],
  remove: ['移除', 'Remove'],
  metric: ['核心指标', 'Metric'],
  total5y: ['近 5 年总发文', '5-Year Papers'],
  langSwitch: ['English', '中文'],
} as const

export type Key = keyof typeof D
export const tr = (lang: Lang, key: Key) => D[key][lang === 'zh' ? 0 : 1]
export const detectLang = (): Lang =>
  (typeof navigator !== 'undefined' && (navigator.language || '').toLowerCase().startsWith('zh'))
    ? 'zh'
    : 'en'

export function fmtUsd(n: number): string {
  if (!n) return '$0'
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`
  return `$${n.toLocaleString()}`
}
