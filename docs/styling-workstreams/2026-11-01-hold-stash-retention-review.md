# Hold stash retention review — 2026-11-01

## Scope and safety

This review covers only the untracked-file parent of `stash@{0}` (`65ff7e174c0086b6d7eab1ee29db099fc4eadd40`), currently labeled `hold-before-a11y-release (approved screenshots removed)`. It contains 427 paths totaling 51,757,583 bytes by Git's recorded blob sizes. The worktree is clean. No stash content was applied or deleted to prepare this review.

**Important:** none of the 427 paths currently exists in `HEAD`. These are retained stash-only files, not duplicates already committed to the current branch. The size figures are raw file sizes; removing files from a stash may not immediately free the same amount of disk because Git packs and deduplicates objects. Review items as archive-retention decisions, not as confirmed disk-recovery estimates.

## Approve/deny choices

Reply with a numbered list such as `1 deny, 2 approve`. An approval means remove only the exact listed group from the hold stash, preserving all other groups. A denial retains that group. No action is taken until you decide.

| # | Exact group | Count and raw size | What it contains | Recommendation | Your choice |
|---|---|---:|---|---|---|
| 1 | `docs/styling-workstreams/evidence/**/*.png` | 142 files, 33,640,899 B (~32.1 MiB) | Browser captures from styling, contrast, keyboard, family page and release reviews. The retained review/SOP records may rely on these as visual evidence. | **DENY removal.** They are the largest remaining group, but they substantiate retained work and were previously kept by decision. | Pending |
| 2 | `docs/ws29/runs/**/*.json` | 114 files, 3,737,510 B (~3.6 MiB) | Structured viewport/run records, including two summary JSON files around 974 KB each. | **DENY removal.** They are compact source evidence; keep them unless their run records are explicitly retired. | Pending |
| 3 | `docs/` files outside WS29 JSON and styling evidence PNG groups | 87 files, 3,326,977 B (~3.2 MiB) | Internal plans, findings, SOPs and run notes. The largest is `docs/styling-workstreams/full-keyboard-traversal-3/findings.json` (2,169,729 B). | **REVIEW individually before removal.** Do not approve the whole group: it includes the keyboard acceptance material you asked to carry out yourself and records tied to other retained artifacts. | Pending |
| 4 | `assets/` | 9 files, 8,093,310 B (~7.7 MiB) | Seven dated JPGs and two HEIC originals. None has a copy in `HEAD`. | **DENY removal.** These are unique source photos, not confirmed redundant backups. | Pending |
| 5 | `scripts/` and `tests/` | 4 files, 14,561 B | Three QA helpers and one test. | **DENY removal.** They are unique code, and removal would save little space. | Pending |
| 6 | `scratch/sales-swarm-brief.json` | 1 file, 5,680 B | Unique task input. | **DENY removal.** Small and not shown to be redundant. | Pending |

## Recommended next step

Start with item 3 only. I can prepare a second, path-by-path approve/deny sheet for its 87 documents, beginning with the largest file and checking references, topic status and any overlap before recommending removal. Keep items 1, 2, 4, 5 and 6 for now.

## Verification basis

- Stash ID and file counts: `git stash list`, `git ls-tree -r --long refs/stash^3`.
- Current-branch overlap: compared all stash paths with `git ls-tree -r --name-only HEAD`; 0 of 427 paths are present in `HEAD`.
- Disk figures are Git tree blob sizes, not a claim about reclaimable pack bytes.
- This review did not run Lighthouse, deploy, apply the stash, or mutate Git history.
