---
inclusion: always
---
# Repository layout
- `skeleton/bin/lab.mjs`: the `lab` command entry point.
- `skeleton/src/`: the engine (pack loading, schema, lint, checks, snapshot, CLI).
- `skeleton/web/`: the browser simulator engine (vfs, checks, chat, pack, progress) and `ui/` and `sim.css`. No Node imports. Copied to `docs/sim/` by `build-site`.
- `skeleton/tools/build-site.mjs`: builds `docs/` (the site) from `apps/*/pack.json` and the unit files. `docs/` is committed and served by GitHub Pages.
- `skeleton/hooks/`: scripts that the hook files in `.kiro/hooks/` call.
- `skeleton/template/`: files copied into a learner workspace (`workspace-base`) and the pack template.
- `skeleton/docs/`: how to build a third app from the skeleton.
- `skeleton/test/`: `node --test` files, one per engine module, plus the Kiro asset and hook tests.
- `apps/academy/`: app one, a linear course. `apps/casebook/`: app two, diagnosis cases (Day 3 onward).
- Each app folder holds `pack.json`, `package.json`, `README.md` and `lessons/` (or `cases/`). It runs on its own.
- `.kiro/`: specs, steering, hooks, agents, prompts and reference notes. Committed. Never list `.kiro` in `.gitignore`.
- A unit folder holds `lesson.json`, `lesson.md`, `sim.json` (the web practice window), a `starter/` and a `solution/`.
- App code and content go in `apps/`. Engine changes go in `skeleton/`. An app never edits the engine.