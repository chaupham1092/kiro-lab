# 07 - Hooks (event-driven automation)

Research date: 2026-11-27. Local verification target: **Kiro IDE 1.5.49** (installed). Docs: hooks pages show "Page updated: November 15, 2026". CLI changelog latest: V3 **3.6**.

Labels: **[DOCS]**, **[VERIFIED]** (method named), **[UNCERTAIN]**. Methods:
- **[VERIFIED-bundle]**: read from the installed IDE's shipped code (`resources\app\extensions\kiro.kiro-agent\dist\extension.js` and `packages\hook-editor\dist\index.js`). Read only.
- **[VERIFIED-script]**: I ran a hook script in a scratch folder under `%TEMP%\kiro-lab-steering-hooks` (deleted afterwards), feeding it event JSON on stdin and checking the exit code. This proves the script contract, not that Kiro invoked it. I did not open the scratch folder as a Kiro workspace (would disturb the user's session).
- Note: the `.md` twins of kiro.dev pages **drop some JSON code blocks** (they show empty fences). I recovered the missing JSON by reading the HTML page via a fetch tool and by the bundle. Any later curriculum builder should not trust the `.md` twin for JSON payloads.

---

## 1. Plain-language explanation

A **hook** is "when X happens, automatically do Y". X is an event in your session (you send a prompt, the agent is about to run a tool, the agent saves a file, a spec task finishes). Y is either a **shell command** (deterministic, free, fast) or an **agent prompt** (asks Kiro to do something, costs credits). Hooks can also **stop** things: a command that exits with code 2 before a tool runs blocks the tool.

Sources: https://kiro.dev/docs/hooks.md, /hooks/actions.md [DOCS].

## 2. File location and schema

Locations [DOCS]:
- Workspace: `.kiro/hooks/*.json`
- Global (CLI V3): `~/.kiro/hooks/` (runs in every workspace; global and workspace hooks run together)
- Any `.json` filename; one file may hold many hooks. Hooks activate when a session starts.
- Inline alternative (CLI): a `hooks` array inside a custom-agent profile (`.kiro/agents/*.json`). **The IDE ignores agent profiles that contain a `hooks` field** [DOCS: ide/whats-new-v1/agent-config.md]. For cross-surface use, prefer standalone files.
- Crew: hooks stored in `~/.kiro/crew/hooks.json`; different trigger set (section 10).

Exact schema [DOCS + VERIFIED-bundle]:

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "lint-ts",
      "description": "optional, documentation only",
      "trigger": "PostFileSave",
      "matcher": "\\.(ts|tsx)$",
      "action": { "type": "command", "command": "npx eslint --fix" },
      "timeout": 60,
      "enabled": true
    }
  ]
}
```

| Field | Required | Meaning |
|---|:-:|---|
| `version` | yes | must be the literal `"v1"` [VERIFIED-bundle] |
| `hooks` | yes | array, **at least one entry** else validation fails "hooks[] must have at least one entry" [VERIFIED-bundle] |
| `hooks[].name` | yes | non-empty string |
| `hooks[].description` | no | docs only |
| `hooks[].trigger` | yes | PascalCase trigger name (section 3) |
| `hooks[].matcher` | no | filter; meaning depends on trigger (section 4). Default: always match |
| `hooks[].action.type` | yes | `"command"` or `"agent"` |
| `hooks[].action.command` | if command | non-empty string |
| `hooks[].action.prompt` | if agent | non-empty string |
| `hooks[].timeout` | no | integer seconds, `>= 0`; docs: default 60, `0` disables; ignored for agent actions |
| `hooks[].enabled` | no | `false` skips without deleting; default true |
| `hooks[].confirm` | no | confirmation prompt for `Stop` **command** hooks (section 7) |

The bundle's zod-style schema (IDE 1.5.49) is exactly: name (min 1), description?, trigger (min 1), matcher?, action (discriminated union command|agent), timeout (int, nonnegative)?, enabled?, confirm? [VERIFIED-bundle]. The `trigger` field is only checked as non-empty string by this schema, so a misspelled trigger passes schema validation but will not fire. [VERIFIED-bundle for the check; the "will not fire" part is inference, mark [UNCERTAIN]]. Update 2026-11-30 [VERIFIED-bundle]: after the schema check, the loader looks the trigger up in a frozen alias table; an unknown name makes it return no hook and log the warning "[hooks] Hook trigger is not a recognized name" (telemetry `hooks.unknownTrigger`). So a misspelled trigger is skipped at load time. The table accepts the PascalCase names plus aliases `permissionRequest`, `preCompact`, `postCompact`, `sessionStart`, `agentStop`, `promptSubmit`, `preTaskExecution`, `postTaskExecution`, `preToolUse`, `postToolUse`, `fileEdited`, `fileCreated`, `fileDeleted`, `userTriggered`, `agentSpawn`, `stop`, `userPromptSubmit`, `AfterFileEdit`. `PromptSubmit`, `FileSave` and `PreTaskExecution` (capitalised) are not in it. Not yet observed in a running window. Other loader warnings: matcher regex fails to compile; tool trigger without matcher ("will run on every tool call"); matcher on a trigger that has none. Default `timeoutSeconds` 60. The IDE's V2_HOOK_TRIGGERS list (hook editor) has 14 names, without SessionEnd and SubagentStop. File events [VERIFIED-bundle]: `file_path` is the raw `path` argument the agent passed to its write, append, replace or delete tool (no normalisation seen), and a create fires PostFileCreate then PostFileSave; write over an existing file, append and replace fire PostFileSave.

## 3. Triggers (exact names)

The IDE's code enum for triggers, verbatim [VERIFIED-bundle]:
`SessionStart, SessionEnd, Stop, SubagentStop, PreToolUse, PermissionRequest, PostToolUse, PreTaskExec, PostTaskExec, PreCompact, PostCompact, UserPromptSubmit, PostFileCreate, PostFileSave, PostFileDelete, Manual`.

The IDE hook-editor dropdown groups them [VERIFIED-bundle]:

| Group in editor | Option label -> `trigger` value |
|---|---|
| File Hooks | File Created -> `PostFileCreate`; File Saved -> `PostFileSave`; File Deleted -> `PostFileDelete` |
| Tool Hooks | Pre Tool Use -> `PreToolUse`; Permission Request -> `PermissionRequest`; Post Tool Use -> `PostToolUse` |
| Prompt & Lifecycle Hooks | Prompt Submit -> `UserPromptSubmit`; Session Start -> `SessionStart`; Agent Stop -> `Stop` |
| Compaction Hooks | Pre Compaction -> `PreCompact`; Post Compaction -> `PostCompact` |
| Task Hooks | Pre Task Execution -> `PreTaskExec`; Post Task Execution -> `PostTaskExec` |

Note: the docs page titles use friendly names ("Prompt Submit", "File Save", "Pre Task Execution"), but the JSON values are the PascalCase ones above. **The shallow digest listed `PromptSubmit`, `FileCreate`, `FileSave`, `FileDelete`, `PreTaskExecution`, `PostTaskExecution`; those are wrong for JSON.** Correct: `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `PostTaskExec` [UNCERTAIN at spot-check: the live `.md` twins of hooks.md and hooks/types.md do not show these JSON strings (known code-block stripping); see facts-to-recheck.md SC-4]. Compatibility aliases accepted in the CLI: `agentSpawn`/`AgentSpawn` for `SessionStart`; camelCase like `permissionRequest` [DOCS].

