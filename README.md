# Kiro Lab

**Kiro Lab is a skeleton plus two apps: `skeleton/` (the `lab` engine), `apps/academy` (Haunted Academy) and `apps/casebook` (The Exorcist's Casebook).** It is an entry for the Kiroween 2026 hackathon, category **Skeleton Crew**. Read the lessons online at **https://chaupham1092.github.io/kiro-lab/**, then clone the repo to do them in Kiro.

It is for people who open Kiro for the first time and want to learn it by doing, and for anyone who wants to write their own "learn a tool by doing" lessons. A lesson pack is Markdown plus JSON. The `lab` engine builds a throwaway workspace from a pack, tells you what to do in Kiro, checks the result on your disk, and deletes the workspace. Nothing stays behind in your Kiro settings.

| Folder | What it is |
|---|---|
| `skeleton/` | The reusable core. A zero-dependency Node.js command-line tool (`lab`), the file formats, templates and tests. Knows nothing about Kiro lessons. |
| `apps/academy/` | App one, **Haunted Academy**. A linear course for day-one users. Six built lessons (00 to 05): first run, chat and undo, steering, specs, hooks, leaving no trace. |
| `apps/casebook/` | App two, **The Exorcist's Casebook**. Broken Kiro setups you diagnose and repair, in any order. Three built cases, four planned. |

Both apps are only pack folders. The Casebook was added without changing anything under `skeleton/src/`.

Pip, a small ghost, guides you in the terminal. In the Casebook Pip is the ghost-hunter foreman.

## What you need
- Node.js 18 or newer. There is no `npm install`; the project has no dependencies.
- For the real lessons: Kiro IDE, signed in.
- Windows, macOS or Linux. Windows with PowerShell is the main development machine; other systems are not tested.

## Run it
Clone the repository, then work from an app folder. `lab <command>` means `npm run lab -- <command>`.

```powershell
git clone https://github.com/chaupham1092/kiro-lab.git
cd kiro-lab
npm test
```

Try the mechanism without Kiro (about 3 minutes). The finished solution files stand in for Kiro:

```powershell
cd apps\academy
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
Copy-Item lessons\02-steering-house-rules\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
```

The first `check` fails with a hint per line. The second passes. `clean` deletes the workspace.

Do a real lesson: `npm run lab -- start <unit>`, then in Kiro choose File, Open Folder and open the `.lab/workspace` folder the command prints (never the repository root), open `LESSON.md` and follow it, run `npm run lab -- check`, and finish with `npm run lab -- clean`. macOS and Linux steps are in each app's README.

Run the Casebook the same way from `apps/casebook`, for example `npm run lab -- start 01-the-deaf-hook`.

Read the lessons without installing anything: `docs/` is a static copy of every built lesson and case (`docs/index.html`). It is served by GitHub Pages only if the repository owner turns Pages on.

## The seam: a third app in about ten minutes
```powershell
node skeleton/bin/lab.mjs new-pack apps/my-pack
```
Edit the new pack's `pack.json` and units, then run `lab lint` and `lab test-pack`. Steps are in `skeleton/docs/EXTENDING.md`. Formats are in `skeleton/docs/FORMATS.md`.

## Nothing permanent
Lesson work lives in `<app>/.lab/workspace`, which is git-ignored and removed by `lab clean`. The real Kiro home folder is never written. Every lesson starts with a banner that says what it can change and how to undo it. `lab snap` and `lab diff` show whether your Kiro home changed, and `lab restore` is a dry run unless you pass `--apply`. Details: `skeleton/docs/PERSISTENCE.md`.

## Commands
| Command | Does |
|---|---|
| `lab doctor` | Checks Node, the pack and the folders |
| `lab list` | Lists units and which are built |
| `lab start <unit> [--reset]` | Builds the throwaway workspace and `LESSON.md` |
| `lab check [--clean] [--json]` | Runs the unit's checks |
| `lab clean` | Deletes the workspace |
| `lab peek`, `lab snap`, `lab diff`, `lab restore` | Read-only look at the Kiro home, a hash snapshot, a diff, a guarded undo |
| `lab sandbox [--teardown]` | Prepares a disposable Kiro home for lessons that need one |
| `lab lint`, `lab test-pack` | Validate a pack and prove each unit's starter fails and solution passes |
| `lab new-pack <dir>` | Scaffolds a new pack |

Exit codes: 0 ok, 1 a check or lint failed, 2 usage error, 3 environment problem, 4 refused by a safety guard.

## Tests
`npm test` runs 77 tests with Node's built-in runner, including seeded property tests for the engine's invariants. On a loaded machine one timing assertion in `skeleton/test/hooks.test.mjs` (a script must finish in under 2 seconds) can fail when the whole suite runs in parallel. That file passes 11 of 11 when run alone.

## How Kiro was used
See [KIRO_USAGE.md](KIRO_USAGE.md). The `.kiro/` folder is committed and holds the specs, steering, hooks, custom agents and saved prompts used to build this.

## License
MIT. See [LICENSE](LICENSE).
