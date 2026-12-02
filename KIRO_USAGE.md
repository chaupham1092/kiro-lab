# How Kiro was used

Everything below points at a file in this repository or an entry in `.kiro/reference/build-log.md`. Where something was not done or not seen working, it says so. Kiro IDE 1.5.49 on Windows was the only Kiro surface used.

## 1. Surfaces: IDE, CLI, Web, Crew
- **IDE**: used for everything (build log entries are tagged IDE 1.5.49).
- **CLI, Web, Crew**: not used. The Kiro CLI was never installed here, so no CLI lesson step was run (task 10.3, optional, stays unticked). The project is not a Crew app and does not target the Crew bonus.
- So there is no IDE-versus-CLI comparison to report.

## 2. Custom agents and subagents
Files: `.kiro/agents/lesson-author.md`, `.kiro/agents/lesson-reviewer.md`, and `skeleton/template/workspace-base/.kiro/agents/tutor.md` (shipped to learners).
- `lesson-author` has write permission only under `apps/`, deny rules for the Kiro home and the agents and hooks folders, and no shell tool. The build log records it writing Academy lessons 00, 01, 03, 04 and 05 and the three Casebook cases. It could not run `lab lint`, so the verification step ran afterwards. That limit is on purpose and it kept unproven content from being committed as "tested".
- `lesson-reviewer` is read-only. It exists as a file, and the build log has no entry showing it used. Its use is not evidenced.
- `tutor` is a template for learners. It was checked against the installed IDE's agent front matter schema (`kiro-static-verification.md`). Whether Kiro loads it in a lab workspace was not observed.
- Not confirmed: whether custom agents inherit workspace steering without a `resources` entry (open item X1 in `facts-to-recheck.md`). The two project agents list the steering glob in `resources`, and no marker-word test of that was run.
- The build log does not say which Kiro app (IDE chat, CLI) ran each agent beyond "IDE 1.5.49" for the surrounding work.

