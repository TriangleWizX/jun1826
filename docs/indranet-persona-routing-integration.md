# Local Indranet persona routing integration

The local router is `assets/indranet-prompt-exporter/mcp/lib/persona_router_cli.py`; its catalog is `assets/indranet-prompt-exporter/exports/`. It ranks from the current local export evidence and verifies source hashes. It makes no model calls. Prompt bodies stay private and are loaded by exact UUID only when the host applies a selected persona.

## Host behavior

- **Codex** uses the trusted UserPromptSubmit hook for messages and plans. Native Plan mode can strip the command, so the hook checks the current turn metadata. If only a message candidate arrives in Plan mode, request the plan pair once. Native goals may arrive directly as goal context. The host owns goal routing, dispatch, and verification. Resume the same valid contract on continuation and check existing workers before dispatching.
- **Codex instruction size** On 2026-12-14 the configured limit was 43,008 bytes (42 KiB). The global and project AGENTS.md files measured 7,104 and 29,079 bytes respectively. This is a file-size snapshot.
- **Google Antigravity CLI** uses ~/.gemini/config/hooks.json for the Indranet PreInvocation command, global instructions and the shared skill. The AGY-only /goal skill is in ~/.gemini/antigravity-cli/skills/goal. Offline hook tests establish the response format and turn deduplication. Verify live injection separately.

Start a fresh session after changing hook configuration. In /hooks, UserPromptSubmit must be both trusted and enabled. On 2026-12-14 the Codex CLI showed one installed and one active. A synthetic ordinary message triggered the hook and a successful source command. Run ~/Documents/Indranet/codex_hook_probe.py to repeat the live check using host quota.

## Command contracts

- `persona_router_cli.py message`: route one user input; inspect fit and alternatives. Unmatched messages return review_required. Resolve the specialty before proceeding.
- `persona_router_cli.py source --uuid UUID`: emit one complete current prompt body, after source hash verification.
- `persona_router_cli.py plan`: select a persona and instruction asset independently. `--persona-uuid` and `--instruction-uuid` honor explicit overrides.
- `persona_router_cli.py goal`: accept JSON with `goal`, top-level `definition_of_done`, optional top-level `authorized_actions`, and two or three `workstreams`. Workstreams require unique IDs, task/deliverable/contribution, owned `dod_ids`, repository-relative `read_paths` and `write_paths`, a `verification` list, and authorized actions within the parent scope. Every DoD ID must have one owner. Optional payload persona and instruction UUIDs pin the coordinator; CLI flags take precedence.

Goal output is a contract for the host to execute. It does not start workers. The coordinator must supervise distinct worker personas, integrate their work, and verify each DoD item.

## Persona and instruction review for this integration

The full source bodies were read and applied as guidance. No attachment was required or present.

| Role | Asset | UUID and version | Source and source hash | Readiness / fit |
| --- | --- | --- | --- | --- |
| Coordinator | AI SuperExpert Agent Specialist - Dr. Ada Turing | `937a02cd-470a-4211-b880-b05bdf8bf585`, v4.0.0 | `assets/indranet-prompt-exporter/exports/AI-SuperExpert-Agent-Specialist---Dr.-Ada-Turing/versions/v4.0.0/prompt.json`; `965a2f33d5dfb5873b4282be83d2013563e2b97f044590224cb4c824efc563d2` | Ready; AI agent architecture, Python, software design, testing, and project coordination |
| Plan instructions and router worker instructions | Instructions - CODE | `25a8fe8a-c164-4e8e-8236-3a6585bfa165`, v1.0.0 | `assets/indranet-prompt-exporter/exports/index.json`; `3ebaed75197139118dc7f60f5a709d5580b58c20240c573543b7436f6fd81ada` | Ready; code design, testing, quality, debugging, and implementation practices |
| Goal master instructions | Instructions - COMPETENCE | `e144b81f-10ea-41a6-a06c-03d69dfb738f`, v1.0.0 | `assets/indranet-prompt-exporter/exports/index.json`; `fbaebd0fc25e2ea0c878307dde329c48e8fef16545f629246c650a2b93999eab` | Ready; coordinator judgment, adaptability, risk assessment, and verification discipline |
| Router worker | Python CoderOptimizer - Apollo Pythonslayer | `317c7197-c086-4c8a-aa04-bde83c624a33`, v1.1.0 | `assets/indranet-prompt-exporter/exports/linked-sources/317c7197-c086-4c8a-aa04-bde83c624a33/prompt.json`; `b0e62158795d228da8e4a4acae1c3e8878910835160e2ed49a12f4cbdb012928` | Ready; Python CLI implementation and verification |
| Host-guidance worker | OMNI Assistant Persona | `404e0790-82a4-4f15-93d4-7bd1664a3be6`, v1.0.0 | `assets/indranet-prompt-exporter/exports/index.json`; `6cc2470d59f2b9f3c55c74614c36256429620f3172cb81661ca6937c1e0482a9` | Ready; generalist fallback for host documentation, where no directly matching technical-writer profile was indexed |

