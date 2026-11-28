# Design Document

## Overview

Small additions to the existing engine. No new dependency. Every disk write goes through `fsguard.mjs`.

## Architecture

```
checks.mjs   runCheck gains four cases (pure, read only)
schema.mjs   CHECK_TYPES gains four names; per-type field rules
sandbox.mjs  prepare(p, env) / teardown(p); pure launch-command builder
scaffold.mjs newPack(dir, opts) copies skeleton/template/pack
cli.mjs      commands `sandbox`, `new-pack`; requiresSandbox gate in `start`
lint.mjs     G-sandbox rule, built-unit parts, planned units skipped
```

## Components and Interfaces

- `runCheck(c, ctx)` returns `{ status, saw }` as before. `json-valid` parses a file; `json-equals` resolves `pointer` (RFC 6901, `~0` and `~1` escapes) and deep-compares to `value`; `hook-schema` validates the v1 shape; `tasks-format` scans lines.
- `prepareSandbox(p, env)` returns `{ dir, kiroHome, ideUser, ideExt, commands }` or throws a `LabError` with code 2. `teardownSandbox(p)` returns true when removed.
- `newPack(target, { kb })` returns the list of files written.

## Data Models

Check fields added: `pointer` and `value` (`json-equals`). Lesson field `requiresSandbox` (boolean, already in the parent design). Sandbox marker: `.lab/sandbox/.lab-sandbox`.

## Correctness Properties

### Property 1: Check purity for all types

For any workspace contents and any check of any type, running the check twice returns equal results and leaves the workspace and fake Kiro home hash-identical.

**Validates: Requirements 1.5**

### Property 2: Scaffold passes its own gates

For any valid pack name, a scaffolded pack passes `lint` and `test-pack`.

**Validates: Requirements 3.1, 3.3**

## Error Handling

Bad pointer or invalid JSON gives `fail` with a plain `saw` line. A sandbox that would sit in or above the real home exits 2. Teardown without the marker exits 4.

## Testing Strategy

`node --test` files `checks.test.mjs`, `sandbox.test.mjs`, `scaffold.test.mjs`, `lint.test.mjs`. Property tests are seeded loops. Kiro itself is never launched. Sandbox behavior inside Kiro stays unverified (PM1 to PM6).
