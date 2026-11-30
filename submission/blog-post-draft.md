# Blog post draft (publish on a third-party platform, such as dev.to or Medium)

Rewrite it in your own voice before you publish. Publish it between Oct 30 and Dec 4, 2026, then add the URL to Devpost. The first paragraph already carries the required statement.

---

# Learn Kiro by doing, and leave nothing behind

*This post was written for the Kiroween 2026 hackathon (https://kiroween.devpost.com/), Skeleton Crew category.*

Kiro has specs, steering, hooks, custom agents, permissions and more. A new user meets them all at once, and some of them can write to global settings. I wanted a way to try each one and then prove nothing was left behind. That is Kiro Lab.

## What it is
Kiro Lab is a small Node.js command-line tool called `lab`, with no dependencies, and two apps built on it. Haunted Academy is a six-lesson course for day-one users. The Exorcist's Casebook gives you broken Kiro setups to diagnose and fix. A lesson pack is Markdown plus JSON, so a third app is a new folder, not a change to the engine.

The loop is the same everywhere. `lab start` builds a throwaway workspace. You open it in Kiro and do the lesson. `lab check` looks at the files on disk. `lab clean` deletes the workspace.

## The part I care about: nothing permanent
Every lesson starts with a banner that says what it can change and how to undo it. `lab snap` and `lab diff` fingerprint your Kiro home folder so you can see whether it changed. `lab restore` only shows a dry run unless you ask it to apply, and then it undoes a single path. A lesson that needs global scope runs in a sandbox Kiro home.

Honest checks matter here. Some things the Lab cannot verify, like what the model said in a reply. Those are listed as evidence you supply and counted separately from the checks the Lab ran itself.

## How Kiro helped build it
- **Specs.** I wrote requirements, a design with ten correctness properties, and a task list with a dependency graph before most code. A second spec covered the engine's second half. The task file is checked by the engine's own format check.
- **Steering.** Short always-on rules (zero dependencies, never write to the real Kiro home, file layout) and a lesson-writing file that loads for lesson files.
- **Hooks.** A guard hook blocks any agent tool whose target is the real Kiro home. It fired during the build. It also blocked my own documentation once, because the first version matched any text, so I narrowed it to paths and commands.
- **A custom agent with no shell.** The lesson-author agent could write only under `apps/` and could not run anything. That forced a separate verify step, and the verify step is where real problems showed up.
- **Property tests.** Seeded loops over the engine's invariants, such as clean being idempotent and undo being complete for every unit.

## What went wrong, and what I did not manage
- I read the installed IDE's code to settle questions the docs left open (which hook trigger names are valid, how file matchers see paths, how steering reaches the model). That changed lesson text. I still did not watch every behaviour in the UI, and the lessons say which claims are only read from the code.
- A timing test in the suite can fail when the whole suite runs in parallel on a busy machine. It passes alone.
- I did not use MCP, powers, the Kiro CLI or Crew in the shipped project.

## Try it
```
git clone https://github.com/chaupham1092/kiro-lab.git
cd kiro-lab
npm test
```
Then follow `apps/academy/README.md`. [Replace the URL with your public repository link.]

*Written for the Kiroween 2026 hackathon.* [Add your name, the repository link and the demo video link.]
