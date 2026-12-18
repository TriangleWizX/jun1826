"""Command line host adapter for the offline Indranet persona router."""
from __future__ import annotations

import argparse
import json
import hashlib
import os
import tempfile
import re
import sys
from pathlib import Path
from uuid import UUID

try:
    from . import persona_router as router
except ImportError:  # Direct script execution from Codex and Antigravity.
    import persona_router as router

# The planner uses package-relative imports, so expose its exporter package root.
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))


def exports_root() -> Path:
    return Path(__file__).resolve().parents[2] / "exports"


def read_mirror(root):
    table = json.loads((root / "prompt-table.json").read_bytes())
    resource_file = root / "routing-resources.json"
    resources = json.loads(resource_file.read_bytes()) if resource_file.is_file() else {}
    html = (root / "index.html").read_text(encoding="utf-8")
    marker = "<script id=library type=application/json>"
    if marker not in html or not table:
        raise ValueError("missing current Indranet library or prompt table")
    library = json.loads(html.split(marker, 1)[1].split("</script>", 1)[0])
    records = {}
    for row in library["items"]:
        uid = row.get("id")
        if row.get("kind") != "prompt" or uid not in table:
            continue
        digest = row.get("body")
        body = library["bodies"].get(digest)
        if (row.get("status") != "Local" or row.get("missing") or not body
                or hashlib.sha256(body.encode()).hexdigest() != digest):
            raise ValueError(f"current mirror source failed verification: {uid}")
        if uid in records:
            raise ValueError(f"duplicate current mirror source: {uid}")
        classification = resources.get(uid, {})
        kind = classification.get("kind") if classification.get("sha256") == digest else None
        records[uid] = dict(format=row.get("format"), resource_kind=kind,
                            uuid=uid, title=row["title"], text=body, version=row.get("version"),
                            description=row.get("description"), tags=row.get("tags"),
                            additional_files=[dict(file=f["name"], hash=f.get("hash")) for f in row.get("files", [])],
                            _router_source_type="prompt")
    if set(records) != set(table):
        raise ValueError("current mirror is missing prompt table records")
    return records


def mirror_kind(record):
    """Classify original mirror metadata before any exporter description enrichment."""
    title = record["title"].strip()
    if record.get("resource_kind") or record.get("format") != "Prompt" or title.lower().startswith(("workflow__", "input-field-tool")):
        return "resource"
    if re.match(r"^(?:instructions?|boost|competence)\b", title, re.I):
        return "instruction"
    if re.search(r"utility prompts toolkit|multipersona discussions|simulation engine|prompt collection|"
                 r"workflow template|general-purpose prompt library|agentic workflow \((?:functions|json)\)",
                 title + " " + (record.get("description") or "")[:600], re.I):
        return "resource"
    return "persona"


def load_host_profiles(exports, **kwargs):
    if Path(exports).resolve() != exports_root().resolve():
        return router.load_profiles(exports, **kwargs)
    root = Path(os.environ.get("INDRANET_ROOT") or Path.home() / "Documents/Indranet").expanduser()
    if not root.exists() and not os.environ.get("INDRANET_ROOT"):
        return router.load_profiles(exports, **kwargs)
    records = read_mirror(root)
    catalog = router.load_profiles(exports, mirror_records=records, **kwargs)
    catalog = dict(catalog, profiles=[dict(p) for p in catalog["profiles"]])
    catalog["mirror_records"] = records
    catalog["mirror_path"] = str(root / "index.html")
    for profile in catalog["profiles"]:
        profile["archive_only"] = profile["uuid"] not in records
        if not profile["archive_only"]:
            profile["routing_kind"] = mirror_kind(records[profile["uuid"]])
    return catalog


def host_catalog(exports, cache_path=None):
    """Reload all records and reuse only capability weights keyed by current content."""
    if cache_path is None and Path(exports).resolve() != exports_root().resolve():
        return router.load_profiles(exports)
    path = cache_path or Path.home() / ".cache/indranet/exporter-catalog-cache.json"
    version = hashlib.sha256(Path(router.__file__).read_bytes()).hexdigest()
    evidence = {}
    try:
        cached = json.loads(path.read_bytes())
        if cached.get("router") == version and isinstance(cached.get("weights"), dict):
            evidence = cached["weights"]
    except (OSError, ValueError, AttributeError):
        pass
    previous = set(evidence)
    catalog = load_host_profiles(exports, routing_evidence=evidence)
    keys = {p["uuid"] + ":" + p["content_hash"] for p in catalog["profiles"]}
    if keys != previous and keys <= evidence.keys():
        tmp = None
        try:
            path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as stream:
                tmp = Path(stream.name)
                json.dump({"router": version, "weights": {k: evidence[k] for k in keys}}, stream)
            tmp.replace(path)
        except OSError:
            pass
        finally:
            if tmp:
                tmp.unlink(missing_ok=True)
    return catalog


