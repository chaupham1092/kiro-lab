# Implementation Plan: Kiro Lab (kiro-learning-skeleton)

## Overview

Phase A (tasks 1 to 5) is the next workflow step: build the minimum engine slice and exactly one sample lesson, `02-steering-house-rules`, then write `REVIEW.md` for the owner's approval. Phase B (tasks 6 to 11) starts only after approval and covers the rest of the 6-day plan. Each Phase B group should get its own spec under `.kiro/specs/` (`lab-engine`, `academy-pack`, `casebook-pack`, `persistence-tools`) so spec-driven usage is real and visible.

Rules for the builder: write only inside the repository folders named below; never write under `~/.kiro`; use throwaway folders under `%TEMP%\kiro-lab-<topic>` for experiments and delete them; tests use a fake Kiro home under the OS temp folder. The repository exists on branch `build/engine`; do not push or make it public, and do not deploy.

## Tasks

- [x] 1. Repository scaffolding
  - [x] 1.1 Create root `package.json` (`"type": "module"`, script `test` = `node --test "skeleton/test/*.test.mjs"`, no dependencies), `.gitignore` (ignore `.lab/`, `node_modules/`, `.env`; never list `.kiro`), `.gitattributes` (`* text=auto eol=lf`, `*.mjs text eol=lf`), and an MIT `LICENSE`
    - There is no `npm install` step and no dependency. No global installs.
    - _Requirements: 5.7, 9.1, 15.1_
  - [x] 1.2 Create `skeleton/` and `apps/academy/` with `package.json` (script `lab` = `node ../../skeleton/bin/lab.mjs`), `pack.json` (units 00 to 05, only `02-steering-house-rules` has status `built`), and a short `README.md`
    - _Requirements: 10.1, 10.2, 10.4, 10.5_

- [x] 2. Engine slice
  - [x] 2.1 Implement `fsguard.mjs` (`resolveInside`, `safeRemove`, marker handling) and `kirohome.mjs` (`resolveKiroHome`, read-only listing and classification)
    - _Requirements: 5.1, 5.3, 6.1, 6.8, 6.9_
  - [x] 2.2 Write property tests for Property 1 (path containment) and Property 7 (Kiro home rule), tagged with property id and requirement
    - **Property 1: Path containment**
    - **Property 7: Kiro home acceptance rule**
    - **Validates: Requirements 5.1, 5.3, 6.8, 7.1**
  - [x] 2.3 Implement `frontmatter.mjs` and `schema.mjs` (validators for `pack.json`, `lesson.json`, check objects, with field-path error messages)
    - _Requirements: 3.6, 4.1, 9.4_
  - [x] 2.4 Write the property test for Property 3 (front matter round trip and byte-zero rule)
    - **Property 3: Front matter round trip and byte-zero rule**
    - **Validates: Requirements 3.1, 11.2**
  - [x] 2.5 Implement `checks.mjs` with the sample-slice types `file-exists`, `file-absent`, `file-matches` (with `negate`), `front-matter`, `global-absent`, `snapshot-clean`, and the report format with verified and attested counts
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.7_
  - [x] 2.6 Write the property test for Property 5 (check purity and determinism)
    - **Property 5: Check purity and determinism**
    - **Validates: Requirements 3.1, 3.5**
  - [x] 2.7 Implement `snapshot.mjs` (`take`, `diff`, `restore` with dry run, one path per run via `--only`, allowlist, link refusal) and the `peek` command
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_
  - [x] 2.8 Write property tests for Property 4 (diff and restore) and Property 9 (read-only commands leave Kiro home unchanged) against a fake Kiro home
    - **Property 4: Diff and restore on a fake Kiro home**
    - **Property 9: Read-only commands leave Kiro home unchanged**
    - **Validates: Requirements 6.1, 6.3, 6.5, 6.7, 6.9, 3.5**
  - [x] 2.9 Implement `render.mjs`, `ui.mjs` (Pip lines, `NO_COLOR`), `pack.mjs`, and the commands `doctor`, `list`, `start`, `check` (with `--clean` and `--json`), `clean`, with exit codes 0 to 4 as in the design
    - _Requirements: 2.1, 2.5, 3.4, 4.2, 5.2, 5.6, 14.1, 14.2_
  - [x] 2.10 Write the property test for Property 2 (clean removes only the workspace, idempotent)
    - **Property 2: Clean removes only the workspace and is idempotent**
    - **Validates: Requirements 5.2, 5.4**
  - [x] 2.11 Implement the minimal `lint.mjs` (section order per unit type, scope tags, ledger fields, KB refs exist, label rules, UNCERTAIN consistency, provenance patterns) and write property tests for Property 6 (section order) and Property 8 (provenance)
    - **Property 6: Section order validator**
    - **Property 8: Provenance lint**
    - **Validates: Requirements 1.1, 1.2, 1.3, 4.1, 4.4, 4.6, 8.1, 8.2, 8.3**
  - [x] 2.12 Implement `testpack.mjs` (`lab test-pack`: start, solution overlay, check, starter-fails-expected, clean, fake-home hash equality) and write the test for Property 10
    - **Property 10: Undo is complete for every unit**
    - **Validates: Requirements 5.5, 5.6, 11.2**

