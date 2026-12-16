# Codex Handoff: Indranet Prompt Exporter & Persona Router (`assets/indranet-prompt-exporter/`)

> **Target Audience**: AI Coding Assistants (Codex / Antigravity / Claude Code) maintaining persona routing, prompt exports, and MCP tooling.  
> **Repository Location**: `assets/indranet-prompt-exporter/`  
> **Python Path Requirement**: Always prefix commands with `PYTHONPATH=. python3 assets/indranet-prompt-exporter/...` or `rtk proxy python3 ...`.  
> **Checked against repository sources**: 2026-12-02

---

## 1. Executive Summary & Core Purpose

The **Indranet Prompt Exporter & Persona Router** suite in `assets/indranet-prompt-exporter/` manages the local catalog of exported Indranet persona prompts, automatic task-to-persona routing, offline workstream planning, and Playwright browser prompt harvesting routines.

### Where Codex and AGY load repo guidance

- **Codex skills** are repository-local under `.agents/skills/<skill-name>/SKILL.md`. Select the relevant skill for the task; these folders are not marketplace plugins and should not be copied into a user-level plugin installation.
- **Repo instructions** live in the root `AGENTS.md`. They define the shared workflow and scope boundaries; they do not install a global Codex hook.
- **Codex persona routing** uses the reviewed `UserPromptSubmit` hook selection for each message and plan. Read and assess the selected full sources; do not run `persona_quick.py` or `auto_persona.py` again for an unchanged request. If the hook is unavailable or fails, use `/home/twizss/Documents/Indranet/router/mcp/lib/persona_router_cli.py` once in the original mode.
- Standalone prompt profiles indexed by the router are distinct from Indranet app entries. An app UUID is not a router persona UUID; use the ready standalone prompt profile and its source path shown by `auto_persona.py --audit`.

### Key Operational Rules
1. **Never Commit Credentials / Browser Profiles**: `browser_user_data/` and exported private prompt tokens are strictly `.gitignore`d or protected from public release. Never commit OAuth tokens, cookies, or credentials.
2. **Offline-First Router**: `auto_persona.py` runs 100% locally against `assets/indranet-prompt-exporter/exports/` without requiring live network connections.
3. **Tri-Tier Operating Invariants for Codex**:
 - **Single inputs**: resolve the task from conversation history, then use the reviewed hook selection. For unresolved or weak matches, review qualified specialists and ask one focused clarification before fallback.
 - **Plans (`/plan`)**: use the hook precomputed persona and instruction pair, review both full sources, and reroute once with exact UUID pins only if the review requires replacement. Record fit and verification criteria.
   - **Goals (`/goal`)**: Orchestrate a multi-agent persona swarm. Coordinator adopts a Master INSTRUCTIONS asset (`Instructions - COMPETENCE`, `Instructions - BOOST`, `INSTRUCTIONS - Business Operations`). Workstreams receive dedicated worker personas + worker INSTRUCTIONS assets with write-path isolation and wave execution.

### Exact UUID overrides

An explicit persona UUID is an identity choice, not a ranking hint. Preserve it across tool and prompt workflows, and report an unavailable or unready UUID instead of silently substituting another persona. `persona_quick.py --persona-uuid UUID "<task>"` supports ordinary single inputs; add `--plan` for the persona + INSTRUCTIONS pair, and optionally `--instruction-uuid UUID` to pin the instructions asset. For goals, top-level brief fields `persona_uuid` and `instruction_uuid` select the coordinator; workstream-level fields with the same names select workers. The corresponding `auto_persona.py --plan` CLI flags override the brief's coordinator fields. In natural-language prompts, apply the same rule even when no selector function is invoked.

### Routing evidence and catalog coverage

The router loads standalone prompts from `exports/index.json` and nested version folders. It excludes app introductions, requires strong title, summary, or tag evidence for every recognized task capability, and abstains when no supported capability or ready persona exists. Keep broad capabilities (such as finance or legal) separate from task subtypes when their specialists differ; body-only keyword mentions must not qualify a persona by themselves. Update the offline routing fixtures only after checking both the selected and accepted prompt sources. Current evaluation: `python3 assets/indranet-prompt-exporter/mcp/tests/evaluate_persona_routing.py --split all`.

