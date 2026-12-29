# Academic Microtools

面向科研人员与硕博申请者的中英双语微工具矩阵。核心原则：**解决高赌注真实科研痛点、数据公开透明可核验、免费免登录**。

## 桌面目录结构
```text
academic-microtools/
├── README.md                  # 本文件（总控）
├── piradar/                   # ★ 核心旗舰：PI Radar（Cloudflare Worker API + Static Assets）
├── figcomposer/               # v0.1 练手作品：FigComposer（纯前端多图拼版，已上线）
├── rebuttalcomposer/          # 规格储备：RebuttalComposer（Day 1 规格）
├── daily-drops/               # 每日构建交接摘要（YYYY-MM-DD.md）
└── marketing/
    ├── brand/                 # 账号头像与中英 Bio 模板
    ├── piradar/               # PI Radar 全套营销资产
    │   ├── xiaohongshu.md     # 3 篇高转化小红书笔记
    │   ├── reddit.md          # r/PhD, r/GradSchool, r/postdoc 帖子
    │   ├── POSTING-GUIDE.md   # 5 分钟发布与防雷清单
    │   └── images/            # 5 张 3:4 小红书高清轮播图（待 qa-deployer 生成）
    └── figcomposer/           # FigComposer 营销资产与 5 张配图
```

## 当前项目状态
| 项目 | 定位 | 状态 |
|---|---|---|
| **PI Radar** | **核心旗舰（主攻）** | 已上线：https://piradar.thiago-tools.workers.dev（OpenAlex + NIH RePORTER + NSF 聚合）；营销文案与 5 张 3:4 小红书配图已就绪 |
| FigComposer | v0.1 练手作品 | 已上线：`https://figcomposer.thiago-tools.workers.dev`（营销文案与 5 张配图已完成） |
| RebuttalComposer | 候选规格 | Day 1 规格完成：[rebuttalcomposer/SPEC.md](./rebuttalcomposer/SPEC.md) |
| 每日交接日志 | 过程记录 | [daily-drops/2026-12-29.md](./daily-drops/2026-12-29.md) |

## ★ 核心旗舰：PI Radar（欧美导师/课题组「经费与产出避坑雷达」）
针对申博、CSC 联培、海外博后及轮转选组等高赌注决策场景，服务端实时聚合 **NIH RePORTER + NSF Award Search + OpenAlex** 三大官方公开数据库：
- **经费与 Funding Runway**：当前在研美国联邦项目数、在研总金额（USD）、最晚结题日期，每条经费附官方原链接核验
- **课题组产出与带队信号**：近 5 年发文趋势、高频期刊、末位/通讯作者占比、**近 5 年独立第一作者人数**
- **学术风险体检**：自动检测公开撤稿记录（Retraction Check）
- **双导师同屏 PK + 3:4 报告图导出**：方便横向对比多个 Offer 或保存分享

> 数据边界说明：经费数据目前覆盖美国 NIH / NSF 官方公开库，不含企业赞助、高校启动经费及非美基金（ERC / UKRI / 国自然等），前端会针对非美高校自动提示。

## 后续演进方向（按用户反馈排序）
1. **PI Radar 深化**：补齐欧洲 ERC、英国 UKRI、德国 DFG、加拿大 CIHR 等公开经费库；增强同名学者消歧与合作网络指标
2. **其他高价值科研工具候选**：RebuttalComposer（审稿回复拆解与追踪）、期刊投稿规格/配色体检、统计结果规范化

## 下一步
1. 完成 PI Radar 构建、API 实测与 Cloudflare 部署
2. ✅ PI Radar 已上线（https://piradar.thiago-tools.workers.dev）、5 张 3:4 小红书配图已生成并回填链接
3. 按 `marketing/piradar/POSTING-GUIDE.md` 启动小红书与 Reddit 发布，收集数据源需求
