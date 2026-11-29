# Haunted Academy

A linear course that teaches Kiro by doing, one lesson at a time. It is one of two apps built on the Kiro Lab skeleton in `../../skeleton`. The other app is Casebook (`../casebook`), a set of broken-setup cases to diagnose.

Nothing here is permanent. Everything a lesson creates lives in `.lab/` inside this folder, and `lab clean` deletes it. Lessons also say which Kiro actions do write outside a project (for example "Always allow" in a permission prompt) and how to undo them.

## What you need

- Node.js 18 or newer (`node --version`). No `npm install`: there are no dependencies.
- For the real exercise: Kiro IDE, signed in.

`lab <command>` below means `npm run lab -- <command>`, run from this folder (`apps/academy`). In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

## Try the mechanism without Kiro (about 3 minutes)

The finished solution files stand in for Kiro. PowerShell:

```powershell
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
export KIRO_HOME="${TMPDIR:-/tmp}/no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
cp -r lessons/02-steering-house-rules/solution/. .lab/workspace/
npm run lab -- check
npm run lab -- clean
npm run lab -- check --clean
```

The first `check` fails with a hint per line (exit code 1). The second passes (7 of 7 verified, 3 of 3 attested). `clean` removes the workspace and `check --clean` confirms nothing is left.

## Do the real lesson in Kiro (about 25 minutes)

1. `npm run lab -- start 02-steering-house-rules` (leave `KIRO_HOME` unset so the checks look at your real global steering folder: names and counts only, read only).
2. Optional: `npm run lab -- snap` first, so `lab diff` can show what changed in your Kiro configuration folder afterwards.
3. In Kiro IDE: File, Open Folder, and open the folder the command printed (`.lab/workspace`). Do not open the repository root.
4. Open `LESSON.md` there and follow it. Run `npm run lab -- check` when the text tells you to.
5. Finish with `npm run lab -- clean` and `npm run lab -- check --clean`.

## Commands

| Command | What it does |
|---|---|
| `lab start <unit> [--reset]` | Builds the throwaway workspace and renders `LESSON.md` |
| `lab check [--clean] [--json]` | Runs the checks; `--clean` verifies the undo |
| `lab clean` | Deletes the workspace (only when it carries the marker file and sits inside `.lab/`) |
| `lab peek <steering\|hooks\|agents\|settings\|all>` | Lists file names and counts in your Kiro home, never contents |
| `lab snap`, `lab diff` | Hash-only fingerprint of config and trust files in your Kiro home, and what changed since |
| `lab restore [--apply --only <path>]` | Dry run by default. With `--apply --only`, deletes one path that was added since the snapshot |
| `lab lint [unit]` | Checks lesson format, scope tags, ledger, knowledge-base references |
| `lab test-pack` | Starts, solves, checks and cleans every built unit against a fake Kiro home |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## Folder map

| Path | Purpose |
|---|---|
| `pack.json` | Pack metadata, section order, Pip's lines, unit list (only unit 02 is built) |
| `lessons/<unit>/lesson.md` | The learner text, eight sections in a fixed order |
| `lessons/<unit>/lesson.json` | Scope tags, ledger of what Kiro may write globally, knowledge-base references, the checks |
| `lessons/<unit>/starter/`, `solution/` | What the learner starts with, and the finished result used by the tests |

Run the tests for the whole repository from the repository root with `npm test`.
