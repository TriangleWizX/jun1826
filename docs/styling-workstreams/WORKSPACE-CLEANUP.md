# Temporary workspace lifecycle

Use this policy for styling workstreams and other temporary repository copies. Treat every isolated checkout, browser profile, generated build, and virtual environment as temporary unless the owner records a reason to retain it.

## Inventory before dispatch

### Current keyboard acceptance session

| Workstream ID | Owner | Exact path | Purpose | Creation date / base | Size budget | Closeout trigger | Status and preserved artifacts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `A11Y-LIVE-ROUTES-20261103` | Coordinator | `/tmp/a11y-live-route-proof-20261103/` (removed) | Planned post-deploy browser proof; preflight blocked creation, so verify routes with existing browser evidence and direct live content reads | 2026-11-03 / deployed commit `825a6ac` | ≤50 MiB | Close this session | `removed`; empty directory removed; no browser artifacts created |

| Workstream ID | Owner | Exact path | Purpose | Creation date / base | Size budget | Closeout trigger | Status and preserved artifacts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `KEY-PAGEDOWN-CLOUD-20261030` | Coordinator | `/tmp/keyboard-pagedown-cloud-runtime-20261030/` and `/tmp/keyboard-pagedown-cloud-tmp-20261030/` (removed) | Attempted live post-deploy synthetic Tab and PageDown acceptance; local daemon failed without Chromium, Cloud SDK hung; active-session query returned zero | 2026-10-30 / commit `9e451b9` | ≤20 MiB local runtime/temp | Remove exact runtime/temp after this session | `removed`; exact runtime/temp removed after confirming no active Cloud session; evidence retained in acceptance report |
| `KEY-PAGEDOWN-CHROME-20261030` | Coordinator | `/tmp/keyboard-pagedown-chrome-profile-20261030/` and `/tmp/keyboard-pagedown-chrome-runtime-20261030/` (removed) | Isolated local Chrome with Browser Use CDP for live generated Tab and PageDown acceptance | 2026-10-30 / commit `9e451b9` | 182 MiB profile plus 12 KiB runtime measured at cleanup | Stop owned Chrome and remove exact profile/runtime after evidence capture | `removed`; Chrome was closed; exact profile/runtime removed; evidence retained in acceptance report |
| `KEY-PAGEDOWN-RELEASE-20261030` | Coordinator | `/tmp/keyboard-pagedown-release-20261030/` (removed) | Clean detached worktree for building the PageDown handler and inspecting exact generated deploy payload; base `eca47b2ea5655a674068bc974af53209f68f79d8`; shared `node_modules` symlink only | 2026-10-30 | 1.0 GiB measured before cleanup | Remove after exact deploy and post-deploy verification this session | `removed`; worktree registration and path removed after release evidence was recorded |
| `KEY-SOP-LIVE-AUDIT-20261030` | Coordinator | `/tmp/keyboard-sop-live-audit-runtime-20261030/`, `/tmp/keyboard-sop-live-audit-tmp-20261030/`, and `/tmp/keyboard-sop-live-audit-profile-20261030/` (removed) | Isolated Browser Use daemon plus task-owned headless Chrome profile on CDP port 9237 for production SOP gap recheck; generated keyboard input only; no form submission or external action | 2026-10-30 / deployed commit `9e451b9` | 167 MiB profile; 92 KiB runtime/temp measured at cleanup | Stop task-owned Chrome/daemon and remove exact profile/runtime/temp after evidence capture | `removed`; Chrome session ended, daemon PID had no running process, exact paths removed. 200% failure screenshot saved in keyboard SOP evidence. |
| `SCHEDULE-FOCUS-CUE-FIX-20261030` | Coordinator; ordinary accessibility QA/CSS focus specialist fallback | `/tmp/schedule-focus-cue-fix-20261030/` | Isolated worktree from `4b499b7`; change only the invalid Schedule hero CTA focus outline, build to map its exact generated CSS/route output, reuse the shared `node_modules` symlink | 2026-10-30 | ≤1.5 GiB; no copied dependencies or browser profile | Same session after focused checks, reviewed commit, exact deployment, live 100%/200% focus proof; then remove exact worktree | removed; path was never created after keyboard behavior work was shelved; use the owner keyboard SOP |

| Workstream ID | Owner | Exact path | Purpose | Creation date / base | Size budget | Closeout trigger | Status and preserved artifacts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `KEY-ACCEPTANCE-RESUME-20261030` | Coordinator | `/tmp/keyboard-final-browser-runtime/` and `/tmp/keyboard-final-browser-tmp/` | Browser Use isolated daemon runtime only; no Chrome profile created | 2026-10-30 / `eca47b2e` | 10 MiB | Remove after native Schedule transition verification attempt this session | `removed`; daemon could not attach because no Chrome was running; no evidence created |
| `KEY-PAGEDOWN-OUTPUT-20261030` | Coordinator | `/tmp/keyboard-pagedown-output-20261030/` | Current-source Eleventy output for verifying the shared PageDown focus-preservation script and route mapping | 2026-10-30 / working tree source | 108 MiB measured; ≤200 MiB | Remove after rendered-output and syntax checks this session | `removed`; current-source render verified handler on Home, Schedule, Free Intro, and Visit; output deleted |

Before creating a temporary workspace, record in the orchestration report:

- Workstream ID, owner, purpose, and exact path.
- Creation date, base commit/source snapshot, and expected size.
- Closeout trigger and target date. The default trigger is coordinator acceptance or cancellation in the same session.
- Required artifacts to preserve after closeout.

Prefer a Git worktree over a full repository copy. Do not copy `node_modules`, `.venv`, `venv`, browser profiles/caches, or generated `dist` by default. Reuse the repository toolchain where supported. If an exception is required, record its reason and size; place it inside the owned workspace and remove it at closeout.

### Creation gate

Before creating a checkout, environment, profile, or build directory:

1. Search the inventory and existing task outputs for a reusable workspace; reuse it only when its owner confirms the same base/source and clean status.
2. Record the lifecycle fields above **before** creation. If the workspace cannot be inventoried, do not create it.
3. Set an explicit same-session closeout trigger. For work that must span sessions, assign a named next owner and a review date no more than seven days out.
4. Set a size budget. Measure the created workspace after setup; if it exceeds the estimate materially, stop and remove avoidable duplicated content before work continues.
5. Put ephemeral data under the owned workspace, never in a shared/default profile or broad temp directory. Set unique profile names and ports for concurrent browser tasks.

Do not create multiple full checkouts from the same source for read-only reviews. Use one source checkout and separate report paths. When Git metadata is unavailable, use a read-only shared checkout and isolated evidence paths; do not silently fall back to repository copies.

## Recurring review

Review exact paths, owners, and retention dates when a workspace needs attention. Both audit modes are optional throughout the workspace lifecycle.

Make cleanup part of the workstream's DoD, not a later maintenance task. Before reporting a focused session complete, close every owned temporary path in that session or update its inventory row with `retained`, a named next owner, a concrete reuse reason, and a review date within seven days. A path without an owner or current inventory row is an audit finding: identify its owner from the orchestration log, preserve any unique work, then remove it only after the checks below pass. Never leave an expired environment silently active across sessions.

For new work, append the inventory row before creating the path and update it immediately when the path is created, resized, shared, or closed. Shared resources (such as one preview build used by several audits) have one coordinator owner; dependent workstreams record that shared path and their dependency, and the coordinator removes it after the last consumer closes. Workers must report process IDs they started and stop those exact processes during closeout. Do not transfer ownership implicitly when a worker finishes.

The stale-registration check is non-destructive. Inspect each registered path and flag registrations whose path is absent. `git worktree prune --dry-run --verbose` can preview stale administrative entries. After verifying absent paths and preserving needed artifacts, `git worktree prune` removes stale Git metadata; it does not delete existing directories.

## Workstream closeout

1. Coordinator reviews the source diff and verification evidence independently.
2. Confirm the change is integrated and any required commit/deployment proof is recorded. A clean Git status alone is not evidence of integration.
3. Move unique reports, patches, logs, and evidence to a durable location and verify those files exist.
4. Confirm no running process uses the checkout, profile, build, or environment.
5. Remove only the exact accepted workspace and its temporary outputs. Record retained artifacts, cleanup evidence, and the disk-space change in the inventory.
6. Record the final status of each workspace owned by this session.

The coordinator owns cleanup if a worker crashes, times out, or exits early. Keep a workspace with unintegrated source changes, unresolved ownership, or unpreserved evidence. Mark it `retained` with a named next owner and review date. Do not delete unowned work to save space.

If release work remains open but a candidate is already integrated into the shared tree, compare the candidate and shared source bytes, retain its patch/report/evidence, and remove only the duplicate checkout. Record that source integration is complete while commit or deployment remains open.

## Quick checks

```bash
git status --short --branch
git worktree list --porcelain
git worktree prune --dry-run --verbose
df -h /tmp .
```

Optional consolidated, read-only inventory (only if the audit script is present):

