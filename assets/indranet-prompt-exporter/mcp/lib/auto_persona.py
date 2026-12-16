#!/usr/bin/env python3
"""Offline task routing and bounded persona work plans for AGY/Codex hosts."""
import argparse
import json
import sys
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent.parent.resolve()
sys.path.insert(0, str(BASE_DIR))

from mcp.lib.persona_router import load_profiles, task_brief, select_persona, compile_guidance
from mcp.lib.persona_planner import plan_execution


def select_best_persona(task_description, exports_dir=None, persona_uuid=None):
    """Compatible callable with diagnostics; no match has explicit null identity."""
    catalog = load_profiles(exports_dir or BASE_DIR / "exports")
    brief = task_brief(task_description)
    result = select_persona(brief, catalog, persona_uuid)
    selected = result["selected"]
    profile = next((p for p in catalog["profiles"] if selected and p["uuid"] == selected["uuid"]), {})
    return dict(result, requested_persona_uuid=persona_uuid, persona_title=profile.get("title"), uuid=profile.get("uuid"),
                version=profile.get("version"), tags=profile.get("tags", []),
                description=profile.get("description", ""), notes="",
                prompt_text=profile.get("prompt_text", ""), attachments=profile.get("attachments", []),
                guidance=compile_guidance(result, brief, catalog))


def _attachment_audit(attachment, resolved):
    """Report verified archive documentation without extracting or executing it."""
    record = {**attachment, "integrity": resolved["integrity"]}
    if resolved["integrity"] != "verified" or Path(resolved["path"]).suffix.lower() != ".zip":
        return record
    priority = ("start-here.md", "start_here.md", "install.md", "readme.md", "skill.md")
    try:
        with zipfile.ZipFile(resolved["path"]) as archive:
            docs = [
                info.filename for info in archive.infolist()
                if not info.is_dir() and info.file_size and not info.flag_bits & 1
                and Path(info.filename).name.lower() in priority
                and not Path(info.filename).is_absolute() and ".." not in Path(info.filename).parts
            ]
    except (OSError, zipfile.BadZipFile):
        record["archive_status"] = "unreadable"
        return record
    record["archive_status"] = "review_required" if docs else "no_entry_document"
    record["archive_documents"] = sorted(
        docs, key=lambda name: (name.count("/"), priority.index(Path(name).name.lower()), name)
    )
    return record


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("task", nargs="*")
    parser.add_argument("--exports-dir", type=Path, default=BASE_DIR / "exports")
    parser.add_argument("--json", action="store_true", help="Machine-readable selection and compiled guidance")
    parser.add_argument("--audit", action="store_true", help="Readiness and provenance without prompt bodies")
    parser.add_argument("--brief", type=Path, help="JSON task, DoD, constraints, actions and optional workstreams")
    parser.add_argument("--plan", action="store_true", help="Emit host work contracts; never spawns agents")
    parser.add_argument("--persona-uuid", help="Exact persona UUID; in --plan, selects the coordinator and overrides brief persona_uuid")
    parser.add_argument("--instruction-uuid", help="Exact coordinator INSTRUCTIONS asset UUID for --plan; overrides brief instruction_uuid")
    parser.add_argument("--max-agents", type=int, default=4, help="Capacity including coordinator, 1..4")
    args = parser.parse_args(argv)
    try:
        catalog = load_profiles(args.exports_dir)
        if args.audit:
            output = {k: v for k, v in catalog.items() if k != "profiles"}
            output["profiles"] = [{k: v for k, v in p.items() if k not in ("prompt_text", "description", "capabilities")} for p in catalog["profiles"]]
            # Verify file identity without reading prompt bodies into the report.
            from mcp.lib.persona_quick import _resolve_attachments

            root = args.exports_dir.resolve()
            files = {}
            for path in root.rglob("*"):
                if path.is_file() and path.resolve().is_relative_to(root):
                    files.setdefault(path.name, []).append(path)
            for profile in output["profiles"]:
                resolved = _resolve_attachments(profile, root, load_content=False, file_index=files)
                profile["attachments"] = [
                    _attachment_audit(attachment, result)
                    for attachment, result in zip(profile["attachments"], resolved)
                ]
        else:
            data = json.loads(args.brief.read_text()) if args.brief else {"task": " ".join(args.task)}
            if not isinstance(data, dict) or not data.get("task"):
                raise ValueError("Supply a task or a brief containing task text")
            brief = task_brief(data["task"], **{k: v for k, v in data.items() if k != "task"})
            if args.plan:
                output = plan_execution(brief, catalog, data.get("workstreams"), args.max_agents,
                    coordinator_persona_uuid=args.persona_uuid if args.persona_uuid is not None else data.get("persona_uuid"),
                    coordinator_instruction_uuid=args.instruction_uuid if args.instruction_uuid is not None else data.get("instruction_uuid"))
            else:
                if args.instruction_uuid is not None:
                    raise ValueError("--instruction-uuid requires --plan; use persona_quick.py for single-input persona and instruction selection")
                output = select_persona(brief, catalog, args.persona_uuid)
                if args.persona_uuid is not None:
                    output["requested_persona_uuid"] = args.persona_uuid
                output["brief"] = brief
                output["guidance"] = compile_guidance(output, brief, catalog)
                output["catalog_diagnostics"] = catalog["diagnostics"]
        if args.json or args.audit or args.plan:
            print(json.dumps(output, indent=2, ensure_ascii=False))
        else:
            selected = output["selected"]
            print("SELECTED AGY PERSONA:", selected["persona_title"] if selected else "none (ordinary task-specific agent)")
            print("Status:", output["status"])
            print("Selection Reason:", output["selection_reason"])
            print("UUID:", selected["uuid"] if selected else "none")
            if output.get("requested_persona_uuid") is not None:
                print("Requested Persona UUID:", output["requested_persona_uuid"])
            print("Uncovered requirements:", ", ".join(output["uncovered"]) or "none")
            print("Attachments loaded: none")
            print("Use --json for fit evidence and compiled guidance; --plan --brief FILE for worker contracts.")
        return 2 if output.get("status") == "unavailable" else 0
    except (OSError, ValueError, TypeError) as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