All five sources have no required attachments. The Apollo source was read in contiguous chunks from offset 0 through 11,016 with the same body digest, `f4fca5c88f2315ff76ea09b176bbeda24ae15acd148563f63b177d013016a544`; the other four complete sources were emitted with the router's source command and hash-verified there.

The router-CLI integration smoke plan pins the coordinator and code instruction above. A synthetic two-worker goal contract also verified a distinct Python worker and a separate host-guidance worker, unique DoD ownership, and independent worker instruction selection.

## Verification and limits

- Focused router CLI unit tests cover verified source loading, unknown UUID rejection, specialist preservation, and the generalist fallback.
- The hook returns a UUID and body hash. The host retrieves the prompt separately. The ordinary-message test below verifies the returned content.
- Plan and goal CLI smoke checks confirmed coordinator and worker instruction assets, exact UUID overrides, and distinct worker personas.
- The standalone mirror at `~/Documents/Indranet` contains the app catalog, local workflow runner, and 20 workflow adapter entries. Use `INDRANET_ROOT` for that mirror and `INDRANET_ROUTER_DIR` for the exporter CLI. Adapter inventory alone does not establish remote behavior. Three app-declared prompts remain unresolved.

## Local routing checks

Explicit persona UUIDs take priority. An unavailable pin raises an error. Goal routing reserves pinned roles first and checks for identical prompt bodies and overlapping write paths. If the shortlist lacks distinct candidates, review and pin suitable sources before dispatch. Host contracts omit private instruction bodies. Read the selected sources separately before adoption. A planned contract does not establish worker execution.

### Ordinary-message source verification, 2026-12-14

A fresh Codex CLI session answered a synthetic arithmetic request with no routing hints. The probe observed the submit hook and a successful source command. The returned OMNI UUID, body digest and complete JSON asset matched an independent source read. Earlier runs occasionally omitted the lookup. The hook now specifies the absolute source command. This check establishes delivery for that run only. It cannot prove adoption or reliability on every turn. A hook configuration warning remains to be investigated.

### Coordinator and worker exercise on 2026-12-14

The coordinator used the reviewed Ada and COMPETENCE sources in the table above. The goal CLI produced one wave with two read-only workstreams. The coordinator dispatched two real Codex agents in separate detached worktrees containing scoped snapshots. Each worker used CODE with its assigned persona. No worker held a write path.

- Apollo Python (router_verify) reproduced the malformed write_paths failure. The coordinator inspected validation order and added tests for null, numeric entries, scalar strings and whitespace. Each now exits with code 2 and a field-specific error.
- OMNI (guidance_verify) identified the obsolete full-prompt injection claim, incomplete fallback guidance and missing capacity measurements. The coordinator checked the hook code, config and file sizes and updated this document.

The 12 focused tests passed, including a duplicate-body check across differing line endings. The temporary worktrees were removed after review. The coordinator dispatched the workers through the agent tools. This exercise does not establish automatic dispatch from a native /goal command in either host.