```bash
rtk proxy python3 tools/workspace-audit.py --root . --inventory docs/styling-workstreams/WORKSPACE-CLEANUP.md --temp-root /tmp
```

Use `npm run qa:workspace:preflight` for an optional inventory and registered-worktree review. It skips temporary-directory discovery and sizing and returns an issue status for callers that use it. Choose `npm run qa:workspace` when you also want disk headroom and heuristic candidates. Both commands are read-only. Ownership and disposition require operator judgment.

Before deleting a Git checkout, compare its branch commit with the integrated source and inspect its worktree status. Before deleting a Python environment, confirm no active process uses its interpreter. Check `du -sh` on exact candidate paths. Never run blanket deletion such as `rm -rf /tmp/*`, delete by wildcard, or remove a dirty/unowned checkout automatically.

For Python environments, first identify the exact interpreter and check process command lines for that interpreter/path; never infer inactivity from age alone. For browser profiles and generated builds, check that their owning server/browser is stopped and that unique evidence has been preserved. For a redundant checkout, compare every dirty/untracked file with the shared source and durable evidence before removal. If ownership, integration, or evidence is uncertain, retain it with a next owner and review date rather than deleting it.

## Stale-environment prevention standard

- Prefer no environment per workstream: share the installed project toolchain when compatible, and use a single temp environment per active wave when isolation is needed.
- Record environment paths in the workspace inventory before creation, including why reuse is unsuitable, expected size, owner, and same-session closeout trigger.
- Put caches and browser profiles under the owning workspace; never let default browser or package-manager caches become untracked task artifacts. Do not copy environments into worktrees.
- At session end, close browser/server processes, preserve required evidence, and remove only the exact owned environment/profile/build path after checking process use. Update the inventory with size and cleanup result.
- When investigating disk usage, review the auditor's large candidate list. A directory's age or name alone never authorizes deletion; reconcile ownership and process use first.
- Do not retain virtual environments or generated builds after their accepted artifacts are captured unless a named owner documents a specific reuse need and review date.
- Reuse the coordinator's current build for dependent read-only checks where source hashes and build scope match; do not start another build just because a worker has a separate report directory.
- Stop exact browser, preview-server, and build processes before removing their paths. Record the process check and resulting size/free-space change; if a process is still needed by another stream, record the dependency and coordinator owner.
- End each session with no `active` environment row owned by that session. Retention requires explicit `retained` status, next owner, reuse reason, and a review date within seven days; at that review, either close it or document a fresh bounded reuse period.
- For shared or user-created temporary paths whose ownership cannot be established, record `unowned - review required`; do not delete until the originating work and unique artifacts have been reconciled.

## Inventory fields

For each workspace, track: workstream ID, owner, path, purpose, creation date, base commit/source snapshot, expected size, closeout target, status (`active`, `accepted`, `retained`, or `removed`), unique artifacts preserved, cleanup evidence, and next review date when retained. Reconcile this inventory against Git registrations and exact temporary paths before each new wave and at goal closeout.

## Active session profiles

| Workstream | Owner | Exact path | Purpose / created from | Expected size | Closeout trigger | Status / evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `KEYBOARD-200-NATIVE-ZOOM-20261030` | Coordinator | `/tmp/keyboard-sop-200-zoom-20261030/` | Isolated headed Chrome CDP profile and local build for 200% keyboard acceptance; created 2026-10-30 from committed release `8fa2cf7` | actual 708 MiB | Close isolated Chrome and remove exact profile/build after evidence capture | `removed`; local Visit focus evidence recorded in `2026-10-30-keyboard-sop-acceptance.md`; closed preview tab/server and Chrome, verified no Chrome process referenced the path, removed 708 MiB |
| `KEYBOARD-RELEASE-CLEAN-BUILD-20261030` | Coordinator | `/tmp/keyboard-sop-release-build-20261030/` | Trial clean committed-source archive; exceeded 300 MiB budget before any build | actual 1.0 GiB | Remove immediately when size exceeded budget | `removed`; no build run; exact 1.0 GiB archive deleted |
| `KEYBOARD-RELEASE-ARTIFACT-20261030` | Coordinator | `/tmp/keyboard-sop-release-artifact-20261030/` | Save current ignored Visit output and retrieve exact raw remote Visit file for narrow patch/deploy; preserve and restore local bytes | ≤10 MiB | Restore generated Visit output and remove remote copy after deploy verification this session | `removed`; exact local Visit/Kids/Teens/Adults generated files restored byte-for-byte; remote baseline/candidate and backups removed after deploy |
| `KEYBOARD-NATIVE-POSTDEPLOY-20261030` | Coordinator | `/tmp/keyboard-sop-native-final-20261030/` | Isolated headed Chrome CDP profile to verify production Visit at native 200% after `2462f0c9` using generated keyboard input | ≤800 MiB | Close isolated Chrome and remove exact profile after evidence capture this session | `removed`; native 200% acceptance evidence recorded in `2026-10-30-keyboard-sop-acceptance.md`; verified no Chrome process referenced the profile, removed 203 MiB |

## Schedule class-link cache-buster handoff — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SCL-DIRTY-ROUTE-PRESERVE-20261031` | Coordinator | `/tmp/scl-dirty-schedule-index-20261031.html` | Byte-preserving copy of the dirty local generated Schedule route while a clean committed route with only the cache-buster change is staged; base `d713212` | 2026-10-31 | Current route file only | Restore original bytes immediately after deployment verification, then remove | removed after live verification; preserved snapshot hash `58d38e5885de43fc13456e6d458e401a88d7d5ddc8bc6e3a6020b133d1c680ef`; restored local route hash `9d2a0a1c1c40f1370a64077156f1c5f6c1b29da17ec951eb4af4c52090635183`; temp backup deleted |

## Near-town CSS release workspace — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| `HERO-SRCSET-RELEASE-20261101` | Coordinator; ordinary Static-Site Asset Pipeline Auditor | `/tmp/hero-srcset-release-20261101/` | Detached clean-HEAD worktree at `581d6a7e` to change one mobile `srcset` path, build an isolated site, and verify the missing hero request. Reuse root `node_modules` by symlink; no root `dist`. | 2026-11-01 | ≤1.5 GiB | Preserve compact route/build evidence, inspect open files, then remove exact worktree and temp root. | closed 2026-11-01; isolated clean build deployed and live verified; 1.6 GiB removed; report committed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `NEAR-CSS-CLEAN-BUILD-20261031` | Coordinator | `/tmp/near-css-release-20261031/` | Clean detached worktree at `a9e52a15780b2737c965f30759f241fc6445a2c0`, with only reviewed `src/assets/css/pages/near.css` diff applied; shared `node_modules` symlink only; no copy of dirty `dist` | 2026-10-31 | ≤2 GiB; no browser profile | After exact build/dry-run and browser evidence are reconciled into the release report, stop owned processes and remove exact worktree | removed; actual peak 1.6 GiB, no unique edits or artifacts retained |

| `NEAR-CSS-BROWSER-20261031` | Coordinator | `/tmp/near-css-browser-profile-20261031/` | Isolated local Chrome profile for Browser Use checks of `/near/hunter-ny/` and `/nearby-towns/`; CDP `127.0.0.1:9237`; off-origin DNS blocked | 2026-10-31 | ≤800 MiB | Stop Chrome/Browser Use daemon and local preview server, capture evidence, then remove exact profile/runtime | removed; profile and preview server were previously removed (6.6 MiB profile); later doctor still reported named `near-css-20261031` session despite no matching local process/listener, so coordinator stopped only that named daemon; post-stop doctor confirmed 0 active connections and no Chrome; retained control worktree untouched |

## Hospitality partner CSS release workspace — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `VIDEOS-PRIMARY-TARGET-AUDIT-20261101` | `/root/videos_primary_target_audit`; ordinary Videos Target Delivery Auditor fallback | `/tmp/videos-primary-target-audit-20261101/` | Read-only detached worktree at `1d5bace`; audit the two failing Videos phone-width target samples and trace canonical source to active minified output. No `node_modules`, browser profile, build output, or main-tree writes. | 2026-11-01 | ≤1 GiB | Preserve report in exact temp path, coordinator review, then remove worktree and scratch in this session. | removed 2026-11-02; clean audit checkout closed; expected report was absent; approximately 1.1 GiB recovered |
| `HOME-PARENT-TARGET-AUDIT-20261101` | `/root/home_parent_target_audit`; ordinary Home Target Delivery Auditor fallback | `/tmp/home-parent-target-audit-20261101/` | Read-only detached worktree at `1d5bace`; trace the failing Home target from canonical CSS through minified CSS and generated route reference. No `node_modules`, browser profile, build output, or main-tree writes. | 2026-11-01 | ≤1 GiB | Keep report under this exact temp path, review it, then remove the worktree and scratch directory in this session. | removed 2026-11-02; report preserved byte-for-byte in repository evidence; approximately 1.1 GiB recovered |
| `PARTNERS-HOSPITALITY-CSS-20261031` | Coordinator; read-only CSS source auditor | `/tmp/partners-hospitality-css-20261031/` | Clean detached worktree at `7667308d`, with reviewed hospitality CSS diff; shared `node_modules` symlink; no copy of dirty `dist` | 2026-10-31 | actual 1,012 MiB | Remove after selector and live-route evidence are reconciled | removed; CSS source committed as `40a7fc6`; production HTML matched local generated route main content and stylesheet references; production CSS matched local generated bytes exactly (26,285 bytes, SHA-256 `67fc90a160bdd59386a4914e4bffe608bafbca9099953821926e05c1a2fd9295`); no process referenced worktree; removed exact checkout, recovering about 1,012 MiB; browser check skipped because Browser Use doctor reported another active `near-css-20261031` session |

