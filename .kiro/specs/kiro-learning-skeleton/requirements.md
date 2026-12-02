# Requirements Document

## Introduction

Kiro Lab is an interactive GitHub project that teaches a first-time Kiro user how Kiro works, from basic to deep, by letting the learner do each thing in a real Kiro window and then checking the result on their own machine. It is entered in the Kiroween 2026 Skeleton Crew category: a lean skeleton (a "lab engine") plus two distinct applications built from it, each in its own folder.

Two ideas shape every requirement:

1. **Teach before test.** Each lesson explains the concept like a textbook, shows a worked example, lets the learner practice in Kiro, and only then checks understanding.
2. **Nothing permanent.** Kiro features can write to project files (`.kiro/` in a folder) or to global user state (`~/.kiro`). The course teaches the project form of every feature, tags every lesson and exercise with a scope (P, G or A), ships a tested undo for each lesson, and never asks the learner to change global state.

Assumptions (marked for the design review):
- A1. Target learner: a first-time Kiro user who can install an app, sign in through a browser, edit a text file and paste a command into a terminal. No programming or Git skill is assumed. The learner installs Node.js 18 or later once, for the checker.
- A2. Primary surface is Kiro IDE on the Free plan. Kiro CLI steps are written from the docs and are labelled untested until someone runs them.
- A3. Source of truth for every lesson fact is the verified knowledge base in `.kiro/reference/kiro-knowledge/`. Items labelled [UNCERTAIN] there are not taught as fact.
- A4. Six days remain (deadline Dec 4, 2026, 2:00 PM PT). This spec's first build step delivers one sample lesson and the minimum engine it needs. Everything else is planned in `tasks.md`.

## Glossary

- **Lab**: the command-line tool `lab` in `skeleton/` that starts, checks and cleans lessons.
- **Skeleton**: the `skeleton/` folder: the Lab engine, formats, templates and docs. It contains no lesson content.
- **Pack**: a folder with a `pack.json` and a set of units. A pack is the only extension seam. An application is a pack plus a README and launcher script.
- **Unit**: one lesson or one case inside a pack. `pack.json` names the unit type and its required section order.
- **Lesson**: a unit of type `lesson` (used by Academy): textbook first, then practice.
- **Case**: a unit of type `case` (used by Casebook): a broken project to diagnose and fix, with field notes first.
- **Academy**: application 1. A linear course for first-time users.
- **Casebook**: application 2. A non-linear set of broken-project cases for diagnosing Kiro configuration problems.
- **Lab workspace**: the throwaway folder `<app>/.lab/workspace/` that the learner opens in Kiro.
- **Scope tag**: P (project only: lives in the lab workspace `.kiro/` and disappears with it), G (writes global or user state under `~/.kiro` or the OS user profile), A (account or cloud state).
- **Ledger**: the list in `lesson.json` of every global write a unit can cause, with where, why, undo steps and the check that verifies the undo.
- **Check**: one machine-evaluated assertion in `lesson.json`. Its kind is `verified` (the Lab sees the state) or `attested` (the learner supplies evidence the Lab cannot authenticate).
- **Snapshot**: a record of file hashes under the Kiro home folder (config and trust classes only) taken before an exercise.
- **Kiro home**: `~/.kiro`, or the absolute folder named by environment variable `KIRO_HOME` when Kiro accepts it.
- **Sandbox profile**: an opt-in launch setup that points Kiro home and the IDE's user-data and extensions folders at throwaway folders inside `.lab/sandbox/`.
- **Knowledge base (KB)**: the files in `.kiro/reference/kiro-knowledge/` with labels [DOCS], [VERIFIED], [UNCERTAIN].
- **Pip**: the mischievous ghost guide whose voice the Lab uses in its console output.

## Requirements

### Requirement 1: Teach before test

**User Story:** As a first-time Kiro user, I want each lesson to explain the idea and show an example before I practice or get checked, so that I understand what I am doing.

