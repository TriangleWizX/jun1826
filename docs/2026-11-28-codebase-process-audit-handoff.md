# Codebase Process Audit: Fixer Handoff

**Status:** opportunities only. This audit made no code or process changes, ran no tests, and did not deploy anything. Treat each item as a question to resolve with its requirement owner before proposing a fix.

## Scope and evidence

- Local checkout: `main` at `9e0c2a9`; Git reports 18 commits ahead and 5 behind `origin/main`. The working tree contains extensive pre-existing dirty and untracked files, including `scripts/deploy-release.py` and `docs/styling-workstreams/WORKSPACE-CLEANUP.md`. Those changes were preserved.
- Remote: GitHub repository `TriangleWizX/jun1826`, default branch `main`. The remote `.github/workflows/deploy.yml` content has blob SHA `3b6dac185e512af05c6477716f1dc41117768f02`, matching the local file exactly. GitHub searches returned no visible issues or pull requests. Workflow run outcomes and branch-protection rules were not inspected.
- Code structure came from the ready local codebase-memory graph. Similarity results are leads; identical graph fingerprints and source locations are called out below. No timings were measured.
- The workspace audit was read-only. It reported the registered detached worktree `/tmp/style-swarm-20261027-control` missing from disk, many inventory path mentions as absent (including historical rows marked removed), and six `/tmp` release roots around 1.5 GiB each. Nested `dist` sizes are included in those roots and must not be added again. The audit explicitly says candidate discovery is heuristic and timestamps do not establish staleness. Disk availability reported 2.9 GiB free.

## Confirmed operating rules from the owner

Recorded from the user's answers on 2026-11-28. The user identifies themself as the person who authorizes local commits and deployments; Git history uses `TriangleWizX` as the commit author.

These owner decisions take precedence over conflicting older repository process text. Reconcile the documents and automation to the confirmed rules only after the fixer reviews this handoff.

- The desired production result is the final live state. The owner commits and deploys locally, on their word. No pull-request checks are required.
- No checks are mandatory. Audits are usually run before commit and deployment, but they are optional.
- Workspace scans are not required before work, before agent dispatch, or at closeout. A preflight must not repeat the full heuristic scan.
- Closed historical inventory entries should be excluded from active audit results, not shown as current absences.
- The duplicated parser and environment-loader copies do not have a shared identical-behavior requirement. Do not consolidate them just because their current code fingerprints match.

## Persona and expert framework

- **Coordinator:** ordinary process-improvement and technical-operations specialist fallback. `persona_quick.py --plan --json` returned `no_suitable_persona`. The catalog's “Computer Repair Utility - IT Forensics Studio” is an app introduction with a linked prompt, not a standalone role profile available for adoption. No suitable standalone auditor persona was verified.
- **Master instructions:** “Instructions - CODE,” UUID `25a8fe8a-c164-4e8e-8236-3a6585bfa165`, v1.0.0, source `assets/indranet-prompt-exporter/exports/index.json`, readiness `ready`, linked persona `none`, attachments `none`. Its complete 1,500-character source was read. Applied methods: inspect requirements and bottlenecks, look for duplication and modularity opportunities, use code review/QA and CI/CD evidence, and weigh optimization against KISS, SOLID, DRY, and YAGNI.
- **Workstreams:** code redundancy, QA/CI, and release/workspace lifecycle were audited by separate read-only agents. Each found no suitable catalog role and used a domain-specific ordinary-specialist fallback. Each applied the same verified `Instructions - CODE` asset because no better standalone INSTRUCTIONS asset was available. The QA stream also used “8.1 Final Code Review BIS” (UUID `f635ceb0-d2bf-42b3-b0a3-d8f2d35ec057`, source `assets/indranet-prompt-exporter/exports/index.json`, v1.0.0, no linked persona, no attachments) as a supplementary checklist, not as a persona or INSTRUCTIONS asset.
- Agents shared the current read-only checkout; no worker had a write path. Separate temporary worktrees were not created while the workspace inventory had unresolved closeout/candidate entries. This limits isolation but did not change the worktree.

## Prioritized opportunities

### P0. The remote automatic deploy conflicts with the owner's local authorization rule

**Evidence:** `.github/workflows/deploy.yml:18-21` deploys on every push to `main` and also permits remote `workflow_dispatch`. Lines `52-57` make four QA commands deployment-blocking. Lines `84-108` then iterate through every commit in the push range. For each commit they run `scripts/deploy-release.py --dry-run` and, when the payload is non-empty, run the deploy command. A push of *n* deployable commits can therefore perform up to *2n* deploy-script invocations and up to *n* uploads after validating only the final tree. The current workflow file is byte-for-byte the same on remote `main`.