## Glossary reduced-motion release workstream — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GLOSSARY-MOTION-RELEASE-20261031` | Coordinator; ordinary JavaScript/accessibility release specialist fallback | `/tmp/glossary-motion-release-20261031/` | Sparse detached worktree at `95c4889`; source/build inputs and two required root image assets only; shared `node_modules` symlink; clean `dist` generated during build | 2026-10-31 | ≤1.5 GiB; actual peak about 1.1 GiB | After focused build, exact release dry-run, live/browser evidence, or documented no-go; remove same session | removed after commit `cecfa4c`, deployment, live HTTP verification, and Browser Use reduced/normal-motion proof; no unique artifacts retained |
| `GLOSSARY-MOTION-BROWSER-20261031` | Coordinator | `/tmp/glossary-motion-browser-profile-20261031/` | Isolated local Chrome profile and Browser Use daemon `glossarymotion20261031` on CDP `127.0.0.1:9241`; local build only; off-origin DNS blocked | 2026-10-31 | ≤600 MiB | Stop task-owned browser and local preview, then remove after reduced-motion and normal-motion checks | removed after both checks passed; daemon, Chrome, preview server, and exact profile stopped/removed; port `9241` closed |

## Free Intro styling audit workstreams — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FREE-INTRO-STYLING-SOURCE-AUDIT-20261031` | Coordinator; ordinary frontend/CSS/accessibility auditor fallback | `/tmp/free-intro-source-audit-20261031/` | Sparse detached worktree at `cecfa4c`; only the two dirty Free Intro partials and owning route/layout/shared tokens, with those source diffs copied for read-only review; no dependencies or generated output | 2026-10-31 | ≤128 MiB | Same-session coordinator review; remove exact worktree | removed after confirming both partials are not active sources; findings preserved in current goal handoff; exact Git worktree removal completed; no unique artifacts |
| `FREE-INTRO-STYLING-OUTPUT-MAP-20261031` | Coordinator; ordinary Eleventy/deploy mapping auditor fallback | `/tmp/free-intro-output-audit-20261031/` | Sparse detached worktree at `cecfa4c`; package/build config, the two changed partials, owning route, layout, and deploy mapper; source diffs copied for read-only review; no dependencies or generated output | 2026-10-31 | ≤128 MiB | Same-session coordinator review; remove exact worktree | removed after confirming generated mapping requires `tools/build-free-intro-styles.mjs` in scoped release; findings preserved in current goal handoff; exact Git worktree removal completed; no unique artifacts |

## BJJ Stretches release audit workstreams — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `BJJ-STRETCHES-SOURCE-AUDIT-20261031` | Coordinator; ordinary frontend/CSS reviewer fallback | `/tmp/bjj-stretches-source-audit-20261031/` | Sparse detached worktree at current main HEAD; active BJJ Stretches source/CSS, no dependencies or generated output; read-only | 2026-10-31 | ≤64 MiB | Coordinator reviews result and removes exact worktree same session | removed after read-only selector review; exact Git worktree removed after no process or unique artifact was found |
| `BJJ-STRETCHES-OUTPUT-MAP-20261031` | Coordinator; ordinary Eleventy/deployment mapper fallback | `/tmp/bjj-stretches-output-audit-20261031/` | Sparse detached worktree at current main HEAD; route source, builder, minifier, package script, deploy mapper; no dependencies or generated output; read-only | 2026-10-31 | ≤64 MiB | Coordinator reviews result and removes exact worktree same session | removed after read-only route/output review; exact Git worktree removed after no process or unique artifact was found |
| `BJJ-STRETCHES-CLEAN-BUILD-20261031` | Coordinator; ordinary CSS release specialist fallback | `/tmp/bjj-stretches-clean-build-20261031/` | Clean detached worktree at `cecfa4c`; candidate one-line FAQ target-size source change and regenerated minified pair; shared `node_modules` symlink only; clean generated `dist` | 2026-10-31 | ≤1.8 GiB | After exact route/CSS dry run and local browser evidence, or documented no-go; remove same session | removed; isolated build closed after the scoped commit, deployment, and live verification recorded in `2026-10-31-bjj-stretches-faq-target-release.md`; exact path is absent |
| `BJJ-STRETCHES-BROWSER-20261031` | Coordinator | `/tmp/bjj-stretches-browser-profile-20261031/` | Task-owned headed Chrome profile plus temporary GSettings schema overlay for local `/bjj-stretches.html` preview; loopback CDP and off-origin resolution blocked | 2026-10-31 | ≤800 MiB | Stop browser and preview server, remove exact profile/schema after responsive evidence | removed; actual profile/schema size 7.2 MiB; task-owned Chrome and preview server exited, named Browser Use daemon stopped, CDP/preview ports confirmed closed; exact profile/schema removed |

## Wellness partner CSS audit workstreams — 2026-10-31

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `WELLNESS-PARTNER-SOURCE-AUDIT-20261031` | Coordinator; ordinary frontend/CSS reviewer fallback | `/tmp/wellness-partner-source-audit-20261031/` | Sparse detached worktree at current main HEAD; wellness route/CSS and relevant includes; no dependencies/generated output; read-only | 2026-10-31 | ≤128 MiB | Coordinator review then exact worktree removal same session | removed after selector review; exact checkout removed; findings recorded in release handoff |
| `WELLNESS-PARTNER-OUTPUT-MAP-20261031` | Coordinator; ordinary Eleventy/deploy mapper fallback | `/tmp/wellness-partner-output-map-20261031/` | Sparse detached worktree at current main HEAD; route, CSS, package/build scripts, deploy mapper; read-only | 2026-10-31 | ≤128 MiB | Coordinator review then exact worktree removal same session | removed after route mapping review; exact checkout removed; findings recorded in release handoff |
| `WELLNESS-PARTNER-CLEAN-BUILD-20261031` | Coordinator; ordinary CSS/static-site release specialist fallback | `/tmp/wellness-partner-clean-build-20261031/` | Clean detached worktree at `59dccea`; apply only Wellness CSS font-size rule plus focused route-pair deploy mapping; shared `node_modules` symlink only; isolated clean `dist` | 2026-10-31 | ≤1.8 GiB | After exact route/CSS dry run, local responsive evidence, live verification or documented no-go; remove same session | removed after commit `c5c97bfb`, deployment and live route/CSS verification; generated output and manifest discarded; exact 1.6 GiB worktree removed 2026-10-31 |
| `WELLNESS-PARTNER-BROWSER-20261031` | Coordinator | `/tmp/wellness-partner-browser-profile-20261031/` | Task-owned headed Chrome profile and temporary GSettings schema overlay; explicit loopback CDP; block off-origin requests | 2026-10-31 | ≤800 MiB | Stop browser/server, remove exact profile/schema after responsive evidence | closed; browser daemon/server stopped; a 12 MiB profile residue was later discovered with no Chrome process or open file using it, then removed 2026-11-01; port 9228 closed |

## Glossary hit-area release qualification — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `GLOSSARY-HIT-AREA-CLEAN-BUILD-20261101` | Coordinator; ordinary frontend/accessibility release specialist fallback | `/tmp/glossary-hit-area-clean-build-20261101/` | Clean detached worktree based on `5016ca7a`; qualified hub-only CSS/ARIA/filter changes; excluded shared term-page stylesheet; included temporary deployment script only to target this worktree; shared `node_modules` symlink | 2026-11-01 | ≤1.8 GiB; actual 1.6 GiB | After focused build, live browser proof, exact deployment dry run and verification; remove same session | closed after commit `d150476a` was deployed as exactly `bjj-glossary/index.html` and `js/glossary-filters.min.js`; local and live browser checks passed at 320, 360, 390, 430, and 1440px; live JS bytes matched; 155-route parity evidence retained at `docs/styling-workstreams/evidence/2026-11-01/glossary-live-parity.json` (three route mismatches); 1.6 GiB checkout and generated artifacts removed |
| `GLOSSARY-HIT-AREA-OUTPUT-AUDIT-20261101` | Coordinator; ordinary Eleventy output-mapping auditor fallback paired with `Instructions - CODE` | `/tmp/glossary-hit-area-output-audit-20261101/` | Minimal detached review worktree with exact candidate HTML pages, fingerprinted CSS, JS alias, changed glossary sources and live samples; no dependencies or browser profile; read-only audit | 2026-11-01 | ≤256 MiB | Coordinator reviews report, then removes exact worktree same session | closed; review complete; 157-path broad payload no-go because mapper omitted `updates/index.html`; 7 sampled routes matched; exact 11 MiB review worktree removed 2026-11-01 |

