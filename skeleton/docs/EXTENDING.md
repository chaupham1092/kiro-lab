# Extending the skeleton

The skeleton is an engine (`skeleton/src`) plus a pack format. A new app is a new pack folder: content and configuration only. An app never edits the engine.

## The seam

A pack is a folder with `pack.json` and a `lessons/` folder. The engine reads three things from it:

1. `pack.json`: title, voice lines, the section titles a unit must have, the unit list.
2. `lessons/<unit>/lesson.json`: scope, ledger, knowledge-base references and the checks.
3. `lessons/<unit>/lesson.md`, `starter/`, `solution/`.

Formats are in `FORMATS.md`. What can be left behind, and how it is undone, is in `PERSISTENCE.md`.

## Make a new pack in under ten minutes
You need Node.js 18 or newer and a clone of this repository. There is no `npm install`: the skeleton has no dependencies. On a clean clone the four steps below took 14 seconds of run time in the test; the rest of the ten minutes is for writing your own unit.
Step 1. Create the pack. From the repository root (replace `my-pack`):
```bash
node skeleton/bin/lab.mjs new-pack apps/my-pack
```
`new-pack` copies `skeleton/template/pack/`, sets the name and title from the folder name, and writes the knowledge-base path and the `lab` script for that location. Use `--kb <path>` to point at another knowledge-base folder. If the target exists and is not empty, it exits 2 and writes nothing. The folder can be anywhere, but `apps/<name>` keeps the layout the same as the two existing apps.
Step 2. Check it. Both commands print `ok 01-hello-pack` and exit 0:
```bash
cd apps/my-pack
npm run lab -- lint
npm run lab -- test-pack
```
Step 3. Try the example unit `01-hello-pack` as a learner would. Set a fake Kiro home first so nothing can touch your real one (PowerShell: `$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"`; bash: `export KIRO_HOME=/tmp/no-such-kiro-home`):
```bash
npm run lab -- start 01-hello-pack
npm run lab -- check
```
The first `check` fails on purpose and shows the hints. Do the exercise (create `notes/hello.md` containing `Hello, Pip` inside the printed workspace folder, or copy `lessons/01-hello-pack/solution/*` into `.lab/workspace/`), then run `check` again. It prints `Pip: Every required check passed.`
Step 4. Clean up and prove it:
```bash
npm run lab -- clean
npm run lab -- check --clean
```
Windows PowerShell 5.1 drops the flag in the last command unless the double dash is quoted. There, write `npm run lab '--' check --clean`. cmd does not need the quotes (tested). bash and PowerShell 7 were not tested.
Next, rename the example unit, edit `pack.json` (title, voice lines, section titles) and start writing. The sections below show how to add units and check types.
## Add a unit

1. Add `{ "id": "02-name", "status": "planned" }` to `units` in `pack.json`. Planned units need no folder and cannot be started.
2. Copy `lessons/01-hello-pack` to `lessons/02-name` and edit the parts: `lesson.json` (the checks), `lesson.md` (the teaching text with `{{practice}}` and `{{checks}}` placeholders), and `sim.json` (the browser practice window, see `WEB-FORMATS.md`). A unit without `sim.json` is a read-only page.
3. Set `"status": "built"`.
4. Run `lab lint` and `lab test-pack`. Lint checks the section order, scope tags, the ledger, knowledge-base references and the `{{checks}}` placeholder. `test-pack` starts the unit, requires the starter to fail, applies `solution/`, requires a pass, cleans, and confirms a fake Kiro home did not change.
5. Run `npm test` and `npm run build-site`. The site test checks that every unit with a `sim.json` gets one practice window and no leftover placeholders.

A minimal check in `lesson.json`:

```json
{ "id": "s1", "kind": "verified", "type": "file-exists", "path": "notes/hello.md",
  "say": "A file notes/hello.md exists.", "hint": "Create it inside the notes folder." }
```

## Add a check type

A check type is a name, a validator and a function. Three edits in the engine, one test:

1. `skeleton/src/schema.mjs`: add the name to `CHECK_TYPES` (and to `PATH_TYPES` if it takes a `path`). Add any field rule inside `validateLesson`.
2. `skeleton/src/checks.mjs`: add a `case` to `runCheck`. It must return `{ status: 'pass' | 'fail' | 'skip', saw: [...] }`, must not write anything, and must give the same answer for the same input. Resolve paths with `resolveInside(ctx.workspace, c.path)`.
3. `skeleton/test/checks.test.mjs`: add a pass case, a fail case, and the new type to the purity property test.
4. Add a row to the check table in `FORMATS.md`.

Engine changes need a requirement in `.kiro/specs/kiro-learning-skeleton/requirements.md` first.

## Rules a pack inherits

- Teach before test: lint requires the section order in `unitTypes.lesson`, and `{{checks}}` after the "Your turn" section.
- Anything a lesson makes Kiro write outside the project is listed in the ledger with an undo.
- A unit with a `G-sandbox` exercise sets `requiresSandbox`.
- Facts cite the knowledge base with a label. Unconfirmed facts go in `uncertainDeps` and are shown to the learner as unconfirmed.
- No text that names who or what wrote the lesson.
