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

## Start here: your first lesson
New to Kiro? Follow these steps in order. Commands are for PowerShell on Windows; macOS and Linux steps are in each app's README.

**Once, before you begin**

1. Install [Kiro IDE](https://kiro.dev/downloads) and sign in.
2. Install [Node.js](https://nodejs.org) 18 or newer. Check it in a terminal with `node --version`.
3. Install [Git](https://git-scm.com/downloads) if you do not have it. Check it with `git --version`.

**Get the course**

4. Pick a folder on your computer, open a terminal there and run:
   ```powershell
   git clone https://github.com/chaupham1092/kiro-lab.git
   cd kiro-lab\apps\academy
   npm run lab -- list
   ```
   `list` shows the six lessons. There is nothing to install: no `npm install`, no packages.

**Do a lesson** (start with 00 and go in order)

5. Run `npm run lab -- start 00-first-run-and-footprint`. Pip prints the path of your throwaway lab folder.
6. In Kiro choose **File, Open Folder** and open **that printed folder**, not the whole `kiro-lab` folder. When Kiro asks whether you trust the folder, say yes.
7. Open `LESSON.md`, click inside it and press **Ctrl+Shift+V** to see it as a formatted page (headings, tables, fold-out answers). It teaches first, then walks you through doing it in Kiro's chat.
8. When the lesson says so, go back to the terminal and run `npm run lab -- check`. It says what passed and gives a hint for anything that did not.
9. Finish with `npm run lab -- clean`. It deletes the lab folder, so nothing stays behind.
10. Next lesson, same way: `npm run lab -- start 01-chat-review-undo`, and so on up to `05-leave-no-trace`.

After the Academy, try the Casebook the same way from `kiro-lab\apps\casebook`, starting with `npm run lab -- start 01-the-deaf-hook`. Each case hands you a broken Kiro setup to fix.

Just want to read? Every lesson is online at **https://chaupham1092.github.io/kiro-lab/**. You learn the ideas there, but the exercises and checks only work on your computer.

## What you need
- Node.js 18 or newer. There is no `npm install`; the project has no dependencies.
- For the real lessons: Kiro IDE, signed in.
- Windows, macOS or Linux. Windows with PowerShell is the main development machine; other systems are not tested.

## For builders: run the tests and see the mechanism
This part is for people who want to check or extend the skeleton. Learners can skip it. `lab <command>` means `npm run lab -- <command>`.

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

Read the lessons without installing anything at https://chaupham1092.github.io/kiro-lab/. The site is built from the packs into `docs/` (`node skeleton/tools/build-site.mjs`) and served by GitHub Pages.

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
