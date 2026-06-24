# Error Handling Policy

Every workflow must handle failure on purpose. An automation that fails silently is worse than no
automation. Build error handling in from the start — not as an afterthought.

## Minimum bar for every workflow

1. **A failure is visible.** When something breaks, a human finds out (Slack/email/log) with enough
   context to act: which workflow, which node, the error, and the input that caused it.
2. **External calls retry.** Any node that talks to an external service uses retries with backoff
   (n8n's built-in "Retry On Fail" with a sensible count + wait), so transient blips self-heal.
3. **Safe defaults.** On unrecoverable failure, fail closed — don't send partial/garbage data
   downstream or take an irreversible action on bad input.

## Recommended patterns

- **Error Workflow / Error Trigger.** Attach an error workflow (or use the Error Trigger node) so
  every failure routes to one place that notifies and logs. Name the node `NN | Handle Error`.
- **Validate inputs early.** Use an `IF` / filter node right after the trigger to reject malformed
  payloads before they reach action nodes.
- **Idempotency.** For actions that could run twice (retries, duplicate webhooks), guard against
  double-processing (dedupe key, check-before-create).
- **Timeouts.** Set reasonable timeouts on HTTP Request nodes so a hung call doesn't stall the run.
- **Clear logging.** Log the workflow name, node name, and a short error message — never log secrets.

## Pre-publish error-handling check

- [ ] External calls have retry + backoff configured.
- [ ] There is an error path that notifies a human.
- [ ] Inputs are validated before action nodes run.
- [ ] On failure, the workflow fails safely (no partial/irreversible side effects).
- [ ] No secrets or PII are written to logs.