### Shared routing cache

Codex and AGY reload the export records and reuse capability weights keyed by UUID and content hash. Changes to the router invalidate the weight index. The private cache file at ~/.cache/indranet/exporter-catalog-cache.json uses owner-only permissions. It stores field names, weights and review flags with hash keys. It excludes prompt bodies, excerpts and user messages. Exact source commands still reconcile all copies of the selected UUID.

### Codex automatic goal assignment

Unpinned goals rank the coordinator for project management and consider the workers’ concrete deliverables and checks when task text alone lacks a specialty. For local files with nonce, checksum or digest checks, Python capability is a ranking preference. It does not require code execution. The router reserves explicit UUIDs and tries alternate assignments when an earlier choice would leave another role without a distinct prompt.

The unpinned file verification example selected Dennis Stratton, Apollo Pythonslayer and Pythia with COMPETENCE as the master. The interactive test below confirmed the same team in the native CLI.

### Interactive Codex verification, 2026-12-14

Codex 0.177.4 ran in read-only mode in a fresh temporary directory. The native /goal request asked for two workers and supplied no persona or instruction UUIDs. The coordinator thread 01a27623-a0d3-7e71-9286-d3624f96c1af recorded two spawn calls and the CLI displayed Goal achieved. The selected coordinator was Dennis Stratton (77cbe115-ca4d-440c-9010-177813038692) with COMPETENCE (e144b81f-10ea-41a6-a06c-03d69dfb738f).

| Scope | Worker thread | Reported persona | Independently verified SHA-256 |
| --- | --- | --- | --- |
| audit/sample.txt | 01a27625-1fe0-7512-a32d-fa0829596646 | Apollo Pythonslayer 317c7197-c086-4c8a-aa04-bde83c624a33 | 468d261b04938bd117eea1cd1cd6709bbe4bbe18299d9f1005d8cd658f72ed65 |
| review/sample.txt | 01a27625-357e-74a3-8576-a2e92e202356 | Pythia a95a4efd-7741-4f01-a6e1-44c05de2cb64 | c0f5fd92f3a75499cdcd3d79c18467ed0682f624957cfdfa10adbba2983b535d |

Each worker returned its own file value and digest. Both matched a separate Python calculation and the coordinator report. The files were synthetic and isolated in separate directories. The test did not exercise concurrent writes, separate Git worktrees, implicit delegation with no worker request, or prove full prompt adoption by each child.

The following native /plan request asked for a two-step Python unit test plan without preset UUIDs. Codex entered Plan mode and proposed a plan naming Apollo Pythonslayer and Instructions CODE (25a8fe8a-c164-4e8e-8236-3a6585bfa165). Both IDs matched an independent local plan query. Implementation was declined.

### Native Codex goal with no delegation hints

In a fresh read-only CLI session the objective requested independent sum, median and SHA-256 calculations for two synthetic files and a combined total. It contained no agent, persona, instruction or routing request. Thread 01a2762c-48da-7403-9772-d1f5d8268df6 launched two worker threads. Codex displayed Goal achieved. The transcript contained Dennis Stratton, COMPETENCE, Apollo and Pythia. Separate sort, awk and sha256sum checks matched every reported value.

| Worker | Thread | Sum | Median | SHA-256 |
| --- | --- | ---: | ---: | --- |
| alpha | 01a2762d-4136-75c3-8b97-769008b22599 | 701545 | 46406 | 38777e09b7cf7b1cea865f5ad6d2ea042f3eda1b4d3ceb11811c4ecd86645462 |
| beta | 01a2762d-4f29-7751-b5fb-b978df3c190e | 502872 | 32804 | 334fa9e235e4fe127336ff7a2b023ccf455e01d2cf9d16e53fb80ab714d1b71e |

Combined sum was 1204417. This proves implicit dispatch on this request. It did not prove each worker loaded both assigned sources.

After that test the host adapter added source_review to the coordinator and each worker's guidance. Each review starts pending. Pass the two argv arrays to the assigned agent and compare the reported UUIDs and body hashes independently. The contract excludes body hashes and prompt text. Verify the work itself separately.

