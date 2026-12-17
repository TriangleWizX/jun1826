# AGENTS-CORE.md

Lean subset of AGENTS.md for Claude Code. AGENTS.md stays the full source for Codex/agy. For ad work read the Ad Studio section of AGENTS.md and tools/ads/CODEX-HANDOFF-ADS.md.

## Project

This repository powers `https://senseisandy.com`, the website for Sensei Sandy BJJ in Tannersville, NY.

The site should stay:
- Fast on mobile
- Beginner-friendly
- Easy to maintain
- SEO-conscious
- Conversion-focused
- Safe to edit without breaking existing pages

Primary business goal: help kids, teens, and adults confidently book a Free Intro class.

Core CTA language:
- Reserve Free Intro
- Text Sandy
- Start calm. Train smart.
- Your first class is a coached learning experience

Phone CTA:
- +1 (917) 736-8649

## Brand and UX Rules

Write and design for first-time students, parents, and returning adults.

Prioritize:
- Calm
- Safety
- Beginner Lane
- Room tour
- Safety walkthrough
- Skill-based resistance activities begin at the right pace from day one
- Reschedule by text
- Tannersville, Hunter, Windham, Haines Falls, Catskills local relevance

Avoid:
- Aggressive fight language
- Overly technical BJJ jargon in primary CTAs
- Generic martial arts copy
- Duplicate hero sections
- Duplicate schedule blocks
- Private lessons competing with Kids, Teens, and Adults as the first user choice

## Tech Stack Assumptions

The site uses:
- HTML
- CSS
- JavaScript
- Bootstrap 5.3.3
- Bootstrap Icons
- Static assets

Before changing structure, inspect the actual repository files.

Do not assume a framework unless the repo clearly uses one.

## MCP Usage Policy

- Use `openaiDeveloperDocs` for any OpenAI, ChatGPT, Codex, MCP, tool-calling, model, API, SDK, or policy-related implementation or guidance work before using other sources.
- Use `context7` for framework, package, build tooling, CSS, JavaScript, Node.js, Bootstrap, and deployment documentation lookups before making implementation changes.
- Prefer official documentation as the primary source of truth; use secondary sources only when official docs are insufficient, and clearly label those cases.
- Do not add, upgrade, or replace dependencies unless required for the task; when needed, document why the dependency is necessary and what alternatives were considered.
- Never expose, log, or commit secrets, tokens, credentials, or private keys; when examples are needed, use obvious placeholders.
- Default MCP interactions to read-only actions; perform write, mutation, or destructive operations only when explicitly required by the task and scoped to the smallest safe change.
- For website-impacting edits, verify before finalizing: mobile layout, desktop layout, CTA visibility, accessibility basics, internal links, and SEO metadata.
- AGENTS.md precedence note: global and project-level guidance both apply; when they conflict, the project-level AGENTS.md guidance takes precedence for this repository.

## CSS Rules

Use the smallest safe CSS change.

Preserve the Sensei Sandy palette when possible:

