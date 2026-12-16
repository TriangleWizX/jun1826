# Codebase Process and Output Opportunities Rerun

**Date:** 2026-11-28  
**Scope:** Recheck the process and release/output opportunities from the 2026-11-28 audit after its authorized fixes were published. This is a read-only opportunity report. It makes no implementation changes and claims no production site verification.

## Current state

- GitHub `main` points to `ccf9695ad57a71d102d2a24ab5359b323af5b200`. The former production workflow is absent from that commit. GitHub reports zero repository workflows, and the release commit has zero Actions runs.
- The local deploy entry point remains `npm run deploy`. QA commands and the optional workspace audit remain available. No QA, pull request, or workspace scan is attached to the local deploy command.
- `qa:workspace:preflight` checks inventory rows and registered worktrees without walking or sizing the temporary directory. It reports 50 review lines today: 23 retained paths are absent and overdue, three rows have a status the parser does not recognize, and one registered worktree path is missing. There are no active or planned rows. The exit status remains 2 while these issues exist, so callers that choose to run it must treat that as an optional diagnostic result, not an automatic dispatch or release gate.
- Six previously identified release roots still exist under `/tmp`: `tmb-ws23-cyber-monday`, `tmb-ws23-release`, `tmb-ws33-release`, `tmb-ws35-release`, `tmb-ws36-release`, and `tmb-ws37-release`. `/tmp/style-swarm-20261027-control` remains absent while registered as a worktree. Ownership and cleanup disposition remain unresolved. This rerun did not repeat a full temporary-directory scan or claim recoverable space.
- The working tree still has 132 changed or untracked entries. Most are existing generated `dist` files and media. The release mapper and workspace inventory also retain their pre-existing local edits. This audit leaves those files untouched.

## Remaining opportunities

### P1. Align the optional deployed-page audit with the current sitemap inputs

`scripts/audit-all-deployed-pages.mjs` now resolves its repository root from its module location and is exposed as `npm run qa:deployed-pages`. Its input list is still `pages-sitemap.xml` plus `blog-sitemap.xml`. In the current checkout, `pages-sitemap.xml` is absent and `blog-sitemap.xml` contains 77 URLs, so the command would select only those 77 blog URLs.

The current `sitemap.xml` instead indexes `sitemap-core.xml` (85 URLs), `sitemap-programs.xml` (8), `sitemap-locations.xml` (32), `sitemap-blog.xml` (77), `sitemap-glossary.xml` (154), and `sitemap-research.xml` (9). These contain 365 unique URLs in total. The optional page audit therefore selects 77 of those 365 URLs from its existing inputs. Its named page sitemap is missing, and 288 URLs in the current sitemap index are outside its present selection.

The package command `sitemaps:build` runs `tools/build-all-sitemaps.mjs`. A separate `tools/build-page-blog-sitemaps.mjs` writes the page and blog filenames consumed by the audit, but it is not included in that package command. Resolve which sitemap family the audit is intended to cover, use that published source consistently, and report missing individual inputs as incomplete coverage. No live crawl was run.

### P1. Reduce payload expansion from package-only changes

The committed release preview for `4e2a1a3` selected eight generated files: three Kids/Teens/Adults HTML pages and five fingerprinted CSS bundles. The commit added the optional page-audit package script and changed process tooling. `scripts/deploy-release.py` includes `package.json` and `package-lock.json` among broad inputs for audience output mapping at lines 911 and 936. The preview confirms this package-only change expands into public output paths even though the change adds an audit command.

Distinguish package changes that affect rendered output or build dependencies from metadata and local QA command changes. Preserve conservative output coverage for package changes that genuinely alter generated assets. The preview was read-only. No website files were uploaded.

### P1. Support cumulative final-state release previews

`changed_outputs` still reads one commit through `git diff-tree`. The SFTP guide describes how to reconcile several unreleased commits against the final generated tree, but the CLI has no direct release-range input. When multiple commits accumulate before a local release, the operator must assemble and verify coverage outside the command. A range-aware preview or explicit release manifest could make final-state coverage easier to review while keeping the actual upload local and owner-authorized.

No cycle-time baseline was collected. The previous workflow’s multi-commit replay has been removed from GitHub, so this is a local payload-selection opportunity rather than a reason to restore automation.

### P2. Continue reviewing route mapping contracts

The earlier refactor combined the Alley Bootcamp and Friday Night Fanatics stylesheet rules after their path, validation, and ordering behavior matched. In the current `scripts/deploy-release.py`, `changed_outputs` still spans 883 physical lines and contains nine route checks requiring exactly one fingerprinted stylesheet, within 13 total exact-one validations. Several other rules cover distinct generated families, shared inputs, aliases, and failure conditions.

Review these rules by current source dependency and generated output. Record which aliases and family exceptions have active consumers before proposing removals or further consolidation. The graph service was unavailable in this rerun, so these counts come from the current source text. No behavioral tests were run.

### P2. Reconcile retained workspace inventory rows

The optional inventory review reports 23 distinct retained paths as both absent and overdue, three rows whose final status text does not start with a recognized lifecycle value, and one missing registered worktree. These findings do not justify deletion. A named owner can mark historical rows closed, renew justified retention with an owner and review date, or clarify the status cell. The audit command can continue presenting the findings for optional review.

### P3. Revisit release-root retention with owners

All six named release roots remain present. The prior audit measured them at about 1.5 GiB each, but this rerun does not make a new disk-recovery estimate. Their checkout contents and evidence require owner review before any deletion. A future targeted storage review can compare unique work, generated output bytes, active process use, and retained rollback evidence for those exact paths.

## Resolved findings

- GitHub’s production deployment workflow was manually disabled and deleted from the published `main` commit. The current GitHub API reports no workflows, and the release commit has no Actions run.
- The local owner-authorized deploy path is documented. The disabled remote workflow no longer runs push-triggered or manual production uploads or blocking QA steps.
- Workspace scans are optional. The preflight path returns before temporary-directory discovery and sizing. Closed and removed lifecycle rows no longer appear as current missing paths when their status is explicit.
- The deployed-page audit no longer depends on a machine-specific checkout path, and its success message uses the measured result count.
- The two route stylesheet checks with matching contracts share one implementation. Remaining route cases retain their separate error text and output rules.
- The six temporary roots were not deleted, and no space savings are claimed.

## Method and limits

The persona selector returned no suitable standalone specialist. I used an ordinary process and release engineering review. The codebase-memory MCP graph service returned a transport error, so code discovery used targeted source and Git inspection. The review checked GitHub’s published ref and workflow inventory, ran the optional inventory-only review, counted local sitemap URLs, and generated a dry-run release payload from the committed process change. It did not run the full validation suite, the live page crawl, or the full heuristic temporary-directory scan. No timings or live website outcomes were measured.