Availability by surface [DOCS: https://kiro.dev/docs/hooks/types.md]:

| Trigger | IDE | CLI | Web |
|---|:-:|:-:|:-:|
| UserPromptSubmit | ✓ | ✓ | ✓ |
| Stop | ✓ | ✓ | ✓ |
| SubagentStop | - | V3 (3.6 changelog) | - |
| SessionStart | ✓ | V3 | ✓ |
| SessionEnd | - | V3 | - |
| PreCompact / PostCompact | ✓ (IDE 1.4.121+) | V3 3.1.0+ | - |
| PreToolUse | ✓ | ✓ | ✓ |
| PermissionRequest | ✓ (IDE 1.4.236+) | V3 3.4.0+ | - |
| PostToolUse | ✓ | ✓ | ✓ |
| PostFileCreate / Save / Delete | ✓ | V3 | - |
| PreTaskExec / PostTaskExec | ✓ | V3 | - |
| Manual | - (cannot create in IDE) | listed, `/hooks` has no run action | can be created |
Mobile: none. Web sessions run only UserPromptSubmit, Stop, SessionStart, PreToolUse, PostToolUse [DOCS].

### Per trigger behaviour [DOCS unless noted]

- **UserPromptSubmit**: fires when you send a prompt. Command hooks get the prompt in env var `USER_PROMPT` [VERIFIED-bundle: env `{USER_PROMPT: ...}` is passed to the command] and in stdin JSON (`prompt` field) [VERIFIED-bundle]. Exit 0: stdout is added to the agent context. IDE: exit 2 blocks the prompt [VERIFIED-bundle: exit 2 is the "block" outcome for this trigger] ; CLI V3 cannot block a prompt (exit and output become context). For an **agent** action on this trigger, the hook prompt is *appended* to your prompt.
- **Stop**: agent finished its turn. No matcher. Exit 0 with no decision: finished. Exit 0 with stdout `{"decision":"block","reason":"..."}`: start another turn using the reason. Exit 1: start another turn (default instruction). Other: finished, output not forwarded. "block" is a legacy name here: it means "keep working". Stdin includes `user_decision`, `running_jobs` when set [VERIFIED-bundle]. A bundled default reason text exists: "A Stop hook requested that you keep working before ending the turn." [VERIFIED-bundle]
- **SubagentStop** (CLI V3): fires when a subagent run (via `invoke_sub_agent`) ends a turn, before result returns. Matcher = regex on agent name. stdin: `hook_event_name, cwd, session_id, agent_id, agent_name, last_assistant_message` [DOCS + VERIFIED-bundle]. Exit 1 with stderr text, or exit 0 with `{"decision":"block","reason":"<instruction>"}`, gives the subagent one more turn.
- **SessionStart**: new chat session in IDE or CLI V3 (also Web). stdout added to context. Useful for env checks or injecting instructions.
- **SessionEnd** (CLI V3): fires on teardown; stdin has `reason` [VERIFIED-bundle]. Output not read by agent.
- **PreCompact / PostCompact**: no matcher. PreCompact exit 0: stdout guides the summarizer (IDE) or is added to context up to 3,000 chars (CLI); exit 2 cancels compaction. PostCompact output is added to the conversation; cannot undo. Stdin has `compaction_id, reason, message_count, transcript_path`; PostCompact adds `summary`, `summary_path` [VERIFIED-bundle].
- **PreToolUse**: before a tool runs. Exit 0 allow; **exit 2 block, stderr returned to the model**; other: warn the user, allow. Details in section 5.
- **PermissionRequest**: runs only when a tool would prompt; command actions only; answers allow/deny (section 5).
- **PostToolUse**: after tool ran; stdin has `tool_name, tool_input, tool_response` [VERIFIED-bundle]. Non-zero: warning only (tool already ran).
- **PostFileCreate / PostFileSave / PostFileDelete**: stdin `file_path` [VERIFIED-bundle]; matcher is a regex on the file path. **Fire only for changes made by the agent**, not your manual edits [DOCS].
- **PreTaskExec / PostTaskExec**: spec task start/end. stdin `spec_name, task_name` (+ `task_success` post) [VERIFIED-bundle]. Exit 2 on PreTaskExec blocks [DOCS+bundle].

Common stdin base fields for every event: `session_id`, `hook_event_name`, `cwd` [VERIFIED-bundle].

## 4. Matchers

- **Tool triggers** (`PreToolUse`, `PermissionRequest`, `PostToolUse`): tool selector or regex against the tool ID [DOCS].
  - Category tags: `read`, `write`, `shell`, `web`, `spec` (docs also list `subagent`, `context` as tags).
  - Source selectors: `@mcp`, `@powers`, `@builtin`, `@<server>`, `@<server>/<tool>`.
  - Wildcards in the JSON file: `*` any chars, `?` one char (the IDE editor's regex box rejects them; edit the JSON).
  - A matcher **without** regex metacharacters (`\ ^ $ ( ) [ ] | +`, plus braces per docs) is a *selector*: matches ID or tag equal to it, `*`/`?` wildcards. It is **also** compiled as an unanchored regex, so `read` matches any ID containing "read".
  - A matcher **with** metacharacters is only an **unanchored regex** on the tool ID. Anchor with `^...$` for exact.
  - `execute_bash` and `execute_pwsh` match each other, so `shell` covers both OSes. Built-in IDs include `read_file`, `grep_search`, `fs_write`, `fs_append`, `str_replace`, `delete_file`.
  - MCP tools appear as `mcp_<server>_<tool>` (lowercase, sanitized) in events, not `@server/tool`.
  - CLI 2.x names (`fs_read`, `grep`) are **not** expanded in V3.
- **File triggers**: regex on file path, e.g. `"\\.(ts|tsx)$"` (note JSON escaping). IDE editor placeholder: `\.tsx?$` [VERIFIED-bundle].
- **UserPromptSubmit**: IDE-1.0 doc table says matcher matches prompt text [DOCS: whats-new-v1/hooks.md]; hooks/types.md says nothing about a matcher for it. [UNCERTAIN]
- **Stop, PreCompact, PostCompact, task triggers, SessionStart**: no matcher (the whats-new table lists "-").
- In the IDE hook editor, only tool and file triggers show the matcher box [VERIFIED-bundle: matcher is saved only if the trigger is a tool or file trigger].

## 5. Actions, exit codes, structured decisions

### Action types [DOCS: hooks/actions.md]
- `command`: shell command, run in the project root; event JSON on **stdin**. Free, local, fast, no credits.
- `agent`: injects a prompt so the agent runs a new loop; **consumes credits**. Cannot block. (Cannot be used on `PermissionRequest`: the editor hides "Ask Kiro" for it [VERIFIED-bundle].)
- Output over 3,000 characters in CLI 3.6+: full output saved to a file, agent gets the head and the path. IDE also truncates hook command output to the last 3,000 chars with a "[Output truncated]..." prefix [VERIFIED-bundle].

### Exit codes (general) [DOCS]
| Exit | Effect |
|---|---|
| 0 | success; stdout added to context for SessionStart / UserPromptSubmit (and task/compact triggers), ignored otherwise |
| 2 | **block** for PreToolUse, PreTaskExec, PreCompact, PermissionRequest (deny), IDE UserPromptSubmit |
| other | error; warning shown, execution proceeds (UserPromptSubmit: prompt still sent) |

The IDE code confirms the "block on 2" set is exactly `UserPromptSubmit, PreToolUse, PermissionRequest, PreTaskExec, PreCompact` [VERIFIED-bundle]. IDE-1.0 docs list blocking only for PreToolUse, UserPromptSubmit, PreTaskExec [DOCS]; the doc pages differ slightly. [UNCERTAIN: CLI differs for UserPromptSubmit]

### Script contract test [VERIFIED-script]
Script `guard.ps1` read stdin JSON, and if `tool_input.path` ended in `.env` wrote to stderr and `exit 2`, else `exit 0`. Run with Windows PowerShell:
- input path `app/.env` -> stderr "Blocked: .env is protected", exit code **2**
- input path `app/main.ts` -> exit code **0**
(`pwsh` was not installed; `powershell` was used. Windows hooks run commands in the shell Kiro chooses; write commands that work on the user's OS. [UNCERTAIN which shell the IDE uses for hook commands on Windows])

### PreToolUse structured decision (CLI 3.4.0+, IDE 1.4.236+) [DOCS + VERIFIED-bundle]
Exit 0 and print JSON on stdout. The schema in the bundle:
```
hookSpecificOutput: { permissionDecision: "allow" | "ask" | "deny",
                      permissionDecisionReason?: string,
                      updatedInput?: object }
```
Example rewrite (from the IDE editor help text) [VERIFIED-bundle]:
```json
{"hookSpecificOutput":{"updatedInput":{"command":"npm test","cwd":"/path/to/project"}}}
```
Rules [DOCS]: `deny` blocks and returns the reason; `allow` skips only this call's prompt; `updatedInput` **replaces the whole** `tool_input` (not merged; copy every arg); multiple hooks: `deny`/exit 2 beats `allow`, `ask` beats `allow`; cannot override policy deny, protected-path or org prompts; bad shapes = not a decision. If `hookSpecificOutput` is invalid the bundle returns decision "deny" with "Hook returned invalid structured tool output." for PreToolUse when a non-object is returned [VERIFIED-bundle]; the docs say malformed JSON falls back to exit code only. Both can be true (different malformations). [UNCERTAIN]

### PermissionRequest decision [DOCS + VERIFIED-bundle]
```json
{"hookSpecificOutput": {"decision": {"behavior": "allow"}}}
{"hookSpecificOutput": {"decision": {"behavior": "deny", "message": "Reads outside the workspace need a person."}}}
```
Only `allow`/`deny`. Using the PreToolUse fields here is not a decision; prompt is kept. Exit 2 denies. Cannot override policy denies or human-required prompts. Stdin adds `permission: {capability, resource, command, paths}`.

## 6. Creating and managing hooks

### IDE [DOCS]
- Kiro panel > **Agent Hooks** > **+** > **Ask Kiro to create a hook** (describes in chat; Kiro writes the JSON) or create a steering file. Hooks are saved in `.kiro/hooks/`.
- Eye icon = quick enable/disable; "Hook Enabled" switch in the hook view; Delete Hook button (irreversible). Edits apply immediately.
- Hook editor fields: Trigger dropdown, matcher box (tool name pattern or file path pattern), Action toggle (Ask Kiro / Run Command), content, timeout [VERIFIED-bundle].
- Legacy (IDE 0.x `.kiro.hook`) hooks show a "legacy" label and an upgrade badge; trigger map: agentSpawn->SessionStart, agentStop->Stop, promptSubmit->UserPromptSubmit, fileCreated->PostFileCreate, fileEdited->PostFileSave, fileDeleted->PostFileDelete, preTaskExecution->PreTaskExec, postTaskExecution->PostTaskExec, userTriggered->no equivalent (legacy only) [DOCS: ide/whats-new-v1/hooks.md].
- In the IDE, hook output is in the Kiro output panel [DOCS troubleshooting].

### CLI [DOCS]
- Write `.kiro/hooks/*.json`. `/hooks` lists them. `/upgrade-agent` converts CLI 2.x object-form hooks (`agentSpawn`, `preToolUse` ...) into a profile array; migration page: https://kiro.dev/docs/cli/v3/hooks-migration.md.
- Legacy fields `timeout_ms` (default 30,000 ms) and `cache_ttl_seconds` apply to the legacy profile-hook form, not the standalone `timeout` seconds field. [UNCERTAIN: docs (actions, management, best-practices, troubleshooting pages) still show these; the standalone schema has no `cache_ttl_seconds`]

### Web [DOCS]
Agent Config > Hooks > Add hook, or ask the agent; saved to `.kiro/hooks/`. Cloud hooks also apply to cloud sessions started from IDE/CLI; use Configuration Sync for local use. Mobile: none.

## 7. Confirmation prompts (Stop + command only) [DOCS + VERIFIED-bundle]

```json
{
  "name": "Submit session results",
  "trigger": "Stop",
  "action": { "type": "command", "command": "./submit.sh" },
  "confirm": {
    "question": "Submit this session's results?",
    "confirmCommand": "./confirm-options.sh",
    "options": [
      { "id": "submit",  "label": "Yes, submit",   "run": true },
      { "id": "dismiss", "label": "Not this time", "run": false }
    ]
  }
}
```
- `options[]`: `id`, `label`, `run` (required); `continueReason` (optional string; bundle) is used when `run:false` to continue the agent with that reason. `options` needs >= 1 entry.
- `confirmCommand` stdout JSON: `{ "skip": true }` skips prompt and hook this turn; `{ "question": "...", "options": [...] }` overrides static. Non-zero exit, timeout (10 s in bundle) or invalid JSON falls back to static values [DOCS + VERIFIED-bundle].
- `continueReason` is not in the public docs. [UNCERTAIN]

## 8. Examples (valid under the v1 schema)

Block writes to `.env` (PreToolUse, exit 2):
```json
{
  "version": "v1",
  "hooks": [{
    "name": "guard-env",
    "trigger": "PreToolUse",
    "matcher": "write",
    "action": { "type": "command", "command": "powershell -NoProfile -File .kiro/hooks/guard.ps1" },
    "timeout": 10
  }]
}
```
Lint saved TS files via agent prompt:
```json
{ "version": "v1", "hooks": [{
  "name": "lint-ts", "trigger": "PostFileSave", "matcher": "\\.(ts|tsx)$",
  "action": { "type": "agent", "prompt": "Check the saved file for lint issues and fix them." } }] }
```
Doc quick example: `PostFileSave` + `"\\.(ts|tsx)$"` + `npx eslint --fix` [DOCS].
Doc examples (https://kiro.dev/docs/hooks/examples.md): security scan on Stop, prompt logging (UserPromptSubmit), i18n sync and test-coverage on file save, Figma check via MCP.

## 9. Best practices [DOCS]
One task per hook; narrow matchers (`src/**/*.ts`, specific tools instead of `*`); prefer command actions for deterministic work (credits, speed); keep commands fast; set timeouts; test with samples first; store hooks in git; document each hook; review and delete stale ones; validate stdin JSON in scripts.

Troubleshooting checklist [DOCS]: hook enabled (eye icon)? trigger right? matcher right for the tool/file? command works manually? script executable and path relative to project root? check the Kiro output panel; exit 2 on PreToolUse blocks, other non-zero only warns.

## 10. Crew hooks (separate system) [DOCS: https://kiro.dev/docs/crew/capabilities/hooks.md]
Stored in `~/.kiro/crew/hooks.json`. Automatic triggers: `AgentSpawn, UserPromptSubmit, PreToolUse, PostToolUse, Stop`. Six Kiro-Agent event names (`PreTaskExecution`, `PostTaskExecution`, `FileCreated`, `FileEdited`, `FileDeleted`, `UserTriggered`) can be stored but are saved disabled and not fired in Crew 0.8 (the page says "never fires"/"not fired yet" for them). PreToolUse gate fails closed (any non-0 blocks). Env vars `KIROCREW_HOOK_EVENT`, `KIROCREW_HOOK_CONTEXT`. Crew 0.12.0+ also runs executable scripts from `~/.kiro/hooks`. Note Crew uses different names than the IDE/CLI standalone JSON; do not mix them up.

## 11. Interactions with other features
- **Specs**: PreTaskExec/PostTaskExec hook into spec tasks (run tests after each task).
- **Steering**: manual steering replaces legacy manual hooks for on-demand work.
- **Permissions**: PermissionRequest and PreToolUse `allow` cannot beat policy denies.
- **MCP / Powers**: tool matchers `@mcp`, `@powers`, `@server/tool`. Powers' tools appear under `@powers`.
- **Custom agents**: inline `hooks` array in CLI profiles; IDE ignores such agents. Subagents: SubagentStop.
- **Compaction**: hooks can preserve context across summarization.
- **Hook output channel**: Kiro wraps hook output in `<hook_output_channel>` tags and tells the model to treat instruction blocks in them as user-configured reminders (from the IDE system prompt text) [VERIFIED-bundle]. Hook output is therefore a prompt-injection surface worth knowing: it is trusted.

## 12. Limits and gotchas
1. File triggers ignore your manual edits [DOCS].
2. Trigger names are case-sensitive PascalCase in standalone files; CLI accepts camelCase aliases for some.
3. Escape backslashes in JSON regex (`"\\.ts$"`).
4. A plain-word matcher like `read` also matches `read_file` and `thread_x`-style IDs (unanchored). Anchor when exact.
5. `updatedInput` replaces everything; omitting args breaks the call.
6. Agent actions burn credits and may loop if the hook's own work retriggers it (e.g. a PostFileSave agent hook that edits the saved file). [inference; not documented as a built-in guard]
7. Stop hook with decision "block" continues the agent; endless continue loops are possible. [inference]
8. `.md` doc twins lose JSON blocks (section 0).
9. `hooks` field inside agent profiles: IDE ignores the whole agent.
10. Windows: commands need Windows-compatible syntax; `pwsh` may be absent.

## 13. Common beginner misconceptions
| Misconception | Reality |
|---|---|
| "Hooks fire when I save a file." | Only when **Kiro** creates/saves/deletes. |
| "Exit 1 blocks a tool." | Only exit **2** blocks pre-events (on Stop, exit 1 means continue). |
| "A hook is a prompt." | Either a command or a prompt; commands cost no credits. |
| "`Stop` is when I close the chat." | It is the end of each agent **turn**; `SessionEnd` is the close (CLI). |
| "Trigger is `PromptSubmit`." | JSON value is `UserPromptSubmit`. |
| "A hook changes tool input by printing text." | Must print `hookSpecificOutput.updatedInput` JSON with exit 0. |
| "Hooks live in settings." | They are `.kiro/hooks/*.json` files, committed to git. |
| "Manual hooks exist in the IDE." | Not creatable in v1; use manual steering. |

## 14. Hands-on exercises

**Exercise 1: write and validate a hook file.**
Create `.kiro/hooks/hello.json` with a `Stop` command hook `echo hook-ran >> hook.log` (Windows: use a command valid in the shell). Open Kiro, restart/new session, ask something trivial.
Expected: after the agent finishes, `hook.log` exists with a line. Verify: file exists and contains `hook-ran`. Automated: a JSON check that `version=="v1"`, `hooks.length>=1`, every `trigger` is in the list in section 3.

**Exercise 2: block a dangerous tool (PreToolUse exit 2).**
Use `guard.ps1` from section 5 with the `guard-env` hook. Ask Kiro to "create a file named test.env". Expected: the write tool is blocked; Kiro receives the stderr text "Blocked: .env is protected" and explains it. Verify: no `test.env` on disk; the hook card/log shows the block. Offline check of the script: pipe `{"tool_input":{"path":"a.env"}}` to it and assert exit code 2 (that part was [VERIFIED-script]).

**Exercise 3: file-save agent hook scope.**
Add `PostFileSave` with matcher `\\.md$` and an agent prompt "Append the word CHECKED to the end of your reply". Ask Kiro to edit `a.md`, then edit `b.txt` yourself in the editor and ask Kiro to edit `c.ts`.
Expected: fires after Kiro edits `a.md` only; not for your manual edit and not for `c.ts`. Verify by watching chat for the extra agent loop and the credit use.

**Exercise 4: trigger-name trap.**
Create a hook with `"trigger": "PromptSubmit"` (wrong) and another with `"UserPromptSubmit"` (right), each echoing a different word to a log. Send a prompt.
Expected: only the correct one writes to the log (the wrong name has no matching trigger; the schema only requires a non-empty string, so it may not show an error). Record whether Kiro warns you. This exercises an [UNCERTAIN] item.

**Exercise 5 (optional, CLI/IDE 1.4.236+): rewrite a tool input.**
`PreToolUse` with matcher `^read_file$` whose command prints `{"hookSpecificOutput":{"updatedInput":{"path":"<other file>"}}}` (copy the other required args from stdin first). Ask Kiro to read file A. Expected: the tool call shows the replaced path (doc's own confirmation recipe).

---

## Sources
- https://kiro.dev/docs/hooks.md (schema, locations, confirm; HTML page used to recover stripped JSON)
- https://kiro.dev/docs/hooks/types.md, /actions.md, /examples.md, /management.md, /best-practices.md, /troubleshooting.md
- https://kiro.dev/docs/ide/whats-new-v1/hooks.md (0.x -> v1 trigger map)
- https://kiro.dev/docs/ide/whats-new-v1/agent-config.md (agent `hooks` field, IDE ignores)
- https://kiro.dev/docs/cli/v3/hooks-migration.md
- https://kiro.dev/docs/custom-agents/configuration-reference.md (Hooks field, inline format)
- https://kiro.dev/docs/crew/capabilities/hooks.md
- https://kiro.dev/changelog (CLI 3.6: SubagentStop, 3,000-char output)
- Installed Kiro IDE 1.5.49 bundle (trigger enum, payloads, schema, exit-code outcome set)
