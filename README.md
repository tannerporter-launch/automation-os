# Automation OS

A simple operating system for building, running, and version-controlling automations.

It is built from three parts that each have one job:

| Part | Role |
| --- | --- |
| **n8n** | Live workflow **source of truth** + runtime. Workflows actually run here. |
| **Claude Code** | **Builder / operator.** Designs, validates, tests, and (with your approval) publishes workflows. |
| **This Git repo** | **Rules, templates, examples, scripts, and workflow snapshots.** The version-controlled brain. |

The idea: n8n runs things, this repo remembers *how* and *why*, and Claude Code does the work
inside the guardrails defined here.

---

## Folder map

```
automation-os/
├── README.md                  ← you are here
├── CLAUDE.md                  ← operating rules for Claude Code (read first)
├── .env.example               ← copy to .env and fill in (never commit .env)
├── .gitignore
├── templates/                 ← reusable starting points for new workflows
├── references/                ← shared rules/policies for the whole OS
├── scripts/                   ← shared helper scripts
├── test-data/                 ← sample payloads for testing workflows
├── workflows/                 ← committed JSON snapshots of real workflows
└── .claude/skills/
    └── n8n-automation-builder/   ← the skill Claude uses to build automations
        ├── SKILL.md
        ├── references/        ← naming, tool-selection, credential, publishing, error policies
        ├── templates/         ← bundled starter templates (e.g. basic-webhook-to-action)
        ├── examples/          ← example automation requests
        └── scripts/           ← validate / create / publish workflow scripts
```

The root `templates/`, `references/`, `scripts/`, `test-data/`, and `workflows/` folders are the
working areas of the OS. The skill bundles its own copies of the starter content so it is
self-contained.

---

## Quickstart

1. **Clone** this repo.
2. **Copy** `.env.example` to `.env` and fill in your n8n connection details.
   `.env` is gitignored — it never gets committed.
3. **Open with Claude Code.** Tell it what automation you want (see
   `.claude/skills/n8n-automation-builder/examples/sample-automation-request.md` for the format).
4. Claude builds the workflow JSON, **validates** it, and helps you **test** it with sample data.
5. **You approve.** Nothing publishes to n8n without explicit human approval.
6. Claude **publishes** to n8n and commits the **snapshot** into `workflows/`.

---

## Status legend

Every workflow carries one status:

| Status | Meaning |
| --- | --- |
| `idea` | Captured, not started |
| `building` | Being built |
| `testing` | Built, under test |
| `live` | Running in production |
| `paused` | Temporarily disabled |
| `archived` | Retired, kept for reference |
| `blocked` | Stuck on a dependency/decision |

---

## Naming conventions

- **Workflow name:** `[Client/System] | [Event] → [Result] | [Status]`
  e.g. `Acme | New Stripe Charge → Slack Alert | live`
- **Node name:** `01 | Action Name`
  e.g. `01 | Receive Webhook`, `02 | Build Payload`, `03 | Post to Slack`

See `.claude/skills/n8n-automation-builder/references/naming-policy.md` for the full rules.

---

## Core rules

- **Default to free + open.** Native n8n nodes → free APIs → open-source tools → paid (last resort).
- **Human approval before publishing.** Always.
- **No real secrets in Git.** Use n8n's credential store and a local `.env`. Only `.env.example`
  is committed.

These rules live in `CLAUDE.md` and the policy files under
`.claude/skills/n8n-automation-builder/references/`.
