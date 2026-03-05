# OpenClaw Config Schema

[简体中文](./README.zh-CN.md)

This package provides a generated JSON Schema and maintenance scripts for `openclaw.json`.

## Features

- Generates schema directly from OpenClaw source-of-truth config definitions.
- Includes channel and plugin config schema overlays.
- Supports consistency checks to detect stale generated schema files.
- Can be used by any editor or validator that supports JSON Schema.

## How It Works

The generated schema is stored at `schemas/openclaw.schema.json`.

Schema source of truth:

- `src/config/zod-schema.ts`
- `src/config/schema.ts`
- plugin/channel schemas loaded from OpenClaw plugin registry

## Regenerate Schema

From repo root:

```bash
node tools/openclaw-config-schema/scripts/generate-schema.mjs
```

Or from tool directory:

```bash
npm run generate:schema
```

## Check Schema Freshness

```bash
npm run check:schema
```

## Output

- `schemas/openclaw.schema.json`