- [x] 3. Templates shipped into every lab workspace
  - [x] 3.1 Write `skeleton/template/workspace-base/.kiro/agents/tutor.md` (read-only tools, hints before answers, reads `LESSON.md`, no provenance text) and make `lab start` copy it
    - _Requirements: 12.1, 12.2, 12.3, 12.4_
  - [x] 3.2 Write `skeleton/hooks/guard-global-kiro.mjs`, the template `lab-guard.json` (v1 format, `PreToolUse`, matcher regex from the design), and a script-contract test (stdin JSON in, exit code 2 or 0 out) covering real-home paths, `~/.kiro`, `%USERPROFILE%`, project paths, and a sandbox `KIRO_HOME`
    - _Requirements: 13.2, 4.3_
  - [x] 3.3 Run the hook smoke test in a Kiro IDE window if one is available to the builder: a log-writing hook must fire after an agent file save; record result, Kiro version and shell in `.kiro/reference/build-log.md`. If no IDE window is available, record "not run" in `REVIEW.md` and leave the hook labelled unconfirmed
    - _Requirements: 13.3_

- [x] 4. Sample lesson `02-steering-house-rules`
  - [x] 4.1 Write `lesson.json` exactly as specified in the design (scope P, exercises with G-read tag for `peek`, checks s1 to s11, ledger `gw-trust` and `gw-chat`, KB refs with labels, `uncertainDeps` X2, X13 and agents-perms 9, `mkdirs`)
    - _Requirements: 3.2, 4.1, 4.4, 4.6, 8.1, 8.2, 11.1, 11.4_
  - [x] 4.2 Write `lesson.md` with the eight sections in order, plain-language textbook text derived only from the named KB sections, a full worked example, steps 0 to 8, three reflection questions with hidden answers, scope banner source text, and Sources with KB files and docs URLs; no provenance text; no UNCERTAIN fact stated as fact
    - _Requirements: 1.1, 1.4, 1.5, 1.6, 1.7, 2.3, 2.4, 4.8, 8.1, 8.2, 8.5, 11.3_
  - [x] 4.3 Create `starter/guestbook.md`, `starter/evidence/README.txt`, and `solution/` files with the exact contents specified in the design
    - _Requirements: 11.2_
  - [x] 4.4 Run `lab lint`, `lab test-pack` and an end-to-end script (start, solution, check exits 0, clean, `check --clean`) against the sample; fix findings
    - _Requirements: 5.5, 11.1, 11.2_

- [x] 5. Review package for the owner
  - [x] 5.1 Write `.kiro/specs/kiro-learning-skeleton/REVIEW.md`: what was built, how to run it in two commands, the verified-versus-assumed table for the sample, test results, hook smoke-test result, open decisions for the owner (R3 workspace location, repo name, live URL choice, sandbox verdict), and the list of UNCERTAIN items relied upon
    - _Requirements: 11.5_
  - [x] 5.2 Append a build-log entry for the spec, the sample lesson and any surprises
    - _Requirements: 13.5_
  - [x] 5.3 Checkpoint: stop and wait for the owner's approval before Phase B. Ensure all tests pass and ask the user if questions arise.

