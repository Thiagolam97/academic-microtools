export interface CandidatePI {
  id: string // OpenAlex short ID e.g. A5067184382
  name: string
  institution: string
  countryCode: string
  hIndex: number
  worksCount: number
  citedByCount: number
  topics: string[]
}

export interface GrantItem {
  id: string
  source: 'NIH' | 'NSF'
  projectNum: string
  title: string
  amount: number
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  isActive: boolean
  organization: string
  url: string
}

export interface YearStat {
  year: number
  works: number
  citations: number
}

export interface VenueStat {
  name: string
  count: number
}

export interface RetractedPaper {
  id: string
  title: string
  year: number
  url: string
}

export interface HealthSignal {
  level: 'green' | 'yellow' | 'red'
  category: 'funding' | 'mentorship' | 'leadership' | 'output' | 'integrity'
  titleZh: string
  titleEn: string
  detailZh: string
  detailEn: string
}

export interface SourceStatus {
  ok: boolean
  count: number
  error?: string
}

export interface PIReport {
  generatedAt: string
  profile: {
    id: string
    name: string
    institution: string
    countryCode: string
    orcid: string | null
    hIndex: number
    i10Index: number
    worksCount: number
    citedByCount: number
    topics: string[]
    openAlexUrl: string
  }
  publications: {
    windowYears: [number, number]
    total5y: number
    citations5y: number
    yearly: YearStat[]
    lastOrCorrespondingCount: number
    lastOrCorrespondingPct: number
    uniqueFirstAuthors5y: number
    topVenues: VenueStat[]
    retractedCount: number
    retractedPapers: RetractedPaper[]
  }
  funding: {
    activeGrantCount: number
    activeTotalUsd: number
    totalGrantsFound: number
    latestEndDate: string | null // YYYY-MM-DD
    runwayMonths: number | null
    grants: GrantItem[]
    isUsInstitution: boolean
  }
  signals: HealthSignal[]
  sources: {
    openalex: SourceStatus
    nih: SourceStatus
    nsf: SourceStatus
  }
}