#### Acceptance Criteria
1. THE Lab SHALL require every unit of type `lesson` to contain these level-2 sections in this order: Why this matters, The idea, Worked example, Your turn, Check yourself, Clean up, Where this touches your Kiro settings, Sources.
2. WHERE a unit is of type `case`, THE Lab SHALL require these sections in this order: Field notes, The scene, Investigate, Fix, Check yourself, Clean up, Where this touches your Kiro settings, Sources.
3. IF a unit omits a required section or places Check yourself before the practice section, THEN `lab lint` SHALL print the section name and the unit id and exit with code 1.
4. THE Worked example (or Field notes) section SHALL contain at least one fenced code block showing the finished result the learner will produce or diagnose, and `lab lint` SHALL fail when the block is missing.
5. WHEN the learner runs `lab start <unit>`, THE rendered `LESSON.md` SHALL list the automated checks only after the practice section.
6. THE Check yourself section SHALL contain at least two reflection questions whose answers are hidden in a collapsible block, so that understanding is checked after practice and never before.
7. THE Lab SHALL NOT start a unit with a question, quiz or check as its first content.

### Requirement 2: Interactivity inside Kiro, with a fallback (builders only)

**User Story:** As a learner, I want to do each exercise in a real Kiro window, so that I learn by doing the actual thing.

#### Acceptance Criteria
1. WHEN the learner runs `lab start <unit>`, THE Lab SHALL create the lab workspace, print its absolute path and print the steps to open it in Kiro IDE.
2. THE `lesson.json` of each unit SHALL list the surfaces it supports (`ide`, `cli`) and every unit SHALL be completable on the Kiro Free plan.
3. WHERE a step is written for Kiro CLI, THE lesson SHALL label it "from the docs, not yet run" until the step has been run on a CLI and the label is removed in a commit that names the CLI version.
4. IF a learner cannot use Kiro (no install, no sign-in or no credits), THEN every unit SHALL still be readable on GitHub as plain Markdown, with a worked example that shows the expected outcome of each step.
5. IF Node.js is not installed, THEN the rendered `LESSON.md` SHALL include a plain-language checklist of every check so the learner can verify by hand.
6. THE Lab SHALL NOT require the learner to open the repository root in Kiro for any unit.
7. THE "Your turn" section of every lesson and case SHALL tell the learner how to open `LESSON.md` as formatted text in Kiro IDE: click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. The Lab SHALL NOT rely on an editor setting for this: the `workbench.editorAssociations` setting in the lab workspace `.vscode/settings.json` did not work in Kiro IDE (owner test, recorded in `facts-to-recheck.md`), so the setting was removed. The exact wording of the button and shortcut is to be verified in Kiro.

### Requirement 3: Exercise checking without a server

**User Story:** As a learner, I want a clear pass or fail on my exercise, so that I know whether I did it right and what to fix.

#### Acceptance Criteria
1. WHEN the learner runs `lab check`, THE Lab SHALL evaluate the active unit's checks on the local machine with no network access and no server.
2. THE Lab SHALL label every check `verified` or `attested` and SHALL print the two counts separately.
3. IF a required check fails, THEN THE Lab SHALL print what it looked for, what it found (names and counts, not file contents outside the lab workspace) and a hint, and SHALL exit with code 1.
4. WHEN all required checks pass, THE Lab SHALL record the unit as passed in `<app>/.lab/progress.json`.
5. THE `lab check` command SHALL NOT modify the lab workspace or any file under Kiro home.
6. IF `lesson.json` uses a check type outside the closed set, THEN `lab lint` SHALL fail and name the type.
7. WHERE a check is `attested`, THE Lab SHALL describe it in its output as evidence supplied by the learner, never as proof that Kiro behaved a given way.

### Requirement 4: Persistence Model (scope tags and ledger)

**User Story:** As a learner, I want to know before each exercise what it will write and where, so that nothing gets stuck in my Kiro setup.