---

## 2. CLI Execution & Verification Reference

```bash
# Offline selector examples for catalog maintenance; host integrations use their configured hooks or canonical local router.
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/persona_quick.py "troubleshoot mobile overflow"

# 2. Pick Best INSTRUCTIONS Asset Among Persona Assets
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/persona_quick.py --instructions "refactor python parser"

# 3. Generate Full Plan with Persona + INSTRUCTIONS Asset Bound
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/persona_quick.py --plan "adult schedule section refactor"

# 3a. Pin an exact role and (optionally) exact INSTRUCTIONS asset
rtk proxy python3 /home/twizss/Documents/Indranet/router/mcp/lib/persona_router_cli.py plan "adult schedule section refactor"

# 4. Multi-Agent Swarm Execution Plan Brief Mode
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/auto_persona.py --plan --brief /path/to/brief.json

# Coordinator may also be pinned with CLI flags or top-level brief UUID fields;
# each workstream can independently specify persona_uuid and instruction_uuid.

# 5. Catalog Audit Mode (Check exports integrity)
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/auto_persona.py --audit

# 6. Run Persona Unit Test Suite
rtk proxy python3 -m unittest discover -s assets/indranet-prompt-exporter/mcp/tests -p 'test_*.py'
```

---

## 3. Architecture & Data Flow

```mermaid
flowchart TD
    UserTask["Task Description / Brief"] --> AutoPersona["auto_persona.py"]
    AutoPersona --> Router["mcp/lib/persona_router.py"]
    Router --> Catalog["mcp/lib/prompt_catalog.py"]
    Catalog --> LocalVault["assets/indranet-prompt-exporter/exports/\n(Markdown & JSON Persona Prompts)"]
    
    LocalVault --> MatchEngine["Semantic Keyword & Tag Matcher"]
    MatchEngine --> SelectedPersona["Selected AGY Persona\n(UUID + System Prompt Snippet + Guidance)"]
    SelectedPersona --> PlanDoc["Implementation Plan\n(## Persona & Expert Framework)"]
    
    BrowserHarvest["Indranet Login & Exporter (Playwright)"] -. Exposes Prompts .-> LocalVault
```

---

## 4. Module & Vault Structure

```
assets/indranet-prompt-exporter/
├── exports/                                 # Local vault of exported Indranet persona prompts
│   ├── 2847c3fe-8128-45fa-91c5-ab3dfba20684/ # Dennis Stratton Project Management
│   ├── 4a702064-50b8-4fbb-875c-2f3600c8d6dc/ # Anything-Enhancer - OptiMax
│   ├── 65808004-23a5-42ae-babe-1dbe85bfd1cf/ # Universal Analyzer-Improver
│   ├── index.json                           # Catalog index of all exported prompts
│   └── manifest.json                        # Export provenance manifest
├── mcp/
│   ├── cli.py                               # CLI entrypoint for persona routing
│   ├── server.py                            # FastMCP server exposing persona tools
│   └── lib/
│       ├── auto_persona.py                  # Primary routing script
│       ├── persona_router.py                # Profile loader and tag matcher
│       ├── persona_planner.py               # Bounded multi-agent workstream planner
│       └── prompt_catalog.py                # Index parser and metadata extractor
└── skills/
    └── plan-persona/                        # Skill specification for /plan persona integration
```

---

## 5. Example Standalone Persona Profiles

These are examples, not automatic assignments. Use the selector to assess task fit and readiness each time. UUIDs identify standalone prompt profiles used by the router, not Indranet app IDs. `Dennis Stratton Project Management` currently reports `needs_attachment`, so it is omitted from the ready examples until its required attachment is available.