- [x] 6. Kiro assets in `.kiro/` (Phase B, after approval)
  - [x] 6.1 Add steering files: `tech.md`, `structure.md`, `persistence.md` (always, short), `lesson-authoring.md` (fileMatch on unit folders)
    - _Requirements: 13.1_
  - [x] 6.2 Add `.kiro/hooks/lint-unit.json` (PostFileSave on unit files) and `guard-global-kiro.json`; verify each fires or record that it does not
    - _Requirements: 13.2, 13.3_
  - [x] 6.3 Add custom agents `lesson-author` (with `permissions` limiting writes to `apps/` and denying Kiro home) and `lesson-reviewer` (read-only subagent)
    - _Requirements: 13.1_
  - [x] 6.4 Add saved prompts `new-unit.md` and `review-unit.md`
    - _Requirements: 13.1_

- [x] 7. Engine completion (Phase B, spec `lab-engine`)
  - [x] 7.1 Add check types `json-valid`, `json-equals`, `hook-schema`, `tasks-format`
    - _Requirements: 3.6, 9.4_
  - [x] 7.2 Implement `lab sandbox` and `--teardown`, with tests for folder creation, marker-guarded teardown, and the printed commands for PowerShell and POSIX
    - _Requirements: 7.1, 7.2, 7.3, 4.5_
  - [x] 7.3 Implement `lab new-pack`, `skeleton/template/pack/`, and `docs/EXTENDING.md`; test that a scaffolded pack passes `lint` and `test-pack`
    - _Requirements: 9.2, 9.3, 9.5_
  - [x] 7.4 Finish `lint` (25-word overlap warning, planned-unit rules, `requiresSandbox` rule) and write `docs/PERSISTENCE.md` and `docs/FORMATS.md`
    - _Requirements: 4.4, 7.4, 8.4_

- [x] 8. Academy lessons (Phase B, spec `academy-pack`)
  - [x] 8.1 `00-first-run-and-footprint`
    - _Requirements: 1.1, 4.8, 10.4_
  - [x] 8.2 `01-chat-review-undo`
    - _Requirements: 1.1, 4.8, 10.4_
  - [x] 8.3 `03-specs-idea-to-tasks`
    - _Requirements: 1.1, 10.4_
  - [x] 8.4 `04-hooks-react-to-events` (content depends on the smoke-test result in 3.3 or 6.2)
    - _Requirements: 1.1, 10.4, 13.3_
  - [x] 8.5 `05-leave-no-trace` with the sandbox exercise
    - _Requirements: 4.3, 4.8, 7.4, 10.4_

- [ ] 9. Casebook (Phase B, spec `casebook-pack`)
  - [ ] 9.1 Write the `casebook-pack` spec in Kiro (Requirements-First) and run its tasks
    - _Requirements: 10.1, 10.2, 13.1_
  - [x] 9.2 Build `apps/casebook/` with cases `01-the-deaf-hook`, `02-the-silent-rule`, `03-the-spec-that-wont-start` and planned cases 04 to 07
    - _Requirements: 10.2, 10.4, 10.5_
  - [x] 9.3 Verify the commit that adds `apps/casebook/` changes nothing under `skeleton/src/`
    - _Requirements: 10.3_

- [ ] 10. Polish and verification (Phase B)
  - [x] 10.1 Clean-clone test: follow `EXTENDING.md` to create a third pack in under ten minutes; fix the docs
    - _Requirements: 9.5_
  - [ ] 10.2 Measure prompts and credits per lesson; add a credit note only with measured numbers
    - _Requirements: 2.2, 6.5_
  - [ ]* 10.3 If the owner installs Kiro CLI, run the CLI steps of the lessons and remove the "not yet run" label with the CLI version
    - _Requirements: 2.3_
  - [x]* 10.4 Implement the static site generator (`npm run build-site`, `skeleton/tools/build-site.mjs`, output `docs/`; see `skeleton/docs/SITE.md`). Publishing GitHub Pages stays with the owner after the repository is public
    - _Requirements: 15.3_

- [ ] 11. Submission (Phase B)
  - [x] 11.1 Root `README.md` (both apps, run steps, Kiro features used) and `KIRO_USAGE.md` (only what exists as files or build-log results)
    - _Requirements: 13.5, 15.1_
  - [ ] 11.2 Record and publish the demo video under three minutes following the outline
    - _Requirements: 15.4_
  - [x] 11.3 Devpost text, write-up, blog post and social post
    - _Requirements: 15.1, 15.3_
  - [x] 11.4 Secrets scan, `git check-ignore -v .kiro` prints nothing, history starts on or after Oct 30, license shown in About
    - _Requirements: 15.1, 15.2_