## Stale detached checkout forensic workstream — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `STALE-CHECKOUT-AUDIT-1` | Coordinator; read-only ordinary Git worktree forensic auditor fallback | `/tmp/style-swarm-20261027-control/` | Existing detached checkout at `02634569`; compare its 91 dirty paths to main; no new checkout, no writes, no build, no dependency copy | 2026-11-01 | actual about 1,002 MiB | After all 51 differing paths are reviewed, selected changes safely preserved, and no unique user work remains | retained; 51 unique differences audited 2026-11-02; no site release candidate or dirty dist; preserve unique source and dated plan artifacts; owner Coordinator; review 2026-11-08 |

| `ALLEY-BOOTCAMP-44PX-RELEASE-20261101` | Coordinator; ordinary static-site CSS/release specialist fallback | `/tmp/alley-bootcamp-44px-release-20261101/` | Validate the existing four-line `src/assets/css/pages/alley-bootcamp.css` tap-target change from clean main, build the exact generated route and fingerprinted stylesheet, then inspect an exact deploy dry run; no unrelated source/output changes | 2026-11-01 / commit `5016ca7a` plus only the scoped source patch | ≤1.2 GiB; symlink shared `node_modules` only | Same-session after clean build, payload review, and release decision; remove exact worktree and build outputs, retain report and screenshot | closed; commit `7540eb33` fast-forwarded to main, exact two-file deployment verified live, worktree and browser server removed |

| `STUDENT-HUB-COPY-PREVIEW-20261101` | Coordinator | `/tmp/student-hub-copy-preview-20261101/` (removed) | Isolated local Chromium check of the Student Hub referral copy button's clipboard success and selection fallback; no form submission or external requests | 2026-11-01 / current main `596eb40` generated `dist` | ≤200 MiB; no copied dependencies or shared browser profile | Stop server and browser; remove exact profile/temp directory after same-session checks | closed; Playwright system Chromium used after Browser Use doctor found no task-owned Chrome/daemon; off-origin requests blocked; profile and server removed |

| `GLOSSARY-DAY-ONE-TARGET-PREVIEW-20261101` | Coordinator | `/tmp/glossary-day-one-target-preview-20261101/` (removed) | Measure existing generated glossary day-one button boxes at 320px and 390px for the preserved `min-width` CSS edit; local-only pointer/layout evidence, no route modification | 2026-11-01 / main `5ecf10b2` plus current dirty glossary output | ≤200 MiB; one explicit temporary Chromium profile, no copied dependencies | Same-session after measurements; stop server and remove exact profile | closed; all eight buttons measured 62x44px at 320px and 390px; no overflow; profile and server removed |

| `GLOSSARY-DAY-ONE-CSS-RELEASE-20261101` | Coordinator; ordinary static-site release specialist fallback | `/tmp/glossary-day-one-css-release-20261101/` plus `browser-profile/` child (removed) | Clean Eleventy candidate for glossary CSS; compare live inline CSS; measure hub targets at 320px, 390px, and desktop; verify exact route and term-page output mapping | 2026-11-01 / main merge `5ecf10b2` plus scoped glossary CSS and term-source inputs | ≤1.7 GiB; shared `node_modules` symlink only | Same-session after parity decision and evidence handoff | closed; candidate CSS SHA-256 `dbaccfb3…` matched live, all 56 hub controls were ≥44px at 320/390/1440 with no overflow, schedule links were live as requested; term-page output mismatch was documented; exact checkout, browser profile, and local servers removed; details in `docs/styling-workstreams/2026-10-31-glossary-output-reconciliation.md` |


## Large legacy checkout and snapshot triage — 2026-11-01

Read-only audit contract: `CLEANUP-REDUNDANCY-VERIFY-20261101`. Owner: coordinator, with an ordinary Local Workspace Lifecycle Auditor fallback because persona selection found no suitable catalog source. The audit compared exact path status, Git/worktree metadata, hashes, and unique artifacts. No files were deleted. The 15 paths in `2026-11-01-large-checkout-cleanup-audit.md` total 24,234,319,872 bytes; the two extra hub/control paths add 2,100,482,048 bytes. The 11 non-Git snapshot trees have distinct source/evidence Merkle hashes; generated `dist`, dependencies, caches, and sensitive environment paths were excluded from that comparison. All 17 paths remain preserved because each has dirty, unique, or ambiguous material. Review by 2026-11-08; close only after unique source and evidence are reconciled and the owner confirms retention or removal.

