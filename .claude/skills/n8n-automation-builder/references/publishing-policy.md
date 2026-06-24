# Publishing & Approval Policy

**No workflow is published to n8n without explicit human approval.** Building, validating, and
testing are free to do autonomously. Publishing is not.

## The approval gate

Before anything is sent to n8n, present a short summary and wait for an explicit "yes":

- **Workflow name** (full, with status)
- **Trigger** (what starts it)
- **Nodes** (the steps, by name)
- **Credentials used** (by name — never values)
- **What it will do on first run** (and whether that has side effects)

Only after a human says yes do you publish. The publish script enforces this: it refuses to run
without the `--approve` flag.

## Pre-publish checklist

- [ ] **Validated** — `scripts/validate-workflow-json.js` passes (names, status, required keys).
- [ ] **Tested** — ran against sample data in `test-data/`; happy path + at least one failure path.
- [ ] **Named** — workflow and nodes follow the naming policy.
- [ ] **Status set** — correct status in the name (usually `testing` → `live` on publish).
- [ ] **No secrets** — credentials referenced by name only; nothing sensitive inline.
- [ ] **Error handling** — present per the error-handling policy.
- [ ] **Human approved** — explicit yes recorded.

## Publish + snapshot

```
node .claude/skills/n8n-automation-builder/scripts/publish-workflow.js <workflow.json> --approve
```

After a successful publish:

1. Update the status in the workflow name if it changed (e.g. `testing` → `live`).
2. **Commit the workflow JSON snapshot** into `workflows/` (one file per workflow). This keeps the
   repo's record in sync with n8n, the live source of truth.

## Changing a live workflow

Treat edits to a `live` workflow with the same gate: validate, test, summarize the change, get
approval, publish, then update the snapshot in `workflows/`.
