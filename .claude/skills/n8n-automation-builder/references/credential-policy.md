# Credential & Secrets Policy

**Secrets never enter this Git repo. Ever.** That means no API keys, tokens, passwords,
connection strings, or PII in any committed file — including workflow JSON snapshots.

## Where secrets live

- **n8n credential store** — the real home for service credentials (API keys, OAuth tokens, DB
  passwords). Create them in n8n's UI/credentials API and let n8n inject them at runtime.
- **Local `.env`** — for connecting the scripts in this repo to n8n (e.g. `N8N_API_KEY`). `.env` is
  gitignored and never committed.
- **`.env.example`** — the only env file in Git. Placeholders only, no real values.

## Rules

1. **Reference credentials by name/ID, not by value.** In workflow JSON, a node points at a stored
   credential — it must not contain the secret itself.
2. **No secrets in workflow snapshots.** Before committing a workflow to `workflows/`, confirm it
   carries only credential references, never inline secret values.
3. **No secrets in scripts.** Scripts read config from `process.env`. Never hardcode.
4. **Only `.env.example` is committed.** Real config goes in `.env` (gitignored).
5. **No PII in `test-data/`.** Use fake/sample data for testing.

## Before every commit — quick check

- [ ] No API keys, tokens, or passwords in any file.
- [ ] Workflow JSON references credentials by name/ID only.
- [ ] `.env` is not staged (only `.env.example`).
- [ ] `test-data/` contains fake data only.

If you ever discover a real secret was committed, treat it as compromised: rotate it immediately
and scrub it from history.
