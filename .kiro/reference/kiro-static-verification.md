# Static verification of Kiro files and claims (2026-11-30, Kiro IDE 1.5.49)

No Kiro window was driven for this check. The IDE bundle was read only: `%LOCALAPPDATA%\Programs\Kiro\resources\app\extensions\kiro.kiro-agent\dist\extension.js` (about 19.9 MB, IDE 1.5.49).

## 1. Fresh clone run
Clone of the local repo at `content-build` (commit 389711a) into `%TEMP%\kiro-lab-build-static`, deleted afterwards.
- `npm test`: exit 1 on a loaded machine, 76 of 77 pass. The failure was test 36 in `hooks.test.mjs`, the "finishes under 2 s" timing assertion for `lint-unit.mjs`, while the whole suite ran files in parallel. `node --test skeleton/test/hooks.test.mjs` alone passed 11 of 11. An earlier run in the same clone was disturbed by a second concurrent run and is not counted.
- `apps/academy`: `lab lint` exit 0, `lab test-pack` exit 0.
- `apps/casebook`: `lab lint` exit 0, `lab test-pack` exit 0.

## 2. Kiro files checked against the bundle
| What | Bundle evidence | Files | Result |
|---|---|---|---|
| Hook file schema | zod schema: `version` literal `v1`, `hooks` min 1, hook fields name, description, trigger, matcher, action (command or agent), timeout (int >= 0), enabled, confirm | `.kiro/hooks/*.json`, `workspace-base/.kiro/hooks/lab-guard.json`, lesson 04 and case 01 hook files | All valid. Case 01 starter's `PromptSubmit` is the intended bug. |
| Trigger names | Loader alias table `SUa` (PascalCase names plus camelCase aliases such as `promptSubmit`, `fileEdited`); unknown name: hook skipped, log warning "[hooks] Hook trigger is not a recognized name" | same | All shipped triggers recognised except the intended bug. |
| Tool matchers | Tool IDs `fs_write`, `fs_append`, `str_replace`, `delete_file`, `execute_bash`, `execute_pwsh` exist; matcher is a regex tested against the tool ID | `guard-global-kiro.json`, `lab-guard.json` | Valid. |
| File matchers | `file_path` and the matched path are the raw `path` argument of the agent's file tool; create fires PostFileCreate then PostFileSave; write, append, replace fire PostFileSave | `lint-unit.json`, lesson 04 `save-log.json` | `lint-unit` matcher only accepted `/`. Fixed to `apps[\\/].*[\\/](lessons|cases)[\\/]`. `save-log` matches the file name, fine. |
| Steering front matter | Schema: inclusion `always|fileMatch|manual|auto`, fileMatchPattern string or array, name, description. Always = `inclusion` is `always` or missing. Slash commands only for manual and auto | lesson 02 solution, case 02 starter and solution | Valid. Case 02 starter's leading blank line is the intended bug. |
| Agent Markdown | Front matter schema: name, description, tools (string or array), excludedTools, model, effortLevel, includeMcpJson, includePowers, mcpServers, resources, permissions `{rules:[{capability, match?, exclude?, effect: allow|deny|ask|evaluate}]}`, welcomeMessage, dispatchKind, hooks | `workspace-base/.kiro/agents/tutor.md`, `.kiro/agents/lesson-author.md`, `lesson-reviewer.md` | Valid. |
| Saved prompts | `.md` files, `$ARGUMENTS` placeholder (see `interactivity-capabilities.md` 6.1) | `.kiro/prompts/new-unit.md`, `review-unit.md` | Valid. |
| tasks.md | Checkbox tasks, `- [ ]* ` optional, `_Requirements:_`, `# Implementation Plan`, `## Task Dependency Graph` with non-empty `waves` (`05-specs.md` 10.3) | lesson 03 solution, case 03 starter and solution | Valid. Case 03 starter's `## Task N` headings and missing graph are the intended bug. |
| requirements.md, design.md | Headings per `05-specs.md` 10.1 and 10.2 | lesson 03 solution, case 03 starter | Valid. |

## 3. How always steering reaches the model (bundle)
- `serializeSteeringDocuments` writes `## Included Rules`, then the note "[System-injected rules - apply these constraints to your work, but continue answering the user's request. Do not acknowledge or summarize these rules in your response.]", then one `### <name> [Workspace|Global]` block per file inside `<user-rule id=<name>>` fences.
- `PopulateSteeringNode` collects documents per execution (always files plus fileMatch files for the files in context) and emits a "steering" action on the first turn of a session.
- `refreshAlwaysIncludedSteering` re-sends always files in a `<steering-reminder>` message when the number of assistant messages is a non-zero multiple of 10, within a 10,000-character budget, and skips if that would pass 90% of the model's input window.
- A `#name` reference uses an "Included Rules (<name>)" wrapper that says "You MUST adhere to these instructions exactly as written".

## 4. Claims reworded in the 9 built units
- Lesson 00: LESSON.md "may already open formatted"; send button; a read-only listing may ask with Allow / Deny / Always deny.
- Lesson 01: "reads run silently" now attributed to the documentation, plus the observed approval for a read-only shell command; the four-button table is "the documentation lists", with the observed three-button prompt.
- Lesson 02: new session after creating files; send button; one retry; quote question as fallback; reply-format rule wording; how always files reach the model [VERIFIED-bundle]; "model may not follow every time" listed as not settled.
- Lesson 03: "the task list stops working" for `## Task` headings reworded to what the format check reports.
- Lesson 04: unknown trigger now skipped with a log warning [VERIFIED-bundle], aliases named; `file_path` is the tool's raw path; matcher advice for both separators; which tools send PostFileSave [VERIFIED-bundle], edit case still unobserved.
- Lesson 05: Part C handles a prompt without Always allow.
- Case 01: run-time handling of an unknown trigger now from the bundle, still unobserved; output panel attributed to the documentation.
- Case 02: new session, send button, and a missing marker does not prove the file was skipped.
- Case 03 and all units: LESSON.md "may already open formatted".

## 5. Still not observed in the live UI
- Whether a hook with an unknown trigger shows any warning on screen, and where Kiro's hook log appears.
- PostFileSave for an agent edit of an existing file; no firing for a hand edit; `lint-unit` and `guard-global-kiro` firing and blocking in this repo.
- Whether Always allow appears on other approval prompts, and which choices it offers.
- Whether the reply-format rule wording makes the CRYPT-ALWAYS marker appear more often.
- Why LESSON.md opened as a preview (see `facts-to-recheck.md`, 2026-11-30); content-build ships no editor setting.
- The `/` slash list showing `crypt-manual` and not `crypt-always`; `#crypt-manual` inclusion.
- Custom agents `tutor`, `lesson-author`, `lesson-reviewer` loading, and whether they receive steering (X1); saved prompts as slash commands.
- Quick Spec questions, the Specs panel and Start task buttons for hand-made specs.
- Lesson 05 Part C sandbox launch.
