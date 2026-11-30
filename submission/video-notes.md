# Video notes (facts only, no script)

Under 3:00, public on YouTube, no copyrighted music, no third-party trademarks. A working product must be visible in the first 10 to 15 seconds. Start already signed in to Kiro, and cut the waits.

## Outline already in the design (`.kiro/specs/kiro-learning-skeleton/design.md`)
- 0:00 to 0:15: Pip greets in the terminal, `lab start 02-steering-house-rules`, Kiro IDE opens the generated folder.
- 0:15 to 0:55: ask Kiro the same question twice, once plain and once with `#crypt-manual`. The replies end with different markers. `lab check` turns green and reports the evidence you supplied.
- 0:55 to 1:25: Persistence Model. The scope banner, `lab snap`, an "Always allow" click in the sandbox profile, `lab diff`, `lab restore --apply`, `lab clean`. On-screen text: "Nothing stays stuck."
- 1:25 to 1:50: the seam. A tour of `.kiro/` (specs, steering, hooks, agents) and the `skeleton/` file list and a `pack.json`.
- 1:50 to 2:30: the second app. Solve Casebook case 01 (`PromptSubmit` to `UserPromptSubmit`). The outline says to open the `casebook-pack` spec and run its tasks.
- 2:30 to 2:55: who it is for, why it matters, what is next.

## Where the outline no longer matches the repository
- There is no `casebook-pack` spec. The specs that exist are `kiro-learning-skeleton` and `lab-engine`. Show those, or show the build-log entry about how the Casebook was written.
- "Always allow" inside the sandbox profile was not observed. In the live check the read-only prompt had Allow, Deny and Always deny, and no Always allow. Test what you will show before you record, or show `lab snap`, `lab diff` and `lab restore` with a change you make yourself.
- The shipped hooks are `guard-global-kiro` (seen firing) and `lint-unit` (not seen firing). Show only what you see working.
- Enter may not send in the Kiro chat box. The send button did in the live check.
- The first reply to the steering exercise may miss the marker. Retry or use the quote question in lesson 02, then cut.
- Say the answer to "which Kiro features": specs, steering, hooks, custom agents, saved prompts, property tests. MCP, powers, CLI and Crew were not used.

## Commands to run (PowerShell, from the repository root unless noted)
Mechanism without Kiro, from `apps\academy`:
```powershell
$env:KIRO_HOME = "$env:TEMP\no-such-kiro-home"
npm run lab -- start 02-steering-house-rules
npm run lab -- check
Copy-Item lessons\02-steering-house-rules\solution\* .lab\workspace\ -Recurse -Force
npm run lab -- check
npm run lab -- clean
npm run lab '--' check --clean
```
Real lesson from `apps\academy`: leave `KIRO_HOME` unset, then `npm run lab -- start 02-steering-house-rules`, open the printed `.lab\workspace` folder in Kiro (File, Open Folder), open `LESSON.md`, and run `npm run lab -- check` when it says so.

Persistence tools (read only unless stated), from `apps\academy`:
```powershell
npm run lab -- peek all
npm run lab -- snap
npm run lab -- diff
npm run lab -- restore          # dry run; --apply --only <path> undoes one added path
npm run lab -- sandbox          # prints the sandbox launch commands
```
Second app, from `apps\casebook`: `npm run lab -- start 01-the-deaf-hook`, open `.lab\workspace`, fix the hook trigger, `npm run lab -- check`.

Tests, from the root: `npm test` (77 tests; one timing test can fail in parallel on a loaded machine, so rerun or show `node --test skeleton/test/hooks.test.mjs`).

Third app in seconds: `node skeleton/bin/lab.mjs new-pack apps/my-pack`, then from `apps\my-pack` run `npm run lab -- lint` and `npm run lab -- test-pack`. Delete `apps\my-pack` afterwards.

## What to show for the judges
Kiro on screen: `.kiro/specs/kiro-learning-skeleton/{requirements,design,tasks}.md`, `.kiro/steering/`, `.kiro/hooks/guard-global-kiro.json`, `.kiro/agents/lesson-author.md`, and `KIRO_USAGE.md`.
Say the problem (new users, global settings), the audience (first-time Kiro users, and pack authors) and why it matters (try everything, keep nothing).

## Before you record
- Close tabs that show private data or account details.
- Run `npm run lab -- clean` in both apps afterwards.
- Do not show your real Kiro home contents. `lab peek` shows names and counts only.
