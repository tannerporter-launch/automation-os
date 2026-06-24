# Tool Selection Policy

Default to the cheapest, most open option that does the job. Only move down the list when the
option above genuinely can't meet the requirement.

## Decision order (top to bottom)

1. **Native n8n nodes** — first choice, always. They're built in, well-supported, and need no extra
   accounts. Check for a dedicated node (Slack, Gmail, Postgres, HTTP Request, Set, IF, Merge,
   Code, Schedule, Webhook, etc.) before anything else.
2. **Free APIs** — if no native node fits, use a free/no-cost API via the **HTTP Request** node.
   Prefer APIs with a genuinely free tier sufficient for the workload.
3. **Open-source tools** — self-hostable or OSS services (e.g. a local script, an OSS library via
   the Code node, a self-hosted service) before any commercial product.
4. **Paid tools** — last resort only. Requires explicit justification and human approval.

## Rules

- **Never** pick a paid tool when a native node or free option does the job.
- The **HTTP Request** node + a free API beats installing/paying for a specialized integration.
- The **Code** node is fine for glue logic, but prefer native nodes for clarity and maintainability.
- If you believe a paid tool is necessary, state: what's needed, why free/open options fall short,
  the cost, and the alternative considered — then get approval.

## Quick reference

| Need | Try first |
| --- | --- |
| Call an external service | Native node → HTTP Request + free API |
| Transform data | Set / Edit Fields, IF, Merge, Code |
| Schedule | Schedule Trigger |
| Receive an event | Webhook |
| Store/lookup data | Native DB node, n8n Data Tables, or a free store |
| Notify | Native Slack/Email/Telegram node |

When in doubt, choose the option that needs the fewest paid accounts and the least lock-in.