## 3. Hooks
Files: `.kiro/hooks/guard-global-kiro.json`, `.kiro/hooks/lint-unit.json`. A third file, `skeleton/template/workspace-base/.kiro/hooks/lab-guard.json`, ships to learners.
- `guard-global-kiro` (`PreToolUse`, exit code 2 blocks): stops agent tools whose target path or command names the real Kiro home folder. **Observed firing in the IDE.** It blocked a shell call during the engine work, and it blocked the first write of lesson 00. That showed the first version matched any text, including lesson prose, so it was changed to check only target paths and commands (commit 7176943). It protects the "nothing permanent" rule.
- `lint-unit` (`PostFileSave`): runs lint when a lesson or case file is saved. **Not observed firing in the IDE.** Only the script was contract-tested (empty and invalid input exit 0, no files written, under 2 seconds). Reading the IDE bundle showed its matcher accepted only `/` while Kiro passes the raw path, so the matcher was widened to accept `\` too.
- Smoke test (task 3.3): a temporary `PostFileSave` hook fired about 6 seconds after the agent's file-write tool created a file. Not tested: edits to existing files, a save typed in the editor, other triggers, timeouts.
- Rule followed: a hook is enabled only after its script has a contract test.
- Benefit actually seen: the guard caught real mistakes in this repository. The lint hook's benefit is unproven.

## 4. Spec-driven development
Files: `.kiro/specs/kiro-learning-skeleton/` (requirements, design, tasks, REVIEW) and `.kiro/specs/lab-engine/` (requirements, design, tasks). Two specs exist. The parent design planned more (`academy-pack`, `casebook-pack`, `persistence-tools`); they were not written.
- Structure: Requirements-First. The parent spec has numbered requirements with the engine, the formats, the persistence model and the two apps. The design adds the command contract, the data models, the ten correctness properties, an honest "verified versus assumed" table and a risk list. The tasks file has requirement references, a dependency graph and, as `*`, optional tasks.
- `lab-engine` was written before its code (tasks 7.1 to 7.4). Its `tasks.md` is checked by the engine's own `tasks-format` check in a test.
- Whether Kiro's Specs panel lists them and shows Start task buttons was not observed. The `.config.kiro` file was not hand-written.
- Not done: the Analyze Requirements run that the design planned is not recorded anywhere, so it is not claimed. No Bugfix spec was written. Task 9.1 (a Kiro-run `casebook-pack` spec) is unticked, because the Casebook was built from the design and the lesson-author agent instead.
- Versus vibe coding: the specs fixed formats and check types before the content existed, which let the Casebook ship with no engine change. The build log also records where the spec was wrong (spec corrections C1 to C6 applied on day one).

## 5. Steering
Files: `.kiro/steering/` holds `tech.md`, `structure.md`, `persistence.md` (always), `lesson-authoring.md` (fileMatch on `apps/**/lessons/**` and `apps/**/cases/**`), `submission-checklist.md` (manual), and the hackathon files `kiroween-2026-hackathon.md`, `kiro-writeup-playbook.md` and `skeleton-crew-strategy.md` (workspace rules that keep the deadline, judging criteria and category in every session).
- The strategy: short always-files for hard rules (zero dependencies, nothing written to the real Kiro home, file layout), a fileMatch file for lesson writing, and a manual file for the submission.
- Which steering change helped most was not measured. The persistence rule is the only one with a mechanical backstop, the guard hook.
- From the IDE bundle (read only) the repo records how always steering is sent: wrapped in "Included Rules", re-sent every tenth reply within a 10,000 character budget. The persistence file was kept under 40 lines.
- Not observed: that `fileMatch` loads every time a matching file is read (the lesson file itself says this), and a marker-word test of agents inheriting steering.

## 6. MCP
There is no `.kiro/settings/mcp.json` and the project ships no MCP server. It uses no MCP at run time (no network, no server). MCP is therefore not part of this entry's Kiro usage. A planned Casebook case about a mute MCP server (07) is only a planned entry.
- A browser and a computer-control MCP were available to the build environment for checking pages. The build log records one page check ("Built pages checked in a browser", commit 389711a). That is tooling use, not a feature of the product.

## 7. Powers
No power is installed as a project dependency and none is shipped to learners. The build log does not record using the Context7 or Exa powers, even though the design says they might be noted. Not claimed.

## 8. Property-based testing
Files: `skeleton/test/*.test.mjs`. There is no fast-check; properties are seeded loops (`seeded` and `rnd` in `skeleton/test/helpers.mjs`).
- Properties covered (named in tests): 1 path containment, 2 clean removes only the workspace and is idempotent, 3 front matter round trip, 4 diff and restore on a fake Kiro home, 5 check purity and determinism, 6 section order validator, 7 Kiro home acceptance rule, 8 provenance lint, 9 read-only commands leave Kiro home unchanged, 10 undo is complete for every unit. A scaffolded-pack property (8 seeded names) was added for `new-pack`.
- Result: the suite grew from 77 to 156 tests. The full run passes 156/156 on this machine. Earlier the timing assertion in `hooks.test.mjs` (a script must finish in under 2 s) failed only when the whole suite ran in parallel on a loaded machine; the file passes 11 of 11 when run alone.
- Did PBT catch a bug unit tests missed? **No counter-example story is recorded in the build log, so none is claimed.**

## 9. Saved prompts
`.kiro/prompts/new-unit.md` and `review-unit.md` (use `$ARGUMENTS`). They were used as the brief for the lesson-author agent in the build log. That they appear as slash commands in the IDE was not observed.

## 10. What was verified without driving the IDE
`.kiro/reference/kiro-static-verification.md` (2026-11-30) checked every hook, steering, agent, prompt and spec file the project ships against the installed IDE bundle's schemas, and a fresh clone ran `npm test`, `lab lint` and `lab test-pack` in both apps. The same file lists what was not observed in the live UI (hook firing for edits, custom agents loading, the Specs panel, the sandbox launch, and others).
- The interactive walkthrough in a Kiro window was stopped because it was too slow, and the build log says so.

## 11. Lessons and surprises
- A hook that matches text blocks harmless text. The guard stopped the project's own documentation until it was narrowed to paths and commands.
- An agent without a shell tool is a useful limit. Its output has to go through the real checks before anyone trusts it.
- Reading the installed IDE's code settled questions the documentation left open (trigger names, matcher behaviour, how steering reaches the model), and it changed lesson text.
- Kiro's `LESSON.md` opened as a Markdown preview, the send button sent and Enter did not, and the first reply to the steering marker exercise did not include the marker even though the file was right. The lesson was rewritten to allow for model variance.
- Node 22 rejects `node --test <folder>`, so the test script passes a glob.

## 12. The web simulator (added after the first learner test)

The first learner test of the command-line course was too confusing: terminal, Git, Node, two folders, and a command with many subcommands before Kiro even opened. The product was changed to a web course that mimics Kiro. The specification added requirements 16 to 23 in `.kiro/specs/kiro-learning-skeleton/requirements.md` and a Web Simulator section in `design.md`.

- **Simulator engine:** `skeleton/web/` holds browser-safe ES modules with no Node imports: a virtual file tree (`vfs.mjs`), the same check types as the CLI (`checks.mjs`), a scripted chat with prepared replies (`chat.mjs`), hook reading and firing (`hooks.mjs`), a pack validator (`pack.mjs`), localStorage progress (`progress.mjs`), and the DOM practice window (`ui/`). `npm run build-site` copies it to `docs/sim/`. There is no bundler, no framework and no network at run time.
- **Nothing permanent:** the page never touches the real Kiro home. Its fake home is a read-only copy inside the page, except in lesson 05, which teaches how to undo changes to a practice home. Progress and edits live in `localStorage` under `kiro-lab:v1:<app>:<unit>` and the Reset button clears them.
- **Scripted chat, honestly labelled:** there is no AI in the page. Replies are prepared and react to the files the learner writes. The page says so. Real Kiro replies vary, and the lessons say that too.
- **Verification:** unit tests cover the engine, the pack validator, every unit's start and end state, the hooks, and a playthrough audit of every task sequence (`skeleton/test/web-playthrough.test.mjs`). A browser check of the simulator on the live site is left for the user.
- **The lower-model review:** a model switch part-way through the conversion left too little teaching text and some task steps that did not match the page. `lab lint` and the playthrough audit caught it, and the text was rebuilt from the approved versions. The evidence is in the build log.