| Domain / Task Type | Example Persona Profile | Prompt UUID | Key Capability |
| :--- | :--- | :--- | :--- |
| Creative Enhancements / Tone | **Anything-Enhancer** | `4a702064-50b8-4fbb-875c-2f3600c8d6dc` | `[EN]` command, creative depth, sensory appeal, narrative resonance |
| Critical Evaluation & Optimization | **Universal Analyzer-Improver** | `65808004-23a5-42ae-babe-1dbe85bfd1cf` | `[STEP]` evaluation, `[cnsd]` synthesis, `[IMP]` iterative enhancement |
| SEO & Local Search | **Solon SEO Sage** | `2d52210b-edae-48f2-b5a5-095e3dd4c523` | SEO strategy, technical SEO, and local search |
| Python Engineering & Refactoring | **Pythia - Python made manifest** | `a95a4efd-7741-4f01-a6e1-44c05de2cb64` | Python problem solving, debugging, and software development |
| Debugging & Error Remediation | **Debugger-Analyzer - Orko Debugulator** | `d4f92b03-1a52-49e1-8ffa-c7f2ce8cabfa` | Code analysis, debugging, and remediation |

---

## 6. Backlog & Expansion Guidance for Codex

When Codex works on `assets/indranet-prompt-exporter`:
1. **Adding New Exported Personas**: Place prompt JSON and Markdown files in `exports/<UUID>/` or `exports/<Title>/`, then update `exports/index.json`. Keep bulk non-persona remote harvests (`Conversation`, `Group`, `Service`, `Changelog`, `Role`, etc.) in `new-profiles/` (sibling to `exports/`) so `persona_router.py`'s recursive `exports/` scan stays clean and all 9 unit tests pass.
2. **Updating Routing Logic**: Edit `mcp/lib/persona_router.py` to add new tag weights or domain keywords.
3. **Verifying Persona Tests**: Always run `rtk proxy python3 -m unittest discover -s assets/indranet-prompt-exporter/mcp/tests -p 'test_*.py'` after modifying router modules.

---

## 7. Local Mirror GUI, LLM Mode & Harvest Tooling (Added 2026-12-02)

### One-Shot LLM Persona Lookup (`--llm`)
Use `--llm` on `persona_quick.py` to get a compact, single-shot JSON payload with `persona.system_prompt` hydrated from `exports/index.json` and resolved local `attachments` paths:
```bash
rtk proxy python3 assets/indranet-prompt-exporter/mcp/lib/persona_quick.py --plan --llm "refactor python parser"
```

### Attachment integrity

References with recorded byte counts and SHA-256 hashes resolve only to local files matching those values. Mismatches are treated as unavailable and omitted from the emitted prompt.

Indranet Local Mirror GUI (`view.js`)
Launch the local Indranet mirror (serves `exports/index.json` + `new-profiles/` = 1,956+ resources):
```bash
npm --prefix assets/indranet-prompt-exporter run view
# Open http://127.0.0.1:4173 (PORT env var supported)
```
Features:
- Remote-parity dark/light UI (`220px` sidebar, `65px` header, `/?organizationTab=...` & `/profile/<uuid>` routing)
- Home dashboard with `Latest Prompts`, `Leaderboards`, `Pinned Personas`, `Recently Viewed`, and live **Route a Task** (`/api/route` backed by `persona_quick.py --plan --llm`)
- In-profile **Series Pipeline** stepper (`Content 1..3`, `SMM 1..6`, `Email 1..4`, etc.) with `←`/`→` keyboard navigation and **Copy Full Series Bundle**
- Inline `.md`/`.txt` attachment preview (`/api/file-preview`), `.zip` inspector (`/api/zip-entry`), and **Copy Prompt + Attachments**
- Keyboard shortcuts: `/` (search), `Esc` (back), `←`/`→` (series prev/next)

### Remote Harvest & Maintenance Scripts
- `fetch-missing-attachments.js`: Headless Playwright downloader for missing `additional-files/` (`.zip`, `.md`, `.txt`).
- `export-new-profiles.js`: Resumable headless exporter for remote Indranet `/profile/<uuid>?userOrganizationUUID=...&resourceTypeUUID=...` tabs (`--tabs=Prompt,App,Conversation,...`), with automatic session-expiry detection (exits cleanly with code `2` on `"Something went wrong"`).
- `harvest-thumbnails.js`: Scrolls catalog views to harvest card thumbnails into `exports/thumbnails/<uuid>.<ext>`.
- `audit-remote.js`: Compares remote Indranet sidebar tabs against local `exports/index.json`.
- `merge-new-profiles.js`: Optional utility to merge `new-profiles/` into `exports/index.json` (note: keep `exports/` clean for `persona_router.py` unit tests).

---

