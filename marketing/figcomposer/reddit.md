# FigComposer Reddit posts

Replace `https://figcomposer.thiago-tools.workers.dev` after deployment. Check each subreddit's self-promotion rules first; if a sub disallows tool links, post without the link and share it only if someone asks.

---

## r/PhD

**Title:** I got tired of assembling multi-panel figures in PowerPoint, so I built a browser tool for it

**Body:**
Fourth-year PhD student here. Every time I submit a paper I lose an afternoon to the same thing: stitching panels into a figure, then finding out the journal wants 89 mm and my "300 DPI" export is really 150 once the panels are scaled.

I've been spending about an hour a day with an AI coding assistant to build something for myself. It does a few things:

- Presets for Nature / Science / Cell / IEEE / Elsevier column widths (in mm)
- Auto-aligned grid with consistent Arial A/B/C/D labels
- Shows the effective DPI of each panel (red/yellow/green)
- Red-green colorblind and grayscale preview
- Exports PNG with real 300/600 DPI metadata, plus SVG

It runs entirely in the browser. Nothing is uploaded, which mattered to me because I don't want unpublished data going through someone's server.

It's free, no login: https://figcomposer.thiago-tools.workers.dev

It's a side project and surely has rough edges. What would you want from something like this? And which journal specs am I missing?

---

## r/GradSchool

**Title:** Small tool I made for my own thesis figures: checks effective DPI per panel (free, runs locally)

**Body:**
While putting together figures for my thesis chapters I kept getting bitten by panels that looked fine on screen but were too low-res once placed at the right width.

So I made a small web tool for myself. You drop in your panels, pick a target (e.g. Nature double column, 183 mm), and it lays them out in a grid, labels them A/B/C/D in Arial, and tells you each panel's effective DPI. It also has a colorblind/grayscale preview, since printed copies are often black and white.

Everything happens in your browser, no upload, no account. https://figcomposer.thiago-tools.workers.dev

Sharing in case it saves someone else an afternoon. If you try it and something breaks or feels off, I'd really like to hear about it.

---

## r/AskAcademia

**Title:** How do you handle figure specs across journals? (I built a checker for myself, curious about your workflow)

**Body:**
Every journal has different column widths, DPI requirements, and label rules, and I never remember them. My current workflow is a mix of PowerPoint, Illustrator, and re-reading author guidelines, which is error-prone.

How do you and your labs handle this? A shared template? A person who owns figures? Just trial and error with resubmissions?

I'm a PhD student and I ended up building a small browser tool for my own use that applies mm column widths for a few major publishers and flags low effective DPI per panel. It runs locally, so unpublished data stays on your machine. If anyone wants to look at it or tell me what's wrong with the approach: https://figcomposer.thiago-tools.workers.dev

Mostly I'm interested in how others do this, and whether journal specs I'm not aware of tend to cause trouble.
