import fs from "node:fs";
import path from "node:path";
import { buildOpenClawSchema } from "./lib/build-schema.mjs";

function toPrettyJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

const { toolRoot, schema, metadata } = buildOpenClawSchema();
const schemaPath = path.join(toolRoot, "schemas", "openclaw.schema.json");

fs.mkdirSync(path.dirname(schemaPath), { recursive: true });
fs.writeFileSync(schemaPath, toPrettyJson(schema));

console.log(
  JSON.stringify(
    {
      schemaPath,
      ...metadata,
    },
    null,
    2,
  ),
);
