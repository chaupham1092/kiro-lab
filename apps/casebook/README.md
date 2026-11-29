# The Exorcist's Casebook

A set of broken Kiro setups for you to diagnose and fix, one case at a time. It is one of two apps built on the Kiro Lab skeleton in `../../skeleton`. The other app is Haunted Academy (`../academy`), a linear course for first-time users. Casebook is for the day after: your Kiro setup misbehaves and nothing tells you why.

Nothing here is permanent. Everything a case creates lives in `.lab/` inside this folder, and `lab clean` deletes it. Cases also say which Kiro actions do write outside a project and how to undo them.

## The cases

You can do them in any order.

| Case | The haunting | What you diagnose |
|---|---|---|
| `01-the-deaf-hook` | A hook that never fires | A trigger name that is not on Kiro's list, and passes the format check anyway |
| `02-the-silent-rule` | A steering rule that does not behave as set | A blank line before the front matter |
| `03-the-spec-that-wont-start` | A task list that is just a document | Task headings instead of checkboxes, and no dependency graph |
| `04` to `07` | Planned | Permission rules, an ignored folder, an agent without rules, a silent MCP server |

Every case opens with Field notes, so you learn the idea before the broken project appears. The check section comes only after you have investigated and fixed.

Clone the whole repository, then `cd apps/casebook`. This folder needs `../../skeleton`.

## What you need

- Node.js 18 or newer (`node --version`). No `npm install`: there are no dependencies.
- For the real exercise: Kiro IDE, signed in.

`lab <command>` below means `npm run lab -- <command>`, run from this folder (`apps/casebook`). In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

## Try the mechanism without Kiro (about 3 minutes)

The finished solution files stand in for you. PowerShell:

```powershell
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 01-the-deaf-hook
npm run lab -- check
Copy-Item cases\01-the-deaf-hook\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
npm run lab -- check --clean
```

macOS, Linux or Git Bash:

```bash
export KIRO_HOME="${TMPDIR:-/tmp}/no-such-kiro-home"
npm run lab -- start 01-the-deaf-hook
npm run lab -- check
cp -r cases/01-the-deaf-hook/solution/. .lab/workspace/
npm run lab -- check
npm run lab -- clean
npm run lab -- check --clean
```

The first `check` fails and names the hook and the trigger it does not recognise (exit code 1). The second passes. `clean` removes the workspace and `check --clean` confirms nothing is left.

## Do the real case in Kiro (about 20 minutes)

1. `npm run lab -- start 01-the-deaf-hook` (leave `KIRO_HOME` unset so the checks look at your real Kiro home folder. The checks only read it: some read file text to match a pattern, and they print only names and counts).
2. Optional: `npm run lab -- snap` first, so `lab diff` can show what changed in your Kiro configuration folder afterwards.
3. In Kiro IDE: File, Open Folder, and open the folder the command printed (`.lab/workspace`). Do not open the repository root.
4. Open `LESSON.md` there. For the formatted view, click Open Preview at the top right of the editor, or press `Ctrl+Shift+V`. Follow the text. Run `npm run lab -- check` when it tells you to.
5. Finish with `npm run lab -- clean` and `npm run lab -- check --clean`.

## Commands

The commands are the same as in Academy, because both apps run the same engine.

| Command | What it does |
|---|---|
| `lab list` | Lists the cases and whether they are built |
| `lab start <case> [--reset]` | Builds the throwaway workspace and renders `LESSON.md` |
| `lab check [--clean] [--json]` | Runs the checks; `--clean` verifies the undo |
| `lab clean` | Deletes the workspace (only when it carries the marker file and sits inside `.lab/`) |
| `lab peek <steering\|hooks\|agents\|settings\|all>` | Lists file names and counts in your Kiro home, never contents |
| `lab snap`, `lab diff` | Hash-only fingerprint of config and trust files in your Kiro home, and what changed since |
| `lab restore [--apply --only <path>]` | Dry run by default. With `--apply --only`, deletes one path that was added since the snapshot |
| `lab lint [case]` | Checks case format, scope tags, ledger, knowledge-base references |
| `lab test-pack` | Starts, solves, checks and cleans every built case against a fake Kiro home |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## How this app differs from Academy

| | Academy | Casebook |
|---|---|---|
| Unit folder | `lessons/` | `cases/` |
| Navigation | `linear` | `free` |
| Section order | Idea, worked example, practice | Field notes, the scene, investigate, fix |
| Starting point | An almost empty folder | A project that is already broken |
| Checks that matter | File and front-matter checks | `hook-schema`, `front-matter` at byte 0, `tasks-format`, `json-equals` |

Only content differs. This app adds no code to the engine: a pack is a folder with a `pack.json`, and everything Kiro-specific is in this folder.

One detail about `pack.json`: the engine reads the section order of every unit from the key `unitTypes.lesson`, whatever the unit is called. That is why the case section order sits under a key named `lesson` here.

## Folder map

| Path | Purpose |
|---|---|
| `pack.json` | Pack metadata, section order, Pip's lines, case list (three built, four planned) |
| `cases/<case>/lesson.md` | The learner text, nine sections in a fixed order |
| `cases/<case>/lesson.json` | Scope tags, ledger of what Kiro may write globally, knowledge-base references, the checks |
| `cases/<case>/starter/`, `solution/` | The broken project the learner starts with, and the repaired result used by the tests |

Run the tests for the whole repository from the repository root with `npm test`.
