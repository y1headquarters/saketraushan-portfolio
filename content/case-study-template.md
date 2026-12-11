# Case study template

Derived from the *structure* of Surbhi Singh's case studies (surbhisingh.me/work/*: airtel, y1, 1mg, lido4d, flight-planning-rules, ephealthinsurance, pehchaan, brisky). Only format and layout are recorded here. None of her text is reused; all copy for Saket's pages comes from his own writing (see `projects.json`).

## 1. Homepage card

Two tiers on the homepage:

**Selected work** (large cards, 4 max). Each card is one link to the case study:

| Field | Notes |
|---|---|
| `name` | Product name, not the client (e.g. "Airtel Thanks", "Lido Flight 4D") |
| `client logo + industry` | Meta row: small client logo, then a separator dot and the industry ("· Fintech") |
| `summary` | One sentence. Either outcome-first ("Turned X into Y") or problem-then-action ("300 downloads, only 7 deposits. I found out why and…"). Plain words, first person allowed |
| `stats[]` | 1–3 stat pairs: big value (`43%`, `₹2.5M+`, `6 → 1,000`) and a short caption. Before→after arrows are used where there is a baseline |
| `visual` | A collage of 2–4 real product screens (phones overlapping) plus one floating **stat chip** (label / big value / small caption) laid over the collage |

**More work** (smaller archive cards): visual collage with stat chip, `name`, meta line (`Client · domain`), one-sentence summary. No stats row.

## 2. Case-study page skeleton

1. **Back link** ("← All work").
2. **Hero** (`cs-hero`)
   - `h1`: product name, or "Before to After" ("Y1 Card to Y1 Money").
   - **Date/role line** (`cs-date`): `Month YYYY – Month YYYY · Role, Company/Domain`.
   - **Lede** (`cs-lede`): 2–4 sentences. Opens with the hard number or the tension, ends with what the designer did and that it shipped.
   - Full-width hero figure or collage of final screens.
3. **Sticky section sub-nav** (`cs-subnav`): one pill per section, anchor-linked (e.g. Context · Role · Discovery · Workshops · Users · Insights · Challenges · Design · Outcome · Reflection).
4. **Sections** (`cs-section`), each with a small uppercase **eyebrow** (`cs-eyebrow`: "Context", "Discovery · Workshops", "Challenges & trade-offs") above a **sentence-style h2** that states the finding, not the stage ("The card was in the way", "Ideas that failed"). Sub-points use `h3`, numbered when they are design decisions ("1. Say what it is").
5. **Pager** (`cs-pager`): previous / next case study, plus "Back to all work".
6. Image **lightbox** for every figure (prev/next/count/close).

## 3. Section order (canonical) and layout per section

| # | Section (eyebrow) | Purpose | Layout components |
|---|---|---|---|
| 1 | **Context / Background** | What the product is, the market moment, why it matters | Paragraphs; `cs-cards` grid (2–4 small cards: h4 value + one line) for offer/features; `grid6` gallery of the *existing* journey |
| 2 | **My role** | Scope, team, who decided what | Short paragraph; role cards (one per person: CEO / PM / Dev / Me); optional workshop photo (e.g. RACI) as wide figure with caption |
| 3 | **Problem** | The measurable gap | `cs-callout` (small label + one bold sentence with the numbers), or a funnel of 2–3 numbers |
| 4 | **Discovery / Research** | Methods and why each was chosen | Paragraphs; `cs-list` (bold lead-in + sentence); `cs-note` for honest limits ("~7 people per round is directional") |
| 5 | **Workshops** | Team sessions that framed the problem | `cs-tabs` (one tab per workshop: name + question as h3, "Why:" line, outcome) with wide board photo |
| 6 | **Users / Interviews** | What people said | 3–4 **finding cards** (`cs-card cs-finding`: "Finding N" label, h4 claim, one-line evidence, verbatim quote); `cs-quote` blockquotes with attribution in `<small>`; a closing bold one-liner |
| 7 | **Insights** | Synthesis | Labelled callouts: "The core problem", "How might we…"; "Breaking it down" list |
| 8 | **Challenges & trade-offs** | Constraints, failed ideas, hard conversations | h3 per challenge; "Ideas that failed" with single figures; trade-off list (choice → cost) |
| 9 | **Design / Solution** | The shipped decisions | Numbered h3 per decision → figure(s) with captions → `cs-result` line (one-sentence measured effect, e.g. "click-through 4% → 12%"). **Before/after** figures (`cs-fig ba`): two images side by side, each labelled "Before: …" / "After: …" |
| 10 | **Outcome** | Results | `cs-stats` row (2–3 big values + captions); `cs-note` "My part of it" (honest attribution); "What happened next / to the rest" |
| 11 | **Reflection / What I learned** | Lessons | `cs-list` with bold lead-ins; optional "What I'd do differently"; optional testimonial `cs-quote` |
| — | Appendix (optional) | Wireframes, audits | `cs-seq` tile grid with caption |