#### Acceptance Criteria
1. THE `lesson.json` of every unit SHALL carry a scope tag (P, G or A) for the unit and for each exercise, and `lab lint` SHALL fail when a tag is missing.
2. WHEN a unit is rendered, THE first block of `LESSON.md` SHALL be a scope banner that lists each ledger entry with what is written, where, and how to undo it.
3. THE Lab SHALL teach every Kiro feature in its project-scoped form inside the lab workspace; WHERE a feature has only a global form (powers, memory, trust records, global hooks, steering and agents, user `mcp.json`, user permission rules), THE unit SHALL teach it by explanation plus a read-only look, or by an exercise inside the sandbox profile.
4. IF an exercise has scope G and is not read-only, THEN `lab lint` SHALL require `requiresSandbox: true` or a ledger entry marked `incidental` with an undo step.
5. WHERE a unit has `requiresSandbox: true`, THE `lab start` command SHALL refuse unless `KIRO_HOME` resolves to a folder inside `<app>/.lab/sandbox/`.
6. IF a ledger entry lacks an undo text or a `verifiedBy` value, THEN `lab lint` SHALL fail; WHERE `verifiedBy` is the literal `manual` (an undo only the learner or Kiro can perform, such as deleting chat history), `lab lint` SHALL print a notice and the unit SHALL say so in plain words.
7. WHERE a feature is account or cloud level (A), THE unit SHALL explain it and SHALL NOT include an exercise that changes account state.
8. THE curriculum SHALL state, with a source, which actions write global state, including: "Always allow" in a permission prompt (user file `~/.kiro/settings/permissions.yaml`, or a per-workspace file under `~/.kiro/workspace-roots/`), workspace trust records, global steering, hooks, agents and skills, user `mcp.json`, installed powers, memory, chat sessions, and `/agent create` defaulting to the global folder.

### Requirement 5: Project-scoped lab with a tested undo (builders only)

**User Story:** As a learner, I want one command that removes everything a lesson created, so that I can try things freely.

#### Acceptance Criteria
1. THE Lab SHALL create files only under `<app>/.lab/`, except for the reviewed `restore --apply` path in Requirement 6.
2. WHEN the learner runs `lab clean`, THE Lab SHALL delete the lab workspace only after finding its marker file, and SHALL keep `progress.json`.
3. IF the folder to delete is missing its marker, is outside `<app>/.lab/`, or resolves through a link to another location, THEN THE Lab SHALL refuse, delete nothing and exit with code 4.
4. WHEN `lab clean` runs twice in a row, THE second run SHALL succeed and change nothing.
5. THE pack test command `lab test-pack` SHALL, for every unit, start it, apply its `solution/` overlay, require all required checks to pass, require the starter alone to fail the expected checks, run `lab clean`, and assert the workspace is gone and a fake Kiro home folder is byte-identical to before.
6. WHEN the learner runs `lab check --clean`, THE Lab SHALL verify that the workspace is gone, that progress remains, and that each ledger entry's `verifiedBy` check passes, and SHALL list any residue.
7. THE root `.gitignore` SHALL ignore `.lab/` and `node_modules/` and SHALL NOT ignore `.kiro`.

### Requirement 6: Read-only look, snapshot, diff and restore (builders only)

**User Story:** As a learner, I want to see exactly what an exercise changed in my Kiro settings and put it back, so that I stay in control of my setup.

