# Kiro Lab

**Kiro Lab is a skeleton plus two apps: `skeleton/` (the browser simulator and its engine), `apps/academy` (Haunted Academy) and `apps/casebook` (The Exorcist's Casebook).** It is an entry for the Kiroween 2026 hackathon, category **Skeleton Crew**.

It is for people who open Kiro for the first time and want to learn it by doing, and for anyone who wants to write their own "learn a tool by doing" lessons. A lesson pack is Markdown plus JSON. A small browser simulator loads it, teaches the idea, then lets you practise in a window that looks like Kiro. Nothing is installed and nothing touches your real Kiro settings.

Open the course: **https://chaupham1092.github.io/kiro-lab/**

| Folder | What it is |
|---|---|
| `skeleton/` | The reusable core. The browser simulator (`web/`), the pack format, the builder command-line tool, templates and tests. It knows nothing about Kiro lessons. |
| `apps/academy/` | App one, **Haunted Academy**. Six interactive lessons for first-time Kiro users, from first run to leaving no trace. |
| `apps/casebook/` | App two, **The Exorcist's Casebook**. Three interactive broken-setup cases to diagnose. Four more are planned. |

Both apps are pack folders only. The Casebook was added without changing the simulator engine.

Pip, a small ghost, guides you. In the Casebook Pip is a ghost-hunter foreman.

## Start here: your first lesson

1. Open **https://chaupham1092.github.io/kiro-lab/** in your browser.
2. Choose **Academy**, then the first lesson.
3. Read the idea and the worked example. Then do the exercise in the practice window on the page. Nothing you do there leaves the browser.
4. The checks under the window update as you work. If something is wrong, Pip gives a hint. Press **Reset this exercise** to start over.

There is nothing to install. No account, no terminal and no Kiro needed for the web course. The optional last steps show you how to repeat an exercise in real Kiro if you have it.

## For builders: run the tests

```powershell
git clone https://github.com/chaupham1092/kiro-lab.git
cd kiro-lab
npm test
```

Node.js 18 or newer is the only prerequisite. There are no dependencies and no build step for learners. `npm test` runs the engine, site and simulator tests, including seeded property tests and a playthrough audit of every lesson.

To build the static site from the packs:

```powershell
npm run build-site
```

The output is `docs/`, which GitHub Pages serves. The simulator engine lives in `skeleton/web/` as plain browser-safe ES modules; `docs/sim/` is its copied form.

## The seam: a third app in about ten minutes

The skeleton knows nothing about Kiro. A pack is `pack.json` plus unit folders with `lesson.json`, `lesson.md` and `sim.json`. To make a new app:

```powershell
node skeleton/bin/lab.mjs new-pack apps/my-pack
```

Edit the pack and its units, then from the app folder run `npm run lab -- lint` and `npm run lab -- test-pack`. Steps are in `skeleton/docs/EXTENDING.md`. Formats are in `skeleton/docs/FORMATS.md` and `skeleton/docs/WEB-FORMATS.md`.

The builder CLI (`lab start`, `lab check`, `lab clean`, `lab snap`, `lab diff`, `lab restore`, `lab lint`, `lab test-pack`) is still in the repo for authors who want to run packs on disk. It is no longer the learner path.

## Nothing permanent

The web course stores progress and edits only in your browser's `localStorage`, under keys `kiro-lab:v1:<app>:<unit>`. Every practice window has a **Reset** button, and clearing the browser's site data removes everything. The simulator never reads or writes your real Kiro home; its fake home is a read-only copy inside the page except in the one lesson that teaches how to undo changes to it.

The builder CLI keeps its own persistence rules. Lesson work lives in `<app>/.lab/workspace`, which is git-ignored and removed by `lab clean`. `lab snap` and `lab diff` show whether a real Kiro home changed, and `lab restore` is a dry run unless you pass `--apply`. Details: `skeleton/docs/PERSISTENCE.md`.

## Tests

`npm test` runs Node's built-in test runner over `skeleton/test/*.test.mjs`. It covers the CLI engine, the simulator engine, the pack validator, the site build, and playthroughs of all nine interactive units. On a loaded machine the hook timing test can be slow; rerun that file on its own if needed.

## How Kiro was used

See [KIRO_USAGE.md](KIRO_USAGE.md). The `.kiro/` folder is committed and holds the specs, steering, hooks, custom agents and saved prompts used to build this project, including the specification that added the web simulator.

## License

MIT. See [LICENSE](LICENSE).
