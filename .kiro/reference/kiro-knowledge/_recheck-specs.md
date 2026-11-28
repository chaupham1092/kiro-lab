# Recheck list: specs topic (05-specs.md)

Kiro IDE 1.5.49, 2026-11-27.

## [UNCERTAIN] items (11)
1. Whether a hand-written `.config.kiro` is honoured (`workflowType`). Kiro normally creates it.
2. When Quick Spec's "skipClarification" variant is used (seen only in bundled prompt code).
3. Name of the setting for "default spec workflow" (docs mention it, no key found in extension package.json).
4. What CLI/Web bugfix specs do with the PBT tasks (docs say bugfix tasks have PBTs; correctness page says PBT is IDE-only).
5. `### Requirement 1` (bundle template, no colon) versus the validator regex `^### Requirement \d+:` (requires colon). Prefer `### Requirement 1: Title`.
6. `## Task Dependency Graph` JSON block is an error if missing in 1.5.49. Not in public docs; older versions may differ.
7. Whether Crew Task Runner treats a Kiro `tasks.md` specially (docs: any markdown file).
8. Exercise A UI outcome (Specs list, CodeLens) taken from docs and bundle; IDE UI not opened to avoid persistent state.
9. "Verify First" workflow (SMT model, `verification.md`): in the bundle, flag-gated, undocumented.
10. No empirical PBT result (no model run). Whether PBT beats unit tests is untested here.
11. GitHub kirodotdev repos and blog not reviewed for specs; changelog showed no spec-specific entries.

## Where the shallow digest (kiro-docs-digest.md) was wrong or incomplete
- EARS: digest shows only "WHEN ... THE System SHALL ...". The IDE uses six patterns (ubiquitous, event, state `WHILE`, unwanted `IF...THEN`, optional `WHERE`, complex) and bugfix uses `WHEN ... THEN the system SHALL`, `SHALL CONTINUE TO`.
- Digest omits `.config.kiro` (JSON: `specId`, `workflowType`, `specType`).
- Digest omits the tasks.md format: `- [ ] N.` / `N.M`, markers `[ ] [x] [-] [~]`, optional `*`, `_Requirements:_` lines, `## Task Dependency Graph` waves JSON.
- Digest says "Run all" runs independent tasks in waves; omits that it runs only incomplete required (non-optional) tasks.
- Digest omits that PBT/Correctness is IDE-only and that Analyze Requirements is IDE+CLI only and feature-specs only (`/spec analyze_requirements`).
- Digest omits Plan mode surface limits (IDE and CLI only, read-only, CLI V3 harness for auto-handoff).
- Digest omits design.md required sections and bugfix.md exact headings; bugfix tasks order (Property 1 exploration test, Property 2 preservation).
- Digest omits `Ctrl+X` spec review keys, `#spec` vs `#spec:<name>`, Web "tasks" being a different concept, and Crew Task Runner being separate from spec tasks.