#### Acceptance Criteria
1. WHEN the learner runs `lab peek <area>`, THE Lab SHALL read Kiro home without modifying it and SHALL print only file names and counts, never file contents.
2. WHEN the learner runs `lab snap`, THE Lab SHALL store SHA-256 hashes of files in the config and trust classes of Kiro home under `<app>/.lab/snapshots/<id>/`, and SHALL copy file bytes only when `--with-backup` is given.
3. WHEN the learner runs `lab diff`, THE Lab SHALL list added, removed and changed paths grouped by class (config, trust, memory, state) and SHALL print sizes but never contents.
4. THE `lab restore` command SHALL be a dry run unless `--apply` is given.
5. WHEN `lab restore --apply` runs, THE Lab SHALL act only on paths present in the diff and in the restorable classes (config, trust), SHALL delete paths that were added, SHALL restore changed or removed files only if a backup exists, and SHALL act on exactly the one path given by `--only <path>` and refuse to act without it.
6. IF the snapshot is missing, a path is outside the allowlist or a path is a symbolic link, THEN THE Lab SHALL refuse that path, name the reason and exit with code 4.
7. THE Lab SHALL report memory and state classes (sessions, logs, caches) in `lab diff` and SHALL NOT restore them.
8. THE Lab SHALL resolve Kiro home with the same rule Kiro documents: use `KIRO_HOME` only if it is absolute, is not a filesystem root and is not the user's home or an ancestor of it; otherwise use `~/.kiro`.
9. EXCEPT for `restore --apply`, THE Lab SHALL leave every file under Kiro home unchanged.

### Requirement 7: Sandbox profile (opt-in) (builders only)

**User Story:** As a learner who wants to try a global feature, I want to run Kiro against a throwaway home folder, so that global writes land somewhere I can delete.

#### Acceptance Criteria
1. WHEN the learner runs `lab sandbox`, THE Lab SHALL create `<app>/.lab/sandbox/{kiro-home,ide-user,ide-ext}`, validate that the planned `KIRO_HOME` value is accepted by the Kiro rule in Requirement 6.8, and print copy-paste launch commands for PowerShell and for POSIX shells.
2. THE printed IDE command SHALL set `KIRO_HOME` and pass the IDE user-data and extensions folders for the sandbox.
3. WHEN the learner runs `lab sandbox --teardown`, THE Lab SHALL delete only `<app>/.lab/sandbox/` after verifying its marker file.
4. THE sandbox documentation SHALL state which behaviors are unverified (separate sign-in, location of IDE-shell state, whether Kiro writes to the real `~/.kiro` for its own files) and SHALL give the fallback order: sandbox, then snapshot with diff and restore, then the manual undo steps in the ledger.
5. THE Lab SHALL NOT require the sandbox for any unit whose scope is P.

### Requirement 8: Content derived from the verified knowledge base

**User Story:** As a learner, I want the lessons to be accurate, so that I do not learn false things about Kiro.

#### Acceptance Criteria
1. THE `lesson.json` of every unit SHALL list its knowledge-base references (file, section, label, one-line claim), and `lab lint` SHALL fail when a referenced file does not exist in the pack's `knowledgeBase` folder.
2. IF a claim carries the label [UNCERTAIN], THEN THE unit SHALL either omit it or present it as a labelled caveat that cites the UNCERTAIN id, and `lab lint` SHALL fail when `uncertainDeps` and the caveats disagree.
3. THE Lab SHALL fail `lab lint` when any learner-visible file (unit text, templates, tutor prompt, Lab output strings) contains AI-provenance text, defined as the case-insensitive patterns "as an AI", "language model", "generated by AI", "AI-generated", "written by AI", "Co-authored-by", "ChatGPT" and "Claude".
4. THE `lab lint` command SHALL warn when a unit contains a run of 25 or more consecutive words that also appears in a knowledge-base file.
5. THE Sources section SHALL list each knowledge-base file used and the original docs URL that file cites.

### Requirement 9: Lean skeleton with one extension seam

**User Story:** As a builder, I want to add a new lesson pack without editing the engine, so that I can reuse the skeleton for another subject.

