# My Pack

A lesson pack built on the Kiro Lab skeleton. Edit `pack.json`, then add units under `lessons/`.

`lab <command>` means `npm run lab -- <command>`, run from this folder. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

| Command | What it does |
|---|---|
| `lab lint` | Checks every built unit |
| `lab test-pack` | Starts, solves, checks and cleans every built unit |
| `lab start 01-hello-pack` | Builds the throwaway workspace |

See `skeleton/docs/EXTENDING.md` for how to add a unit or a check type.