Variants seen: research-heavy pages add "Design evolution" (Round 1…N, each h3 + narrow fig + wide fig); enterprise pages add a priority matrix (2×2) and a competitive-audit tile grid; founder stories (Brisky) drop Role/Users and read as a narrative ending in a stats row.

## 4. Figure types

- `cs-fig` (default, phone screens in a row), `wide` (full-bleed board/desktop), `single`, `land` (landscape), `grid6` (6-up screen grid), `ba` (before/after pair with labels), `cs-flow` (step flow), `cs-collage` (overlapping phones + stat chip).
- Every figure gets a `figcaption` that says what to look at, not what it is.

## 5. Writing style

- Headlines are claims ("A good offer that people never saw"), not stage names.
- Numbers early, sources stated, limits admitted in a note.
- Short sentences, first person, no buzzwords.

## 6. Mapping Saket's Webflow material onto this structure

His Webflow pages use: Overview (Problem / Challenge / Solution / Impact four-up) → Discover → Key takeaways → Competitive analysis → Define (UX research & design system) → Ideate → Prototype → Impact. In `projects.json` these map to: `context` (overview + Problem/Challenge/Solution/Impact as cards), `role`, `discovery` (+ competitive analysis), `insights` (key takeaways, only where genuine), `design-system` (Define), `ideate`, `design` (Prototype), `outcome` (Impact). There is no source material for Workshops, Users (quotes), Challenges or Reflection on the Nagarro projects, so those sections are omitted rather than invented.

## 7. Gaps in our `work/y1.html` vs Surbhi's Y1 page structure

Our page has: hero (tags, lede, meta-row), Why Y1, Version one, Problem (funnel), Listening (4 finding cards + pull quote + HMW), Decisions, Design (3 decisions + galleries), Outcome, What I took from it (+ credit), next-case link, pill nav.

Missing or thinner than hers:

1. **My role section** – no dedicated Role section (only a meta-row cell). Hers has role cards per person (CEO / PM / Dev / Designer) and a RACI workshop photo.
2. **Discovery / method section** – nothing explaining *what research was done and why* (methods, who was interviewed, how many).
3. **Workshops section** – no Premortem / Sailboat workshops (tabbed panels with board photos). Note: the Webflow home "strategy" block has Saket's own workshop boards (Customer journey map, Purpose-Positioning-Placement, Functional framework, Brand architecture, Diagnosis-Insight-Action) — now in `assets/work/y1-financial-identity/workshop-*.webp`, usable here.
4. **Verbatim user quotes** – our finding cards have no "Finding N" label and no quote per finding; no standalone `cs-quote` blockquotes.
5. **Insights callouts** – our HMW is an inline sentence; hers has labelled "core problem" / "How might we" callouts and a "Breaking it down" list.
6. **Challenges & trade-offs** – our "Decisions" list covers trade-offs, but there is no "hard conversation" sub-section (for Saket: hearing the findings as the founder whose idea the card was) and no "ideas that failed".
7. **Figure captions** – our galleries have no captions; hers caption every figure.
8. **Outcome stats row** – our Outcome is a headline + paragraph; hers uses a `cs-stats` row (big numbers) plus "What happened to the rest". Available verified numbers from Saket's pages: ₹2.5M+ AUM in 8 months, 2500+ app downloads, Shark Tank India S4 round-1 selection.
9. **Existing-journey grid** – our v1 gallery exists but is not framed as "the existing journey" with captions; "Planned next" (JINI) is folded into v1 text (hers keeps it as a separate, currently hidden, sub-section).
10. **Pager** – ours has only "Next"; hers has Previous + Back to all work + Next.
11. **Date line** – ours gives "2025 – 2026"; hers states month-level range and role in one line under the h1.
