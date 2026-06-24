#!/usr/bin/env node
/**
 * publish-workflow.js
 *
 * Publish a workflow JSON to n8n via the REST API — but ONLY with explicit human approval.
 * No dependencies — plain Node.js (>= 18, uses built-in fetch).
 *
 * Safety model:
 *   - Validates the workflow first (same rules as validate-workflow-json.js).
 *   - REFUSES to publish unless --approve is passed. This is the human-approval gate.
 *   - Reads connection config from the environment (load your local .env first); never hardcodes
 *     secrets. Fails clearly if config is missing rather than sending anything.
 *
 * Config (from environment / .env):
 *   N8N_API_URL   e.g. https://n8n.example.com/api/v1
 *   N8N_API_KEY   your n8n API key
 *
 * Usage:
 *   node publish-workflow.js <path-to-workflow.json> --approve
 *   node publish-workflow.js <path-to-workflow.json> --approve --id <existing-workflow-id>   # update
 *
 * Exit codes: 0 = published, 1 = validation/approval/API error, 2 = usage/IO/config error.
 */

const fs = require("fs");
const path = require("path");
const { validate } = require("./validate-workflow-json");

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--approve") {
      args.approve = true;
    } else if (a === "--id") {
      args.id = argv[++i];
    } else if (a.startsWith("--")) {
      args[a.slice(2)] = true;
    } else {
      args._.push(a);
    }
  }
  return args;
}

// n8n's create endpoint only accepts a subset of fields. Strip read-only/extra keys.
function toApiPayload(wf) {
  return {
    name: wf.name,
    nodes: wf.nodes,
    connections: wf.connections,
    settings: wf.settings || { executionOrder: "v1" },
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const file = args._[0];

  if (!file) {
    console.error(
      "Usage: node publish-workflow.js <path-to-workflow.json> --approve [--id <existing-id>]"
    );
    process.exit(2);
  }

  // Load + parse
  let wf;
  try {
    wf = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    console.error(`Cannot read/parse ${file}:\n  ${err.message}`);
    process.exit(2);
  }

  // Validate first — never publish something that fails conventions.
  const { ok, errors } = validate(wf);
  if (!ok) {
    console.error(`✗ Validation failed for ${file} — not publishing:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`✓ Validation passed: ${wf.name}`);

  // THE APPROVAL GATE.
  if (!args.approve) {
    console.error("");
    console.error("⛔ Human approval required. Nothing was published.");
    console.error("   Review the summary below, then re-run with --approve to publish.");
    console.error("");
    console.error(`   Workflow: ${wf.name}`);
    console.error(`   Nodes:    ${wf.nodes.map((n) => n.name).join(", ")}`);
    console.error(`   Target:   ${process.env.N8N_API_URL || "(N8N_API_URL not set)"}`);
    console.error(`   Action:   ${args.id ? `UPDATE id ${args.id}` : "CREATE new workflow"}`);
    process.exit(1);
  }

  // Config — fail clearly, never send partial creds.
  const apiUrl = process.env.N8N_API_URL;
  const apiKey = process.env.N8N_API_KEY;
  if (!apiUrl || !apiKey) {
    console.error(
      "Missing config. Set N8N_API_URL and N8N_API_KEY in your environment (.env)."
    );
    console.error("See .env.example. Nothing was published.");
    process.exit(2);
  }

  const base = apiUrl.replace(/\/+$/, "");
  const isUpdate = Boolean(args.id);
  const endpoint = isUpdate ? `${base}/workflows/${args.id}` : `${base}/workflows`;
  const method = isUpdate ? "PUT" : "POST";

  console.log(`→ ${method} ${endpoint}`);

  let res;
  try {
    res = await fetch(endpoint, {
      method,
      headers: {
        "X-N8N-API-KEY": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(toApiPayload(wf)),
    });
  } catch (err) {
    console.error(`Network error talking to n8n:\n  ${err.message}`);
    process.exit(1);
  }

  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }

  if (!res.ok) {
    console.error(`✗ n8n API error (HTTP ${res.status}):`);
    console.error(typeof body === "string" ? body : JSON.stringify(body, null, 2));
    process.exit(1);
  }

  const id = (body && (body.id || (body.data && body.data.id))) || args.id || "(unknown)";
  console.log(`✓ Published. Workflow id: ${id}`);
  console.log(
    "Reminder: commit the JSON snapshot into workflows/ and update the status in the name if it changed."
  );
  console.log(`  Snapshot path suggestion: workflows/${path.basename(file)}`);
  process.exit(0);
}

if (require.main === module) {
  main();
}