- [ ] 12. Web simulator, phase 1: engine plus Academy lesson 02 (requirements 16 to 23)
  - [x] 12.1 Add requirements 16 to 23, the web design section, these tasks, the steering updates and a build-log entry
    - _Requirements: 16.1, 21.1_
  - [x] 12.2 `skeleton/web/` modules `vfs`, `progress`, `frontmatter`, `validators`, `checks`, `pack`, `chat` with unit tests and seeded property tests
    - _Requirements: 19.1, 20.1, 20.2, 20.3, 21.3, 22.1, 22.2, 22.3_
  - [x] 12.3 `sim.json` and web `lesson.md` for `02-steering-house-rules`
    - _Requirements: 17.1, 17.2, 17.3, 20.4_
  - [x] 12.4 Practice window UI, site builder changes (`{{practice}}`, app discovery, copy of the engine to `docs/sim`), home page and builders page
    - _Requirements: 16.2, 16.3, 18.1, 18.2, 18.3, 21.2, 23.1, 23.2_
  - [x] 12.5 Browser run against a local static server: wrong attempt shows a hint, correct attempt passes, Reset works, keyboard focus
    - _Requirements: 19.2, 19.3, 22.2_
- [ ] 13. Web simulator, phase 2: port Academy 00, 01, 03, 04, 05 and Casebook 01 to 03, then README, `KIRO_USAGE.md` and submission drafts
  - [ ] 13.1 Port the six remaining units
    - _Requirements: 16.1, 23.1_
  - [ ] 13.2 Update README, `KIRO_USAGE.md` and `submission/*` to the web product
    - _Requirements: 15.1, 15.3_

## Notes

- Tasks 12 and 13 supersede the command-line learner path. Tasks 1 to 11 stay as the record of the command-line tool, which is now a builder tool.

- Property tests (2.2, 2.4, 2.6, 2.8, 2.10, 2.11, 2.12) are required tasks, not optional, so the property-based testing claim is backed by executed tests.
- Tasks marked with `*` are optional and can be skipped without breaking the submission.
- Task 3.3 and any other step that needs a running Kiro window may be impossible for an automated builder; record the gap instead of guessing.
- Task 5.3 checkpoint: the owner's approval (2026-11-27) and the build brief satisfy it; tasks 1 to 5 were built on branch `build/engine`. Task 3.3 ran in Kiro IDE 1.5.49: the `PostFileSave` marker hook fired (see `build-log.md`).
- `.config.kiro` is not hand-written; Kiro creates it when the spec is opened in the IDE.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1", "2.3"] },
    { "id": 2, "tasks": ["2.2", "2.4", "2.5", "2.7"] },
    { "id": 3, "tasks": ["2.6", "2.8", "2.9", "2.11"] },
    { "id": 4, "tasks": ["2.10", "2.12", "3.1", "3.2"] },
    { "id": 5, "tasks": ["3.3", "4.1", "4.3"] },
    { "id": 6, "tasks": ["4.2"] },
    { "id": 7, "tasks": ["4.4"] },
    { "id": 8, "tasks": ["5.1", "5.2"] },
    { "id": 9, "tasks": ["5.3"] },
    { "id": 10, "tasks": ["6.1", "6.2", "6.3", "6.4", "7.1", "7.2", "7.3", "7.4"] },
    { "id": 11, "tasks": ["8.1", "8.2", "8.3", "8.4", "8.5", "9.1"] },
    { "id": 12, "tasks": ["9.2"] },
    { "id": 13, "tasks": ["9.3", "10.1", "10.2", "10.3", "10.4"] },
    { "id": 14, "tasks": ["11.1", "11.2", "11.3", "11.4"] },
    { "id": 15, "tasks": ["12.1"] },
    { "id": 16, "tasks": ["12.2", "12.3"] },
    { "id": 17, "tasks": ["12.4"] },
    { "id": 18, "tasks": ["12.5"] },
    { "id": 19, "tasks": ["13.1"] },
    { "id": 20, "tasks": ["13.2"] }
  ]
}
```