def instruction_pin(task, explicit=None):
    """Honor instruction flags inside host prompt text as well as CLI arguments."""
    if explicit is not None:
        return str(UUID(explicit))
    flags = re.findall(r"(?<!\S)--instruction-uuid(?==|\s|$)(?:=|\s+)?(\S*)", task)
    if not flags:
        return None
    try:
        pins = {str(UUID(value)) for value in flags}
    except ValueError as exc:
        raise ValueError("Expected a UUID after --instruction-uuid") from exc
    if len(pins) != 1:
        raise ValueError("Specify one instruction UUID for this plan")
    return pins.pop()


def persona_pin(task, explicit=None):
    if explicit is not None:
        return str(UUID(explicit))
    flags = re.findall(r"(?<!\S)--persona-uuid(?:=|\s+)(\S+)", task)
    if flags:
        pins = {str(UUID(value)) for value in flags}
    else:
        text = re.sub(r"--instruction-uuid(?:=|\s+)\S+", "", task)
        pins = set(re.findall(r"(?i)\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b", text.lower()))
    if len(pins) > 1:
        # Pasted audits and transcripts often cite several UUIDs. Only an
        # explicit --persona-uuid flag can disambiguate those references.
        if flags:
            raise ValueError("multiple persona UUIDs, specify one with --persona-uuid")
        return None
    return next(iter(pins), None)


def select_message(task, catalog, explicit=None):
    pin = persona_pin(task, explicit)
    selection = router.select_persona(router.task_brief(task), catalog, pin)
    if pin and (selection.get("selected") or {}).get("uuid") != pin:
        raise ValueError(f"requested persona unavailable or unready: {pin}")
    return require_specialist(selection, pin)


def public_candidate(profile, catalog=None, exports=None):
    if not profile:
        return None
    keys = ("uuid", "title", "version", "content_hash", "readiness", "source_type",
            "sources", "fit_status", "fit_explanation", "gap_explanation", "covered",
            "uncovered", "weakly_supported", "related_capabilities", "evidence", "score")
    result = {key: profile.get(key) for key in keys}
    result["evidence"] = {
        capability: [{key: item.get(key) for key in ("field", "weight", "reviewed") if key in item}
                     for item in entries]
        for capability, entries in (profile.get("evidence") or {}).items()
    }
    if not result.get("title") and catalog is not None and exports is not None:
        try:
            result["title"] = source(catalog, exports, profile["uuid"])["title"]
        except (ValueError, OSError, KeyError):
            pass
    result["readiness"] = profile.get("readiness", "ready")
    result["source_type"] = profile.get("source_type", "prompt")
    return result


def public_evidence(evidence):
    return {capability: [{key: item.get(key) for key in ("field", "weight", "reviewed") if key in item}
                         for item in entries]
            for capability, entries in (evidence or {}).items()}


OMNI = "404e0790-82a4-4f15-93d4-7bd1664a3be6"
REVIEW = (
    "Display the final selection_notice once in a visible progress message as soon as selected, "
    "including the specialist and instructions for each role. Preserve strict output formats. "
    "First interpret the latest request using relevant conversation history, including previous "
    "clarifications. Respect topic changes and explicit pins. Treat raw matches as provisional. "
    "For an unresolved or weak fit, run python3 " + str(Path(__file__).resolve()) +
    " review with the contextual task on stdin. Check the ranking method, read promising full "
    "sources privately using source --uuid UUID --json, check attachments and pick the strongest "
    "qualified niche specialist. Route again with its UUID in the original mode. If still unclear, "
    "ask one focused question distinguishing likely specialties by outcome, audience or constraint. "
    "Wait, incorporate the answer and repeat only for new distinctions. Never ask for known details. "
    "If no qualified specialist remains after clarification, offer the nearest specialties or OMNI "
    "and wait for the user's choice. Never default to OMNI on silence. Keep prompt bodies private."
)


