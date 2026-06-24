#!/usr/bin/env node
/**
 * validate-workflow-json.js
 *
 * Validates an n8n workflow JSON file against Automation OS conventions.
 * No dependencies — plain Node.js (>= 18).
 *
 * Checks:
 *   1. File is valid JSON.
 *   2. Required keys present: name, nodes (array), connections (object).
 *   3. Workflow name matches: [Client/System] | [Event] → [Result] | [Status]
 *   4. Status (last name segment) is one of the allowed statuses.
 *   5. Every node name matches: NN | Action Name  (e.g. "01 | Receive Webhook")
 *
 * Usage:
 *   node validate-workflow-json.js <path-to-workflow.json>
 *
 * Exit codes: 0 = valid, 1 = invalid, 2 = usage/IO error.
 *
 * Exported as a module too: require('./validate-workflow-json').validate(obj) -> { ok, errors }
 */

const fs = require("fs");

const ALLOWED_STATUSES = [
  "idea",
  "building",
  "testing",
  "live",
  "paused",
  "archived",
  "blocked",
];

// [Client/System] | [Event] → [Result] | [Status]
// 3 sections separated by " | "; section 2 contains an arrow "→".
const WORKFLOW_NAME_RE = /^.+ \| .+→.+ \| (\S+)$/;

// NN | Action Name  (two+ digit zero-padded number, then " | ", then text)
const NODE_NAME_RE = /^\d{2,} \| .+$/;

function validate(wf) {
  const errors = [];

  if (wf === null || typeof wf !== "object" || Array.isArray(wf)) {
    return { ok: false, errors: ["Workflow must be a JSON object."] };
  }

  // 2. Required keys
  if (typeof wf.name !== "string" || wf.name.trim() === "") {
    errors.push('Missing or empty "name" (string).');
  }
  if (!Array.isArray(wf.nodes)) {
    errors.push('Missing "nodes" (array).');
  }
  if (
    wf.connections === undefined ||
    wf.connections === null ||
    typeof wf.connections !== "object" ||
    Array.isArray(wf.connections)
  ) {
    errors.push('Missing "connections" (object).');
  }

  // 3 & 4. Workflow name format + status
  if (typeof wf.name === "string") {
    const m = wf.name.match(WORKFLOW_NAME_RE);
    if (!m) {
      errors.push(
        `Workflow name does not match "[Client/System] | [Event] → [Result] | [Status]": ${JSON.stringify(
          wf.name
        )}`
      );
    } else {
      const status = m[1];
      if (!ALLOWED_STATUSES.includes(status)) {
        errors.push(
          `Status "${status}" is not allowed. Use one of: ${ALLOWED_STATUSES.join(
            ", "
          )}.`
        );
      }
    }
  }

  // 5. Node name format
  if (Array.isArray(wf.nodes)) {
    if (wf.nodes.length === 0) {
      errors.push("Workflow has no nodes.");
    }
    wf.nodes.forEach((node, i) => {
      const nm = node && node.name;
      if (typeof nm !== "string" || !NODE_NAME_RE.test(nm)) {
        errors.push(
          `Node #${i} name does not match "NN | Action Name": ${JSON.stringify(
            nm
          )}`
        );
      }
    });
  }

  return { ok: errors.length === 0, errors };
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node validate-workflow-json.js <path-to-workflow.json>");
    process.exit(2);
  }

  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    console.error(`Cannot read file: ${file}\n  ${err.message}`);
    process.exit(2);
  }

  let wf;
  try {
    wf = JSON.parse(raw);
  } catch (err) {
    console.error(`Invalid JSON in ${file}:\n  ${err.message}`);
    process.exit(1);
  }

  const { ok, errors } = validate(wf);
  if (ok) {
    console.log(`✓ Valid: ${file}`);
    console.log(`  name: ${wf.name}`);
    console.log(`  nodes: ${wf.nodes.length}`);
    process.exit(0);
  }

  console.error(`✗ Invalid: ${file}`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

if (require.main === module) {
  main();
}

module.exports = { validate, ALLOWED_STATUSES };
