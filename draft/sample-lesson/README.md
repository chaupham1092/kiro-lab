# Sample lesson: Give Kiro a house rule (steering)

One complete lesson of the Kiro Lab, plus the small slice of the `lab` command-line tool it needs. The lesson teaches **steering files** to someone using Kiro for the first time: explanation first, then a worked example, then a real exercise in Kiro, and only then the checks.

Nothing here is permanent. Everything the lesson creates lives in `.lab/` inside this folder, and `lab clean` deletes it. The lesson also explains which Kiro actions *do* write outside a project (for example "Always allow" in a permission prompt).

## What you need

- Node.js 18 or newer (`node --version`). No `npm install` is needed; there are no dependencies.
- For the full exercise: Kiro IDE, signed in.

In the commands below, `lab <command>` means `npm run lab -- <command>`, run from this folder (`draft/sample-lesson`).

## Try it in under 10 minutes

### Path A: see the whole mechanism without Kiro (about 3 minutes)

This uses the finished solution files in place of Kiro. It is the same check the learner meets.

First, point the Lab at a folder that does not exist, so it never looks at your real Kiro setup. PowerShell:

```powershell
cd draft\sample-lesson
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
Copy-Item lessons\02-steering-house-rules\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
npm run lab -- check --clean
```

macOS, Linux or Git Bash:

```bash
cd draft/sample-lesson
export KIRO_HOME="${TMPDIR:-/tmp}/no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
cp -r lessons/02-steering-house-rules/solution/. .lab/workspace/
npm run lab -- check
npm run lab -- clean
npm run lab -- check --clean
```

What you should see: the first `check` fails with a hint per line and exit code 1; the second passes (7 of 7 verified, 3 of 3 attested); `clean` removes the workspace; `check --clean` confirms nothing is left. Read the lesson text itself in `.lab/workspace/LESSON.md` (after `start`) or in `lessons/02-steering-house-rules/lesson.md`.

### Path B: do the real lesson in Kiro (about 25 minutes)

1. `npm run lab -- start 02-steering-house-rules` (without setting `KIRO_HOME`, so the checks look at your real global steering folder: names and counts only, read only).
2. Optional: `npm run lab -- snap` first, so `lab diff` can show what changed in your Kiro configuration folder afterwards.
3. In Kiro IDE: File, Open Folder, and open the folder the command printed (`.lab/workspace`). Trust it when asked. Do **not** open the repository root.
4. Open `LESSON.md` there and follow it. Run `npm run lab -- check` when the text tells you to.
5. Finish with `npm run lab -- clean` and `npm run lab -- check --clean`.

## What is in this folder

| Path | Purpose |
|---|---|
| `lessons/02-steering-house-rules/lesson.md` | The learner text: eight sections in the fixed order (Why this matters, The idea, Worked example, Your turn, Check yourself, Clean up, Where this touches your Kiro settings, Sources) |
| `lessons/02-steering-house-rules/lesson.json` | Scope tags, ledger of what Kiro may write globally, knowledge-base references, `uncertainDeps`, and the 11 checks |
| `lessons/.../starter/` | Files the learner starts with (`guestbook.md`, `evidence/README.txt`) |
| `lessons/.../solution/` | The finished result, used by the tests and by Path A. Never copied into the learner's workspace |
| `template/workspace-base/.kiro/agents/tutor.md` | Optional read-only helper agent (project scope), hints not answers |
| `template/workspace-base/.kiro/hooks/lab-guard.*` | Best-effort `PreToolUse` guard that blocks agent tools from naming the real Kiro home. No check depends on it |
| `pack.json` | Pack metadata, section order, Pip's lines, unit list (only unit 02 is built) |
| `bin/lab.mjs`, `src/` | The engine slice: `doctor, list, start, check, clean, peek, snap, diff, restore, lint, test-pack`. Node built-ins only |
| `test/lab.test.mjs` | 34 tests, run in throwaway folders with a fake Kiro home |
| `TEST-RESULTS.md` | What was run, what passed, and what could not be tested |

## Commands

| Command | What it does | Writes |
|---|---|---|
| `lab start <unit> [--reset]` | Builds the throwaway workspace and renders `LESSON.md` | `.lab/` only |
| `lab check [--clean] [--json]` | Runs the checks; `--clean` verifies the undo | `.lab/progress.json` on a full pass |
| `lab clean` | Deletes the workspace (only if it carries the marker file and sits inside `.lab/`) | deletes `.lab/workspace` |
| `lab peek <steering\|hooks\|agents\|settings\|all>` | Lists file names and counts in your Kiro home. Never prints contents | nothing |
| `lab snap`, `lab diff` | Hash-only fingerprint of config and trust files in your Kiro home, and what changed since | `.lab/snapshots/` |
| `lab restore [--apply --only <path>]` | Dry run by default. With `--apply --only`, deletes one path that was **added** since the snapshot | Kiro home, one path, only on request |
| `lab lint [unit]` | Checks the lesson format, scope tags, ledger, knowledge-base references, provenance text | nothing |
| `lab test-pack` | Starts, solves, checks and cleans every built unit against a fake Kiro home | temp folder, then deleted |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## Run the tests

```
node --test test/lab.test.mjs
```

The tests copy the pack into the system temp folder, set `KIRO_HOME` to a fake folder there, and delete everything afterwards. They never touch your real `~/.kiro`.

## Limits of this slice

- The Kiro-side behavior (trust prompt, whether Kiro follows the rule, the `/` list, hook firing, the tutor agent) was not run. See the last table in `TEST-RESULTS.md`.
- `restore` only removes paths that were added. Changed or removed files need a backup snapshot, which this slice does not take; the command says so.
- No `fast-check`: randomized loops with a fixed seed stand in for the property tests.