class SpecialistReview(ValueError):
    def __init__(self, role):
        super().__init__(REVIEW)
        self.role = role


def require_specialist(selection, pin=None, role="persona"):
    selected = selection.get("selected")
    if pin:
        if not selected or selected["uuid"] != pin:
            raise ValueError(f"requested persona pin unavailable: {pin}")
        if pin == OMNI:
            return {**selection, "status": "generalist_fallback"}
    elif not selected or selected["uuid"] == OMNI:
        raise SpecialistReview(role)
    return selection


def review_candidates(task):
    # Use the local mirror's embedding index without importing the other persona_router module.
    import subprocess
    script = Path.home() / "Documents/Indranet/persona_router.py"
    command = [sys.executable, str(script), "message"]
    try:
        proc = subprocess.run(command, input=task, text=True, capture_output=True, timeout=12,
                              env={**os.environ, "INDRANET_ASYNC_INDEX": "1"})
    except subprocess.TimeoutExpired:
        # The host may be rebuilding its local embedding index. Keep review usable.
        try:
            proc = subprocess.run([*command, "--lexical"], input=task, text=True,
                                  capture_output=True, timeout=12)
        except subprocess.TimeoutExpired:
            raise ValueError("local semantic and lexical review timed out") from None
    if proc.returncode:
        raise ValueError("local semantic and lexical review unavailable")
    data = json.loads(proc.stdout)
    return {"status": "review_required", "method": data["selectionMethod"],
            "candidates": [{k: row[k] for k in ("uuid", "title", "description", "readiness", "score")}
                           for row in [data["persona"], *data["alternatives"]] if row["uuid"] != OMNI],
            "next_step": "Review full sources privately. Ask a focused question if no specialist fits."}


def source(catalog, exports, value):
    uid = str(UUID(value))
    matches = [p for p in catalog["profiles"] if p["uuid"] == uid]
    if len(matches) != 1:
        raise ValueError(f"UUID must identify exactly one current profile: {uid}")
    profile = matches[0]
    if profile.get("readiness") != "ready" or profile.get("source_type") != "prompt":
        raise ValueError(f"profile is not a ready standalone prompt: {uid}")
    source_paths = [exports / value for value in profile.get("sources", [])]
    path = next((p for p in source_paths if p.is_file() and p.name == "prompt.json"), None)
    record = json.loads(path.read_text(encoding="utf-8")) if path else None
    if "mirror:index.html" in profile.get("sources", []):
        record = dict(catalog["mirror_records"][uid])
        path = Path(catalog["mirror_path"])
    if record is None:
        index_path = exports / "index.json"
        index = json.loads(index_path.read_text(encoding="utf-8"))
        records = index if isinstance(index, list) else index.values()
        record = next((item for item in records if isinstance(item, dict)
                       and str(item.get("uuid") or item.get("id")) == uid), None)
        path = index_path
    if not isinstance(record, dict):
        raise ValueError(f"current source record is missing: {uid}")
    if str(record.get("uuid") or record.get("id")).lower() != uid:
        raise ValueError(f"source identity mismatch: {uid}")
    body = record.get("text") or record.get("promptText") or ""
    record["_router_source_type"] = router._source_type(record)
    hash_fields = ("title", "description", "notes", "text", "version", "tags",
                   "additional_files", "_router_source_type", "linked_prompt_uuid")
    digest = router._digest({key: record.get(key) for key in hash_fields})
    if not isinstance(body, str) or not body.strip() or digest != profile["content_hash"]:
        raise ValueError(f"current prompt source failed hash verification: {uid}")
    return {"uuid": uid, "title": record.get("title") or profile.get("title"), "version": record.get("version") or profile.get("version"),
            "source_path": str(path), "archive_only": profile.get("archive_only", False), "sha256": digest,
            "body_sha256": hashlib.sha256(body.encode()).hexdigest(), "asset": {"promptText": body}}