## 8. Remote Indranet Tab UUID Reference (`Stunspot Prompting`)

Organization UUID: `7e92f936-9b8e-45c8-8b5d-eef5bc5457cd`  
Resource URL pattern: `/profile/<uuid>?userOrganizationUUID=7e92f936-9b8e-45c8-8b5d-eef5bc5457cd&resourceTypeUUID=<tab-uuid>`

| Tab Name | `organizationTab=` UUID | Notes |
| :--- | :--- | :--- |
| **Prompt** | `a8f26048-e0b4-467f-9713-0451a7d26af2` | Standalone prompts & personas |
| **App** | `9b9216b7-0f29-4842-b02a-30b9fa1c7829` | Indranet AI applications |
| **Conversation** | `4416ae24-82a6-4598-a5c8-6cd5e31e809d` | Saved example runs |
| **Group** | `5cb6df8b-e0a1-4839-9712-c270369c8e81` | Prompt collections / tiers |
| **Service** | `973de854-5d02-43e2-a323-7b636cb75130` | Service / tool definitions |
| **Changelog** | `8b7ed32e-c2ee-42b3-a4c8-3e08a3809802` | Release notes |
| **Role** | `6a0ffb0b-f45a-42d4-9264-7ee26e9bf289` | Access roles |
| **Discord Role Manager** | `b1d6ec1b-28f3-48fb-a4d6-4892421f2335` | Discord tier mappings |
| **File** | `48d78b13-2a6f-4367-9712-730471c03c78` | Uploaded files (paginate `rpp=1000&page=N`) |
| **Workflow** | `68342ebc-4532-480c-be4f-ec2338af74b1` | Multi-step workflows |

*(Exclude `Secret` `53353da9-ba64-4290-82a1-e31a63d92790` — never export secrets.)*

---

## 9. Local Mirror API Contract (`view.js`)

| Endpoint | Response | Purpose |
| :--- | :--- | :--- |
| `GET /api/items` | `Array<{ uuid, title, type, version, tags, text, description, additional_files, thumb }>` | Full combined local catalog (`exports/index.json` + `new-profiles/`) |
| `GET /api/route?task=<q>` | `{ task, status, persona, instruction_asset }` | Live `persona_quick.py --plan --llm` routing |
| `GET /api/file-preview?name=<f>` | `{ kind: "text", content }` or `{ kind: "zip", entries: [...] }` | Inline preview of `.md`/`.txt`/`.json` or `.zip` file listing |
| `GET /api/zip-entry?name=<z>&entry=<e>` | `{ content }` | Read a text/markdown entry inside a `.zip` attachment |
| `GET /api/file?name=<f>` | `application/octet-stream` | Download an attachment from `exports/` or `new-profiles/` |
| `GET /api/thumb/<file>` | `image/*` | Serve harvested card/banner thumbnail from `exports/thumbnails/` |

---

## 10. Troubleshooting & Recovery Playbook

1. **`Opening in existing browser session` (`browser_user_data/` locked)**: Close any open Playwright Chromium window using `browser_user_data/` before launching another Playwright script.
2. **Indranet OAuth Session Expiry (~40 min)**: `export-new-profiles.js` detects `"Something went wrong"` / `"User not found in organization"` and exits cleanly with code `2` without writing bad files. Re-authenticate via a headful Playwright session on `browser_user_data/` and re-run — the script is 100% resumable.
3. **`test_python_task_persona` failure**: Ensure bulk non-persona exports live in `new-profiles/` (sibling to `exports/`), never inside `exports/`.

---

## 11. Pre-Release Verification Checklist

```bash
# 1. Syntax-check JS tooling
node --check assets/indranet-prompt-exporter/view.js \
  && node --check assets/indranet-prompt-exporter/export-new-profiles.js \
  && node --check assets/indranet-prompt-exporter/fetch-missing-attachments.js

# 2. Persona unit tests (expected: 9/9 OK)
rtk proxy python3 -m unittest discover -s assets/indranet-prompt-exporter/mcp/tests -p 'test_*.py'

# 3. Offline routing evaluation (expected: 56 acceptable, 0 unacceptable)
rtk proxy python3 assets/indranet-prompt-exporter/mcp/tests/evaluate_persona_routing.py --split all
```