#### Acceptance Criteria
1. THE skeleton SHALL have zero runtime dependencies and SHALL run on Node.js 18 or later on Windows, macOS and Linux.
2. THE Lab SHALL discover a pack by the presence of `pack.json` in the current folder (or `--pack <dir>`), so that adding a pack requires no change under `skeleton/`.
3. WHEN the builder runs `lab new-pack <dir>`, THE Lab SHALL scaffold a pack containing one working sample unit that passes `lab lint` and `lab test-pack`.
4. THE `pack.json` SHALL declare the unit types with their required section order, the navigation mode (`linear` or `free`), the knowledge-base path and the Pip voice lines, so that two packs can differ in pedagogy without engine changes.
5. THE `skeleton/docs/EXTENDING.md` SHALL document the seam with a minimal example and SHALL be followed on a clean clone to create a third pack in under ten minutes before submission.

### Requirement 10: Two distinct applications

**User Story:** As a judge, I want two clearly different applications built from one skeleton, so that I can see the skeleton's versatility.

#### Acceptance Criteria
1. THE repository SHALL contain `apps/academy/` and `apps/casebook/`, each with its own `README.md`, `package.json` script `lab`, `pack.json` and units, and each SHALL run with `cd apps/<name>` followed by the documented command.
2. THE Academy SHALL use unit type `lesson`, `linear` navigation and a first-time-user audience; THE Casebook SHALL use unit type `case`, `free` navigation and an audience of users whose Kiro setup misbehaves.
3. WHEN the Casebook is added, THE commit history SHALL show no change to files under `skeleton/src/` in the commit that adds `apps/casebook/`.
4. THE 6-day Academy scope SHALL be six lessons (00 to 05) and THE Casebook scope SHALL be three cases, all with scope P.
5. WHERE a curriculum unit is planned but not built, THE pack SHALL list it as `status: planned` and `lab start` SHALL refuse it with a friendly message.

### Requirement 11: Sample lesson

**User Story:** As the project owner, I want one fully built lesson to approve before the rest is built, so that I can judge format, depth and tone.

#### Acceptance Criteria
1. THE build step SHALL deliver the lesson `02-steering-house-rules` in `apps/academy/lessons/` with `lesson.md`, `lesson.json`, `starter/` and `solution/`, and `lab lint` SHALL pass on it.
2. WHEN `lab test-pack` runs on the sample, THE starter SHALL fail exactly the checks listed in the design and THE starter plus `solution/` SHALL pass all required checks.
3. THE sample lesson SHALL require the learner to use Kiro chat at least twice (one default-mode prompt and one prompt that invokes a manual steering file) and to create steering files in the lab workspace.
4. THE sample lesson SHALL carry scope P, SHALL declare the incidental global writes (trust record, chat history) in its ledger and SHALL include `lab peek steering` as its only read of the global form.
5. THE build step SHALL write `REVIEW.md` in the spec folder listing what was built, how to run it, what is verified versus assumed, and decisions the owner must confirm.

### Requirement 12: Tutor custom agent

**User Story:** As a learner who is stuck, I want a helper that gives hints without doing the exercise for me, so that I still learn.

#### Acceptance Criteria
1. THE lab workspace base template SHALL include `.kiro/agents/tutor.md` with read-only tools and no write or shell tool.
2. THE tutor prompt SHALL tell the agent to read `LESSON.md` first, give hints before answers, never print the contents of `solution/`, and stay on the active unit.
3. THE tutor SHALL be optional: no check, step or ledger entry SHALL depend on it.
4. THE tutor file SHALL be removed by `lab clean` together with the lab workspace.

### Requirement 13: Real Kiro usage evidence

**User Story:** As a judge, I want to see real specs, steering, hooks and agents in the repository, so that I can judge how Kiro was used.

#### Acceptance Criteria
1. THE repository SHALL commit `.kiro/` at its root containing: specs (this spec plus one spec each for the engine, the Academy pack, the Casebook pack and the persistence tools), steering files (tech, structure, persistence rules, lesson authoring), hooks, custom agents (lesson author, lesson reviewer, tutor template) and saved prompts (new unit, review unit).
2. THE hooks SHALL include a lesson-lint hook on agent file saves and a guard hook on tool use that blocks agent writes into the real Kiro home, in the `version: "v1"` JSON format.
3. WHEN the first hook is created, THE build SHALL run a smoke test that shows the hook fired (a log line written by the hook) and SHALL record the result in `.kiro/reference/build-log.md`; IF the hook does not fire, THEN the build log SHALL record the failure and `KIRO_USAGE.md` SHALL describe the hook as unconfirmed.
4. THE property-based tests for the engine SHALL be required tasks, not optional, and each SHALL name the property id and the requirement it validates.
5. THE repository SHALL contain `KIRO_USAGE.md` that describes only Kiro features present as files in `.kiro/` or as run results recorded in the build log.

