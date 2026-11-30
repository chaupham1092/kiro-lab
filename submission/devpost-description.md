# Devpost description (paste into the project story)

Items in [BRACKETS] are for you to fill in or confirm. Everything else is backed by the repository.

---

**Kiro Lab teaches first-time Kiro users by having them do each thing in a real Kiro window, then checking the result on disk and deleting every trace.** It is a lean Node.js skeleton (`skeleton/`, no dependencies) with two apps built on it: **Haunted Academy** (`apps/academy`, a linear course) and **The Exorcist's Casebook** (`apps/casebook`, broken Kiro setups to diagnose and fix). Category: Skeleton Crew.

## The problem
A new Kiro user meets specs, steering, hooks, agents and permissions in one afternoon. Several of those features can write to global settings, so trying them can leave things behind. People either skip features or leave a mess. Kiro Lab lets a learner try them safely and see proof that nothing stayed.

## Who it is for
- First-time Kiro users who want to learn by doing (Academy).
- Users a week in whose Kiro setup misbehaves (Casebook).
- Anyone who wants to write "learn a tool by doing" lessons: a new pack is Markdown plus JSON.

## What it does
- `lab start <unit>` builds a throwaway workspace and a `LESSON.md`. You open that folder in Kiro and follow the lesson.
- `lab check` verifies the result on your disk. Checks the Lab cannot verify, such as what the model replied, are listed as evidence you supply, and the report counts verified and attested checks separately.
- `lab clean` deletes the workspace. `lab check --clean` proves it is gone.
- The Persistence Model: every lesson opens with a banner that says what it can change and how to undo it. `lab peek`, `snap`, `diff` and `restore` show whether your real Kiro home changed. `lab sandbox` prepares a disposable Kiro home. Restore is a dry run unless you add `--apply`.
- Pip, a small ghost, guides you in the terminal. In the Casebook Pip is a ghost-hunter foreman.
- Academy has six built lessons (first run, chat and undo, steering, specs, hooks, leave no trace). Casebook has three built cases (a misspelled hook trigger, a steering file with a blank line before the front matter, a spec whose task list breaks the format) and four planned.
- A static copy of every lesson is in `docs/`, readable without installing anything.

## The skeleton and the seam
The only extension point is a pack folder: `pack.json` plus unit folders. `lab new-pack` scaffolds one, and `lab lint` and `lab test-pack` prove it works (the starter must fail and the solution must pass, with the real Kiro home untouched). The Casebook was added without changing the engine in `skeleton/src/`. The steps for a third app are in `skeleton/docs/EXTENDING.md`; the walkthrough was run on a clean clone in about 12 seconds of run time.

## How we used Kiro (full detail in KIRO_USAGE.md)
- **Spec-driven development:** two specs in `.kiro/specs/`: `kiro-learning-skeleton` (requirements, design, tasks) and `lab-engine`. The tasks file is itself checked by the engine's `tasks-format` check in a test.
- **Steering:** `tech`, `structure` and `persistence` (always), `lesson-authoring` (fileMatch), and hackathon rules that kept the deadline and criteria in every session.
- **Hooks:** `guard-global-kiro` (PreToolUse) blocks agent tools aimed at the real Kiro home. It fired in the IDE during the build. `lint-unit` (PostFileSave) lints lessons on save; its script is tested, but we did not see it fire in the IDE.
- **Custom agents:** `lesson-author` (can write only under `apps/`, no shell) wrote most of the lesson content, and `lesson-reviewer` (read-only) and `tutor` (shipped to learners) exist as files.
- **Saved prompts:** `new-unit` and `review-unit`.
- **Property-based testing:** ten seeded-loop properties on the engine's invariants (path containment, clean is idempotent, diff and restore, check purity, undo is complete for every unit), inside 77 tests.
- **Not used:** MCP servers, powers shipped in the project, the Kiro CLI, Kiro Crew. We say so rather than stretch the list.

## Honest limits
Some behaviour was read from the installed IDE's code rather than watched in the UI, and the repository labels each such claim. Lessons name what is not yet observed. Only Kiro IDE 1.5.49 on Windows was exercised.

## What is next
Four planned cases (permissions, ignored folders, an agent without rules, a mute MCP server), a measured credits-per-lesson note, and a CLI test pass.

## Built With
Kiro (IDE, specs, steering, hooks, custom agents, saved prompts), Node.js, JavaScript (ES modules), Markdown, JSON, HTML and CSS (static site), GitHub, MIT license.

## Links to fill in
- Repository: [PUBLIC GITHUB URL. The `origin` remote is https://github.com/chaupham1092/kiro-lab.git but it returned 404 on 2026-11-29, so it is private or not pushed yet.]
- App URL: [Static lesson site if you turn on GitHub Pages: https://chaupham1092.github.io/kiro-lab/ after Settings, Pages, branch main, folder /docs. Otherwise the repository URL, since the product is a local command-line tool.]
- Demo video: [YouTube URL]
- Test credentials: none needed.
- Bonus blog and social posts: [URLs]
