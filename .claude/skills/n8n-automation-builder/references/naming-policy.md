# Naming & Status Policy

Consistent names make workflows scannable in n8n and diffable in Git. Follow these exactly.

## Workflow name format

```
[Client/System] | [Event] → [Result] | [Status]
```

- **[Client/System]** — who or what this is for (a client name, an internal system, or `Internal`).
- **[Event]** — the trigger, in plain words (`New Stripe Charge`, `Form Submitted`, `Daily 8am`).
- **[Result]** — what happens (`Slack Alert`, `Create Invoice`, `Sync to Sheet`).
- **[Status]** — one of the allowed statuses (see below).

Use a real arrow `→` between event and result. Use ` | ` (space-pipe-space) as the section
separator.

### Examples
```
Acme | New Stripe Charge → Slack Alert | live
Internal | Daily 8am → Backup Database | testing
Globex | Form Submitted → Create CRM Lead | building
```

## Node name format

```
01 | Action Name
```

- Two-digit, **zero-padded, sequential** number reflecting execution order (`01`, `02`, `03`, …).
- ` | ` separator, then a short verb-first description of what the node does.

### Examples
```
01 | Receive Webhook
02 | Build Payload
03 | Post to Slack
04 | Handle Error
```

## Allowed statuses

Use exactly one of these. Nothing else.

| Status | Meaning |
| --- | --- |
| `idea` | Captured, not started |
| `building` | Being built |
| `testing` | Built, under test |
| `live` | Running in production |
| `paused` | Temporarily disabled |
| `archived` | Retired, kept for reference |
| `blocked` | Stuck on a dependency or decision |

The status is part of the workflow name and is updated as the workflow moves through its life.
The validator (`scripts/validate-workflow-json.js`) enforces both name formats and the status set.