```css
--ss-green: #116A42;
--ss-teal: #289FA1;
--ss-cyan: #00DDE0;
--ss-brown: #8B522E;
--ss-slate: #306061;
--ss-ink: #362B24;
--ss-bg: #FBFAF8;
--ss-surface: #FFFFFF;
--ss-surface2: #F4F1ED;
--ss-text: #1F1712;
--ss-muted: #4F433C;
--ss-border: rgba(54, 43, 36, 0.14);Prefer:

Global rules in global/base CSS
Reusable component rules in component CSS
Page-only rules in page CSS

Avoid:

Repeating the same CTA/card/button styles across many files
Adding new CSS files unless necessary
Creating specificity wars
Using !important unless there is no safer fix
Mobile Rules

Mobile is the priority.

For mobile:

Keep the hero short
Put the main action above the fold
Use one clear primary CTA
Keep sticky action bars simple
Prevent layout shift
Avoid huge embeds loading above the fold
Lazy-load non-critical media
Make tap targets easy to hit

For desktop:

Preserve clean spacing
Use grids where helpful
Do not add clutter just because there is more space
SEO Rules

Before changing SEO-sensitive pages, check:

Title tag
Meta description
Canonical
Robots meta
H1
Internal links
Structured data
Image alt text
Local relevance
Duplicate content risk

For local pages, include natural references to:

Tannersville
Hunter
Windham
Haines Falls
Catskills
Nearby class schedule
Free Intro
Kids, teens, and adults when relevant

Do not keyword-stuff.

Conversion Rules

Each page should answer one main question.

Common page jobs:

Homepage: Which first class fits me?
Schedule: Can I make this work this week?
Kids page: Is this safe and good for my child?
Teens page: Will my teen feel confident and accepted?
Adults page: Can I start even if I am out of shape?
Instagram page: What should I click first?
Glossary: What does this BJJ term mean and how do I start?

Preferred page flow:

Clear promise
Class or audience fit
Safety and beginner reassurance
Proof
Schedule or next step
Final CTA
Content Rules

Use short, clear copy.

Default reading level: simple adult-friendly language.

Use:

Specific class times when known
Clear local intent
Calm proof
Parent reassurance
“Free Intro” language

Avoid:

Hype without proof
Long abstract claims
Unclear CTAs
Duplicate paragraphs
Unverified review counts
Schedule Rules

Use the current schedule from the Vibe Editing workspace's `brand/schedule-authority.json` as the source of truth for schedule-sensitive work. Keep this repository's schedule guidance aligned with that file; do not copy older schedule details into new content.

Current Tannersville references in that authority:

- Kids & Teens: Monday through Friday at 5:00 PM
- Adults: Monday through Friday at 6:00 PM
- Saturday Adult No-Gi: 9:00 AM to 10:00 AM
- Private lessons: request-based unless the authority declares a public recurring slot

When editing schedule UI:

Mobile should use simple day cards
Desktop can use a weekly grid
Do not show duplicate schedule systems at the same breakpoint
Keep private lessons secondary unless the page is specifically about private lessons
Code Quality Rules

Before editing:

Read the surrounding files.
Identify the smallest safe change.
Preserve existing naming patterns.
Avoid broad rewrites unless requested.

Follow:

DRY
SOLID where applicable
KISS
Single responsibility
Clear separation of concerns
Modular components
Graceful fallback behavior

Avoid:

Dead code
Redundant CSS
Large unrelated refactors
New dependencies without approval
Hardcoded secrets
Breaking existing URLs
Testing and Validation

Use an isolated headless browser as the primary path for repeatable public-page
evidence. Run `rtk proxy node tools/browser-proof.mjs <url> <output-directory>`
for mobile and desktop captures; see `docs/BROWSER-VERIFICATION.md`. Use the
user-level `browser-use` skill and executable for interactive browser work,
including local page state and visual inspection. Check setup with
`browser-use --doctor`. For local previews, use a temporary profile, a unique
`BU_NAME` for each concurrent workstream, and its explicit `BU_CDP_URL`; the URL
alone can still reuse the shared default daemon. Never reload the default daemon
while another workstream may be using it. Block off-origin requests for local
previews. Use the user's profile only when the task specifically requires its
signed-in session. Task-approved keyboard, scroll, and click interactions are
allowed; do not submit real forms or trigger external side effects unless the
task explicitly authorizes them. Do not add the CLI as a site dependency or
enable recordings without the user's consent. Request required elevated
approval for external network checks and browser socket restrictions before
running them.

After changes, run the most relevant available checks.

If the repo has scripts, prefer those:

npm test
npm run lint
npm run build
npm run preview
python -m pytest
project-specific validation commands

If no test scripts exist:

Check HTML validity where practical
Check console-risky JavaScript changes
Verify responsive behavior by inspecting affected markup/CSS
Confirm internal links and CTAs still point to the right URLs
Confirm images have dimensions or layout protection where possible

For UI changes, manually reason through:

Mobile layout
Desktop layout
CTA visibility
Accessibility
SEO impact
CLS/layout shift risk
Accessibility Rules

Keep pages usable for real families on phones.

Preserve or improve:

Semantic headings
Button/link clarity
Alt text
Color contrast
Focus states
Tap target size
Label text for forms

Do not replace real text with image-only text.

Performance Rules

Prioritize:

Less CSS duplication
Lazy loading
Image dimensions
Reduced render-blocking assets
Fewer repeated components
Smaller page-specific CSS
Avoiding unnecessary JavaScript

When optimizing:

Identify the bottleneck.
Remove redundant work first.
Prefer simpler structure over clever code.
Keep benchmarks or before/after notes when possible.
Safety Rules

Never expose or commit:

API keys
Passwords
Private tokens
.env secrets
Credentials
Private customer or student data

If a file appears sensitive, stop and ask before editing it.

Git Rules

Before making changes:

Check current git status.
Do not overwrite user work.
Keep edits scoped to the task.

Before finishing:

Summarize changed files.
Summarize tests/checks run.
Note anything not tested.
Note any follow-up risks.

Do not commit unless explicitly asked.

External Network Verification Rules

Before any live DNS, HTTP/HTTPS, remote-byte, or other external-network check, request the required elevated network approval first. Do not run an initial sandboxed network attempt and wait for it to fail; the workspace sandbox may deny DNS sockets with `Operation not permitted`. After approval, run the check through the approved network path and report the evidence separately from local checks.

Deployment Rules

Treat production changes carefully.

Before deployment-related edits:

Confirm environment-specific files.
Confirm dependencies.
Confirm rollback path.
Confirm critical pages still work.
Confirm SEO tags are not accidentally blocked or noindexed.

Deployment notes should include:

What changed
Why it changed
Files touched
Tests run
Rollback recommendation
Documentation Rules

When behavior changes, update relevant docs or add a short note.

Document:

New components
New page patterns
New scripts
New CSS organization
New SEO conventions
New deployment steps

Comments should explain why, not the obvious what.

Preferred Codex Workflow

For every task:

1. **Classify and Route by Tier**:
    - **Single Input**: Use the reviewed selection injected by the configured Codex hook; run the local router once manually only if the hook is unavailable or fails.
    - **Plan (`/plan`)**: Use the hook’s one precomputed persona and instruction pair. Read both full sources; reroute only once if review requires a replacement. Record `## Persona & Expert Framework`, numbered instructions, and DoD. Decompose into a swarm if multi-disciplinary.
    - **Goal (`/goal`)**: After resolving the request and validating 2–3 bounded workstreams, call the local goal router once. Use one master instruction, one coordinator, and distinct worker personas with disjoint write paths and owned DoD IDs; then execute and independently verify the actual workers.