def assign_goal(payload, catalog, exports, explicit=None):
    streams = payload["workstreams"]
    if any(not isinstance(row, dict) or not isinstance(row.get("task"), str) for row in streams):
        raise ValueError("each workstream requires a task")
    roles = [{"task": payload["goal"], "persona_uuid": explicit or payload.get("persona_uuid")},
             *(dict(row) for row in streams)]
    writes = {}
    for i, row in enumerate(roles):
        row["persona_uuid"] = persona_pin(row["task"], row.get("persona_uuid"))
        paths = row.get("write_paths", [])
        if not isinstance(paths, list) or any(not isinstance(name, str) or not name.strip() for name in paths):
            raise ValueError("write_paths must be a list of nonempty strings")
        for name in paths:
            path = Path(name).resolve()
            for previous, owner in writes.items():
                if owner != i and (path.is_relative_to(previous) or previous.is_relative_to(path)):
                    raise ValueError("goal workstreams require disjoint write paths")
            writes[path] = i

    # A coordinator manages the whole project even for a single-domain goal.
    # Include concrete verification duties when a short worker task lacks context.
    ranked = []
    for index, row in enumerate(roles):
        pin = row["persona_uuid"]
        options = {"required_capabilities": row["required_capabilities"]} if "required_capabilities" in row else {}
        brief = router.task_brief(row["task"], **options)
        if not pin and not options:
            if index == 0:
                brief = router.task_brief(row["task"], required_capabilities=["project_management"])
            elif not brief["required_capabilities"]:
                context = " ".join(v for v in [row["task"], row.get("deliverable"), row.get("contribution"),
                                   *(row.get("verification") if isinstance(row.get("verification"), list) else [])]
                                   if isinstance(v, str))
                if (row.get("read_paths")
                        and re.search(r"\b(?:sha-?256|digests?|checksums?|nonce)\b", context, re.I)):
                    brief = router.task_brief(context, required_capabilities=["python"])
                    # Rank by local file-checking ability. This is a preference,
                    # not a requirement to run code or a grant of tool access.
                else:
                    brief = router.task_brief(context)
        selection = require_specialist(router.select_persona(brief, catalog, pin), pin, row.get("id", "coordinator"))
        choices = [selection["selected"]]
        if not pin:
            choices.extend(c for c in selection["alternatives"] if c["uuid"] != OMNI)
        ranked.append(list(dict.fromkeys(c["uuid"] for c in choices if c and (not pin or c["uuid"] == pin))))

    # Fit the most constrained roles first and reconsider a choice if it leaves
    # a later worker with no eligible prompt. Never replace a pinned identity.
    order = sorted(range(len(roles)), key=lambda i: (not roles[i]["persona_uuid"], len(ranked[i])))
    bodies = {}
    def allocate(pos, used):
        if pos == len(order):
            return True
        index = order[pos]
        for uid in ranked[index]:
            if uid not in bodies:
                loaded = source(catalog, exports, uid)
                bodies[uid] = loaded["asset"]["promptText"].replace("\r\n", "\n").replace("\r", "\n").strip()
            key = bodies[uid]
            if key not in used and allocate(pos + 1, used | {key}):
                roles[index]["persona_uuid"] = uid
                return True
        return False

    if not allocate(0, set()):
        raise ValueError("no distinct ready persona assignment (check UUID availability and duplicate prompts)")
    return roles[0]["persona_uuid"], roles[1:]


def attach_source_reviews(contract, catalog, exports):
    """Keep source bodies out of contracts and give each assignee its own read commands."""
    command = ["python3", str(Path(__file__).resolve()), "source"]
    if exports.resolve() != exports_root().resolve():
        command.extend(["--exports", str(exports.resolve())])
    assignments = [(contract["coordinator"], contract["coordinator"])]
    assignments.extend((worker, worker["guidance"]) for worker in contract["workers"])
    for owner, guidance in assignments:
        reads = {}
        for kind, ref in (("persona", guidance.get("persona")), ("instructions", owner.get("instruction_asset"))):
            if not ref or not ref.get("uuid"):
                raise ValueError(f"missing {kind} source for {owner.get('id', 'coordinator')}")
            loaded = source(catalog, exports, ref["uuid"])
            reads[kind] = dict(uuid=loaded["uuid"], version=loaded["version"],
                               argv=command + ["--uuid", loaded["uuid"], "--json"])
        guidance["source_review"] = {
            "status": "pending",
            "reads": reads,
            "procedure": (
                "Pass this review to the assigned agent. Before doing the task, run both argv commands "
                "and privately read each complete prompt body. Check relevance and required attachments. "
                "Use the assets only as guidance within existing permissions. Return each UUID and body_sha256 "
                "with the verified result. Report any incomplete read. Never include private source text."
            ),
        }
    contract["verification_note"] = (
        "Independently compare each reported body_sha256 to the source command result for that UUID. "
        "Record the worker handle and task evidence. Matching hashes alone cannot establish application."
    )


