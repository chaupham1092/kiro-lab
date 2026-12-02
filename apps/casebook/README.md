# The Exorcist's Casebook

A set of broken Kiro setups for you to diagnose and fix, one case at a time. It is one of two apps built on the Kiro Lab skeleton in `../../skeleton`. The other app is Haunted Academy (`../academy`), a linear course for first-time users. Casebook is for the day after: your Kiro setup misbehaves and nothing tells you why.

Nothing here is permanent. You do each case in your browser at **https://chaupham1092.github.io/kiro-lab/casebook/**. The practice window changes only a copy of a Kiro home that lives in the page, and Reset clears it.

## The cases

You can do them in any order. Each opens with Field notes, so you learn the idea before the broken project appears.

| Case | The haunting | What you diagnose |
|---|---|---|
| `01-the-deaf-hook` | A hook that never fires | A trigger name that is not on Kiro's list, and passes the format check anyway |
| `02-the-silent-rule` | A steering rule that does not behave as set | A blank line before the front matter |
| `03-the-spec-that-wont-start` | A task list that is just a document | Task headings instead of checkboxes, and no dependency graph |
| `04` to `07` | Planned | Permission rules, an ignored folder, an agent without rules, a silent MCP server |

## What you need

- A modern browser.
- For the optional real-Kiro experiments: Kiro IDE, signed in.
- For the builder CLI: Node.js 18 or newer. No `npm install`, there are no dependencies.

The builder CLI needs `../../skeleton`, so clone the whole repository first.

## For builders: run a case from the command line

`lab <command>` means `npm run lab -- <command>`, run from this folder. In Windows PowerShell 5.1 quote the double dash: `npm run lab '--' check --clean`.

```powershell
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 01-the-deaf-hook
npm run lab -- check
Copy-Item cases\01-the-deaf-hook\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
```

The first `check` fails and names the hook and the trigger it does not recognise, and the second passes. On macOS or Linux use `cp -r cases/01-the-deaf-hook/solution/. .lab/workspace/` instead of `Copy-Item`.

## Commands

| Command | What it does |
|---|---|
| `lab start <case> [--reset]` | Builds the throwaway workspace and renders `LESSON.md` |
| `lab check [--clean] [--json]` | Runs the checks; `--clean` verifies the undo |
| `lab clean` | Deletes the workspace (only when it carries the marker file and sits inside `.lab/`) |
| `lab lint [case]` | Checks case format, scope tags, ledger, knowledge-base references |
| `lab test-pack` | Starts, solves, checks and cleans every built case against a fake Kiro home |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## Folder map

| Path | Purpose |
|---|---|
| `pack.json` | Pack metadata, section order, Pip's lines, case list (three built, four planned) |
| `cases/<case>/lesson.md` | The learner text, nine sections in a fixed order |
| `cases/<case>/lesson.json` | Scope tags, ledger of what Kiro may write globally, knowledge-base references, the checks |
| `cases/<case>/sim.json` | The browser practice window: the broken project, tasks, checks, prepared chat |
| `cases/<case>/starter/`, `solution/` | The broken project the learner starts with, and the repaired result used by the tests |

Run the tests for the whole repository from the repository root with `npm test`.
