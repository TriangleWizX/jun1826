@AGENTS-CORE.md

# Claude Code notes

AGENTS-CORE.md (imported above) is a lean subset of AGENTS.md, the full shared source for Codex, agy and Claude. Put project rules in AGENTS.md and mirror them into the core.
Keep this file for Claude-only differences.

## Codex/agy mechanics that do not exist in Claude Code

- **Persona routing hook**: AGENTS.md refers to the Codex `UserPromptSubmit` hook in `~/.codex/hooks.json`. That hook does not run in Claude Code. Treat it as "hook unavailable" and use the fallback AGENTS.md describes: run `python3 /home/twizss/Documents/Indranet/router/mcp/lib/persona_router_cli.py <message|plan|goal|review>` once when persona routing is called for.
- **`.agents/skills/<name>/SKILL.md`** are not Claude Code skills and do not show up in the Skill tool. When a task matches one, Read its SKILL.md and apply it by hand.
- **`<!-- GOAL_COMPLETE -->`** and other Codex goal markers do nothing here. In Claude Code, a `/goal` finishes when its condition is met.
- **Subagents**: the "one orchestrator, one worktree per worker" swarm rule maps to the Agent tool with `isolation: "worktree"` (or EnterWorktree). Never let workers share write paths.

## Build, test, deploy (from package.json and README)

- Eleventy: `src/` → `dist/`. Edit `src/`; `dist/` is generated output. `src/assets/` is the only canonical asset tree. The root-level page folders (`bjj-classes/`, `blog/`, …) are legacy copies, so check which file is live before you edit one.
- `rtk npm run dev` gives a local preview on :8000. `rtk npm run build` builds the site.
- Checks (all optional under the owner release policy; pick the ones that fit the change): `rtk npm run qa:volatile-facts` (always run this after schedule, price or address edits), `qa:schedule`, `validate:fast`, `validate` (includes Playwright), `test:ads`.
- Deploy: `npm run deploy` → `scripts/deploy-release.py`. Production changes still need confirmation unless the user says otherwise.

## Handoff state (2026-12-16)

- `checkpoint/agy-codex-2026-12-16` is a snapshot of everything agy and Codex left uncommitted in the main checkout (tracked edits plus untracked files under 5 MB). It was integrated onto `origin/main` on 2026-12-16. Where both sides changed the same file, origin's newer Saturday schedule won, matching `vibe-editing/brand/schedule-authority.json`.
- That checkout had fallen 75 commits behind `origin/main`, because Codex also commits from `~/.codex/worktrees/`. Run `git fetch` and check `git status -sb` before starting work.
- 49 untracked files over 5 MB (about 3 GB of raw `.mp4` footage in `assets/`, plus zips) are **not** in the checkpoint. Keep them out of git.
- Older handoff notes live in the repo root. Read them when the task touches their area: `CODEX-HANDOFF.md`, `AGY-HANDOFF-AUDIT-2026-09-17.md`, `NEXT-ACTIONS-PLAN.md`, `NEXT-ACTIONS-FIXES-AND-IMPROVEMENTS.md`, `PRE-EXISTING-TEST-FAILURES.md`, `tools/ads/CODEX-HANDOFF-ADS.md`, `docs/styling-workstreams/WORKSPACE-CLEANUP.md`.
- Old Codex stashes `stash@{0..5}` are also saved as `refs/archive/stash-0..5`, so they survive a `git stash clear`. Don't delete either copy without asking. The stale `/tmp/ws*` worktree records were pruned on 2026-12-16.
- `.venv/bin/rtk` was a stand-in for agy's hook and broke Claude's RTK hook. It's now `.venv/bin/rtk-agy-stub`. The real RTK is `~/.local/bin/rtk`.

<!-- rtk-instructions v2 -->
# RTK (Rust Token Killer) - Token-Optimized Commands

## Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

**Important**: Even in command chains with `&&`, use `rtk`:
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

## RTK Commands by Workflow