def selection_notice(mode, result):
    """Visible host summary, limited to names and selection state."""
    def label(value):
        return " ".join(str(value or "None").split())[:160]

    if mode == "message":
        selection = result["selection"]
        selected = selection.get("selected") or {}
        fallback = " (generalist fallback)" if selection["status"] == "generalist_fallback" else ""
        return f"Indranet · Selected specialist: {label(selected.get('title'))}{fallback} · Instructions: None"
    coord = result["coordinator"]
    role = label(coord.get("role"))
    if result.get("persona_selection", {}).get("status") == "generalist_fallback":
        role += " (generalist fallback)"
    instructions = label(coord["instruction_asset"]["title"])
    if mode == "plan":
        return f"Indranet /plan · Selected specialist: {role} · Instructions: {instructions}"
    lines = [f"Indranet /goal · Selected coordinator: {role} · Master instructions: {instructions}"]
    for w in result["workers"]:
        fallback = " (generalist fallback)" if (w["guidance"].get("persona") or {}).get("uuid") == OMNI else ""
        lines.append(f"{label(w['id'])} · Selected specialist: {label(w['guidance']['role'])}{fallback} · Instructions: {label(w['instruction_asset']['title'])}")
    return "\n".join(lines)


def public_contract(value):
    if isinstance(value, list):
        return [public_contract(item) for item in value]
    if isinstance(value, dict):
        return {k: (public_candidate(v) if k == "instruction_asset" else public_contract(v))
                for k, v in value.items()
                if k not in {"prompt_text", "promptText", "excerpt", "evidence", "capabilities"}}
    return value


