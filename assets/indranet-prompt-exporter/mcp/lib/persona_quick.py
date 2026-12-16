#!/usr/bin/env python3
"""Fast offline persona and instruction-asset selector for Codex tasks."""
import argparse
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BASE_DIR))

from mcp.lib.persona_router_cli import host_catalog as load_profiles
from mcp.lib.persona_router import task_brief, select_persona, compile_guidance
from mcp.lib.persona_planner import select_instruction_asset, rank_instruction_assets


def build_result(task, exports_dir, mode="persona", persona_uuid=None, instruction_uuid=None):
    catalog = load_profiles(exports_dir)
    brief = task_brief(task)
    selection = select_persona(brief, catalog, persona_uuid)
    if instruction_uuid is not None and mode == "persona":
        mode = "instructions"
    result = {
        "mode": mode,
        "task": task,
        "selection": selection,
        "guidance": compile_guidance(selection, brief, catalog),
        "catalog_diagnostics": catalog["diagnostics"] + _missing_linked_prompt_diagnostics(task, catalog),
    }
    if persona_uuid is not None:
        result["requested_persona_uuid"] = persona_uuid
    if mode in ("instructions", "plan"):
        result["instruction_asset"] = select_instruction_asset(task, catalog, instruction_uuid)
        recommendations = rank_instruction_assets(task, catalog)
        if instruction_uuid:
            pinned = dict(result["instruction_asset"])
            pinned.update({"fit_explanation": "Selected by the explicit instruction UUID.",
                "gap_explanation": "The explicit UUID takes precedence over task-family ranking."})
            result["instruction_asset"] = pinned
            recommendations = [pinned] + [item for item in recommendations if item["uuid"] != instruction_uuid]
        result["instruction_recommendations"] = recommendations
    return result


def _missing_linked_prompt_diagnostics(task, catalog, limit=5):
    """Report relevant app wrappers whose linked standalone prompt is absent."""
    required = set(task_brief(task)["required_capabilities"])
    if not required:
        return []
    standalone_uuids = {
        profile["uuid"] for profile in catalog.get("profiles", [])
        if profile.get("source_type") == "prompt"
    }
    matches = []
    query_terms = set(re.findall(r"[a-z0-9]+", task.lower()))
    for profile in catalog.get("profiles", []):
        linked_uuid = profile.get("linked_prompt_uuid")
        if profile.get("source_type") != "app" or not linked_uuid or linked_uuid in standalone_uuids:
            continue
        evidence = profile.get("capabilities", {})
        capabilities = sorted(capability for capability in required & set(evidence)
            if any(item.get("field") in {"title", "description"} and item.get("weight", 0) >= 3
                for item in evidence.get(capability, [])))
        if capabilities:
            evidence_fields = sorted({item["field"] for capability in capabilities for item in evidence[capability]
                if item.get("field") in {"title", "description"} and item.get("weight", 0) >= 3})
            profile_terms = set(re.findall(r"[a-z0-9]+", (profile["title"] + " " + profile.get("description", "")).lower()))
            matches.append({"title": profile["title"], "linked_prompt_uuid": linked_uuid, "capabilities": capabilities,
                "evidence_fields": evidence_fields, "_relevance": len(query_terms & profile_terms)})
    if not matches:
        return []
    matches.sort(key=lambda item: (-item["_relevance"], item["title"].casefold()))
    for item in matches:
        item.pop("_relevance", None)
    return [{
        "code": "missing_linked_prompt_sources",
        "count": len(matches),
        "message": "Related app entries point to standalone prompts that are absent from this local catalog; they were not treated as selectable personas.",
        "examples": matches[:max(1, limit)],
    }]


def _print_human(result):
    selection = result["selection"]
    persona = selection["selected"]
    instruction = result.get("instruction_asset")
    print("Task:", result["task"])
    print("Persona:", persona["persona_title"] if persona else "none (ordinary task-specific agent)")
    print("Persona UUID:", persona["uuid"] if persona else "none")
    if result.get("requested_persona_uuid") is not None:
        print("Requested Persona UUID:", result["requested_persona_uuid"])
    print("Status:", selection["status"])
    print("Fit basis:", selection["selection_reason"])
    print("Uncovered requirements:", ", ".join(selection["uncovered"]) or "none")
    for candidate in selection.get("alternatives", [])[:5]:
        print(f"Persona option: {candidate['persona_title']} ({candidate.get('version', 'version unknown')}, score {candidate['score']}, UUID {candidate['uuid']}) [{candidate.get('fit_status', 'direct_fit')}] — {candidate.get('fit_explanation', '')}")
        if candidate.get("gap_explanation"):
            print("  Gaps:", candidate["gap_explanation"])
    if instruction:
        print("INSTRUCTIONS asset:", instruction["title"])
        print("INSTRUCTIONS UUID:", instruction["uuid"])
        print("INSTRUCTIONS source:", ", ".join(instruction["sources"]))
        print("INSTRUCTIONS fit:", instruction.get("fit_explanation", "No specific fit evidence"))
        print("INSTRUCTIONS gap:", instruction.get("gap_explanation", "No gap analysis available"))
    for candidate in result.get("instruction_recommendations", [])[1:5]:
        print(f"INSTRUCTIONS option: {candidate['title']} — {candidate['fit_explanation']}")
        print("  Gaps:", candidate["gap_explanation"])
    print("Attachments loaded: none")
    print("Candidate status is not adoption; inspect full source and readiness before use.")


