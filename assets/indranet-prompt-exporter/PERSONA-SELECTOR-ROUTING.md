# Persona selector routing notes

The offline selector routes task text into capability families in `mcp/lib/persona_router.py` and instruction families in `mcp/lib/persona_planner.py`.

- Persona matches use ready standalone prompt profiles. Direct evidence ranks ahead of weaker catalog evidence. Tag or prompt-body-only matches are shown as partial fits with their evidence fields and gaps.
- Goal planning can surface project-management profiles as adjacent recommendations. The output labels this relationship and keeps `goal_planning` uncovered unless the profile has direct evidence.
- App introductions remain ineligible as persona recommendations. When a relevant app links to a missing standalone prompt, plan/persona output includes a compact catalog diagnostic with example titles and evidence fields.
- Strategic planning has its own capability family, separate from general project management. Prompt review language recognizes common determiners such as “this prompt.”
- When the requested deliverable is to create, improve, review, evaluate, audit, or test a prompt, prompt work stays the primary capability even if the prompt's subject mentions another domain.
- Plan mode returns the selected instruction asset and up to five task-family recommendations, each with a fit explanation and a limitation. An explicit instruction UUID remains the selected first recommendation.
- `mcp/tests/test_persona_quick.py` contains catalog-backed examples for goal work, project plans, prompt creation, prompt review, and multi-route instruction ranking.

Run the focused checks from the repository root with:

```sh
python3 assets/indranet-prompt-exporter/mcp/tests/test_persona_quick.py
```
