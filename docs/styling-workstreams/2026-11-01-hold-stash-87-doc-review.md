# Hold stash: 87-document approve/deny review

## Scope

This reviews the 87 files under `docs/` in the untracked parent of hold stash `65ff7e174c0086b6d7eab1ee29db099fc4eadd40`, excluding the separately inventoried WS29 JSON records and styling evidence tree. The stash is not applied. Nothing has been removed.

The previous retention sheet's total is **87 paths and 3,326,977 bytes** (about 3.18 MiB). One styling-plan file alone is 397,061 bytes. None of these 87 paths exists in `HEAD`; however, the 397 KB plan is cited from committed release notes, so absence from `HEAD` does not mean it is unreferenced.

The recommendations below distinguish unique working records from closed approvals. Approval means remove that exact file from the hold stash only. Denial means retain it. Reply, for example, `1 deny, 2 approve`.

## A. VSL and giveaway production package

The 16 files below form one dated production package: shoot scripts, editing/run-of-show docs, checker scripts, audit, and planning inputs. Their own audit is marked `FAIL`; the archive alone does not establish whether the video was later produced or the materials superseded. Removing individual components could break the package.

| # | Exact path | Size | Recommendation | Your choice |
|---|---|---:|---|---|
| 1 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/01-FIRST-SHOOT-TIMELINE-SYNC.md` | 14,804 B | **DENY**; keep with production packet | Pending |
| 2 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/02-GIVEAWAY-PRODUCTION-DIRECTOR.md` | 9,245 B | **DENY**; keep with production packet | Pending |
| 3 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/03-VSL-RETAKES-STUDIO-CARDS.md` | 10,188 B | **DENY**; usable shoot copy | Pending |
| 4 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/04-MODULAR-VSL-ASSEMBLY-GUIDE.md` | 9,526 B | **DENY**; keep with production packet | Pending |
| 5 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/05-TODAY-SHOOT-RUN-OF-SHOW.md` | 8,981 B | **DENY**; operational shoot record | Pending |
| 6 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/06-FIRST-DRAFT-INSURANCE-RESHOOTS.md` | 8,998 B | **DENY**; alternate takes | Pending |
| 7 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/07-GIVEAWAY-SHOT-BY-SHOT-WALKTHROUGH.md` | 8,050 B | **DENY**; keep with production packet | Pending |
| 8 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/08-META-BOOST-EDITING-WALKTHROUGH.md` | 8,263 B | **DENY**; editing instructions | Pending |
| 9 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/09-ADDITIONAL-HIGH-LEVERAGE-CUTS.md` | 9,166 B | **DENY**; alternate edit plan | Pending |
| 10 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/10-META-ORGANIC-DEPLOYMENT-GUIDE.md` | 3,431 B | **DENY**; deployment instructions | Pending |
| 11 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/11-GIVEAWAY-VIDEO-ASSEMBLY-MANUAL.md` | 6,392 B | **DENY**; assembly instructions | Pending |
| 12 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/audit-report.json` | 8,519 B | **DENY**; retains the package's failed audit result | Pending |
| 13 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/check-alt-shots.py` | 6,122 B | **DENY**; helper for packet validation | Pending |
| 14 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/check-shoot-copy.py` | 12,927 B | **DENY**; helper for packet validation | Pending |
| 15 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/swarm-brief.json` | 7,968 B | **DENY**; source planning input | Pending |
| 16 | `docs/ads/vsl-giveaway-reshoot-2026-10-25/swarm-plan.json` | 34,982 B | **DENY**; source planning record | Pending |

## B. Business, sales, and bootcamp material

These files contain reusable scripts, offers, and operating guidance. Their age does not establish that they are obsolete. Keep them unless you confirm that the corresponding program or process ended.

| # | Exact path | Size | Recommendation | Your choice |
|---|---|---:|---|---|
| 17 | `docs/sops/MASTER-SALES-ENGINE-PLAYBOOK.md` | 12,193 B | **DENY**; broad operating reference | Pending |
| 18 | `docs/sops/sop-15min-video-goal-session.md` | 6,042 B | **DENY**; reusable first-visit script | Pending |
| 19 | `docs/sops/sop-bootcamp-5-touch-sms.md` | 2,883 B | **DENY**; customer communication SOP | Pending |
| 20 | `docs/sops/sop-bootcamp-day1-protocol.md` | 4,264 B | **DENY**; onboarding procedure | Pending |
| 21 | `docs/sops/sop-bootcamp-milestone-rituals.md` | 1,275 B | **DENY**; program procedure | Pending |
| 22 | `docs/sops/sop-bootcamp-red-alert.md` | 1,976 B | **DENY**; follow-up procedure | Pending |
| 23 | `docs/sops/sop-bootcamp-rollover-bridge.md` | 2,748 B | **DENY**; program conversion procedure | Pending |
| 24 | `docs/sops/sop-bootcamp-winter-armor.md` | 2,608 B | **DENY**; seasonal offer procedure | Pending |
| 25 | `docs/sops/sop-hybrid-athlete-bridge.md` | 1,919 B | **DENY**; program procedure | Pending |
| 26 | `docs/sops/sop-pre-show-vsl-script.md` | 6,254 B | **DENY**; video script/process | Pending |
| 27 | `docs/sops/sop-sales-calculator-closer.md` | 7,841 B | **DENY**; sales tool guidance | Pending |
| 28 | `docs/ws-bootcamp-fixes.md` | 29,611 B | **DENY**; detailed fixes playbook | Pending |
| 29 | `docs/ws-bootcamp-opportunities.md` | 18,677 B | **DENY**; detailed opportunity playbook | Pending |
| 30 | `docs/ws-hormozi-business-audit.md` | 22,432 B | **DENY**; unique business audit | Pending |

## C. Styling and site-work records

The older dated reports below appear closed or superseded by later rollout records, but most are unique decisions/evidence rather than duplicates. For cleanup, I recommend removing only the explicitly closed release/approval forms. Keep the historical audit reports and decision records; they are small and sometimes explain later fixes. The 397 KB broad styling plan is explicitly kept because current committed release documents cite it.

| # | Exact path | Size | Recommendation | Your choice |
|---|---|---:|---|---|
| 31 | `docs/mobile-desktop-styling-plan-2026-10-25.md` | 397,061 B | **DENY**; referenced by committed Blog and Winter release notes | Pending |
| 32 | `docs/styling-workstreams/2026-10-26-performance-diagnosis/CANDIDATE-REVIEW.md` | 3,167 B | **DENY**; historical experiment decision | Pending |
| 33 | `docs/styling-workstreams/2026-10-26-performance-diagnosis/EXPERIMENTS.md` | 4,204 B | **DENY**; experiment record | Pending |
| 34 | `docs/styling-workstreams/2026-10-26-performance-diagnosis/PERF-2.md` | 9,489 B | **DENY**; performance findings | Pending |
| 35 | `docs/styling-workstreams/2026-10-26-student-state-review/STATE-2.md` | 5,491 B | **DENY**; state findings | Pending |
| 36 | `docs/styling-workstreams/2026-10-27-acceptance-audit.md` | 6,017 B | **DENY**; acceptance history | Pending |
| 37 | `docs/styling-workstreams/2026-10-27-first-visit-audit.md` | 5,957 B | **DENY**; first-visit findings | Pending |
| 38 | `docs/styling-workstreams/2026-10-27-shared-shell-audit.md` | 4,835 B | **DENY**; shared shell findings | Pending |
| 39 | `docs/styling-workstreams/2026-10-28-current-gap-integration.md` | 5,402 B | **DENY**; integration decision | Pending |
| 40 | `docs/styling-workstreams/2026-10-28-deploy-map-fix.md` | 2,132 B | **DENY**; generated-output mapping rationale | Pending |
| 41 | `docs/styling-workstreams/2026-10-28-gap-fix-integration-wave.md` | 8,680 B | **DENY**; fix integration record | Pending |
| 42 | `docs/styling-workstreams/2026-10-28-gap-workstream-orchestration.md` | 113,998 B | **DENY**; large, unique orchestration archive | Pending |
| 43 | `docs/styling-workstreams/2026-10-28-matrix-failure-workstreams.md` | 2,808 B | **DENY**; failure and follow-up record | Pending |
| 44 | `docs/styling-workstreams/2026-10-29-accessibility-acceptance-wave.md` | 10,644 B | **DENY**; accessibility acceptance history | Pending |
| 45 | `docs/styling-workstreams/2026-10-29-catskills-delivery-candidate.md` | 2,080 B | **DENY**; delivery candidate record | Pending |
| 46 | `docs/styling-workstreams/2026-10-29-checkout-prune-evidence.md` | 1,833 B | **DENY**; workspace cleanup evidence | Pending |
| 47 | `docs/styling-workstreams/2026-10-29-contrast-blog-cta-workstream.md` | 2,747 B | **DENY**; contrast workstream history | Pending |
| 48 | `docs/styling-workstreams/2026-10-29-contrast-state-audit.md` | 10,131 B | **DENY**; contrast coverage audit | Pending |
| 49 | `docs/styling-workstreams/2026-10-29-current-release-scope-audit.md` | 11,249 B | **DENY**; release scope decisions | Pending |
| 50 | `docs/styling-workstreams/2026-10-29-current-source-responsive-matrix.md` | 4,724 B | **DENY**; responsive evidence index | Pending |
| 51 | `docs/styling-workstreams/2026-10-29-duplicate-worktree-audit.md` | 3,387 B | **DENY**; cleanup decision evidence | Pending |
| 52 | `docs/styling-workstreams/2026-10-29-free-intro-validation-review.md` | 3,252 B | **DENY**; form acceptance history | Pending |
| 53 | `docs/styling-workstreams/2026-10-29-hero-chip-contrast.md` | 3,219 B | **DENY**; design decision record | Pending |
| 54 | `docs/styling-workstreams/2026-10-29-keyboard-route-acceptance.md` | 24,369 B | **DENY**; relevant to the keyboard SOP you plan to perform | Pending |
| 55 | `docs/styling-workstreams/2026-10-29-native-zoom-reflow-acceptance.md` | 4,747 B | **DENY**; acceptance evidence | Pending |
| 56 | `docs/styling-workstreams/2026-10-29-native-zoom-reflow-limit.md` | 2,381 B | **DENY**; records acceptance boundary | Pending |
| 57 | `docs/styling-workstreams/2026-10-29-partner-footer-source-integration.md` | 3,609 B | **DENY**; source integration rationale | Pending |
| 58 | `docs/styling-workstreams/2026-10-29-remaining-delivery-wave.md` | 2,833 B | **DENY**; goal delivery record | Pending |
| 59 | `docs/styling-workstreams/2026-10-29-residual-target-review.md` | 3,518 B | **DENY**; residual review decisions | Pending |
| 60 | `docs/styling-workstreams/2026-10-29-source-generated-keyboard-acceptance.md` | 2,617 B | **DENY**; explains generated output acceptance | Pending |
| 61 | `docs/styling-workstreams/2026-10-29-spoken-at-audit.md` | 4,511 B | **DENY**; accessibility audit findings | Pending |
| 62 | `docs/styling-workstreams/2026-10-29-stale-checkout-triage.md` | 4,382 B | **DENY**; stale checkout forensics | Pending |
| 63 | `docs/styling-workstreams/2026-10-29-target-release-closeout.md` | 5,766 B | **DENY**; release closeout evidence | Pending |
| 64 | `docs/styling-workstreams/2026-10-31-options-pricing-performance-plan.md` | 12,428 B | **DENY**; page-specific performance plan | Pending |
| 65 | `docs/styling-workstreams/2026-11-01-near-breadcrumb-live-route-gate.md` | 2,186 B | **DENY**; records a live-route gate | Pending |
| 66 | `docs/styling-workstreams/2026-11-02-bio-mobile-type-fix.md` | 8,098 B | **DENY**; recent site change record | Pending |
| 67 | `docs/styling-workstreams/2026-11-03-832-path-deployment-approvals.md` | 7,322 B | **APPROVE removal**; closed approval inventory, not site source | Pending |
| 68 | `docs/styling-workstreams/2026-11-03-accessibility-ui-review-plan.md` | 6,485 B | **DENY**; plan and acceptance boundary | Pending |
| 69 | `docs/styling-workstreams/2026-11-03-accessibility-ui-review.md` | 7,281 B | **DENY**; recent review record | Pending |
| 70 | `docs/styling-workstreams/2026-11-03-clean-worktree-release-approval.md` | 4,526 B | **APPROVE removal**; completed approval sheet | Pending |
| 71 | `docs/styling-workstreams/2026-11-03-workspace-unblock-approval.md` | 2,110 B | **APPROVE removal**; completed workspace approval sheet | Pending |
| 72 | `docs/styling-workstreams/adults-support-text-1/report.md` | 1,636 B | **DENY**; content decision report | Pending |
| 73 | `docs/styling-workstreams/contrast-states-current-1.md` | 4,322 B | **DENY**; contrast state results | Pending |
| 74 | `docs/styling-workstreams/contrast-states-current-4.md` | 8,607 B | **DENY**; later contrast state results | Pending |
| 75 | `docs/styling-workstreams/control-name-space-audit-2/findings.json` | 62,863 B | **DENY**; structured accessibility findings | Pending |
| 76 | `docs/styling-workstreams/control-name-space-audit-2/report.md` | 4,911 B | **DENY**; audit interpretation | Pending |
| 77 | `docs/styling-workstreams/full-keyboard-traversal-3/findings.json` | 2,169,729 B | **DENY for now**; unusually large and worth a separate content-level review, but directly tied to the keyboard acceptance record | Pending |
| 78 | `docs/styling-workstreams/full-keyboard-traversal-3/report.md` | 6,255 B | **DENY**; summary for keyboard findings and owner SOP | Pending |
| 79 | `docs/styling-workstreams/keyboard-goal-plan.md` | 13,326 B | **DENY**; you asked to perform the keyboard check using its SOP | Pending |
| 80 | `docs/styling-workstreams/keyboard-sop-brief.json` | 5,252 B | **DENY**; exact owner keyboard SOP instructions | Pending |
| 81 | `docs/styling-workstreams/kids-support-text-1/report.md` | 2,324 B | **DENY**; content decision report | Pending |
| 82 | `docs/styling-workstreams/pagespeed-live-baseline-2026-10-28.md` | 4,289 B | **DENY**; historic baseline; you asked to run future PageSpeed checks yourself | Pending |
| 83 | `docs/styling-workstreams/pricing-support-text-1/report.md` | 2,945 B | **DENY**; content decision report | Pending |
| 84 | `docs/styling-workstreams/release-scope-styling-2026-10-28.md` | 14,578 B | **DENY**; records approved/denied release scope | Pending |
| 85 | `docs/styling-workstreams/schedule-calendar-targets-1/report.md` | 2,619 B | **DENY**; schedule UI decision record | Pending |
| 86 | `docs/styling-workstreams/sticky-static-qa-1/report.md` | 1,627 B | **DENY**; QA findings | Pending |
| 87 | `docs/styling-workstreams/teens-support-text-1/report.md` | 1,733 B | **DENY**; content decision report | Pending |

## Recommended decision set

The conservative cleanup option is to approve **67, 70, and 71** only. They are three completed approval sheets totaling 13,958 raw bytes. This is modest space savings and may not reduce packed Git disk use. Keep the remaining files, including the 2.17 MB keyboard findings until a separate review determines whether the owner SOP needs them.

## Evidence and limitations

- Enumerated the stash's third parent with `git ls-tree -r --long refs/stash^3`; inspected the 87 exact paths, sizes, opening content, and headings.
- Compared paths with `HEAD`: zero overlap. Checked committed docs for references; the mobile/desktop styling plan is cited by committed Blog and Winter release notes.
- The recommendation to remove items 67, 70, and 71 is based on their being completed approval/release paperwork. Stash-only status means their history remains preserved in the stash until an explicit removal decision is applied.
- No stash was applied or changed. No deletion, commit, deployment, Lighthouse, or garbage collection occurred.