### Build & Compile (80-90% savings)
```bash
rtk cargo build         # Cargo build output
rtk cargo check         # Cargo check output
rtk cargo clippy        # Clippy warnings grouped by file (80%)
rtk tsc                 # TypeScript errors grouped by file/code (83%)
rtk lint                # ESLint/Biome violations grouped (84%)
rtk prettier --check    # Files needing format only (70%)
rtk next build          # Next.js build with route metrics (87%)
```

### Test (60-99% savings)
```bash
rtk cargo test          # Cargo test failures only (90%)
rtk go test             # Go test failures only (90%)
rtk jest                # Jest failures only (99.5%)
rtk vitest              # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk pytest              # Python test failures only (90%)
rtk rake test           # Ruby test failures only (90%)
rtk rspec               # RSpec test failures only (60%)
rtk test <cmd>          # Generic test wrapper - failures only
```

### Git (59-80% savings)
```bash
rtk git status          # Compact status
rtk git log             # Compact log (works with all git flags)
rtk git diff            # Compact diff (80%)
rtk git show            # Compact show (80%)
rtk git add             # Ultra-compact confirmations (59%)
rtk git commit          # Ultra-compact confirmations (59%)
rtk git push            # Ultra-compact confirmations
rtk git pull            # Ultra-compact confirmations
rtk git branch          # Compact branch list
rtk git fetch           # Compact fetch
rtk git stash           # Compact stash
rtk git worktree        # Compact worktree
```

Note: Git passthrough works for ALL subcommands, even those not explicitly listed.

### GitHub (26-87% savings)
```bash
rtk gh pr view <num>    # Compact PR view (87%)
rtk gh pr checks        # Compact PR checks (79%)
rtk gh run list         # Compact workflow runs (82%)
rtk gh issue list       # Compact issue list (80%)
rtk gh api              # Compact API responses (26%)
```

### JavaScript/TypeScript Tooling (70-90% savings)
```bash
rtk pnpm list           # Compact dependency tree (70%)
rtk pnpm outdated       # Compact outdated packages (80%)
rtk pnpm install        # Compact install output (90%)
rtk npm run <script>    # Compact npm script output
rtk npx <cmd>           # Compact npx command output
rtk prisma              # Prisma without ASCII art (88%)
```

### Files & Search (60-75% savings)
```bash
rtk ls <path>           # Tree format, compact (65%)
rtk read <file>         # Code reading with filtering (60%)
rtk grep <pattern>      # Search grouped by file (75%). Format flags (-c, -l, -L, -o, -Z) run raw.
rtk find <pattern>      # Find grouped by directory (70%)
```

### Analysis & Debug (70-90% savings)
```bash
rtk err <cmd>           # Filter errors only from any command
rtk log <file>          # Deduplicated logs with counts
rtk json <file>         # JSON structure without values
rtk deps                # Dependency overview
rtk env                 # Environment variables compact
rtk summary <cmd>       # Smart summary of command output
rtk diff                # Ultra-compact diffs
```

### Infrastructure (85% savings)
```bash
rtk docker ps           # Compact container list
rtk docker images       # Compact image list
rtk docker logs <c>     # Deduplicated logs
rtk kubectl get         # Compact resource list
rtk kubectl logs        # Deduplicated pod logs
```

### Network (65-70% savings)
```bash
rtk curl <url>          # Compact HTTP responses (70%)
rtk wget <url>          # Compact download output (65%)
```

### Meta Commands
```bash
rtk gain                # View token savings statistics
rtk gain --history      # View command history with savings
rtk discover            # Analyze Claude Code sessions for missed RTK usage
rtk proxy <cmd>         # Run command without filtering (for debugging)
rtk init                # Add RTK instructions to CLAUDE.md
rtk init --global       # Add RTK to ~/.claude/CLAUDE.md
```

## Token Savings Overview

| Category | Commands | Typical Savings |
|----------|----------|-----------------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | next, tsc, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Files | ls, read, grep, find | 60-75% |
| Infrastructure | docker, kubectl | 85% |
| Network | curl, wget | 65-70% |

Overall average: **60-90% token reduction** on common development operations.
<!-- /rtk-instructions -->