### Native Codex worker source application, 2026-12-14

A separate read-only /goal run used a synthetic contract pinned to six temporary UUIDs. Each worker needed a multiplier from its role source, an offset and a unique label from its instruction source, and an integer from its own folder. The contract omitted the source bodies, body digests and output labels. The parent dispatched two fresh workers before independent verification. Each child thread recorded a source command containing its own two UUIDs.

| Role | Thread ID | Independently verified output |
| --- | --- | --- |
| Coordinator | 01a27636-0d39-70a0-bb9e-19e454d4ef68 | Goal achieved |
| alpha | 01a27636-c0a3-75c0-aab4-a9674f265eb6 | 87d05aa420da=36630 |
| beta | 01a27636-dc70-7352-9b6c-7c464f3ac913 | de8e4583f86f=161960 |

The four reported UUIDs and SHA-256 body digests matched the fixture. The verifier rejected swapped and incomplete results. This is evidence of applying both sources in a controlled test. It does not establish consistent application of arbitrary long private prompts.

To repeat, run ~/Documents/Indranet/codex_worker_fixture.py. Keep its printed answer key outside the test session. Start a read-only Codex session in the printed directory. Use /goal to execute contract.json with two fresh workers, each privately reading its assigned source_review commands. Collect each worker's formatted output, persona UUID and digest, then instruction UUID and digest. Supply a JSON object with alpha and beta arrays in that order to verify_codex_workers.py on stdin, passing the fixture directory as its argument. Check child thread identities and source invocations separately.

### Visible Codex selections

The host CLI places selection_notice first in message, plan and goal JSON. The Codex hook and global instructions ask for one visible announcement. Ordinary messages show the selected prompt and whether instructions were selected. Plans show both titles. Goals show the coordinator prompt, master instructions, and the prompt and instructions for each worker. A generalist fallback is labeled. Strict output formats take precedence. The label reports selection only.

Automatic host routing now reads the current prompt table and verifies bodies against the local mirror. Export records with the same title and exact body may supply a longer description for ranking. Export-only identities remain available by explicit UUID. Custom export folders used for isolated fixtures remain independent of the mirror.

#### Native Codex visibility check, 2026-12-14

In read-only test thread `01a2774f-8544-76a0-b35a-30fc1ea04682`, the assistant displayed the following selections in progress messages. The check used the interactive transcript, separately from the router's tool output.

| Mode and role | Prompt | Instructions |
| --- | --- | --- |
| /plan | Pythia - Python made manifest | Instructions - CODE |
| /goal coordinator | Project Management Virtuoso - Dennis Stratton | Instructions - COMPETENCE (master) |
| /goal alpha | Pythia - Python made manifest | Instructions - COMPETENCE |
| /goal beta | Python CoderOptimizer - Apollo Pythonslayer | Instructions - COMPETENCE |

The goal finished with two warnings. This check establishes notice visibility in the tested Codex CLI session only. Worker source application has a separate verification procedure above.

The shared formatter marks a generalist fallback for the coordinator when the recorded persona selection carries that status. Antigravity's PreInvocation hook requests the shared message or plan notice and defers the goal notice until the host has built the worker contract. Offline tests verify the injected instructions. Live Antigravity display remains unverified.

### Context and specialist review

The assistant interprets follow-ups using the current conversation. Hooks see the latest input and provide provisional candidates. The CLI does not read conversation logs. For a weak or absent match, send a contextual task description to `persona_router_cli.py review` on stdin. Check the reported method. The local mirror supplies candidate metadata, and the host reviews full sources privately. An unresolved goal names the affected role and returns no executable contract.

Ask one question that distinguishes concrete outcomes, such as whether the user needs more search traffic or more bookings from existing traffic. Use prior answers. Recheck fit before asking another question. Only pin OMNI after an explicit choice.

### Specialist labels and conversation continuity