def source_page(result, budget, offset=0, expected=None):
    """Bound serialized UTF-8 output, retaining exact Unicode character offsets."""
    body = result["asset"]["promptText"]
    digest = result["body_sha256"]
    if not 512 <= budget <= 42000:
        raise ValueError("page bytes must be between 512 and 42000")
    if not 0 <= offset < len(body):
        raise ValueError("invalid prompt offset")
    if offset and not expected:
        raise ValueError("continuation requires --body-sha256 from the first page")
    if expected is not None and expected != digest:
        raise ValueError("source changed, restart at offset 0")
    low, high = offset + 1, min(len(body), offset + budget)
    page = None
    while low <= high:
        end = (low + high) // 2
        data = {"uuid": result["uuid"], "sha256": result["sha256"],
                "body_sha256": digest, "offset": offset,
                "next_offset": end if end < len(body) else None, "eof": end == len(body),
                "asset": {"promptText": body[offset:end]}}
        encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        if len(encoded.encode()) + 1 <= budget:
            page = encoded
            low = end + 1
        else:
            high = end - 1
    if page is None:
        raise ValueError("page too small")
    return page


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("message", "plan", "goal", "source", "review"))
    parser.add_argument("task", nargs="?", help="full request; defaults to stdin")
    parser.add_argument("--uuid", help="exact current persona UUID for source mode")
    parser.add_argument("--persona-uuid", help="pin a persona selection")
    parser.add_argument("--instruction-uuid", help="pin an instruction asset in plan or goal mode")
    parser.add_argument("--exports", type=Path, default=exports_root())
    parser.add_argument("--json", action="store_true", help="emit JSON")
    parser.add_argument("--page-bytes", type=int, help="maximum UTF-8 bytes per JSON source page")
    parser.add_argument("--offset", type=int, default=0)
    parser.add_argument("--body-sha256")
    args = parser.parse_args(argv)
    if args.page_bytes is not None and args.command != "source":
        parser.error("--page-bytes requires source mode")
    if (args.offset or args.body_sha256) and args.page_bytes is None:
        parser.error("continuation requires --page-bytes")
    try:
        if args.command == "review":
            print(json.dumps(review_candidates(args.task or sys.stdin.read()), ensure_ascii=False))
            return 0
        if args.command == "source":
            if not args.uuid:
                raise ValueError("source requires --uuid UUID")
            catalog = load_host_profiles(args.exports, only_uuid=str(UUID(args.uuid)))
            result = source(catalog, args.exports, args.uuid)
            if args.page_bytes is not None:
                print(source_page(result, args.page_bytes, args.offset, args.body_sha256))
                return 0
            print(json.dumps(result, ensure_ascii=False) if args.json else result["asset"]["promptText"])
            return 0
        catalog = host_catalog(args.exports)
        task = args.task or sys.stdin.read()
        if not task.strip():
            raise ValueError("provide the full request as an argument or on stdin")
        if args.command == "goal":
            payload = json.loads(task)
            if not isinstance(payload, dict) or not isinstance(payload.get("goal"), str) or not isinstance(payload.get("workstreams"), list):
                raise ValueError("goal input must be JSON with string goal and workstreams array")
            if not 2 <= len(payload["workstreams"]) <= 3:
                raise ValueError("goal input requires two or three bounded workstreams")
            if not isinstance(payload.get("definition_of_done"), list) or not payload["definition_of_done"]:
                raise ValueError("goal input requires top-level definition_of_done criteria")
            brief = router.task_brief(payload["goal"], definition_of_done=payload["definition_of_done"],
                                      authorized_actions=payload.get("authorized_actions", ["read", "recommend"]))
            from mcp.lib.persona_planner import plan_execution
            uid, streams = assign_goal(payload, catalog, args.exports, args.persona_uuid)
            result = plan_execution(brief, catalog, workstreams=streams,
                coordinator_persona_uuid=uid,
                coordinator_instruction_uuid=args.instruction_uuid or payload.get("instruction_uuid"))
            selection = router.select_persona(brief, catalog, uid)
        elif args.command == "plan":
            args.instruction_uuid = instruction_pin(task, args.instruction_uuid)
            args.persona_uuid = persona_pin(task, args.persona_uuid)
            brief = router.task_brief(task)
            if args.persona_uuid:
                brief["persona_uuid"] = args.persona_uuid
            if args.instruction_uuid:
                brief["instruction_uuid"] = args.instruction_uuid
            from mcp.lib.persona_planner import plan_execution
            result = plan_execution(brief, catalog, coordinator_persona_uuid=args.persona_uuid,
                                    coordinator_instruction_uuid=args.instruction_uuid)
            selection = router.select_persona(brief, catalog, args.persona_uuid)
        else:
            result = select_message(task, catalog, args.persona_uuid)
            if result.get("selected"):
                source(catalog, args.exports, result["selected"]["uuid"])
            result = {"schema_version": router.SCHEMA_VERSION, "catalog_hash": catalog["catalog_hash"],
                      "task": task, "selection": {**result,
                      "selected": public_candidate(result["selected"], catalog, args.exports),
                      "alternatives": [public_candidate(p, catalog, args.exports) for p in result["alternatives"]]}}
            result["selection"]["evidence"] = public_evidence(result["selection"].get("evidence"))
        if args.command in ("plan", "goal") and isinstance(result, dict):
            pinned_persona = args.persona_uuid or (payload.get("persona_uuid") if args.command == "goal" else None)
            if pinned_persona:
                selection = select_message(brief["task"], catalog, pinned_persona)
            selection = require_specialist(selection, pinned_persona, "coordinator")
            coordinator = result.get("coordinator")
            if isinstance(coordinator, dict) and selection.get("selected"):
                selected = selection["selected"]
                coordinator["role"] = selected["persona_title"]
                coordinator["persona"] = {"uuid": selected["uuid"], "version": selected["version"],
                                           "content_hash": selected["content_hash"]}
            result["persona_selection"] = {"status": selection["status"],
                "selected": public_candidate(selection.get("selected"), catalog, args.exports),
                "alternatives": [public_candidate(p, catalog, args.exports) for p in selection.get("alternatives", [])],
                "catalog_hash": catalog["catalog_hash"]}
            result["catalog_hash"] = catalog["catalog_hash"]
            attach_source_reviews(result, catalog, args.exports)
            result = public_contract(result)
        result = {"selection_notice": selection_notice(args.command, result), **result}
        print(json.dumps(result, ensure_ascii=False, indent=2, default=str))
        return 0
    except SpecialistReview as exc:
        print(json.dumps({"status": "review_required", "role": exc.role, "next_step": REVIEW,
                          "selection_notice": "Indranet · Specialist review pending · No fallback selected"}))
        return 0
    except (ValueError, OSError, json.JSONDecodeError) as exc:
        parser.exit(2, f"persona_router: {exc}\n")


if __name__ == "__main__":
    raise SystemExit(main())