### Requirement 14: Theme and tone

**User Story:** As a learner, I want the tool to be a little spooky and always clear about what to do next, so that it is memorable and easy.

#### Acceptance Criteria
1. THE Lab SHALL print Pip's lines from `pack.json` for start, pass, fail and clean, and SHALL print every error as: what happened, why, and the next command to run.
2. WHEN the environment variable `NO_COLOR` is set or output is not a terminal, THE Lab SHALL print plain text with no color codes.
3. THE Lab SHALL keep every console message free of jokes that hide the fix: the next action SHALL always be on its own line.

### Requirement 15: Submission readiness

**User Story:** As the entrant, I want the repository to satisfy the hackathon rules, so that the submission is valid.

#### Acceptance Criteria
1. THE repository SHALL have an open-source `LICENSE` (MIT), a root `README.md` with run steps for both applications, `.kiro` committed and not ignored, and no secrets.
2. THE repository SHALL be created and committed on or after Oct 30, 2026 with a clean history.
3. THE submission SHALL provide a working-demo link: a GitHub Pages textbook site built by `lab build-site` if time allows, and otherwise the public repository URL with the demo video.
4. THE demo video SHALL be under three minutes and SHALL show a lesson being done in Kiro, the Persistence Model (snapshot, diff, restore), the skeleton seam, and the second application being created from a spec.

## Web Simulator Requirements (added 2026-12-01)

Why: the first-time learner path through a terminal, Git, Node and the `lab` commands was found too confusing (see `build-log.md`, 2026-12-01). The learner path is now a web page that mimics Kiro. Requirements 2 and 5 to 7 describe the command-line tool, which stays in the repository as a builder tool ("builders only"). Requirements 1 and 8 apply unchanged to the web lessons.

Terms: **Simulator** is the browser engine in `skeleton/web/`. **Practice window** is the drawn Kiro-like area on a lesson page. **`sim.json`** is the unit file that describes a practice window.

### Requirement 16: Web simulator is the learner path

**User Story:** As a first-time learner, I want to finish every lesson in my browser, so that I need no install before I reach Kiro itself.

#### Acceptance Criteria

1. THE site SHALL let a learner finish every built unit using only a browser, with no install, terminal, Git, Node or account.
2. WHEN a page loads from `https://<owner>.github.io/kiro-lab/` or from a local static server, THE page SHALL work with relative URLs only.
3. THE site SHALL make no network request at run time other than loading its own files.

### Requirement 17: Lesson page structure

**User Story:** As a learner, I want to read the idea before I practise, so that the exercise makes sense.

#### Acceptance Criteria

1. THE lesson page SHALL show the teaching sections (Why this matters, The idea or Field notes, Worked example) before the practice window.
2. WHEN a unit has a practice, THE page SHALL show the practice window after the teaching text and before Check yourself.
3. THE page SHALL end with folded answers and an optional "Try it in real Kiro" checklist that contains no command-line commands.

### Requirement 18: Simulated Kiro window

**User Story:** As a learner, I want the practice to look and feel like Kiro, so that what I learn carries over.

#### Acceptance Criteria

1. THE practice window SHALL show an activity bar, a file explorer, a tabbed editor and a chat panel, plus the Kiro panels the unit lists.
2. THE window SHALL be operable by keyboard and SHALL have a text label for every control.
3. THE window SHALL state that it is a practice simulator and SHALL use no Kiro logo or trademarked artwork.

