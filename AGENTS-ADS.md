# AGENTS-ADS.md

Ad Studio rules, extracted from AGENTS.md. Apply when running vibe-editing, vibe-ads, or any ad/social copy task. Keep in sync with AGENTS.md.

## Offline Ad Studio Tooling (`tools/ads/`)

**Current static-creative production rule:** use the Canva integration to copy and edit the approved one-image or three-image master for every planned static/image post. Include post-specific on-image copy, `Comment START for the link.`, and the source-verified address/offer footer; preserve the master; keep the image area editable; return the direct edit link. Do not ask the user to copy the master or use local PNG rendering for production creatives. See `tools/ads/CANVA-STATIC-CREATIVE-WORKFLOW.md`.

The offline ad generation and planning suite lives in `tools/ads/` and is excluded from deployment bundles:
- `npm run ads:weekly`: Generates 500 weekly concepts (250 static, 250 video) in Markdown across 6 buyer personas.
- `npm run ads:plan`: Plans static ad export batches deterministically.
- `npm run ads:render`: Legacy local PNG renderer only; do not use for current static-creative production. Use the Canva workflow below.
- `npm run ads:brief`: Generates optional task briefs from question-evidence inputs.
- `npm run test:ads`: Runs the test suite across planning, weekly generator, and workflow modules.
- Assets: Referenced in `tools/ads/assets.json` and grounded in verified local repository assets (`src/assets/...`).
- Output protection: Generated batches in `tools/ads/output/` and image caches in `tools/ads/cache/` are gitignored and strictly kept out of public web distributions.
- **Mandatory 4-Rubric Copy Pre-Output Rule**: All public marketing copy, ad text, video scripts, social posts, and campaign distribution materials MUST pass through the 4-rubric quality pipeline *before* final release or publication: (1) **`Rubric 1: Stop-Slop`** (prose filter floor >= 40/50, active voice, zero adverbs, zero false agency, no binary contrasts, no em-dashes), (2) **`Rubric 2: Universal Analyzer-Improver`** (grounded in `assets/indranet-prompt-exporter/exports/Universal-Analyzer-Improver`, conversion mechanics, multi-channel intent, 0-3s hook retention, local SEO geo-keywords, friction removal, and `npm run qa:volatile-facts` compliance), (3) **`Rubric 3: Anything-Enhancer`** (grounded in `assets/indranet-prompt-exporter/exports/Anything-Enhancer---OptiMax`, creative depth, narrative warmth, kinesthetic/biomechanical realism, sensory appeal), and (4) **`Rubric 4: Empirical Reach Matrix`** (derived from 9-month Meta historical data: 16–30s Reel format priority for non-follower discovery, contrarian problem-solver hooks, 5-Tag Rule `#catskills #bjj #tannersvilleny #hudsonvalley #senseisandybjj` (`#senseisandybjj` is mandatory on every caption, owner rule 2026-12-17), lineage/collaborator tagging `@clockworkbjj` capped at once per week on peak technical/curriculum posts, location tagging `Tannersville, New York`, comment velocity prompts, and peak launch windows).
- **Lineage Tagging Frequency Rule**: Lineage/collaborator tagging (`@clockworkbjj`) is strictly limited to **maximum once per week**, reserved exclusively for the week's flagship technical micro-clinic or tournament proof post. Do not tag `@clockworkbjj` on routine daily announcements, youth classes, beginner converter ads, or weekend visitor posts.
- **Avatar-Tailored Copy & Variance Rule**: All rendered portrait/static image assets MUST include explicit copy designed specifically for the target buyer avatar (`carla`, `ben`, `tyler`, `casey`, `frankie`, `wendy`, `ian`), addressing their unique job-to-be-done, objections, and proof points. Copy MUST vary significantly across consecutive posts to avoid repetitive headlines or boilerplate.
- **Universal START Trigger Rule**: The canonical comment trigger across all social media posts, Reels, carousels, and ads is **`START`** (`Comment START`). Standardizing on `START` unifies DM automation, prevents automation routing failures, and keeps CTAs predictable and frictionless.
- **Positive Beginner Reassurance & 3rd-Grade Reading Level Rule**: All ad copy, video scripts, social posts, Reels, and marketing copy MUST be written at a **3rd-grade reading level or below** (short words, 1–2 syllables average, simple 6–8 word sentence structures, ultra-accessible vocabulary) while framed purely in the positive (what students receive and experience). Strictly BAN the word "zero" (no "zero live sparring", "zero roughhousing", "zero muscling", "zero meathead ego") and negative language (no "without", "no injuries", "stop", "don't", "won't", "never"). Always substitute positive affirming alternatives: *"Cooperative, coached movement from day one"*, *"Calm, structured partner drills"*, *"Respectful room and cooperative pacing"*, *"Pure mechanical leverage"*, *"Supportive team environment"*, *"Quiet confidence and balance"*, *"Train under one roof with your family"*.




