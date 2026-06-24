# Sample Automation Request

Use this format when asking Claude Code to build an automation. The clearer the request, the less
back-and-forth. Copy the template at the bottom and fill it in.

---

## Example (filled in)

**Client/System:** Acme

**Trigger (Event):** A new form is submitted on the Acme contact page (sends a POST webhook).

**Inputs:** `name`, `email`, `message` in the webhook body.

**Desired result (Result):** Post a formatted alert to the `#leads` Slack channel and reply to the
submitter with a confirmation email.

**Systems involved:**
- Inbound: Webhook (native n8n node)
- Slack (native n8n node, credential by name: `acme-slack`)
- Email (native SMTP/Gmail node, credential by name: `acme-smtp`)

**Constraints / notes:** Free + native only. Must not double-send if the webhook fires twice.

**Status:** `building`

**Acceptance:** A test submission posts to `#leads` within a few seconds and the submitter gets a
confirmation email. A malformed payload is rejected and logged, not forwarded.

---

## Template (copy this)

```
Client/System:
Trigger (Event):
Inputs:
Desired result (Result):
Systems involved:
Constraints / notes:
Status:            # idea | building | testing | live | paused | archived | blocked
Acceptance:
```

Once filled in, Claude will name it `[Client/System] | [Event] → [Result] | [Status]`, choose
tools (native → free → open-source → paid), build and validate the workflow, test it, and ask for
your approval before publishing.
