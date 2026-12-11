# Audit Workspace0.1.0

Created by [Time for Important](https://timeforimportant.com).

One companion application for all eleven Audit Firms agents. Source: `src/assets/apps/audit-workspace/`; portable single-file artifact: `claude-artifact.html`. Rebuild with `python3 tools/build_audit_workspace.py` after reviewing the source modules. Run domain/continuity tests with `node --test tests/audit-workspace.test.mjs` and the repository checks. Released agent ZIPs remain unchanged.

This is a supervised case application, not an embedded AI or professional sign-off engine. It prepares procedure/context task files for the installed agent in the user's AI host; returned JSON is staged for individual human adoption as open work. It retains original source bytes/versions, open records, original deadlines and change history in one private case. Native downloads use the documented `window.claude.use('downloads')` capability when declared/available; standalone uses browser downloads. Complete text export/import remains available when host downloads are unavailable. Downloads do not prove disk or downstream receipt.

The app's `tfi.audit-case/1` backup preserves an imported `tfi.audit-workspace/1` unchanged under `agent_workspace`. It does not silently migrate or write to the original Python-backed agent modules. Their existing findings are displayed as supplied read-only results; their original validators are still needed before relying on them. New work is a portable supplement. Transaction review shares the case container but requires separate transaction identity, adviser and access authority; its agent packet excludes audit originals/upstream workspace.

Browser storage uses IndexedDB, one writer and optimistic save-token comparison; saves are read back. Another-tab conflict leaves a dirty working copy for manual backup/reopen. Atomic failed transactions preserve the preceding stored copy. No encrypted/team store, identity authentication, OCR/PDF reading, external messaging, calendar, autonomous staff assignment, audit opinion, deal recommendation, scheduler or paid service is delivered.

Review every source interpretation and reported approval in the firm's actual environment. Independent reserved evaluation, full native C01-C09, real-firm acceptance and complete-work savings remain pending. A fictional example and component checks are not those outcomes. Keep real client data out of public artifacts/repositories. UI copy excludes internal test/gate material.
