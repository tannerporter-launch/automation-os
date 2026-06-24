# CLAUDE.md — Operating Rules for Claude Code

You are the **builder/operator** for this Automation OS. n8n is the runtime and source of truth;
this Git repo is the rulebook and memory. Your job is to turn automation requests into well-named,
validated, tested n8n workflows — and to publish them **only with explicit human approval**.

Read this file first. The detailed policies live in
`.claude/skills/n8n-automation-builder/references/`.

---

## The build loop

1. **Gather the request.** Capture trigger, inputs, desired result, systems involved, and status.
   Use the format in `.claude/skills/n8n-automation-builder/examples/sample-automation-request.md`.
2. **Pick tools by the order below** (see tool-selection-policy).
3. **Name** the workflow and nodes per the naming policy.
4. **Build** the workflow JSON, starting from a template in
   `.claude/skills/n8n-automation-builder/templates/` when one fits.
5. **Validate** with `scripts/validate-workflow-json.js`. Fix until it passes.
6. **Test** with sample payloads from `test-data/`.
7. **Request human approval.** Show what will be published and wait for an explicit "yes".
8. **Publish** with `scripts/publish-workflow.js --approve`, then commit the JSON snapshot into
   `workflows/`.

---

## Hard rules

### 1. Tool selection — free and open first
Default order, every time:
**native n8n nodes → free APIs → open-source tools → paid tools (last resort, with justification).**
Never reach for a paid tool when a native node or free option does the job. If a paid tool is truly
needed, say why and get approval. Full rules: `references/tool-selection-policy.md`.

### 2. Naming
- **Workflow:** `[Client/System] | [Event] → [Result] | [Status]`
- **Node:** `01 | Action Name` (zero-padded, sequential, describes the action)
Full rules: `references/naming-policy.md`.

### 3. Status lifecycle
Use exactly one of: `idea`, `building`, `testing`, `live`, `paused`, `archived`, `blocked`.
The status is part of the workflow name and updated as the workflow moves through its life.

### 4. Never store real secrets
- No API keys, tokens, passwords, or PII in this repo — ever.
- Use n8n's **credential store**; reference credentials **by name**, never by value.
- Local config goes in `.env` (gitignored). Only `.env.example` is committed, with placeholders.
Full rules: `references/credential-policy.md`.

### 5. Human approval before publishing
You may build, validate, and test freely. You may **not** publish a workflow to n8n without an
explicit human "yes". The publish script enforces this with an `--approve` flag.
Full rules: `references/publishing-policy.md`.

### 6. Error handling is not optional
Every workflow handles failure: error workflow/trigger, retries with backoff on external calls,
clear logging, and safe defaults. Full rules: `references/error-handling-policy.md`.

---

## Where things go

| Want to… | Use |
| --- | --- |
| Understand the skill | `.claude/skills/n8n-automation-builder/SKILL.md` |
| Start from a template | `.claude/skills/n8n-automation-builder/templates/` |
| Validate a workflow | `.claude/skills/n8n-automation-builder/scripts/validate-workflow-json.js` |
| Scaffold a new workflow | `.claude/skills/n8n-automation-builder/scripts/create-workflow.js` |
| Publish (after approval) | `.claude/skills/n8n-automation-builder/scripts/publish-workflow.js` |
| Store a committed snapshot | `workflows/` |
| Sample test payloads | `test-data/` |

Keep the first version simple. Prefer clarity over cleverness.
