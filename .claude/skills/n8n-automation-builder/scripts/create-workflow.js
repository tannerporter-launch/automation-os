#!/usr/bin/env node
/**
 * create-workflow.js
 *
 * Scaffold a new workflow JSON from the basic-webhook-to-action template into the repo's
 * top-level workflows/ folder, with the name and status filled in, then validate it.
 * No dependencies — plain Node.js (>= 18).
 *
 * Usage:
 *   node create-workflow.js --name "Acme | Form Submitted → Slack Alert" \
 *                           --status building \
 *                           --slug acme-form-to-slack
 *
 * Notes:
 *   --name should be the first three sections WITHOUT the trailing status; the status is appended
 *           from --status to produce "[Client] | [Event] → [Result] | [Status]".
 *   --status defaults to "building".
 *   --slug  defaults to a slugified version of --name. Output: workflows/<slug>.workflow.json
 *
 * Exit codes: 0 = created & valid, 1 = validation failed, 2 = usage/IO error.
 */

const fs = require("fs");
const path = require("path");
const { validate, ALLOWED_STATUSES } = require("./validate-workflow-json");

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const TEMPLATE = path.join(
  __dirname,
  "..",
  "templates",
  "basic-webhook-to-action",
  "template.workflow.json"
);
const OUT_DIR = path.join(REPO_ROOT, "workflows");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[|→]/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.name || typeof args.name !== "string") {
    console.error(
      'Usage: node create-workflow.js --name "Client | Event → Result" [--status building] [--slug my-workflow]'
    );
    process.exit(2);
  }

  const status = typeof args.status === "string" ? args.status : "building";
  if (!ALLOWED_STATUSES.includes(status)) {
    console.error(
      `Invalid --status "${status}". Use one of: ${ALLOWED_STATUSES.join(", ")}.`
    );
    process.exit(2);
  }

  const baseName = args.name.replace(/\s*\|\s*$/, "").trim();
  const fullName = `${baseName} | ${status}`;
  const slug = typeof args.slug === "string" ? args.slug : slugify(baseName);

  // Load template
  let wf;
  try {
    wf = JSON.parse(fs.readFileSync(TEMPLATE, "utf8"));
  } catch (err) {
    console.error(`Cannot read template at ${TEMPLATE}\n  ${err.message}`);
    process.exit(2);
  }

  wf.name = fullName;

  // Validate before writing
  const { ok, errors } = validate(wf);
  if (!ok) {
    console.error("✗ Generated workflow failed validation:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  // Ensure output dir + don't clobber
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outPath = path.join(OUT_DIR, `${slug}.workflow.json`);
  if (fs.existsSync(outPath)) {
    console.error(
      `Refusing to overwrite existing file: ${outPath}\n  Pick a different --slug.`
    );
    process.exit(2);
  }

  fs.writeFileSync(outPath, JSON.stringify(wf, null, 2) + "\n", "utf8");

  console.log(`✓ Created ${path.relative(REPO_ROOT, outPath)}`);
  console.log(`  name: ${fullName}`);
  console.log("Next: customize nodes, add error handling, validate, test, then publish (with approval).");
  process.exit(0);
}

if (require.main === module) {
  main();
}
