import type { GrantItem, HealthSignal } from './types'
import type { WorksSummary } from './openalex'

function fmtUsd(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`
  return `$${n}`
}

export function buildHealthSignals(params: {
  isUsInstitution: boolean
  activeGrants: GrantItem[]
  activeTotalUsd: number
  latestEndDate: string | null
  runwayMonths: number | null
  works: WorksSummary
}): HealthSignal[] {
  const { isUsInstitution, activeGrants, activeTotalUsd, latestEndDate, runwayMonths, works } = params
  const signals: HealthSignal[] = []

  // 1. Funding Runway
  if (activeGrants.length > 0 && runwayMonths !== null && latestEndDate) {
    if (runwayMonths >= 18) {
      signals.push({
        level: 'green',
        category: 'funding',
        titleZh: `在研联邦经费充裕，持续至 ${latestEndDate.slice(0, 7)}`,
        titleEn: `Strong federal funding runway through ${latestEndDate.slice(0, 7)}`,
        detailZh: `检索到 ${activeGrants.length} 项在研 NIH/NSF 项目，最近年度/在研资助约 ${fmtUsd(activeTotalUsd)}（剩余约 ${runwayMonths} 个月）。`,
        detailEn: `${activeGrants.length} active NIH/NSF grant(s) totaling ~${fmtUsd(activeTotalUsd)} (~${runwayMonths} months runway).`,
      })
    } else if (runwayMonths >= 6) {
      signals.push({
        level: 'yellow',
        category: 'funding',
        titleZh: `在研经费将在 ${runwayMonths} 个月内到期（${latestEndDate.slice(0, 7)}）`,
        titleEn: `Federal funding expires within ${runwayMonths} months (${latestEndDate.slice(0, 7)})`,
        detailZh: `共 ${activeGrants.length} 项在研项目（约 ${fmtUsd(activeTotalUsd)}），套磁/面试时建议询问续期或新基金计划。`,
        detailEn: `${activeGrants.length} active grant(s) (~${fmtUsd(activeTotalUsd)}). Ask about renewals or upcoming grants during interviews.`,
      })
    } else {
      signals.push({
        level: 'red',
        category: 'funding',
        titleZh: `在研联邦经费即将结题（${latestEndDate.slice(0, 7)}）`,
        titleEn: `Active federal grants nearing expiration (${latestEndDate.slice(0, 7)})`,
        detailZh: `剩余窗口不足 6 个月，建议核实是否有未公开的企业赞助、校内启动经费或待批基金。`,
        detailEn: `Less than 6 months left on public federal grants. Verify non-federal or pending funding.`,
      })
    }
  } else if (!isUsInstitution) {
    signals.push({
      level: 'yellow',
      category: 'funding',
      titleZh: '非美国机构：NIH/NSF 仅覆盖美国联邦经费',
      titleEn: 'Non-US institution: NIH/NSF only cover US federal grants',
      detailZh: '未检索到美国联邦在研项目属正常情况，请另行核查 ERC / UKRI / DFG / NSFC 等当地基金库。',
      detailEn: 'No US federal grants expected here. Check local databases (ERC, UKRI, DFG, NSFC, etc.).',
    })
  } else {
    signals.push({
      level: 'yellow',
      category: 'funding',
      titleZh: '未检索到在研 NIH/NSF 联邦项目',
      titleEn: 'No active NIH/NSF federal grants found',
      detailZh: '该导师可能依赖企业资助（如 AI/CS 领域）、HHMI、国防 DARPA/DoD 或校内经费，建议面试确认资助来源。',
      detailEn: 'Funding may come from industry (common in CS/AI), HHMI, DoD/DARPA, or internal funds. Confirm in interviews.',
    })
  }

  // 2. Mentorship / Unique First Authors
  if (works.uniqueFirstAuthors5y >= 10) {
    signals.push({
      level: 'green',
      category: 'mentorship',
      titleZh: `近 5 年培养 ${works.uniqueFirstAuthors5y} 位独立一作，学生出文章活跃`,
      titleEn: `${works.uniqueFirstAuthors5y} unique first authors in 5 years`,
      detailZh: '课题组具备稳定的一作培养能力与团队规模，学生/博后发一作机会多。',
      detailEn: 'Strong track record of trainees publishing first-author papers across the lab.',
    })
  } else if (works.uniqueFirstAuthors5y >= 3) {
    signals.push({
      level: 'yellow',
      category: 'mentorship',
      titleZh: `近 5 年有 ${works.uniqueFirstAuthors5y} 位独立一作（小而精或新组）`,
      titleEn: `${works.uniqueFirstAuthors5y} unique first authors in 5 years (compact lab)`,
      detailZh: '可能是较小规模团队或偏慢工出细活方向，建议结合组内人数评估指导密度。',
      detailEn: 'Indicates a smaller group or longer publication cycle; check lab headcount for mentoring ratio.',
    })
  } else {
    signals.push({
      level: 'red',
      category: 'mentorship',
      titleZh: `近 5 年独立一作人数偏少（${works.uniqueFirstAuthors5y} 人）`,
      titleEn: `Low unique first-author count (${works.uniqueFirstAuthors5y} in 5 years)`,
      detailZh: '可能是刚建组 AP、纯合作型教授或近年带学生较少，建议重点核实往届学生毕业去向。',
      detailEn: 'Could be a brand-new PI, collaborator-focused researcher, or low recent trainee output.',
    })
  }

  // 3. Leadership (Last / Corresponding Author)
  if (works.total5y > 0) {
    if (works.lastOrCorrespondingPct >= 45) {
      signals.push({
        level: 'green',
        category: 'leadership',
        titleZh: `通讯/末位作者占比 ${works.lastOrCorrespondingPct}%，核心带队产出稳健`,
        titleEn: `${works.lastOrCorrespondingPct}% last/corresponding author share`,
        detailZh: `近 5 年抽样论文中有 ${works.lastOrCorrespondingCount} 篇为末位或通讯作者，说明其真正主导课题方向。`,
        detailEn: `${works.lastOrCorrespondingCount} papers as senior/corresponding author, confirming active lab leadership.`,
      })
    } else if (works.lastOrCorrespondingPct >= 20) {
      signals.push({
        level: 'yellow',
        category: 'leadership',
        titleZh: `通讯/末位作者占比 ${works.lastOrCorrespondingPct}%（合作发文居多）`,
        titleEn: `${works.lastOrCorrespondingPct}% last/corresponding author share (collaborative)`,
        detailZh: '大量产出属于跨组合作，进组前建议确认日常实际指导老师是谁。',
        detailEn: 'Many papers are collaborative; clarify who provides day-to-day mentorship.',
      })
    } else {
      signals.push({
        level: 'red',
        category: 'leadership',
        titleZh: `通讯/末位作者占比仅 ${works.lastOrCorrespondingPct}%`,
        titleEn: `Only ${works.lastOrCorrespondingPct}% last/corresponding author share`,
        detailZh: '主导发文比例较低，可能处于行政岗、半退休状态或尚未独立带组。',
        detailEn: 'Low senior-author ratio; may be in administration, winding down, or not independently leading papers.',
      })
    }
  }

  // 4. Retraction / Integrity
  if (works.retractedCount === 0) {
    signals.push({
      level: 'green',
      category: 'integrity',
      titleZh: '0 篇撤稿记录（OpenAlex 全周期核查通过）',
      titleEn: '0 retracted papers (OpenAlex career-wide check)',
      detailZh: '在 OpenAlex 公开学术索引中未检出撤稿论文。',
      detailEn: 'No retracted publications detected in OpenAlex career-wide index.',
    })
  } else {
    signals.push({
      level: 'red',
      category: 'integrity',
      titleZh: `检测到 ${works.retractedCount} 篇撤稿记录，请重点核查原因`,
      titleEn: `${works.retractedCount} retracted paper(s) flagged — verify cause`,
      detailZh: '撤稿可能是诚实勘误也可能是学术不端，请点击下方论文链接查看官方撤稿声明。',
      detailEn: 'Retractions range from honest error to misconduct. Inspect the retraction notices below.',
    })
  }

  return signals
}