| Workstream ID | Owner | Exact path | Purpose / base | Creation date / audit | Measured size | Closeout trigger | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- |
| `TMP-KEYBOARD-NAVFIX-20261029` | Coordinator; lifecycle auditor | `/tmp/keyboard-navfix-20261029/` | Git branch `keyboard-sop-navfix`; 159 dirty entries | 2026-10-29 name; audited 2026-11-01 | 1,638,596,608 B | Reconcile dirty keyboard changes with owner SOP; review 2026-11-08 | Preserve; not redundant |
| `TMP-KEYBOARD-SOP-CLEAN-20261029` | Coordinator; lifecycle auditor | `/tmp/keyboard-sop-clean-20261029/` | Linked worktree of `keyboard-navfix`; detached, 106 dirty entries | 2026-10-29 name; audited 2026-11-01 | 1,624,428,544 B | Reconcile dirty keyboard changes with owner SOP; review 2026-11-08 | Preserve; not redundant |
| `TMP-STYLE-BEFORE-20261026` | Coordinator; lifecycle auditor | `/tmp/style-before-20261026/` | Non-Git snapshot; 93 content differences from current main HEAD plus missing files | 2026-10-26 name; base unknown | 1,606,021,120 B | Identify and preserve unique files/evidence; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-A11Y-20261026` | Coordinator; lifecycle auditor | `/tmp/style-swarm-20261026-a11y/` | Git repository at `02634569`; 176 dirty entries and unique QA artifacts | 2026-10-26 name; audited 2026-11-01 | 1,606,098,944 B | Reconcile unique source and QA artifacts; review 2026-11-08 | Preserve; not redundant |
| `TMP-ADULTS-CTA-FOCUS` | Coordinator; lifecycle auditor | `/tmp/style-adults-cta-focus-impl/` | Git repository at `02634569`; 103 dirty entries | Creation date unknown; audited 2026-11-01 | 1,605,758,976 B | Reconcile unique source/evidence; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-RESUME-CLEAN-20261027` | Coordinator; lifecycle auditor | `/tmp/style-resume-clean-20261027/` | Non-Git snapshot; 67 tracked-file differences from current main HEAD | 2026-10-27 name; base unknown | 1,606,356,992 B | Identify and preserve unique files/evidence; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-RESUME-BUILD-20261027` | Coordinator; lifecycle auditor | `/tmp/style-resume-build-20261027/` | Non-Git snapshot; 112 tracked-file differences | 2026-10-27 name; base unknown | 1,577,725,952 B | Identify and preserve unique files/evidence; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-KIDS-INTEGRATED-20261026` | Coordinator; lifecycle auditor | `/tmp/style-kids-integrated-20261026/` | Non-Git snapshot; 109 tracked-file differences plus route/QA artifacts | 2026-10-26 name; base unknown | 1,494,806,528 B | Reconcile route and QA artifacts; review 2026-11-08 | Preserve; ambiguous |
| `TMP-FIRSTVISIT-INTEGRATED-20261028` | Coordinator; lifecycle auditor | `/tmp/firstvisit-integrated-20261028/` | Non-Git snapshot; 113 tracked-file differences; browser proof and screenshots | 2026-10-28 name; base unknown | 1,378,508,800 B | Reconcile browser evidence and source; review 2026-11-08 | Preserve; ambiguous |
| `TMP-PRICING-BADGE-FIX-20261028` | Coordinator; lifecycle auditor | `/tmp/pricing-badge-fix-20261028/` | Non-Git snapshot; 113 tracked-file differences; screenshots/results | 2026-10-28 name; base unknown | 1,376,645,120 B | Reconcile screenshots/results and source; review 2026-11-08 | Preserve; ambiguous |
| `TMP-HOME-CONTRAST-COMBINED-20261028` | Coordinator; lifecycle auditor | `/tmp/home-contrast-combined-20261028/` | Non-Git snapshot; 113 tracked-file differences | 2026-10-28 name; base unknown | 1,376,628,736 B | Reconcile owner-reserved contrast artifacts; review 2026-11-08 | Preserve; ambiguous |
| `TMP-HOME-STICKY-SMS-FIX-20261028` | Coordinator; lifecycle auditor | `/tmp/home-sticky-sms-fix-20261028/` | Non-Git snapshot; 113 tracked-file differences | 2026-10-28 name; base unknown | 1,376,591,872 B | Reconcile unique source/evidence; review 2026-11-08 | Preserve; ambiguous |
| `TMP-BLOG-CTA-FOCUS` | Coordinator; lifecycle auditor | `/tmp/style-blog-cta-focus-impl/` | Non-Git snapshot; 113 tracked-file differences; includes `verify-focus.mjs` | Creation date unknown; audited 2026-11-01 | 1,376,391,168 B | Reconcile focus evidence/script and source; review 2026-11-08 | Preserve; ambiguous |
| `TMP-GLOSSARY-HOVER` | Coordinator; lifecycle auditor | `/tmp/style-glossary-hover-impl/` | Non-Git snapshot; 113 tracked-file differences; includes `verify-focus.mjs` | Creation date unknown; audited 2026-11-01 | 1,376,378,880 B | Reconcile unique evidence and source; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-DELIVERY-OWNER-20261026` | Coordinator; lifecycle auditor | `/tmp/style-delivery-owner-20261026/` | Non-Git snapshot; 108 tracked-file differences; proof-host pages and provenance | 2026-10-26 name; base unknown | 1,112,899,584 B | Reconcile proof/provenance pages and source; review 2026-11-08 | Preserve; ambiguous |
| `TMP-STYLE-HUB-20261026` | Coordinator; lifecycle auditor | `/tmp/style-swarm-20261026-hub/` | Git repository at `02634569`; 65 dirty entries, four untracked files, unique hub artifacts | 2026-10-26 name; audited 2026-11-01 | 1,050,263,552 B | Reconcile unique hub artifacts/source; review 2026-11-08 | Preserve; not redundant |
| `TMP-STYLE-CONTROLS-20261026` | Coordinator; lifecycle auditor | `/tmp/style-swarm-20261026-controls/` | Git repository at `02634569`; 66 dirty entries, three untracked files, unique control/target artifacts | 2026-10-26 name; audited 2026-11-01 | 1,050,218,496 B | Reconcile unique control/target artifacts; review 2026-11-08 | Preserve; not redundant |

Generated-output follow-up: `/tmp/style-swarm-20261026-hub/dist` and `/tmp/style-swarm-20261026-controls/dist` are exact duplicates (128 files, tree SHA-256 `4598a05391e27564370763c423e733db7cba34817ca8977226e08693af95a7f3`). Both are tracked in independent Git repositories and production equivalence is unverified. Preserve both; deleting either would create tracked deletions in unresolved checkouts. Candidate `node_modules` paths are symlinks, not duplicate installs; no standalone virtual environments were found.

## Blog CSS worktree reconciliation — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `BLOG-CSS-LEGACY-DIRTY-20261101` | Coordinator; read-only filesystem-forensics audit by `/root/blog_dirty_cleanup_audit` | `/tmp/blog-css-release-20261102/` | Detached worktree removed; residual browser profile keeps reappearing after cleanup. Current stub: empty `Default/` plus 2,959-byte `Local State`; no active browser process. Historical evidence remains in `evidence/2026-11-01/blog-legacy-cleanup/`. | Unknown; audited 2026-11-01 | Review by 2026-11-08; remove only if stub stays absent and no browser process owns it | Reconcile and close stale checkout | retained; reappeared after prior cleanup; owner Coordinator; review 2026-11-08 |

## Retained unregistered snapshot — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / evidence | Created / base | Size | Closeout / review | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `TMP-STYLE-ACTIVE-20261025` | Coordinator | `/tmp/style-active/` | Non-Git full-site snapshot with source, generated output, documentation, and local tooling. No active process found. It contains unique materials and private-looking local config; no contents were opened. Preserve pending path-by-path reconciliation; never deploy or copy private config. | 2026-10-25; base unknown | 6.1 GiB | Identify and reconcile unique source/evidence; review 2026-11-08 | retained; no deletion approved |
| `TMP-SCHEDULE-TARGET-CANDIDATE-20261028` | Coordinator | `/tmp/schedule-link-target-fix-1/` | Non-Git Schedule target-size candidate. On 2026-11-02, removed only its `assets/` directory after verifying all 14,151 regular files (955,195,298 bytes) were byte-identical to files in the current checkout; the current checkout also has 177 additional files. Also removed 46 `.vscode/` files (62,894,720 bytes) after confirming each matched both the current checkout and its committed `HEAD` blob; retained the one untracked `sftp.json` copy. Then removed 1,958 `src/` files (521,381,470 bytes) that matched both the current checkout and committed `HEAD` blobs. Then removed 521 `docs/` files (74,322,828 bytes) matching current and committed `HEAD`. A further 1,061 files (53,407,652 bytes) matching committed `HEAD` were removed from ordinary site/code folders; private/tooling, research, data, reports, and unique-evidence folders were skipped. The retained candidate tree measures 814 MiB; differing/untracked files and unique report/proof/screenshots remain under review. Differing source/output files and unique report/proof/screenshots remain under review. | 2026-10-28; base/source hash in `report.md` | 814 MiB after verified duplicate removal | Classify remaining differing source/output and preserve unique evidence before any further removal; review 2026-11-08 | retained; coordinator owns reconciliation; do not delete yet |

## Blog CSS clean release workspace — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `BLOG-CSS-CLEAN-RELEASE-20261101` | Coordinator; ordinary Blog CSS and static-output release specialist fallback, paired with `Instructions - CODE`, UUID `25a8fe8a-c164-4e8e-8236-3a6585bfa165` | `/tmp/blog-css-focused-release-20261101/` | Clean detached worktree at `0f2769a3`; integrated only the hero badge wrapping rule, its PurgeCSS safelist, and the documented Blog CTA focus rule. Shared root `node_modules` by symlink; root dirty `dist` was not used. | 2026-11-01 | 1,595,920,024 B peak | Build passed. Live comparison found only 14/33 changed routes with matching main content/key metadata; those 14 already contain both rules. The other 19 differ and were excluded. No deploy. Browser Use doctor found a separate active daemon/preview, so no browser interaction was made. Removed this exact worktree and its generated outputs in-session. | removed; 1,595,920,024 B reclaimed |

| `PRICING-FLOOR-CLEAN-BUILD-20261102` | Coordinator; ordinary static-site release specialist fallback | `/tmp/pricing-floor-clean-build-20261102/` | Clean detached checkout at `b2704e79` used to rebuild the Pricing route and delivery CSS; dependencies symlinked from main checkout | 2026-11-02 | ≤3 GiB | Record route/build/hash and browser evidence, then remove after process check | removed; 2026-11-02; release evidence preserved in the Pricing release record and evidence folder |

## Schedule directions target release requalification — 2026-11-02

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SCHEDULE-DIRECTIONS-RELEASE-20261102` | Coordinator; ordinary Schedule Link Hit-Area Release Auditor fallback for independent read-only review | `/tmp/schedule-directions-release-20261102/` | Detached clean worktree at main HEAD `a5533a5d`; verified the committed Schedule 44px target rule and generated `dist/schedule/index.html` without importing the dirty root Schedule hunk; root `node_modules` shared by symlink | 2026-11-02 | ≤1.5 GiB; 1.1 GiB measured | Same-session exact route mapping, local rendered verification, release decision, and process check | removed 2026-11-02; exact worktree and preview server closed after upload and live proof; 11 compact evidence files preserved in `evidence/2026-11-02/schedule-directions-release/`; 1.1 GiB released; no external browser profile created |
| `BLOG-CSS-QUALIFIED-BUILD-20261102` | Coordinator; ordinary Blog CSS release specialist fallback | `/tmp/blog-css-requirement-review-20261102/` | Clean detached checkout at `e4bb385e`; only approved Blog typography/pill changes and targeted prose-link rule; merged CSS into live-page snapshots outside the `dist` source tree | 2026-11-02 | ≤3 GiB | Preserve exact route, SFTP, HTTP, and browser receipts, then close after process check | removed; 2026-11-02; commits `b02befc` and `94bee4a` preserved on `release/blog-css-2026-11-02` |
| `BLOG-LIVE-SNAPSHOT-20261102` | Coordinator | `/tmp/blog-live-raw-20261102/` | Read-only SFTP snapshot of 33 Blog article/tag pages and the hub; used as exact byte baseline while replacing only `style#article-delivery-inline` | 2026-11-02 | ≤6 MiB | Preserve per-route hashes and outside-CSS comparisons in release evidence, then remove after SFTP/HTTPS verification | removed; 2026-11-02; merge and live receipts committed |
| `PRICING-SUPPORT-FLOOR-RELEASE-20261101` | Coordinator | `/tmp/pricing-support-floor-release-20261101/` | Detached checkout at deployed commit `b2704e79`; generated isolated `dist` and manifest; extra 320/768/992 viewport evidence preserved in the committed Pricing evidence folder | 2026-11-01 | ≤2 GiB | Verify release commit is reachable and evidence is preserved; close without touching root `dist` | removed; 2026-11-02; commit `d464b22`; no active process |
| `DIRTY-GENERATED-BASELINE-20261102` | Coordinator | `/tmp/dirty-generated-baseline-20261102/` | Clean `git archive` extraction at current HEAD used for before/after generated-output comparison; no root `dist` used; dependencies symlinked from main checkout | 2026-11-02 | ≤3 GiB | Finish source/output comparison and remove exact path after no-process check | retained; review 2026-11-03 |
| `DIRTY-SOURCE-OUTPUT-CANDIDATE-20261102` | Coordinator | `/tmp/dirty-source-output-candidate-20261102/` | Selective source/build archive; full build and comparison of 512 generated outputs against current-HEAD baseline | 2026-11-02 | ≤4 GiB | Preserve comparison disposition, then remove exact temporary candidate | removed; 2026-11-02; comparison output preserved in dirty-worktree continuation record |
| `NEAR-BREADCRUMB-RELEASE-20261102` | Coordinator | `/tmp/near-breadcrumb-release-20261102/` | Isolated generated Near-route preview associated with commit `daf622f6`; live `/near/` routes redirect and canonical route does not render the breadcrumb selector, so release was held | 2026-11-02 | ≤3 GiB | Reconcile exact source/output ownership and process use before deciding whether unique preview artifacts can be closed | retained; review 2026-11-03 |

