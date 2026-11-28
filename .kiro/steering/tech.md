---
inclusion: always
---
# Tech stack for Kiro Lab
- Runtime: Node 18 or newer, ES modules (`.mjs`). Local machine runs Node 22.
- Zero dependencies, runtime and dev. Do not add a package, a lockfile or a build step.
- Tests: `node --test "skeleton/test/*.test.mjs"` (run with `npm test` at the repo root). Pass a glob, not a bare folder, because a bare folder fails on Node 22.
- Property tests are seeded loops (`seeded` and `rnd` in `skeleton/test/helpers.mjs`). No fast-check.
- Lessons and cases are Markdown plus JSON. No server, no database, no network at run time.
- Every write to disk goes through `skeleton/src/fsguard.mjs`. Nothing writes to the real Kiro home folder.
- Tests run in throwaway folders under the OS temp folder with `KIRO_HOME` pointed at a fake home.
- Windows is the main dev machine (PowerShell). Write files as UTF-8 without a BOM, with LF line endings.
- Hooks in `.kiro/hooks` must be fast, never write files, never block by accident, and have a contract test before they are enabled.
- Keep code lean. A new feature needs a requirement in `.kiro/specs/kiro-learning-skeleton/requirements.md` first.