Codex thread `01a27768-812e-7aa0-999a-4461efe479ec` asked what needed improvement before selecting a specialist. After clarification it chose Apollo Pythonslayer for Python list membership, then retained that specialist for “When would that be slower?” The fourth turn displayed the updated “Selected specialist” label and “Instructions: None” in the assistant progress message. Plan and goal labels were checked in the contract tests. The earlier native slash-command run predates this wording change.

### Native slash-command retest with the updated wording

In interactive Codex CLI 0.177.4 thread `01a27771-5af3-7422-901a-c170b997a600`, the assistant transcript contained one selection announcement per slash command. The plan named Apollo Pythonslayer and CODE. Implementation was declined. The goal named Dennis Stratton and COMPETENCE, then alpha (Apollo Pythonslayer and CODE) and beta (Pythia and COMPETENCE) before dispatch. Both sample SHA-256 values matched sha256sum. The sums 11 and 15 and total 26 matched independent awk checks. The terminal showed three warnings whose causes were not examined. The test covers displayed selections and sample results only.

### Startup warnings and host retest

A fresh read-only Codex startup in the same test directory reported unsupported project-local provider settings, hooks configured in both hooks.json and config.toml, and remaining usage under 50% for the five-hour window. The two configuration sources registered distinct events. Only hooks.json registered Indranet UserPromptSubmit. No settings were moved or permissions changed.

The updated host_persona_smoke.py checks an unresolved request before running a Python specialist request. Codex returned the expected Apollo title and UUID. Antigravity tests include the exporter and local mirror as workspace directories because the synthetic sandbox alone cannot read the router.

### Complete source delivery in Antigravity

The optional source flag `--page-bytes 3000` bounds serialized JSON including the newline. Read from character offset zero. Supply the previous next_offset as --offset and the first body_sha256 as --body-sha256 until eof. A changed digest invalidates the continuation. Unpaged Codex behavior is unchanged.

The sandboxed live probe in ~/Documents/Indranet/agy_page_probe.py verified delivery of a complete 11,016-character source. With --plan it observed specialist and instruction labels and verified both bodies (11,016 and 1,500 characters) across six pages without truncation. It checks ordered offsets and reconstructed SHA-256 against each first-page digest. This tests delivery, not whether the model applied each instruction.

### Review timeout recovery

A cold rebuild measured 329 seconds for 712 persona vectors and 16 seconds for 39 instruction vectors. The local mirror keeps separate private caches keyed by model name, IDs and embedding inputs. Unrelated page edits no longer invalidate them. On a cold host review the mirror can start a background rebuild with no user task on stdin. During rebuilding it returns a lexical shortlist. If the semantic subprocess exceeds 12 seconds, the host tries one lexical-only lookup with a separate 12-second limit. Neither path authorizes a generalist. Two warm semantic reviews returned three candidates in 1.96 and 5.07 seconds.

The cache uses the installed model name. If model weights change under the same name, refresh the embeddings before relying on rankings. Selection still requires current source verification.

### Eligibility cross-check, December 15

The host adapter and mirror semantic search agree on 605 eligible persona IDs and 39 instruction IDs from 852 current records. Of the others, 207 are classified as resources and one role requires attachment review. Classification uses the original format, title and description before enrichment. Skills, plugins, known workflow templates and the input-field generator remain in the library. Candidate eligibility alone does not prove that the prompt describes a specialist. Read full sources before selection, particularly for generic tool titles with missing descriptions.

Run `python3 -m unittest test_host_eligibility` in the standalone mirror after a catalog refresh. The integration test compares UUID sets, not just totals.

### Native goal execution on Codex CLI 0.177.4

The local report at `~/Documents/Indranet/content-audit/native-codex-goal.json`
records the prepared synthetic contract digest, six source IDs and hashes, two
distinct child threads and the coordinator. Each child received its assigned
source pair in tool output. Both exact results matched independent recalculation
and the coordinator report. The fixture supplied the contract in advance.
This run covers native dispatch and report attribution. Automatic selection
from an unpinned objective and private catalog fit require separate evidence.
