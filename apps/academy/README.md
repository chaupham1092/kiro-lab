# Haunted Academy

A linear course that teaches Kiro by doing, one lesson at a time. It is one of two apps built on the Kiro Lab skeleton in `../../skeleton`. The other app is Casebook (`../casebook`), a set of broken-setup cases to diagnose.

Nothing here is permanent. You do each lesson in your browser at **https://chaupham1092.github.io/kiro-lab/academy/**. The practice window changes only a copy of files that lives in the page, and Reset clears it. Lessons also say which Kiro actions do write outside a project (for example "Always allow" in a permission prompt) and how to undo them.

## What you need

- A modern browser.
- For the optional real-Kiro steps: Kiro IDE, signed in.
- For the builder CLI: Node.js 18 or newer. No `npm install`, there are no dependencies.

## The lessons

| Unit | What you learn |
|---|---|
| `00-first-run-and-footprint` | What Kiro is, its surfaces, sign-in, where it leaves marks |
| `01-chat-review-undo` | Chat, permission modes, reviewing changes, Revert |
| `02-steering-house-rules` | Steering files, inclusion modes, manual references |
| `03-specs-idea-to-tasks` | Feature and bug specs, requirements, design, tasks |
| `04-hooks-react-to-events` | Hook files, triggers, matchers, what a hook can do |
| `05-leave-no-trace` | A footprint diff, undo, and which clicks are permanent |

Every lesson explains first, then opens the practice window. The checks under the window update as you type.

## For builders: run a lesson from the command line

The web page is the learner path. The builder CLI is still here for people who write packs. `lab <command>` means `npm run lab -- <command>`, run from this folder. In Windows PowerShell 5.1 quote the double dash: `npm run lab '--' check --clean`.

```powershell
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
Copy-Item lessons\02-steering-house-rules\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
```

The first `check` fails, the second passes, and `clean` removes the workspace. On macOS or Linux use `cp -r lessons/02-steering-house-rules/solution/. .lab/workspace/` instead of `Copy-Item`.

## Commands

| Command | What it does |
|---|---|
| `lab start <unit> [--reset]` | Builds the throwaway workspace and renders `LESSON.md` |
| `lab check [--clean] [--json]` | Runs the checks; `--clean` verifies the undo |
| `lab clean` | Deletes the workspace (only when it carries the marker file and sits inside `.lab/`) |
| `lab lint [unit]` | Checks lesson format, scope tags, ledger, knowledge-base references |
| `lab test-pack` | Starts, solves, checks and cleans every built unit against a fake Kiro home |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## Folder map

| Path | Purpose |
|---|---|
| `pack.json` | Pack metadata, section order, Pip's lines, unit list (six built) |
| `lessons/<unit>/lesson.md` | The learner text, eight sections in a fixed order |
| `lessons/<unit>/lesson.json` | Scope tags, ledger of what Kiro may write globally, knowledge-base references, the checks |
| `lessons/<unit>/sim.json` | The browser practice window: starting files, tasks, checks, prepared chat |
| `lessons/<unit>/starter/`, `solution/` | What the learner starts with, and the finished result used by the tests |

Run the tests for the whole repository from the repository root with `npm test`.