## Dirty source output mapping refresh — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DIRTY-SOURCE-OUTPUT-MAP-20261101-0747` | Coordinator | `/tmp/dirty-source-output-map-20261101-0747/` | Isolated source archive at current `HEAD` `f6e92c57` plus 77 dirty production input paths; fresh full output compared with clean baseline. Root `dist` excluded; root `node_modules` symlinked. | 2026-11-01 | ≤4 GiB | Comparison saved in `docs/styling-workstreams/evidence/2026-11-01/dirty-source-output-map.json`; close exact path after process check | removed; 2026-11-01; measured 1,626,068,097 bytes |
| `AVAILABILITY-PROXY-VIEWPORT-QA-20261101` | Coordinator; ordinary Availability Proxy QA Reviewer | `/tmp/availability-proxy-viewports-20261101/` | Compare current viewport harness against clean `HEAD` and a fresh isolated build from 77 dirty production inputs. No main `dist`. Final compact comparison and metadata-only proxy counts are retained under `docs/styling-workstreams/evidence/2026-11-01/`. The first dirty run stopped at 336 samples without summary; replacement run completed all 460. | 2026-11-01 | ≤4 GiB | Preserve compact evidence, confirm no open files/process, then remove this exact output | closed 2026-11-01; 2.8 GiB removed; review evidence retained |

## Inventory recovery note — 2026-11-02

During a row update, the working copy inventory was replaced with a shortened file. The committed baseline was restored. Fourteen uncommitted lines from the pre-incident working copy could not be recovered from the remaining snapshots; this file now re-records only current-turn workspaces and closeouts verified against release records. Do not infer missing ownership or closeout details from this note.

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HOME-PARENT-TARGET-FIX-20261102` | Coordinator; frontend/accessibility specialist fallback | `/tmp/home-parent-target-fix-20261102/` | Detached checkout at `1d5bace`; one reviewed `home.min.css` target fix; symlink existing `node_modules`; build and verify generated homepage; never copy or edit root `dist/`. | 2026-11-02 | ≤1.5 GiB | After focused build/browser proof and evidence reconciliation, remove exact checkout same session. | removed 2026-11-02 after isolated build, deployment, and live proof; approximately 1.6 GiB recovered |
| `BIO-MOBILE-TYPE-RELEASE-20261102` | `/root/bio_mobile_type_release`; ordinary Bio Responsive CSS and Static-Site Delivery Implementer fallback paired with ready Instructions - CODE (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/bio-css-syntax-audit-20261102/` | Detached checkout at main release commit `79c99896`; build and verify Bio output. Reuse root `node_modules` through a temporary symlink only (67 MiB, not copied); remove symlink at closeout. No root `dist/`; no unrelated dirty CSS. | 2026-11-02 | ≤2 GiB | After coordinator verifies deploy evidence and closeout, remove this checkout same session. | removed 2026-11-02 after isolated build, browser proof, deployment, and live verification; evidence retained under `docs/styling-workstreams/evidence/2026-11-02/bio-mobile-type/` |

| `SALES-FLOW-ROUTE-BUILD-20261102` | Coordinator; ordinary Static Route and Canonical Path Auditor fallback, paired with previously reviewed `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/sales-flow-route-build-20261102/` | Eleventy-only output build of the current dirty source after route metadata corrections; no root `dist/`, package install, dependency copy, or browser profile | 2026-11-02 | ≤1 GiB | Confirm the three directory-index outputs, then remove this exact output folder the same session | removed 2026-11-02 after verifying three isolated route outputs; 520 MiB freed |


| `HYPHEN-WEEKEND-SMALL-TYPE-CLEAN-BUILD-20261102` | Coordinator; ordinary static-site CSS release specialist fallback, paired with reviewed `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/hyphen-weekend-small-type-release-20261102/` | Detached clean worktree at `89b7895c`; one mobile small-text rule; root `node_modules` symlink only; isolated build and browser proof; no root `dist/` access | 2026-11-02 | actual 1.6 GiB | Remove exact checkout after verified deployment and evidence capture | removed 2026-11-02 after two-file deployment; local/live viewport proof recorded in `2026-11-02-hyphen-weekend-small-type-release.md`; 1.6 GiB reclaimed |


| `WINTER-RANK-DROP-TYPE-CLEAN-BUILD-20261102` | Coordinator; ordinary responsive-typography CSS release fallback paired with reviewed `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/winter-rank-type-release-20261102/` (removed) | Detached clean worktree at current HEAD `bfc8db9`; apply only 14px rules for active rendered text selectors identified by browser measurement; preserve all route copy and other styles; shared `node_modules` symlink; build isolated route/CSS; focused 320–1440px proof and exact deploy mapping; never use root `dist/` | 2026-11-02 | ≤1.8 GiB, no copied dependencies | Stop local server and remove checkout after live verification | closed; `758bb9ea` release candidate deployed as exactly two paths; live route and CSS hash verified; seven widths 320–1440px passed type-floor and overflow checks; details in `2026-11-02-winter-rank-drop-type-release.md`; temporary checkout and preview server removed |


## Current dirty source/output comparison — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DIRTY-SOURCE-OUTPUT-REFRESH-20261101` | Coordinator; static-site source/output mapping specialist fallback paired with reviewed `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/dirty-source-output-refresh-20261101/` | Current-HEAD clean and dirty-source isolated builds for route/output parity; base `423eb464`; root `dist/` excluded; reuse root `node_modules` by symlink; do not copy browser profiles or dependencies | 2026-11-01 | ≤4 GiB | Preserve exact comparison evidence, inspect process use, remove this path in-session | removed 2026-11-02 after build comparison; 3.1 GiB by `du`; evidence in `2026-11-02-dirty-source-output-refresh.md` |

## Current dirty-source viewport rerun — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DIRTY-CURRENT-VIEWPORT-QA-20261101` | Coordinator; ordinary availability viewport QA specialist fallback; independent read-only review by the existing Availability Proxy QA Reviewer | `/tmp/dirty-current-viewport-qa-20261101/` | Isolated archive at `216bf710` with changed production inputs overlaid; current build, fingerprint check, and 460-sample viewport and real-availability proxy matrix; root `dist/` was inadvertently built once during Bio fix iteration and remains dirty; browser off-origin requests were blocked except availability proxy | 2026-11-01 | ≤5 GiB | Preserve compact baseline report, proxy diagnostics, and before/after Bio screenshots in `docs/styling-workstreams/evidence/2026-11-01/bio-actionbar/`; remove exact temp workspace after confirming no processes | removed 2026-11-01; compact evidence preserved; candidate and matrix outputs removed |

## Free Intro form layout verification — 2026-11-01
| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FREEINTRO-ISOLATED-BUILD-20261101` | Coordinator | `/tmp/freeintro-form-layout-20261101/` | Clean archive at `2ee5bb8f`; source consumer review found template diffs unused; build the active lane-note CSS change only; root `dist/` excluded; root `node_modules` symlinked | 2026-11-01 | ≤2 GiB | Preserve compact route/source/browser evidence; verify deployment; remove exact workspace | removed 2026-11-01 after isolated build, live browser proof, and evidence preservation under `docs/styling-workstreams/evidence/2026-11-01/freeintro-form-layout/` |

## Blog clean-HEAD release candidate — 2026-11-03

| Workstream ID | Owner | Exact path | Purpose / evidence | Created / base | Size budget | Closeout / review | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SHOWUP-44PX-CLEAN-CANDIDATE-20261103` | Coordinator | `/tmp/show-up-kit-clean-head-20261103/`; `/tmp/show-up-browser-profile-20261103/` | Isolated Show-Up Kit 44px candidate; main commit `b162220` deployed with exact two-file payload. Release evidence in `2026-11-01-show-up-kit-44px-release.md`. Candidate measured 1,648,943,104 bytes before closeout; browser profile measured 7.1 MiB. No copied dependencies. | 2026-11-03; base `554aa4f6` | Candidate ≤1.5 GiB; profile ≤200 MiB | Remove after verified live output, source commit, and durable release evidence | closed; candidate worktree closed; a 3,208-byte residual profile reappeared after earlier closeout; no open file handles or Chrome/Browser Use process found; exact path removed; release evidence preserved |

