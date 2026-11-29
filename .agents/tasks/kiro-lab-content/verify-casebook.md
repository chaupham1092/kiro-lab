# verify-casebook

Casebook itself is clean: `lab lint` and `lab test-pack` in apps/casebook both exit 0. `npm test` exits 1 with 3 failures that come from the Academy pack, not Casebook.

## Failing engine tests (all caused by apps/academy)
Tests in skeleton/test/lint.test.mjs: "lint accepts the sample lesson with no errors and no overlap warning", "lint rejects format violations", "lint: G-sandbox exercise requires requiresSandbox; with it the unit is accepted".

Cause: commit ff9edf9 (academy-fix) removed the provenance labels (X1, X2, X13, agents-perms-9) from lesson text, but each lesson.json still lists them in `uncertainDeps`. skeleton/src/lint.mjs:85-88 requires every declared uncertainDep to be cited in lesson.md. `lab lint` in apps/academy now reports ERROR for units 00 to 05.

| File | Problem | Fix |
|---|---|---|
| apps/academy/lessons/*/lesson.json (00 to 05) | `uncertainDeps` entries not cited in lesson.md | Run `lab lint` in apps/academy to list them. Either set those `uncertainDeps` to `[]`, or restore the cites in lesson.md. Needs an owner decision, see next row. |
| skeleton/test/lint.test.mjs line 47 | Test pops uncertainDeps and expects "cites agents-perms-9 but uncertainDeps", so unit 02 must still cite agents-perms-9 (and X1, X2, X13) | Either restore those cites in unit 02 lesson.md (conflicts with the no-provenance-text test at line 75), or update the fixture/test. |

Engine (skeleton/src) was not touched. Also open: task 9.1 is not ticked because `.kiro/specs/casebook-pack/` does not exist yet.