**Owner decision:** the desired state is the final live state; the owner commits and deploys locally on their word. No pull-request checks are required and no checks are mandatory. The remote push-triggered and dispatch-triggered production deploy paths and their blocking QA gates do not match that rule. The per-commit replay also conflicts with targeting the final live state. This is both an authorization-boundary issue and the clearest cycle-time opportunity; elapsed-time savings are unmeasured.

**Requirement creator evidence:** Git blame/history attributes the workflow and loop to **TriangleWizX** (including commits `ca000ffde` and `f22b5b68c`). The user has now confirmed the local commit/deploy authorization rule. No rationale for the automatic workflow is recorded beside the trigger or loop.

**Fixer question:** how should the remote production workflow be reconciled with the confirmed local-authorization rule and optional-only checks? Do not treat the owner's “no PR checks” answer as authorization to deploy remotely on push.

### P1. Review the route-specific release rules concentrated in one function

**Evidence:** `scripts/deploy-release.py:95-990`, `changed_outputs`, spans 896 lines. The graph reports cyclomatic complexity 285, cognitive complexity 706, and 31 loops. Static inspection found ten repeated fingerprint-extraction checks and ten near-identical “exactly one fingerprinted …” validations (examples at lines 149/154, 168/173, 195/200, 226/231, 247/252, 269/274, 286/291, and 308/313, with two further pairs later in the function).

**Opportunity:** inventory which route/output exceptions remain necessary and whether their repeated validation expresses one shared rule or separate contracts. The number of route cases and complexity make this a likely maintenance and review-cycle hotspot; cycle-time impact is inferred, not measured. Keep payload safety and rollback behavior as explicit constraints while the owner decides what can be retired.

**Requirement creator evidence:** `git blame` attributes the function's original definition to **TriangleWizX**, commit `c0329c3f7` (2026-10-31). The current file also has pre-existing uncommitted changes in `main`; their author is unknown. The function author is not necessarily the owner of every route rule.

**Ask:** Which route-specific rules are still active, who owns the canonical output contract, and what evidence would allow a legacy exception to be retired?

### P1. Remove mandatory workspace scans at start, dispatch, and closeout

**Evidence:** `docs/styling-workstreams/WORKSPACE-CLEANUP.md:51-55` and `:89-91` both prescribe audits at session start, before dispatch, and at closeout. The same document distinguishes the `--preflight` gate from the full candidate scan (`:81-91`), and `package.json` exposes both `qa:workspace` and `qa:workspace:preflight`.

**Owner decision:** none of those workspace scans is required. Audits are usually run before commit and deployment but remain optional; preflight does not need to repeat the full heuristic scan. The repeated mandatory lifecycle scans and duplicated wording are confirmed removal candidates. Preserve the optional pre-commit/deploy audit as a convenience, not a release gate. No runtime measurements were collected.

**Requirement creator evidence:** `git blame` attributes the committed lifecycle language to **TriangleWizX**, including commit `eca47b2ea`. The current document has pre-existing uncommitted additions; authorship of those additions is not available.

**Fixer question:** what is the smallest optional audit command that remains useful before commit/deploy, and which lifecycle wording, preflight behavior, and package entrypoints exist only to enforce the rejected checkpoints?

### P1. Exclude closed historical paths from unresolved workspace warnings

**Evidence:** `tools/workspace-audit.py:181-186` can emit an “absent: confirm closeout record” warning for an inventory path. The current audit emitted many such warnings, and the inventory also contains historical rows explicitly marked `(removed)` (for example, the a11y route-proof row at `WORKSPACE-CLEANUP.md:11`). A read-only worker confirmed the tool reports such a closed historical path as unresolved-looking output. Separately, the audit found the registered detached worktree `/tmp/style-swarm-20261027-control` missing from disk.

**Owner decision:** closed historical entries should be excluded from active audit results. Filtering closed status from active absence triage is a confirmed noise-reduction opportunity. Do not infer that any current absent path is safe to delete; the missing registered worktree still needs owner review.

**Requirement creator evidence:** `git blame` attributes the current audit output behavior to **TriangleWizX**, commit `b87461c8c` (2026-11-01). The person who decided how closed rows should be interpreted is not separately recorded.

**Fixer question:** how should active missing paths remain visible while closed history is excluded? Who verifies ownership before any cleanup?

### Closed candidate. Keep the parser and environment-loader contracts separate