| `BLOG-CURRENT-CLEAN-BUILD-20261101` | Coordinator; read-only fallback Blog Live-Route and Generated-Output Reconciler | `/tmp/blog-current-route-audit-20261101/` | Clean detached worktree at committed `HEAD` `535e5aae`; fresh build and 99-path mapper/live matrix. Full plan: `2026-11-01-blog-current-route-audit-plan.md`; complete report: `2026-11-01-blog-current-route-audit.md`. Shared `node_modules` symlink only; root `dist/` untouched. | 2026-11-01 | 1,648,881,664 bytes before removal; ≤2 GiB | Remove after full matrix, coordinator review, and durable report | removed after 90 HTML + 9 CSS paths were reconciled; Blog release held because route content/reference drift prevented a safe payload; no source or production mutation |

## Home parent-guide live render verification — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / evidence | Creation / base | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HOME-PARENT-LIVE-VERIFY-20261101` | Coordinator; ordinary Home Target CSS and Browser Verification Specialist fallback | `/tmp/home-parent-live-proof-20261101/` | Render the public homepage at mobile and desktop widths to check computed `.ss-home-parent-guide-link` size. Keep only compact measurements in `docs/styling-workstreams/evidence/2026-11-01/home-parent-live-viewport.json`; no forms or external controls activated. | 2026-11-01; committed fix `3f877e09` | ≤50 MiB; no copied dependencies or browser profile | Save compact metrics and remove this exact output directory in-session | removed after live 390px and 1440px measurements were saved in `evidence/2026-11-01/home-parent-live-viewport.json`; exact 3.1 MiB browser-proof output deleted; no browser profile retained |

## Home primary-target diagnostic — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HOME-PRIMARY-44PX-DIAG-20261101` | Coordinator; ordinary Home Primary Target Sizing Auditor fallback | `/tmp/home-primary-target-browser-20261101/` | One read-only headless Chrome profile for local diagnostic rendering of current root `dist/`; off-origin requests blocked. Root `dist/` was diagnostic only, never release input. Durable result is recorded in the next-wave plan. | 2026-11-01; repository `HEAD` `35561e74` | ≤200 MiB; no copied dependencies or downloaded assets | Stop browser and remove exact profile after diagnostic | removed in-session; isolated Chrome showed no undersized primary controls at the eight widths, so root `dist/` did not reproduce the saved candidate failures |

| `HOME-PRIMARY-44PX-ISOLATED-20261101` | Coordinator; ordinary Home Primary Target Sizing Auditor fallback; Web-Ninja — Arachnia for the separate Bio audit | `/tmp/home-primary-44px-dirty-20261101/` | Detached clean checkout at current `HEAD` `35561e74` with the 77 paths from `dirty-source-output-map.json` overlaid; shared root `node_modules` by symlink. Fresh build and focused Home/Bio checks only; never use main `dist/`. | 2026-11-01 | ≤3 GiB; no copied dependencies or assets | Preserve compact measurements, verify no process use, remove exact worktree in-session | removed after the focused Home/Bio diagnostics; 1.6 GiB reclaimed; main dirty tree untouched |
| `HOME-PRIMARY-44PX-PROOF-20261101` | Coordinator | `/tmp/home-primary-44px-proof-20261101/` | Task-owned persistent Chrome profile for the isolated Home target measurement. Off-origin requests blocked. Evidence: `evidence/2026-11-01/home-primary-target-diagnostic.json`. | 2026-11-01; current build in `HOME-PRIMARY-44PX-ISOLATED-20261101` | ≤200 MiB | Remove exact profile after measurements | removed after the nine recorded samples; no browser profile retained |
| `BIO-TYPEFLOOR-PROOF-20261101` | Coordinator; Web-Ninja — Arachnia (`94fbf051-34eb-413f-b8c6-824430c3529a`), paired with ready `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/bio-typefloor-proof-20261101/` | Read-only persistent Chrome profile for `/bio` at 320px and 390px against the already registered isolated current-dirty build; off-origin requests blocked. Compact metrics: `evidence/2026-11-01/bio-typefloor-diagnostic.json`. | 2026-11-01; candidate in `HOME-PRIMARY-44PX-ISOLATED-20261101` | ≤200 MiB | Capture exact text nodes, selectors, and computed sizes; remove exact profile after diagnostic | removed after two-width typography and overflow measurements; no profile retained |
## Show-Up shared-bar current-source release candidate — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Created / size budget | Closeout / review | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `SHOWUP-SHARED-BAR-CLEAN-BUILD-20261101` | Coordinator | `/tmp/showup-shared-bar-20261101/` | Isolated Show-Up candidate at `fee06d23`; committed as `0ed05e4`, integrated on main as `3c982e1`, deployed; isolated manifest snapshot preserved at `evidence/2026-11-01/showup-shared-bar-preclose-manifest.json` before removing generated checkout | 2026-11-01; 1.6 GiB measured | Remove after exact deploy and evidence preservation | removed after release; exact temporary checkout removed |
| `SHOWUP-SHARED-BAR-BROWSER-PROFILE-20261101` | Coordinator | `/tmp/showup-shared-bar-browser-20261101/` | Browser Use profile and compact evidence; 11,332,830 bytes. A prior audit recorded active connections. | 2026-11-01; isolated Show-Up candidate | Remove after confirming no process or open file uses the profile | removed after confirming no Chrome/Browser Use process or open file handles; 11,332,830 bytes reclaimed. Live HTTP checks and the Chrome error-page result remain documented |

## Schedule-linked calculator and video-session route map — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date / size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `ROUTE-OUTPUT-MAP-1` | Coordinator; Static Site Release Coordinator ordinary fallback | `/tmp/schedule-linked-routes-20261101/` | Detached checkout at `fa73b53`; only three route-source overlays, shared root `node_modules` symlink, isolated generated output; route-target evidence in `evidence/2026-11-01/schedule-link-target-source-render.json` | 2026-11-01; peaked at 1.6 GiB; no copied dependencies | Preserve compact build and live HTTP evidence; remove exact checkout and task-owned browser profile in-session | removed after build, target-size and live CSS checks; 1.6 GiB generated checkout deleted; source copies matched main checkout |

## Blog committed-fix release candidate — 2026-11-01

| Workstream ID | Owner | Exact path | Purpose / base | Creation date / size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `BLOG-COMMITTED-FIX-RELEASE-20261101` | Coordinator; ordinary static-site release-integrity specialist fallback | `/tmp/blog-committed-fix-release-20261101/` | Clean detached worktree at committed `HEAD` `851b482`; `npm run build` passed; exact dry run for `71f1278` produced 99 paths. Report: `2026-11-01-blog-current-head-build-review.md`; exact path list preserved in evidence. Root `dist/` was not used. | 2026-11-01; 1,623,772,311 B before removal | Remove after build review or release decision | removed 2026-11-01 after hold decision and evidence preservation; exact worktree removed; 1,623,772,311 B reclaimed; no copied dependencies |

## Winter Rank Drop type review — 2026-11-02

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `WINTER-DESKTOP-TYPE-REVIEW-20261102` | Coordinator; independent read-only UI-UX review by `/root/winter_type_review` | `/tmp/winter-desktop-type-review-20261102/` | Detached worktree at `f1b018f2`; source/runtime/DOM review and isolated build. Viewport evidence: `evidence/2026-11-02/winter-desktop-type-release/browser-proof.json` | 2026-11-02 | ≤3 GiB including isolated generated output; no copied dependencies or browser profile | Same-session after stale selector finding recorded; stop preview and remove exact worktree | removed; required selectors absent at all seven widths; route returned 200 with no overflow/page errors; no CSS patch or deployment |