### Requirement 19: Checks in the browser

**User Story:** As a learner, I want instant feedback on my files, so that I can fix one thing at a time.

#### Acceptance Criteria

1. WHEN the learner changes a simulated file, THE simulator SHALL re-run the unit's checks on the simulated files.
2. IF a required check fails, THEN THE page SHALL show Pip's hint for that check.
3. WHEN every required check passes, THE page SHALL show Pip's pass message and record the unit as done.

### Requirement 20: Scripted chat

**User Story:** As a learner, I want the practice chat to react to the files I wrote, so that I see why a setting matters, without any account or key.

#### Acceptance Criteria

1. THE chat SHALL answer from prepared rules and the simulated files only, without AI, keys or network.
2. WHEN a steering file is `always` with valid front matter, THE reply SHALL include that file's marker; WHEN a `manual` file is not referenced with `#name` or `/name`, THE reply SHALL NOT include its marker.
3. THE same files and prompt SHALL give the same reply.
4. WHERE the knowledge base marks a behaviour UNCERTAIN, THE simulator SHALL NOT present it as certain and the lesson SHALL say it is untested.

### Requirement 21: Pack format seam

**User Story:** As a pack author, I want a new course to be new files only, so that I never edit the engine.

#### Acceptance Criteria

1. THE simulator SHALL read each unit from `lesson.md`, `lesson.json` and `sim.json` only.
2. WHEN a new `apps/<name>/pack.json` with units is added, THE site builder SHALL publish its section without edits under `skeleton/`.
3. IF a `sim.json` is invalid, THEN THE site builder SHALL fail with the file name and the reason.

### Requirement 22: Persistence in the browser

**User Story:** As a learner, I want to leave nothing behind, so that practising is safe.

#### Acceptance Criteria

1. THE simulator SHALL store progress and file edits only in the browser's `localStorage`.
2. WHEN the learner presses Reset, THE simulator SHALL clear that unit's stored state and restore the starting files.
3. THE simulator SHALL NOT read or write the learner's real Kiro home.

### Requirement 23: Two apps, two sections

**User Story:** As a judge or a learner, I want to open each application on its own, so that the skeleton's versatility is visible.

#### Acceptance Criteria

1. THE site SHALL publish Academy (units 00 to 05) at `/academy/` and Casebook (cases 01 to 03 built; 04 to 07 listed as planned) at `/casebook/`, each with its own index page.
2. THE home page SHALL link both sections and the builders page.

## Non-Functional Requirements

1. Performance: `lab check`, `lab lint` and `lab diff` finish in under two seconds on a lab workspace of fewer than 200 files.
2. Portability: path handling works with Windows and POSIX separators; shell scripts are not required for the Lab; files use LF line endings via `.gitattributes`.
3. Safety: no code path writes outside `<app>/.lab/` except `restore --apply`; `restore --apply` writes only under Kiro home.
4. Privacy: the Lab never prints or stores the content of files under Kiro home unless `--with-backup` is given, and backups stay under the gitignored `.lab/`.
5. Cost: no unit needs more than a handful of short prompts, and each unit states that Kiro charges credits per request. Credit numbers are not claimed until measured.
6. Accessibility: all output is plain text, readable without color, and every instruction has a text form.

## Out of Scope

- Authoring the Academy curriculum beyond the six listed lessons and the Casebook beyond three cases. Outlines for the rest are in `design.md` and are shown as `planned`.
- A hosted tutor or any server the owner runs; collecting learner results from many learners.
- A browser-based checker (File System Access API), GitHub Actions grading, Codespaces, Dev Containers, Kiro Web and Mobile routes, and a custom MCP server for checking (listed as backlog in `design.md`).
- Installing powers, MCP servers, the Kiro CLI or any global package as part of this spec, and any edit under `~/.kiro` by the Lab other than `restore --apply`.
- Kiro Crew apps and the Best Kiro Crew App bonus (needs a separate repo).
