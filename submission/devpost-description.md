# Devpost description (paste into the project story)

Items in [BRACKETS] are for you to fill in or confirm. Everything else is backed by the repository.

---

**Kiro Lab teaches first-time Kiro users with a web course that looks and behaves like Kiro, then lets them prove what they learned by doing it in a practice window.** It is a lean browser-based skeleton (`skeleton/`, no dependencies) with two apps built on it: **Haunted Academy** (`apps/academy`, a linear course) and **The Exorcist's Casebook** (`apps/casebook`, broken Kiro setups to diagnose and fix). Category: Skeleton Crew.

## The problem
A new Kiro user meets specs, steering, hooks, agents and permissions in one afternoon. Several of those features can write to global settings, so trying them can leave things behind. People either skip features or leave a mess. Kiro Lab lets a learner try them safely and see proof that nothing stayed.

## Who it is for
- First-time Kiro users who want to learn by doing (Academy).
- Users a week in whose Kiro setup misbehaves (Casebook).
- Anyone who wants to write "learn a tool by doing" lessons: a new pack is Markdown plus JSON.

## What it does
- One link opens the course. Each lesson explains first, then gives you a practice window that looks like Kiro: a file tree, an editor, a chat panel, and the Kiro panels for that lesson (steering, hooks, specs, footprint).
- The practice chat is scripted, not AI. It reacts to the files you write in the page. It says so on the page.
- Every exercise checks your work as you type. Pip hints without giving the answer. A Reset button clears the exercise.
- Nothing is installed and nothing is written to your real Kiro home. The practice Kiro home is a read-only copy inside the page, except in lesson 05 where it is a writable practice copy.
- Academy has six interactive lessons (first run, chat and undo, steering, specs, hooks, leave no trace). Casebook has three interactive cases (a misspelled hook trigger, a steering file with a blank line before the front matter, a spec whose task list breaks the format) and four planned.
- Each lesson has an optional "Try it in real Kiro" checklist for learners who have Kiro installed.

## The skeleton and the seam
The only extension point is a pack folder: `pack.json` plus unit folders, each with `lesson.json`, `lesson.md` and `sim.json`. The simulator engine in `skeleton/web/` is browser-safe ES modules with no Node imports, no bundler and no network. `npm run build-site` copies the packs into `docs/` for GitHub Pages. `npm run lab -- new-pack` scaffolds a new app, and `lab lint` and `lab test-pack` prove a pack works. The Casebook was added without changing the simulator engine. Steps for a third app are in `skeleton/docs/EXTENDING.md`.

## How we used Kiro (full detail in KIRO_USAGE.md)
- **Spec-driven development:** two specs in `.kiro/specs/`: `kiro-learning-skeleton` (requirements, design, tasks) and `lab-engine`. The tasks file is itself checked by the engine's `tasks-format` check in a test.
- **Steering:** `tech`, `structure` and `persistence` (always), `lesson-authoring` (fileMatch), and hackathon rules that kept the deadline and criteria in every session.
- **Hooks:** `guard-global-kiro` (PreToolUse) blocks agent tools aimed at the real Kiro home. It fired in the IDE during the build. `lint-unit` (PostFileSave) lints lessons on save; its script is tested, but we did not see it fire in the IDE.
- **Custom agents:** `lesson-author` (can write only under `apps/`, no shell) wrote most of the lesson content, and `lesson-reviewer` (read-only) and `tutor` (shipped to learners) exist as files.
- **Saved prompts:** `new-unit` and `review-unit`.
- **Property-based testing:** seeded-loop properties on the engine's invariants and on the simulator's virtual files and checks, inside a test suite of more than 150 tests, including a playthrough audit of every lesson.
- **Not used:** MCP servers, powers shipped in the project, the Kiro CLI, Kiro Crew. We say so rather than stretch the list.

## Honest limits
Some behaviour was read from the installed IDE's code rather than watched in the UI, and the repository labels each such claim. Lessons name what is not yet observed. Only Kiro IDE 1.5.49 on Windows was exercised.

## What is next
Four planned cases (permissions, ignored folders, an agent without rules, a mute MCP server), a measured credits-per-lesson note, and a CLI test pass.

## Built With
Kiro (IDE, specs, steering, hooks, custom agents, saved prompts), Node.js, JavaScript (ES modules), Markdown, JSON, HTML and CSS (static site), GitHub, MIT license.

## Links to fill in
- Repository: https://github.com/chaupham1092/kiro-lab
- App URL: https://chaupham1092.github.io/kiro-lab/ (the full interactive course, no login)
- Demo video: [YouTube URL]
- Test credentials: none needed.
- Bonus blog and social posts: [URLs]