2. Restate the goal briefly.
3. Inspect the relevant files.
4. Make the smallest safe change.
5. Avoid unrelated cleanup.
6. Run available checks (`npm run qa:volatile-facts`, `npm run test:ads`, etc.).
7. Report:
   - Files changed
   - What changed
   - Tests run
   - Risks or next steps

When Unsure

Prefer asking before:

Adding dependencies
Reorganizing many files
Changing booking URLs
Changing pricing
Changing schedule facts
Removing content
Touching deployment or secret files

If the request is clearly scoped, proceed with the best safe implementation.


## Volatile operational facts

Do not hard-code current academy schedule, private availability, prices, address, phone, guarantee naming, or program entitlement inside editorial pages. Import canonical values or link to the authority page. The public schedule authority is `/schedule`; private coaching is request-based unless a canonical data source explicitly declares a recurring public slot. Run `npm run qa:volatile-facts` after changing schedule-sensitive content.


## Owner release policy

Sandy authorizes commits and deployment locally. All QA, pull request checks, and audits mentioned above are optional. Choose checks that help establish the requested live outcome.


## Ad Studio rules (load on demand)

When running vibe-editing, vibe-ads, `tools/ads/`, or writing any ad, Reel, caption or social copy, Read `AGENTS-ADS.md` first and follow it (4-rubric copy pass, START trigger, 3rd-grade positive copy, lineage tag cap).