## Current HEAD output map — 2026-11-02

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HEAD-OUTPUT-MAP-20261102` | Coordinator; ordinary static-site release specialist fallback; `Instructions - COMPETENCE` (`e144b81f-10ea-41a6-a06c-03d69dfb738f`) | `/tmp/head-output-map-20261102/` | Detached at `b495bc6a`; build committed HEAD in isolated `dist/`, shared `node_modules` symlink only; map exact output set with committed deploy mapper | 2026-11-02 | ≤2 GiB; no copied dependencies | After output map and report reviewed; remove exact checkout in-session | removed; clean build output, config, and temporary log removed; path/hash evidence and report retained |
| `HEAD-OUTPUT-MAP-REVIEW-20261102` | Coordinator; ordinary release-integrity reviewer fallback; `Instructions - COMPETENCE` (`e144b81f-10ea-41a6-a06c-03d69dfb738f`) | `/tmp/head-output-map-review-20261102/` | Clean detached at `b495bc6a`; read-only independent review of committed mapper, generated payload list, and report | 2026-11-02 | ≤250 MiB; no dependencies or build output | After independent review; remove exact checkout in-session | removed after independent review; checkout unchanged |

## Dirty source overlay map — 2026-11-02

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `DIRTY-SOURCE-OVERLAY-MAP-20261102` | Coordinator; ordinary static-site source/output mapping specialist fallback; `Instructions - COMPETENCE` (`e144b81f-10ea-41a6-a06c-03d69dfb738f`) | `/tmp/dirty-source-overlay-map-20261102/` | Detached at `dc06a6d8`; clean baseline build, then overlay only dirty production inputs from root; shared `node_modules` symlink; committed deployment mapper only | 2026-11-02 | ≤2 GiB; no copied dependencies or root `dist/` | After output/path evidence and report are reviewed; remove checkout in-session | removed after clean baseline/overlay builds and mapping; input/output hashes and dry-run retained in evidence; no main-tree source staged or deployed |
| `DIRTY-SOURCE-OVERLAY-REVIEW-20261102` | Coordinator; ordinary read-only release-integrity reviewer fallback; `Instructions - COMPETENCE` (`e144b81f-10ea-41a6-a06c-03d69dfb738f`) | `/tmp/dirty-source-overlay-review-20261102/` | Clean detached at `dc06a6d8`; independently review input scope, output/hash evidence, and mapper coverage; no build | 2026-11-02 | ≤250 MiB; no dependencies or generated output | After independent review; remove checkout in-session | removed after independent review; checkout unchanged |

## Path-by-path source review — 2026-11-02

| Workstream ID | Owner | Exact path | Purpose / base | Creation date | Size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `PATH-REVIEW-ROUTES-20261102` | Coordinator; ordinary route markup auditor fallback; `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/dirty-path-routes-review-20261102/` | Clean detached at `475d2bbb`; read-only review of 33 dirty HTML/Nunjucks inputs against root diffs and existing owner holds; no build | 2026-11-02 | actual 1.1 GiB; shared dependency tree present | After per-path notes integrated; remove checkout in-session | removed; clean at same commit as main; no unique work; evidence summarized in approval sheet; `git worktree remove` completed; disk free increased from 88.1 to 91 GiB after both review worktrees were removed |
| `PATH-REVIEW-STYLES-20261102` | Coordinator; ordinary CSS/asset source auditor fallback; `Instructions - CODE` (`25a8fe8a-c164-4e8e-8236-3a6585bfa165`) | `/tmp/dirty-path-styles-review-20261102/` | Clean detached at `475d2bbb`; read-only review of 19 CSS inputs, asset manifest, and CSS build helper; no build | 2026-11-02 | actual 1.1 GiB; shared dependency tree present | After per-path notes integrated; remove checkout in-session | removed; clean at same commit as main; no unique work; evidence summarized in approval sheet; `git worktree remove` completed; disk free increased from 88.1 to 91 GiB after both review worktrees were removed |

## Blog CSS residual cleanup — 2026-11-03

The old Blog CSS release worktree and candidate were already removed. A 16 KiB residual at `/tmp/blog-css-release-20261102/browser-profile/` contained only an empty `Default/` directory and `Local State`. A `/proc/*/cmdline` check found no Chrome process using the path. Removed that exact profile and its empty parent. The current Blog subtitle edit is page HTML, not CSS, and was preserved. The build-helper safelist reorder was restored to `HEAD`; the same safelist entry remains, so this removed only a no-op ordering diff.

## Approved A cohort output mapping — 2026-11-03

| Workstream ID | Owner | Exact path | Purpose / base | Creation date / size budget | Closeout trigger | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `A11Y-OUTPUT-MAP-20261103` | Coordinator; ordinary static-site release-integrity specialist fallback | `/tmp/a11y-release-output-map-20261103/` | Clean detached checkout at `62f818f`; overlaid A cohort, built baseline/candidate, temporary candidate commit `3ea2b39`; mapper report and exact generated deltas saved under `evidence/2026-11-03/a11y-release-output-map/` | 2026-11-03; peaked at 1.6 GiB; shared root `node_modules` symlink | No deployment; mapper gap documented; exact checkout removed; 1.6 GiB reclaimed | removed |
## Near and Winter Armor scoped release — 2026-11-03

Pre-creation registration: workstream `NEAR-WINTER-RELEASE-20261103`; owner Coordinator using ordinary static-site release specialist fallback because the selected persona source is unavailable; exact path `/tmp/near-winter-release-20261103/`; detached from current `HEAD`; shared `node_modules` symlink only; baseline and approved E3/E5 candidate builds; no browser profile; size cap 2 GiB; remove after exact output mapping and deploy verification in this session. The workspace audit treats any active/planned row as a blocker, so this registration remains prose until same-session closeout is recorded below.

Closeout: worktree and build/browser artifacts were removed after release verification. Peak checkout size was 2.1 GiB; the separate shared `node_modules` target was retained. No temporary workspace remains.


## Stash cleanup status

The filtered hold stash is `stash@{0}` at `65ff7e174c0086b6d7eab1ee29db099fc4eadd40`; the remediation workbook stash is `stash@{1}` at `f55134104b24f5d7767a56820d05547cee08eed4`.

The hold stash has no tracked website changes. The previously denied `dist/`, package/deploy script, CSS, and workflow-document changes are absent. The approved tracked source and QA changes already in committed `HEAD` are also absent from the stash.

Following the user's retention choices, 261 files were removed from the hold stash: 140 PNG captures under `--help/`, 120 PNG captures under `docs/ws29/runs/`, and `scratch/jiu-jitsu-terms-test.html`. Their raw file-size sum is 316,895,994 bytes. The four retained internal records that reference these captures now state that the image files were removed.

The hold stash now contains 427 untracked files totaling 51,757,583 bytes: `docs/` 413 files (43,644,032 bytes), `assets/` 9 originals (8,093,310 bytes), `scratch/` 1 sales brief (5,680 bytes), `scripts/` 3 QA helpers (12,271 bytes), and `tests/` 1 test (2,290 bytes). The 114 WS29 JSON records and 142 styling evidence PNGs remain. The separate workbook stash retains its three exports totaling 72,244 bytes.

Raw path totals are not guaranteed disk savings because Git packs and deduplicates blobs. Superseded stash commits were dropped from the stash list; no repository-wide garbage collection was run.

## Hold-stash document review — 2026-11-01

Reviewed the 87 retained `docs/` paths in hold stash `65ff7e174c0086b6d7eab1ee29db099fc4eadd40` individually. The owner approved removal of only three completed approval sheets: `docs/styling-workstreams/2026-11-03-832-path-deployment-approvals.md`, `docs/styling-workstreams/2026-11-03-clean-worktree-release-approval.md`, and `docs/styling-workstreams/2026-11-03-workspace-unblock-approval.md` (13,958 raw bytes combined). Rebuilt only the stash's untracked-file tree; preserved its tracked/index parents and every other path. Verified the tree diff contains exactly those three deletions and the retained document count is 84. The hold stash reference now points to replacement commit `4a09d9e716c4d2c2495b6324ae12f9ca5a70d835`; the previous commit remains in the reflog for recovery. No garbage collection was run, so disk-space savings are not confirmed.

Correction: the first replacement commit omitted Git stash's third parent. It was not applied to the working tree. The valid replacement is `633b3416b047ec973fede8c2dc21d50f9d8489f6`, with the original worktree and index parents and a new third parent for the filtered untracked tree. Verification against the original untracked tree shows exactly the three approved deletions and 424 remaining paths. `refs/stash` points to this valid commit. The stash reflog still lists prior snapshots for recovery, so use immutable commit IDs when reviewing this stash; `stash@{n}` indices can shift.

The owner then approved removing only `docs/styling-workstreams/full-keyboard-traversal-3/findings.json` (2,169,729 raw bytes) from that hold stash. Rebuilt the third-parent untracked tree and stash commit, preserving the original worktree/index parents and all other files. Verified the untracked tree diff contains exactly this deletion, the companion `report.md` remains, and 423 paths remain. Updated `refs/stash` to `572a7d6d4b064d75dc5bb072926e7a98d807c764`; the previous snapshot remains in the reflog. No garbage collection was run, so reclaimed disk space is unconfirmed.


## Historical release roots retained on owner direction

| Exact path | Release evidence |
| --- | --- |
| `/tmp/tmb-ws23-cyber-monday` | WS-23 |
| `/tmp/tmb-ws23-release` | WS-23 |
| `/tmp/tmb-ws33-release` | WS-33 |
| `/tmp/tmb-ws35-release` | WS-35 |
| `/tmp/tmb-ws36-release` | WS-36 |
| `/tmp/tmb-ws37-release` | WS-37 |

For future cleanup, confirm a named owner and the exact root, check Git and process state, preserve unique changes and rollback evidence at verified destinations, and compare bytes against the retained copy. Measure each root once with its nested build included. Present the exact disposition and verified space to Sandy for authorization. [Prior measurements and Git state](../2026-11-28-codebase-process-fixes-handoff.md#named-storage-review)

The detached `/tmp/style-swarm-20261027-control` registration points to reachable commit `02634569`. Its directory is absent and Git lists the registration as prunable. The forensic report identifies local differences from when the directory was present. Keep the registration and the remaining absent retained rows open pending evidence that their unique work was preserved. [Worktree forensics](2026-11-01-stale-worktree-forensics.md)
