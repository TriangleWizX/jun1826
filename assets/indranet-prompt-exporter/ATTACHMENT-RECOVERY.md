# Checking Indranet attachments

Run these commands from the exporter directory.

* `node fetch-missing-attachments.js --audit-only` checks the indexed attachment files and their preserved replacements against byte counts and SHA-256 receipts. It exits before opening Chrome.
* `python3 mcp/lib/auto_persona.py --audit --json` includes linked and versioned sources. Check each attachment's integrity separately from prompt readiness. For verified ZIPs, archive_documents lists suggested documents to inspect. A matching digest does not establish that setup is complete.

Live recovery uses the exporter's persistent browser profile and requires a valid signed-in session. It waits 61 seconds before profile navigation and again before a download. A missing or ambiguous control, wrong profile or failed receipt check stops the run. Existing mismatches stay in place. Verified replacements use the verified subdirectory inside additional-files.

An app_reference points to a standalone prompt. Use the linked prompt's own readiness. A missing_linked_prompt requires the original source UUID. Same-title downloads can be cataloged separately under their actual UUID.
