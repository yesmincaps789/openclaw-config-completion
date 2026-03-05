import fs from "node:fs";
import path from "node:path";
import { buildOpenClawSchema } from "./lib/build-schema.mjs";

function toPrettyJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

const { toolRoot, schema } = buildOpenClawSchema();
const schemaPath = path.join(toolRoot, "schemas", "openclaw.schema.json");

if (!fs.existsSync(schemaPath)) {
  console.error(`Missing schema file: ${schemaPath}`);
  process.exit(1);
}

const expected = toPrettyJson(schema);
const current = fs.readFileSync(schemaPath, "utf8");

if (current !== expected) {
  console.error("openclaw.schema.json is stale. Run: npm run generate:schema");
  process.exit(1);
}

console.log("openclaw.schema.json is up to date.");