def _load_prompt_text_map(exports_dir):
    text_by_uuid = {}
    index_path = Path(exports_dir) / "index.json"
    if index_path.exists():
        try:
            raw = json.loads(index_path.read_text(encoding="utf-8"))
            items = raw if isinstance(raw, list) else raw.get("prompts", [])
            for item in items:
                u = (item.get("uuid") or "").lower()
                if u and (item.get("text") or item.get("prompt")):
                    text_by_uuid[u] = item.get("text") or item.get("prompt")
        except (OSError, ValueError):
            pass
    return text_by_uuid


def _load_attachment_content(found_path, max_chars=32000, *, original_name=None):
    p = Path(found_path)
    # Export filenames can be cut off mid-word, including the extension.
    ext = Path(original_name).suffix.lower() if original_name else p.suffix.lower()
    if ext in (".md", ".txt", ".json", ".yaml", ".yml", ".csv"):
        try:
            return {"loaded": True, "kind": "text", "content": p.read_text(encoding="utf-8", errors="replace")[:max_chars]}
        except OSError:
            return {"loaded": False, "kind": "text"}
    if ext == ".zip":
        try:
            entries = {}
            with zipfile.ZipFile(p, "r") as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    if Path(info.filename).suffix.lower() in (".md", ".txt", ".json"):
                        entries[info.filename] = zf.read(info.filename).decode("utf-8", errors="replace")[:max_chars]
            return {"loaded": bool(entries), "kind": "zip", "zip_entries": entries}
        except (OSError, zipfile.BadZipFile):
            return {"loaded": False, "kind": "zip"}
    return {"loaded": False, "kind": "binary"}


def _resolve_attachments(prof, exports_dir, *, load_content=True, file_index=None):
    root = Path(exports_dir).resolve()
    attachments = []
    for att in prof.get("attachments", []):
        ref = att.get("reference", {})
        ref = ref if isinstance(ref, dict) else {}
        raw_name = ref.get("file") or ref.get("name")
        fname = Path(str(raw_name)).name if raw_name else None
        expected_hash = ref.get("sha256")
        expected_bytes = ref.get("bytes")
        candidates = []
        if fname and file_index is not None:
            candidates = file_index.get(fname, [])
        elif fname:
            candidates = [
                p for p in root.rglob("*")
                if p.is_file() and p.name == fname and p.resolve().is_relative_to(root)
            ]
        found_path = None
        for candidate in candidates:
            try:
                if expected_bytes is not None and candidate.stat().st_size != int(expected_bytes):
                    continue
                if expected_hash:
                    digest = hashlib.sha256()
                    with candidate.open("rb") as stream:
                        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                            digest.update(chunk)
                    if digest.hexdigest().lower() != str(expected_hash).lower():
                        continue
                found_path = candidate
                break
            except (OSError, TypeError, ValueError):
                continue
        entry = {
            "file": fname,
            "state": att.get("state"),
            "path": str(found_path) if found_path else None,
            "exists": found_path is not None,
            "integrity": (
                "verified" if found_path is not None and expected_hash
                else "not_checked" if found_path is not None
                else "mismatch" if candidates and (expected_hash or expected_bytes is not None)
                else "missing"
            ),
        }
        if found_path and load_content:
            original = ref.get("name")
            use_original = (
                entry["integrity"] == "verified" and isinstance(original, str)
                and Path(original).suffix.lower() in {".md", ".txt"}
                and found_path.suffix.lower() not in {".zip", ".md", ".txt"}
            )
            entry.update(_load_attachment_content(
                found_path, original_name=original if use_original else None
            ))
        else:
            entry["loaded"] = False
        attachments.append(entry)
    return attachments


def _find_series_siblings(title, catalog):
    m = re.match(r"^#?([A-Za-z][A-Za-z\s]{1,18}?)\s+(\d+)\b", title or "")
    if not m:
        return []
    prefix = m.group(1).strip().lower()
    siblings = []
    for p in catalog.get("profiles", []):
        pt = p.get("title") or ""
        pm = re.match(r"^#?([A-Za-z][A-Za-z\s]{1,18}?)\s+(\d+)\b", pt)
        if pm and pm.group(1).strip().lower() == prefix:
            siblings.append({"step": int(pm.group(2)), "uuid": p.get("uuid"), "title": pt})
    siblings.sort(key=lambda x: x["step"])
    return siblings if len(siblings) > 1 else []