**Evidence:** the graph reports identical fingerprints for three HTML parsing/extraction helpers in `scripts/qa-seo.mjs` and `scripts/qa-meta-live.mjs`: `parseHtmlAttrs` (11 lines), `extractCanonicalHrefs` (12 lines), and `extractMetaProperties` (13 lines). It also reports an identical seven-line `_load_env_file` implementation in `browser-harness/src/browser_harness/admin.py`, `helpers.py`, and `daemon.py`.

**Owner decision:** no shared identical-behavior contract is required. Do not consolidate these helpers based only on matching fingerprints. The graph evidence remains useful as a future drift signal, but there is no currently authorized redundancy opportunity here.

**Requirement creator evidence:** the implementations are present in committed source, but their individual author/contract owner was not independently established for this report. Do not infer requirement ownership from the matching code fingerprint.

**Disposition:** closed by the owner; no implementation request.

### P1. Current release QA commands are blocking even though checks are optional

**Evidence:** `package.json:9-11` defines `npm test` as `validate` plus `test:ads`; the deploy workflow lists those same commands separately, alongside `qa:volatile-facts` and `qa:schedule` (`.github/workflows/deploy.yml:52-57`). This does **not** execute `validate` or `test:ads` twice in one workflow run; it duplicates the gate list across definitions and creates drift risk. More directly, the workflow makes all four commands blockers before deployment. `validate:fast` shares most checks with `validate` but omits calendar migration, and is referenced by `README.md:29-30` and `docs/qa-bootcamp-guarantee-verification.md:16,22`, so it is not proven dead.

**Owner decision:** no checks are mandatory. Audits commonly run before commit/deploy, but they are optional. The current blocking gates therefore conflict with the owner's process. The duplicated gate lists are a secondary drift issue; `validate:fast` remains documented and distinct.

**Requirement creator evidence:** package/workflow history records **TriangleWizX** as author of the relevant commands and workflow gates. The business owner of the gate policy is not recorded.

**Fixer question:** which QA commands remain useful as optional reports after the remote auto-deploy process is reconciled? Do not make any of them a release blocker. The owner did not request removal of the optional commands themselves.

### P2. Keep the deployed-page audit optional and make its invocation portable

**Evidence:** `scripts/audit-all-deployed-pages.mjs:4-5` hardcodes `/home/twizss/Documents/ssbjjweb/tmb`; it is not exposed through a `package.json` script. The graph did not show a caller, which cannot rule out shell aliases, external automation, or manual use.

**Owner decision:** audits usually run before commit and deployment but are not required. This script is therefore a useful optional audit candidate, not a mandatory process gate. Its hardcoded checkout path still makes the optional audit less portable; assess whether that path is a remaining constraint before changing it.

**Requirement creator evidence:** **TriangleWizX** authored the root-path assumption in commit `284e0d6c3` (2026-08-06). No evidence identifies the current process owner or last use.

**Fixer question:** can the optional audit run against the current checkout without assuming one machine's absolute path? No decision depends on it as a mandatory gate.

### P3. Resolve the temporary-workspace and “10%” targets before cleanup claims

**Evidence:** the workspace audit found six large candidate release roots under `/tmp` (each about 1.5 GiB) and 2.9 GiB free, but it cannot infer ownership or staleness from timestamps. Several nested `dist` directories are roughly 534-544 MiB. The scan did not inspect processes or delete anything.

**Opportunity:** determine owners, reuse/retention requirements, and whether generated `dist` copies are needed in each workspace. Duplicate snapshots may represent recoverable capacity, but no space is claimed recoverable until ownership and byte-level equivalence are verified.

**Requirement creator evidence:** temporary paths are not attributable to a person from the heuristic scan alone. The lifecycle inventory author is not necessarily the owner of each workspace.

**Ask:** Who owns each candidate path, what closeout proof is required, and what retention period protects rollback/evidence needs? Also define what “add back at least 10%” means: fewer process steps, less elapsed cycle time, or capacity returned/reinvested. No baseline or measurement definition was found, so a 10% result cannot yet be evaluated.

## Suggested order for the fixer

1. Align the remote production triggers with the confirmed local, owner-authorized commit/deploy rule and final-live-state goal.
2. Remove mandatory workspace-scan checkpoints the owner has rejected; retain an optional pre-commit/deploy audit if it remains useful.
3. Exclude closed history from unresolved warnings while keeping current missing-workspace ownership review intact.
4. Review the release-output rules and optional audit portability.
5. Baseline elapsed time, manual steps, and unresolved triage before setting a numerical reduction target.

This ordering is for investigation only. No fixes are included in this handoff.
