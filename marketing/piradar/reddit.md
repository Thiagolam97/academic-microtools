# PI Radar Reddit Posts

Replace `https://piradar.thiago-tools.workers.dev` after deployment. Check each subreddit's self-promotion rules before posting; if direct links aren't allowed in the body, remove the URL and share it only when people ask.

---

## r/PhD

**Title:** I got tired of jumping between NIH RePORTER, NSF, and Scholar to vet potential advisors, so I built a free lookup tool

**Body:**
PhD student here. While helping a labmate evaluate a few postdoc offers (and thinking about my own next step), I realized how tedious it is to do basic due diligence on a lab. You have to check NIH RePORTER for active grants, NSF separately, then dig through publications to see if trainees are actually getting first-author papers or if the PI is mostly a middle author on collaborations.

I spent about an hour a day building a small web tool for myself that pulls **OpenAlex, NIH RePORTER, and NSF Award Search** into one view: https://piradar.thiago-tools.workers.dev

What it shows once you pick the right person (it does name/institution disambiguation first via OpenAlex):
- Active US federal grants (NIH + NSF), total funding, and **Funding Runway** (latest project end date)
- Every grant links straight back to the official NIH RePORTER or NSF page so you can verify it yourself
- 5-year publication trend, top venues, and last/corresponding author share
- Number of unique first authors over the last 5 years (rough proxy for lab size and trainee output)
- Retraction check (flags any retracted works indexed in OpenAlex)
- Side-by-side **Compare Mode** for weighing two PIs, plus a PNG summary export

Big caveats I want to be upfront about:
1. Grant data currently only covers US federal funding (NIH/NSF)—it won't catch HHMI, industry funding, startup packages for new APs, or non-US grants like ERC/UKRI. The UI flags this clearly for non-US institutions.
2. Public metrics obviously can't tell you whether a PI is toxic or supportive—you still have to talk to current and former students. This is just for catching objective stuff like expiring grants or stalled output before you invest time.

It's free, no login required. Curious what else you all check when vetting a lab, and which international grant databases (ERC? UKRI? DFG? CIHR?) would actually be useful to add next.

---

## r/GradSchool

**Title:** Made a free tool to check a PI's active grants, funding runway, and trainee first-author output (NIH + NSF + OpenAlex)

**Body:**
When applying to PhD programs or picking rotation labs, it's surprisingly hard to tell from a lab website whether a PI actually has funding for the next few years or whether students are regularly publishing first-author papers.

I'm a PhD student and built a small tool for myself that aggregates three public databases—**NIH RePORTER, NSF Award Search, and OpenAlex**—into a single page: https://piradar.thiago-tools.workers.dev

You search a professor's name, pick the right match by institution, and it pulls:
- Active NIH/NSF grants and the latest grant end date (with direct links to the official NIH/NSF records to verify)
- 5-year publication count, common journals, and how often the PI is last author
- How many distinct first authors published with them in the last 5 years
- Whether any indexed papers have been retracted
- A side-by-side compare view if you're deciding between two labs

A few important disclaimers: this only pulls US federal grants (NIH/NSF), so new assistant professors on startup funds, industry-funded labs, or PIs outside the US won't show grants here. And obviously numbers don't replace talking to current grad students about lab culture.

Sharing in case it helps anyone currently going through interviews or rotations. If you try it on a PI you know and spot matching issues or missing data, I'd really appreciate the feedback.

---

## r/postdoc

**Title:** Built a quick public-data checker for vetting postdoc PIs (NIH/NSF funding runway, unique first authors, retraction check)

**Body:**
One of the biggest risks when taking a postdoc is walking into a lab whose main grant expires in 8 months, or where trainees rarely get first-author papers out the door. Most of that information is public, just annoying to piece together across multiple sites.

I'm a PhD student and put together a small free tool that queries **NIH RePORTER, NSF, and OpenAlex** live and puts everything on one screen: https://piradar.thiago-tools.workers.dev

Key things it pulls (with clickable links back to the official NIH/NSF award pages for verification):
- **Funding Runway**: active NIH/NSF grants, total USD, and latest end date
- **Trainee output proxy**: count of unique first authors in the past 5 years, plus 5-year publication trend and last-author ratio
- **Retraction check**: flags any retracted papers in OpenAlex
- **Side-by-side comparison**: compare two potential postdoc PIs on one screen when weighing offers

Limitations to keep in mind:
- Funding is US federal only (NIH + NSF), so it misses private foundations, industry contracts, intramural funding, and non-US agencies (ERC, UKRI, etc.).
- Name matching between OpenAlex and NIH/NSF isn't 100% immune to edge cases, which is why every grant links to the official source.
- Still no substitute for emailing current and former postdocs about mentorship and expectations.

No login, no paywall. If anyone here is on the postdoc market and tries it out, I'd love to know what feels missing or what non-US funding APIs I should prioritize next.