def _format_emitted_prompt(payload):
    parts = [f"# Task\n{payload['task']}"]
    persona = payload.get("persona")
    if persona:
        parts.append(f"## Role Persona: {persona['title']} (`{persona['uuid']}`)\n\n{persona.get('system_prompt', '')}")
        for att in persona.get("attachments", []):
            if att.get("loaded") and att.get("kind") == "text":
                parts.append(f"### Knowledge Base Attachment: {att['file']}\n\n{att.get('content', '')}")
            elif att.get("loaded") and att.get("kind") == "zip":
                for ename, econtent in att.get("zip_entries", {}).items():
                    parts.append(f"### ZIP Knowledge Base ({att['file']} :: {ename})\n\n{econtent}")
        if persona.get("series_siblings"):
            lines = [f"- Step {s['step']}: {s['title']} (`{s['uuid']}`)" for s in persona["series_siblings"]]
            parts.append("### Series Pipeline Siblings\n" + "\n".join(lines))
    inst = payload.get("instruction_asset")
    if inst:
        parts.append(f"## INSTRUCTIONS Asset: {inst['title']} (`{inst['uuid']}`)\n\n{inst.get('system_prompt', '')}")
        for att in inst.get("attachments", []):
            if att.get("loaded") and att.get("kind") == "text":
                parts.append(f"### INSTRUCTIONS Attachment: {att['file']}\n\n{att.get('content', '')}")
    return "\n\n---\n\n".join(parts)


def _resolve_llm_payload(result, exports_dir):
    selection = result["selection"]
    selected = selection.get("selected")
    catalog = load_profiles(exports_dir)
    by_uuid = {p["uuid"].lower(): p for p in catalog.get("profiles", []) if p.get("uuid")}
    text_by_uuid = _load_prompt_text_map(exports_dir)

    persona_out = None
    if selected:
        prof = by_uuid.get(selected["uuid"].lower(), {})
        persona_out = {
            "uuid": selected["uuid"],
            "title": selected["persona_title"],
            "readiness": prof.get("readiness", "unknown"),
            "sources": prof.get("sources", []),
            "system_prompt": prof.get("prompt_text") or prof.get("text") or prof.get("prompt") or text_by_uuid.get(selected["uuid"].lower(), ""),
            "attachments": _resolve_attachments(prof, exports_dir),
            "series_siblings": _find_series_siblings(selected["persona_title"], catalog),
        }

    payload = {
        "task": result["task"],
        "status": selection["status"],
        "fit_basis": selection["selection_reason"],
        "uncovered": selection["uncovered"],
        "persona": persona_out,
    }
    if result.get("instruction_asset"):
        inst = result["instruction_asset"]
        inst_prof = by_uuid.get(inst["uuid"].lower(), {})
        payload["instruction_asset"] = {
            "uuid": inst["uuid"],
            "title": inst["title"],
            "sources": inst.get("sources", []),
            "system_prompt": inst_prof.get("prompt_text") or inst_prof.get("text") or inst_prof.get("prompt") or text_by_uuid.get(inst["uuid"].lower(), ""),
            "attachments": _resolve_attachments(inst_prof, exports_dir),
        }
    return payload


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", nargs="*")
    parser.add_argument("--exports-dir", type=Path, default=BASE_DIR / "exports")
    parser.add_argument("--instructions", action="store_true", help="Select an INSTRUCTIONS asset as well as the persona")
    parser.add_argument("--plan", action="store_true", help="Return the persona and INSTRUCTIONS pair for a plan")
    parser.add_argument("--persona-uuid", help="Use this exact persona UUID; unavailable or unready IDs fail visibly")
    parser.add_argument("--instruction-uuid", help="Use this exact INSTRUCTIONS asset UUID (implies --instructions outside --plan)")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable selection evidence")
    parser.add_argument("--llm", action="store_true", help="Emit compact one-shot JSON payload with system prompt and resolved attachment paths for LLM consumption")
    parser.add_argument("--emit-prompt", action="store_true", help="Emit a single pre-merged Markdown system prompt combining Role Persona, loaded KB attachments, and INSTRUCTIONS asset")
    args = parser.parse_args(argv)
    if args.instructions and args.plan:
        parser.error("choose either --instructions or --plan")
    task = " ".join(args.task).strip()
    if not task:
        parser.error("provide a task description")
    mode = "plan" if args.plan else "instructions" if args.instructions else "persona"
    try:
        result = build_result(task, args.exports_dir, mode, args.persona_uuid, args.instruction_uuid)
    except (OSError, ValueError, TypeError) as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        return 2
    if args.emit_prompt:
        print(_format_emitted_prompt(_resolve_llm_payload(result, args.exports_dir)))
    elif args.llm:
        print(json.dumps(_resolve_llm_payload(result, args.exports_dir), indent=2, ensure_ascii=False))
    elif args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        _print_human(result)
    status = result["selection"]["status"]
    return 2 if status == "unavailable" else 0


if __name__ == "__main__":
    sys.exit(main())
