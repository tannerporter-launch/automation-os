---
name: n8n-automation-builder
description: >-
  Build, validate, test, and publish n8n workflows for the Automation OS. Use when the user wants
  to create or modify an automation/workflow in n8n. Enforces free-and-open-first tool selection,
  naming and status conventions, no-secrets-in-git, mandatory error handling, and human approval
  before any workflow is published to n8n.
---

# n8n Automation Builder

This skill turns an automation request into a well-named, validated, tested n8n workflow — and
publishes it **only after a human approves**. n8n is the runtime/source of truth; this repo holds
the rules, templates, and snapshots.

## When to use this skill

Use it whenever the user wants to create, change, or publish an n8n automation/workflow. If the
request is vague, gather the missing pieces first (see step 1).

## The build loop

### 1. Gather the request
Capture: **trigger**, **inputs**, **desired result**, **systems involved**, and **status**.
Use the intake format in `examples/sample-automation-request.md`. Don't start building until the
trigger and result are clear.

### 2. Choose tools — free and open first
Follow the strict order: **native n8n nodes → free APIs → open-source tools → paid (last resort)**.
A paid tool requires justification and approval. See `references/tool-selection-policy.md`.

### 3. Name everything
- Workflow: `[Client/System] | [Event] → [Result] | [Status]`
- Nodes: `01 | Action Name`, `02 | Action Name`, …
See `references/naming-policy.md`. Status is one of:
`idea, building, testing, live, paused, archived, blocked`.

### 4. Build the workflow JSON
Start from a template when one fits. The bundled starter is
`templates/basic-webhook-to-action/` (webhook → normalize → action). Reference credentials **by
name** only — never inline secret values (`references/credential-policy.md`). Add error handling
from the start (`references/error-handling-policy.md`).

### 5. Validate
Run the validator and fix until it passes:
```
node .claude/skills/n8n-automation-builder/scripts/validate-workflow-json.js <path-to-workflow.json>
```
It checks required keys, the naming format, and a valid status.

To scaffold a fresh workflow file from the template:
```
node .claude/skills/n8n-automation-builder/scripts/create-workflow.js \
  --name "[Client] | [Event] → [Result]" --status building --slug my-workflow
```

### 6. Test
Run the workflow against sample payloads in `test-data/`. Confirm the happy path and at least one
failure path before moving on.

### 7. Get human approval
Summarize what will be published (name, trigger, nodes, credentials used, status) and **wait for an
explicit yes**. See `references/publishing-policy.md`.

### 8. Publish + snapshot
After approval:
```
node .claude/skills/n8n-automation-builder/scripts/publish-workflow.js <path-to-workflow.json> --approve
```
The script validates first, then publishes via the n8n REST API. Without `--approve` it refuses to
publish. Then commit the workflow JSON snapshot into `workflows/`.

## Policies (read before building)

| Policy | File |
| --- | --- |
| Naming & status | `references/naming-policy.md` |
| Tool selection | `references/tool-selection-policy.md` |
| Credentials & secrets | `references/credential-policy.md` |
| Publishing & approval | `references/publishing-policy.md` |
| Error handling | `references/error-handling-policy.md` |

## Resources

- Template: `templates/basic-webhook-to-action/` (+ its README)
- Example request: `examples/sample-automation-request.md`
- Scripts: `scripts/validate-workflow-json.js`, `scripts/create-workflow.js`,
  `scripts/publish-workflow.js`

## Guardrails (never break these)

- No real secrets in Git. Ever.
- Human approval before publishing. Always.
- Free and open before paid. Default.
