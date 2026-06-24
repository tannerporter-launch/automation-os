# Template: Basic Webhook → Action

The simplest useful shape: something calls a webhook, you normalize the payload, then you perform
one action. Use it as the starting point for most "when X happens, do Y" automations.

## Flow

```
01 | Receive Webhook   →   02 | Build Payload   →   03 | Perform Action
   (Webhook trigger)        (Set / Edit Fields)       (HTTP Request)
```

- **01 | Receive Webhook** — POST trigger. Set a unique `path` (and `webhookId`).
- **02 | Build Payload** — pull the fields you need off `$json.body` into a clean shape.
- **03 | Perform Action** — the actual work. Here it's an HTTP Request with a timeout and
  retry-on-fail; swap it for a native node (Slack, Gmail, etc.) when one fits — see the
  tool-selection policy (native → free API → open-source → paid).

## How to use it

1. **Copy** the template into a new workflow, or scaffold one:
   ```
   node .claude/skills/n8n-automation-builder/scripts/create-workflow.js \
     --name "Acme | Form Submitted → Slack Alert" --status building --slug acme-form-to-slack
   ```
   (writes a new file into `workflows/`.)
2. **Rename** the workflow per the naming policy: `[Client/System] | [Event] → [Result] | [Status]`.
3. **Set the webhook path** (`path` + `webhookId`) to something unique.
4. **Customize node 02** to extract the fields you actually need.
5. **Replace node 03** with the real action and **reference credentials by name** (never inline a
   secret). Keep the timeout + retry settings.
6. **Add an error path** per the error-handling policy (e.g. `04 | Handle Error`).
7. **Validate**:
   ```
   node .claude/skills/n8n-automation-builder/scripts/validate-workflow-json.js <your-workflow.json>
   ```
8. **Test** with a sample payload from `test-data/`, then get approval and publish.

## Required env / credentials

- The template uses no credentials by default. If your action node needs one (Slack token, API
  key), create it in the **n8n credential store** and reference it **by name** — see
  `references/credential-policy.md`.
- Publishing uses `N8N_API_URL` and `N8N_API_KEY` from your local `.env` (see `.env.example`).

## Test it

Send a sample POST to the webhook URL (`$N8N_WEBHOOK_BASE_URL/<path>`) using a payload like
`test-data/sample-webhook-payload.json` and confirm node 03 fires.
