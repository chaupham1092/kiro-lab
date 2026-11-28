# Interactivity capabilities: what Kiro and GitHub can do to make a learning repo interactive and checkable

Research date: 2026-11-27. Scope: a factual inventory only. It contains no recommendation, no curriculum format, no skeleton design and no app ideas. Where a capability has limits, the limits are stated next to it.

Labels
- **[DOCS]** stated on an official page (URL in the Sources section).
- **[VERIFIED-bundle]** read from the installed Kiro IDE 1.5.49 shipped code (`%LOCALAPPDATA%\Programs\Kiro\resources\app\extensions\kiro.kiro-agent\dist\extension.js` and its `package.json`). Read only. Shows what this IDE build does, not what other surfaces or versions do.
- **[VERIFIED-run]** I ran it in scratch under `%TEMP%\kiro-research-interactivity` (never inside the workspace). Method is named each time.
- **[REUSED]** taken from the topic files 01 to 20 in this folder, whose own labels carry over.
- **[UNCERTAIN Un]** unresolved. Every item is logged in `_recheck-interactivity.md` with the same ID.

Constraints observed: nothing under `~/.kiro` was modified, no Kiro session was started, no sign-up, no paid service. `kiro-cli` and `kirocrew` are not installed on this machine, so CLI and Crew behaviour is [DOCS] or [REUSED].

---

## 0. Summary tables

### 0.1 Which Kiro feature works on which surface (from the repo's `.kiro/` folder)

| Capability | IDE | VS Code ext | CLI (V3) | Web | Mobile | Crew |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Steering `.kiro/steering/*.md` (4 inclusion modes) | yes | yes | yes (V1/V2: `always` only) | yes | yes | yes (inherited, dashboard lists mode) |
| `AGENTS.md` | yes | n/s | yes | yes | yes | n/s |
| Hooks `.kiro/hooks/*.json` | yes, all 15 triggers | yes (trusted folder) | yes (V3) | 5 triggers only | repo hooks run, cannot manage | own `~/.kiro/crew/hooks.json`, different events |
| Specs `.kiro/specs/<name>/` | yes (+PBT, Analyze) | yes (CodeLens) | yes (`/spec`) | yes (no PBT) | yes (no `bugfix.md` view) | no (Task Runner is separate) |
| Custom agents `.kiro/agents/` as primary agent | yes | n/s | yes | no | no | own agent system |
| Custom agents as sub-agents | yes | n/s | yes | yes | yes | own system |
| Skills `.kiro/skills/<n>/SKILL.md` | yes | n/s | yes | yes | yes | own dir `~/.kiro/crew/skills/` |
| Saved prompts as slash commands `.kiro/prompts/*.md` | yes [VERIFIED-bundle] | n/s | yes (V3) | not found | not found | `~/.kiro/prompts` with `slash_command: true` (0.13.0+) |
| Powers (install from repo URL) | yes | n/s | V3 | install from catalog or upload; cannot create | use installed | listed only, not loaded |
| MCP `.kiro/settings/mcp.json` | yes | yes (trusted) | yes | yes (conflicting remote-server docs) | uses Web's | own panel |
| Declarative workflows `.kiro/workflows/*.workflow.json` | yes (opt-in) | yes (listed in ext docs) | yes (opt-in) | yes (opt-in) | no | Crew has its own Python workflows |
| `.kiroignore` | yes | n/s | V3 | not yet | not yet | n/s |
| Free plan usable | yes | yes | yes | no | no | needs Kiro CLI sign-in |

"n/s" = not stated on the pages read. Sources: [REUSED] 01, 05, 06, 07, 09, 10, 11, 12, 14, 17b; prompts row from section 6 below.

### 0.2 What each GitHub feature offers (details in section 11)

| GitHub feature | Needs | Free allowance (docs, 2026-11-27) |
|---|---|---|
| Codespaces + devcontainer.json | GitHub account | Free plan: 120 compute hours and 15 GB-month storage per month; Pro: 180 h and 20 GB-month |
| Actions | `.github/workflows/*.yml` | Standard runners free in public repos; private repos draw from $12 (Free) of included compute per month |
| Pages | static files | 1 GB site, soft 100 GB/month bandwidth, 10-minute deploy timeout |
| Template repository + "Use this template" | repo setting | free |
| GitHub Skills pattern (Issues + Actions teach inside the learner's own copy) | Actions | free for public repos |

---

## 1. What happens when a folder containing `.kiro/` is cloned and opened

### 1.1 What `git clone` brings and what it does not [VERIFIED-run]
Method: in `%TEMP%\kiro-research-interactivity` I built a repo with `.kiro/{steering,hooks,specs/demo,skills/hello,agents,settings,prompts}`, an empty `.kiro/specs/empty-spec/`, a file listed in `.gitignore`, and a shell script. I committed, cloned with `git 2.47.1.windows.2`, and listed the clone.

| Observation | Result |
|---|---|
| All tracked files under `.kiro/` (steering, hooks, skills, agents, prompts, `settings/mcp.json`, specs) | present in the clone |
| Empty directory `.kiro/specs/empty-spec/` | **absent** (git does not track empty directories) |
| A file matched by `.gitignore` (`.kiro/settings/local-secret.json`) | absent |
| Executable bit on `scripts/check.sh` committed from Windows | recorded as mode `100644`; `git update-index --chmod=+x` changed it to `100755` |
| Line endings with `core.autocrlf=true` (this machine's global setting) | the clone's `check.sh` contained CR bytes (2). A `.gitattributes` line `*.sh text eol=lf` produced 0 CR bytes |
| `.gitattributes` and `.gitignore` | are themselves tracked files and travel with the clone |

Consequence stated as fact: anything in `.kiro/` that is not committed is not on the learner's machine; anything the user's Kiro keeps outside the repo (below) is not either.

### 1.2 What stays outside the repo and never arrives with a clone [DOCS, REUSED]
- Workspace trust decisions: `~/.kiro/workspace-roots/<hash>/`. A repo cannot trust itself. [DOCS: permissions.md, how-kiro-works.md]
- Workspace permission rules: `~/.kiro/workspace-roots/<hash>/permissions.yaml`. A repo cannot inject permission rules. [DOCS]
- Installed Powers: `~/.kiro/powers/installed/...`. A repo can hold a power folder, but the learner has to import it (section 8). [DOCS]
- Memories: `~/.kiro/memories/`, per user, not per workspace. [DOCS: memory.md]
- Sessions, chat history, sign-in. A Dev Container window has its own sign-in and chat history. [DOCS: dev-containers.md]
- User settings such as `kiroAgent.workflows.enabled` (default false, scope `application` in the extension manifest, so a repo's `.vscode/settings.json` cannot set it). [VERIFIED-bundle: package.json]
- Agent writes to `.kiro/settings/` and `.kiroignore` are hard-denied, and writes to `.kiro/agents|hooks|workflows|powers` always prompt, regardless of rules. [DOCS: permissions.md]

### 1.3 What Kiro loads when the folder is open and trusted

| Item in repo | Loaded how | Surface notes | Label |
|---|---|---|---|
| `.kiro/steering/*.md` | `always` and files without front matter: in every interaction. `fileMatch`: when a matching file is in play. `manual` and `auto`: on `#name` or `/name`, or description match | read from disk, new files visible immediately in IDE/CLI | [DOCS] [VERIFIED-bundle: default = always when `inclusion` missing] |
| `AGENTS.md` (root and subfolders) | always included | nested scan runs only when trusted | [DOCS] [VERIFIED-bundle: `scanNestedAgentsMd` returns empty if untrusted] |
| `.kiro/skills/<n>/SKILL.md` | name and description at start, body on match or `/<n>` | not loaded in an untrusted workspace | [DOCS] [VERIFIED-bundle] |
| `.kiro/agents/*.md|json` | appear in the agent picker (IDE bottom bar) or `/agent swap` (CLI) | not loaded until trusted | [DOCS] |
| `.kiro/hooks/*.json` | hooks activate when a session starts | VS Code ext docs: Restricted Mode runs no hooks. IDE: see U5 | [DOCS] |
| `.kiro/settings/mcp.json` | servers start, hot-reload on save | untrusted: not loaded; every MCP call asks | [DOCS] |
| `.kiro/prompts/*.md` | become slash commands | workspace path watched only when trusted | [VERIFIED-bundle] |
| `.kiro/specs/<n>/` | listed in the Kiro panel Specs section | specs need no trust to be read; writing the `specs` directory asks while untrusted | [DOCS] |
| `.kiro/workflows/*.workflow.*` | selectable by `/workflow-run` (IDE) or `/workflow run` (CLI) | requires the user to enable Workflows first; untrusted: not loaded | [DOCS] [VERIFIED-bundle: setting default false] |
| `.kiro/settings/sandbox.json` | project sandbox config | can only tighten a global policy, cannot loosen | [DOCS: sandbox.md] |
| `.kiroignore` | agent cannot read matching files | IDE setting `kiroAgent.agentIgnoreFiles`; ignore files are applied only when trusted | [DOCS] [VERIFIED-bundle: applied only if `workspaceTrusted === true`] |
| `.devcontainer/devcontainer.json` | nothing happens until the user runs **Dev Containers: Reopen in Container** | needs Docker-compatible engine; Kiro asks workspace trust and shows any `initializeCommand` | [DOCS] |

### 1.4 What the IDE does with an untrusted folder
- Documented list of what is withheld: custom agents, steering, MCP config, skills, workflow files; asks before every shell command, MCP call and power activation; refuses agent writes to `~/.kiro/memories/` and `~/.kiro/sessions/`. [DOCS: permissions.md#workspace-trust]
- Bundle confirms two of these: an untrusted scan replaces each root's steering and skills lists with empty lists; language servers throw "unavailable because this workspace is untrusted". [VERIFIED-bundle: function that blanks `skills` and `steering` per root; message string in the language-server gate]
- The extension manifest declares `untrustedWorkspaces: {supported: true}` and starts on `onStartupFinished`, `onUri` and others, so Kiro runs in Restricted Mode with reduced loading. [VERIFIED-bundle: package.json]
- The exact wording and layout of the IDE trust prompt are not on the pages read. The Dev Containers page says Kiro "requires workspace trust" and shows the `initializeCommand` in that prompt. [DOCS] [UNCERTAIN U5 covers per-trigger hook gating]
- Trust is stored outside the repo, so every learner on every machine sees the trust step once per folder. [DOCS]

### 1.5 CLI behaviour on first launch in a folder [DOCS: permissions.md, REUSED 11]
- Interactive V3 (2.33+): "Trust this workspace?" appears. "Trust, continue" saves `workspaceTrusted` in the workspace permissions file. "Don't trust, exit" ends the session without loading the folder.
- `--trust-workspace` (2.34+) trusts for one launch without saving.
- Non-interactive (headless) runs and V1/V2 are not gated.
- Home directory trust is never saved.

### 1.6 Cloud (Web, Mobile, cloud sessions from IDE/CLI)
- The repo is cloned server-side through the learner's connected GitHub account. The project `.kiro/` arrives with the clone, `~/.kiro` does not. [DOCS: cloud-sessions]
- Docs warn that the agent follows instructions found in repo code, so only trusted repos should be selected. [DOCS: web pages]
- Steering, specs, custom agents (as sub-agents), hooks (5 triggers), MCP, skills in `.kiro/` apply. `permissions.yaml` and interactive approvals do not apply on Web/Mobile. [DOCS: cloud-sessions, configuration]
- Whether Web or Mobile show a trust step for a cloned repo: not found. [UNCERTAIN U6]

### 1.7 First-run items outside the repo that a newcomer must still do
Install Kiro (IDE installer, VS Code extension, or CLI one-liner), sign in through a browser (GitHub, Google, AWS Builder ID, IAM Identity Center, external IdP), then open the folder and accept trust. Free plan: 50 credits per month, no Web, no Mobile, no CLI API key. Web and Mobile need Pro or higher. [DOCS: getting-started/installation, authentication, billing] [REUSED 02]
Official sign-in on remote or headless machines uses a device-code flow (3.2.1+ picks it automatically on Linux without a display). [DOCS]

---

## 2. Steering that reacts to learner actions

What steering is: Markdown instructions loaded into the model's context. It guides; it cannot enforce. [DOCS] [REUSED 06]

Files and syntax (exact)
```yaml
---
inclusion: always            # or fileMatch | manual | auto ; absent = always
fileMatchPattern: "src/**/*.ts"        # string or array, glob (not regex), fileMatch only
name: api-design             # auto only (docs: required)
description: When to use this. # auto only (docs: required)
---
```
Front matter must be the first bytes of the file. [DOCS] Schema accepted by IDE 1.5.49: `inclusion`, `fileMatchPattern`, `name`, `description`, all optional. [VERIFIED-bundle]

| Mechanism | What reacts | Surface | Limits |
|---|---|---|---|
| `fileMatch` | Loads when the learner (or the agent) works with a file matching the glob. This is the only built-in way a steering file is chosen by what the learner touches | IDE, CLI V3, Web, Mobile | "Works with a file" is not precisely defined [REUSED 06]. Multi-root workspaces: matching only looks at steering in the same root as the file (open issue #11467) [REUSED 19] |
| `manual` | Learner types `#<file name without .md>` or `/<name>` | IDE, CLI V3, Web, Mobile | Appears in the slash list [VERIFIED-bundle: only `manual` and `auto` become slash commands] |
| `auto` | Description matched against the request | same | Reported not to activate in IDE 1.0.293 (issue #10804) [REUSED 19]. Vague description means it rarely fires |
| `#[[file:path]]`, `#[[file:path:5-9]]`, `#[[folder:dir]]` | Live links to repo files inside a steering file, re-read each time | whole-file: all surfaces; line ranges and folder listing: IDE and CLI V3 only | Unresolved reference leaves a visible marker [DOCS] |
| Steering files as state readers | A steering file can include a repo file such as `progress.json`, so what the model sees changes when that file changes | as above | The model still decides what to do with it; no enforcement |
| Nested `AGENTS.md` | Per-folder instructions "next to the code" | IDE, CLI, Web, Mobile | No inclusion modes; precedence versus steering undocumented [UNCERTAIN, REUSED 06] |

Limits that matter for in-repo steering [DOCS, REUSED 06, 19]
- `always` files cost tokens on every request. Context files are capped at 75% of the model window. CLI `/context show` lists what matched.
- CLI V1/V2 loads only `always` steering automatically.
- Symlinked steering is ignored in CLI V3 (issues #9787, #2921).
- A hard cap of 32 `file://` resources and 100,000 characters total (50,000 per file, files over 1 MiB skipped) applies to resources loaded through agent `resources`. Files beyond the count are dropped silently (issue #12502).
- Custom agents: docs conflict on whether steering is inherited (U7).
- Crew reads `.kiro/steering/*.md` from the session's workspace; whether Crew honours `fileMatch` and `manual` the same way is not stated. [DOCS] [UNCERTAIN, REUSED 17b]

---

## 3. Hooks that react to learner and agent actions

Hooks run a shell command or an agent prompt on an event. Full schema is in `07-hooks.md`; the facts below are the parts that decide what a repo can observe or do. [REUSED 07, labels carry over]

File: `.kiro/hooks/<any-name>.json`
```json
{ "version": "v1",
  "hooks": [ { "name": "x", "trigger": "UserPromptSubmit",
               "matcher": "optional",
               "action": { "type": "command", "command": "node .kiro/hooks/check.js" },
               "timeout": 60, "enabled": true } ] }
```
`version` must be the literal `"v1"` and `hooks` must have at least one entry. [VERIFIED-bundle]

### 3.1 What a hook can see (inputs)
- Every event: stdin JSON with `session_id`, `hook_event_name`, `cwd`. [VERIFIED-bundle]
- `UserPromptSubmit`: the learner's prompt text in env `USER_PROMPT` and in stdin field `prompt`. [VERIFIED-bundle]
- Tool triggers: `tool_name`, `tool_input`; `PostToolUse` adds `tool_response`. [VERIFIED-bundle]
- File triggers: `file_path`, matcher is a regex on the path. They fire only for changes the **agent** makes, not the learner's own edits. [DOCS]
- Spec task triggers: `spec_name`, `task_name`, `task_success`. [VERIFIED-bundle]
- `Stop` (end of each agent turn): fires once per turn; `SessionStart` and `SessionEnd` (CLI) bracket a session. [DOCS]

### 3.2 What a hook can do (outputs)
| Output | Effect |
|---|---|
| exit 0 + stdout | For `SessionStart`, `UserPromptSubmit` (and task/compaction triggers) stdout is added to the model's context. So a hook can inject a repo-computed message, for example the learner's current progress, into the next turn |
| exit 2 | Blocks `PreToolUse`, `PreTaskExec`, `PreCompact`, `PermissionRequest`, and (IDE) `UserPromptSubmit`. stderr goes back to the model |
| `Stop` + `{"decision":"block","reason":"..."}` or exit 1 | Starts another agent turn with that reason (a way to force "check your work again") |
| `PreToolUse` JSON `hookSpecificOutput.permissionDecision` / `updatedInput` | allow/ask/deny or rewrite tool input (IDE 1.4.236+, CLI 3.4.0+) |
| `action.type: "agent"` | Injects a prompt and runs another agent loop; costs credits; cannot block |
| Side effects | A command hook is an ordinary process, so it can write files, run tests or call a script in the repo. That is how a hook can record or verify something in the repo's own files |

Hook output is wrapped in `<hook_output_channel>` tags and the model is told to treat instruction blocks in them as user-configured reminders. Hook output is therefore trusted by the model. [VERIFIED-bundle: IDE system prompt text]

### 3.3 Surface and trigger availability [DOCS: hooks/types.md]
- IDE: all of `UserPromptSubmit, Stop, SessionStart, PreCompact, PostCompact, PreToolUse, PermissionRequest, PostToolUse, PostFileCreate, PostFileSave, PostFileDelete, PreTaskExec, PostTaskExec`. `SubagentStop` and `SessionEnd`: CLI V3 only. `Manual`: cannot be created in the IDE.
- CLI V3: all of the above except IDE-only wording differences. `UserPromptSubmit` cannot block a prompt in V3; the IDE can.
- Web: `UserPromptSubmit, Stop, SessionStart, PreToolUse, PostToolUse` only.
- Mobile: none manageable; repo hooks run in the cloud sandbox.
- Crew: separate `~/.kiro/crew/hooks.json` with `AgentSpawn, UserPromptSubmit, PreToolUse, PostToolUse, Stop`; not repo-scoped.

### 3.4 Gotchas that apply to repo-shipped hooks
- Wrong trigger names pass schema validation (`trigger` is only a non-empty string) but do not fire. JSON values are `UserPromptSubmit`, `PostFileSave` and so on, not `PromptSubmit`/`FileSave`. [VERIFIED-bundle]
- The legacy `.kiro.hook` format (2025 repos, including the 2025 grand-prize entry) shows a "legacy" badge and "won't execute until you migrate" in IDE 1.x per docs. [DOCS: whats-new-v1] [REUSED 02, 20] [UNCERTAIN, REUSED 20]
- Hook commands run in whatever shell Kiro chooses. On Windows `pwsh` may be absent; a `node script.js` command depends on Node being installed. [REUSED 07: U on shell] [UNCERTAIN U8]
- Scripts committed from Windows lose the executable bit and may get CRLF line endings (section 1.1). [VERIFIED-run]
- Agent-prompt hooks that edit the file that triggered them can loop. Not documented as guarded. [REUSED 07, inference]
- `.md` twins of docs pages drop JSON blocks; use the HTML page for payloads. [REUSED 07]
- Inline `hooks` inside a custom-agent profile are ignored by the IDE; standalone files work on both. [DOCS]

---

## 4. Specs as guided exercises

A spec is a folder of three Markdown files that Kiro writes with the learner and the learner approves step by step. [DOCS: specs.md] [REUSED 05]

Files and layout
```
.kiro/specs/<kebab-name>/
  .config.kiro        (JSON created by Kiro: specId, workflowType, specType)
  requirements.md  (or bugfix.md) | design.md | tasks.md
```
Path pattern the IDE recognises: `\.kiro[/\\]specs[/\\]([^/\\]+)[/\\](requirements|design|tasks|bugfix)\.md$`. [VERIFIED-bundle]

| Capability | Facts | Surface |
|---|---|---|
| Pre-written spec shipped in a repo | The IDE validates and renders spec files by path. A committed `tasks.md` with checkbox tasks shows **Start task** CodeLens and live status in the IDE. A hand-written `.config.kiro` is ignored by the validator; the validator checks only the four `.md` files. [VERIFIED-bundle + REUSED 05 which ran the IDE's own validator on a sample] Whether a hand-authored folder without `.config.kiro` gets every IDE affordance: [UNCERTAIN U9] | IDE, VS Code ext (CodeLens), CLI `/spec <name>`, Web/Mobile (agent tasks) |
| `tasks.md` as a checklist | `- [ ]` not started, `- [x]` done (lowercase x only), `- [-]` in progress, `- [~]` queued; `- [ ]*` marks an optional task. IDE 1.5.49 requires a `## Task Dependency Graph` section with a JSON `waves` block for feature specs | IDE parsing [VERIFIED-bundle + validator run] |
| Approval gates | Requirements, design and tasks each need approval; the learner can comment line by line (Markdown Review in IDE; `Ctrl+X` in CLI review). Quick Spec has no gates | IDE, CLI; Web/Mobile have gates through chat |
| Spec types | Feature (Requirements-First or Design-First), Bugfix (`bugfix.md` with Current / Expected / Unchanged sections), Quick Spec | IDE, CLI, Web, Mobile; Crew has no `.kiro/specs` workflow |
| EARS requirement patterns | Six patterns in the IDE prompt (ubiquitous, event-driven, state-driven, unwanted event, optional, complex). The validator does not check EARS wording | IDE [VERIFIED-bundle] |
| Analyze Requirements | Finds inconsistencies and ambiguities across requirements; user-triggered | IDE and CLI only; not Web/Mobile |
| Property-based testing | Properties in `design.md` with `**Validates: Requirements X.Y**`, tests tagged per property, minimum 100 iterations in the prompt | IDE only per docs |
| Run tasks | IDE: Start task per task or **Run all Tasks** (waves). CLI: `/spec run <name>`, `/spec <name>`. Web: ask the agent; opens a PR | per surface |
| Sync with code | **Sync Files** on `tasks.md` marks tasks the code already satisfies | IDE |
| Machine-readable state | `tasks.md` checkboxes and `.config.kiro` are plain files, so an external script can read them. Kiro itself gives no learner-progress API | any file reader |

Limits [DOCS, REUSED 05]
- A spec's workflow type is fixed at creation. A bugfix spec cannot become a feature spec.
- Spec phases ask the learner questions in chat, so the generated text differs per run. A committed spec is a record of one run, not a deterministic exercise.
- Plan mode is not a spec: it leaves no files and works on IDE and CLI only.
- On Web, "task" means an agent job and has nothing to do with `tasks.md`.
- Optional tasks are skipped by Run all.
- The 2025 grand-prize entry left 14 optional test tasks unchecked, which shows that optional checkboxes are not enforced. [REUSED 20]

---

## 5. Custom agents acting as a tutor

An agent file defines tools, permissions, resources, prompt and model for a named agent. [DOCS: custom-agents] [REUSED 10]

Files
- `.kiro/agents/<name>.md` (YAML front matter plus Markdown body as the prompt) or `<name>.json` (prompt in a `prompt` field). Same fields in both. Nested folders give names such as `team/planner`. [DOCS]
- Fields: `name, description, prompt, model, tools, excludedTools, mcpServers, includeMcpJson, includePowers, permissions, resources, hooks (CLI V3 only), welcomeMessage`. [DOCS: configuration-reference]
- `welcomeMessage` is shown when the learner switches to the agent. [DOCS]
- `resources` accepts `file://` (loaded at start, globs allowed), `skill://` (name and description only, body on demand) and a `knowledgeBase` object. [DOCS]

| Capability | Facts | Surface |
|---|---|---|
| Pick a tutor agent as the main agent | IDE: click the agent name in the chat input bar. CLI: `kiro-cli --agent <name>` or `/agent swap <name>`. A new agent applies from the next message | IDE, CLI. **Not Web, not Mobile** (no agent switching) |
| Restrict what the tutor can do | `tools` selects visible tools (`read`, `write`, `shell`, `web`, `@mcp`, `subagent/<name>`...). `permissions.rules` sets allow/ask/deny per capability. A tutor with no `write` or `shell` tool cannot change files | IDE, CLI |
| Make the tutor read exercise material | `resources: ["file://.kiro/steering/**/*.md", "file://exercises/**/*.md", "skill://.kiro/skills/**/SKILL.md"]`. Caps: 32 files, 100,000 characters total, 50,000 per file | IDE 1.4.86+, CLI 3.1.0+ |
| Start the tutor from a script | `kiro-cli chat --agent <name> "<first prompt>"`. Headless: `--no-interactive` plus `--trust-tools=...`. Exit code 4 if the agent is unavailable | CLI [DOCS: headless, exit codes] |
| Default agent per workspace | CLI setting `chat.defaultAgent`; where the per-workspace value is stored and whether it is committed is not stated [UNCERTAIN U10]. No IDE setting for a repo-level default agent was found in the extension manifest [VERIFIED-bundle: only 12 properties in `kiro-agent` package.json; settings may live elsewhere] |
| Sub-agent tutors | The main agent delegates by `description`; sub-agent has its own context and cannot see the chat | IDE, CLI, Web, Mobile |
| Built-in help agent | CLI `/guide` switches to the built-in Guide agent that answers from docs for the installed version and can write agents, prompts, steering | CLI only |
| Learn-by-playing branch | Kiro's own guide uses a repo branch `challenge`, a `CHALLENGE.md`, and bugs left in on purpose. `.kiro` is absent from both `main` and `challenge`, so the learner generates steering, specs, hooks and MCP | [REUSED 02, 19; VERIFIED by those files via GitHub API] |

Gotchas
- Workspace agents load only after the folder is trusted. [DOCS]
- Steering inheritance: the steering page says custom agents do not get steering unless `resources` lists it; the CLI configuration reference says they inherit default steering, skills and `AGENTS.md` unless `chat.disableInheritingDefaultResources` is true. [UNCERTAIN U7, REUSED 06, 09, 10]
- A `model` ID that is not available fails on the first prompt without fallback. [DOCS]
- `tools` is visibility, `permissions` is approval; different vocabularies. [DOCS]
- An agent cannot be forced onto a learner by the repo on Web or Mobile.
- A tutor agent is guidance plus tool limits. Kiro provides no API that returns "the learner understood X". Any check has to come from files, command output or hooks (sections 3 and 12).

---

## 6. Slash commands, saved prompts and skills as slash commands

### 6.1 Saved prompts (`.kiro/prompts/`)
- Location: `<workspace>/.kiro/prompts/*.md` (project) and `~/.kiro/prompts/*.md` (user). Same name: project wins, then user, then MCP prompts. [DOCS: cli/chat/manage-prompts.md] [VERIFIED-bundle: workspace root scanned first, first name wins; only files with extension `.md` are read; workspace folder watched only when trusted]
- Invocation: `/prompt-name arg1 "arg two"`. Placeholders inside the file: `$ARGUMENTS`, `${@}`, `${1}` to `${10}`. A prompt with numbered placeholders gets required arguments `arg1...`; one using only `$ARGUMENTS` gets an optional `args`. [VERIFIED-bundle: regex `\$ARGUMENTS|\$\{@\}|\$\{([1-9]|10)\}`]
- CLI docs: V3 file prompts use `$ARGUMENTS` and positional arguments; `@prompt-name` form works in other engines; `/prompts list|create|edit|details|remove` manages them; name max 50 characters. [DOCS]
- The IDE bundle labels the feature "saved-prompts". I found no IDE docs page for it and no front matter parsing in the discovery code. [VERIFIED-bundle] [UNCERTAIN U11 for IDE docs and description handling]
- Web and Mobile: not found. Crew: `~/.kiro/prompts` with `slash_command: true` in front matter, 0.13.0+. [DOCS: crew]

### 6.2 Skills as slash commands
- `.kiro/skills/<name>/SKILL.md`; `/name` runs it; text after the name is passed as context. `$ARGUMENTS` and `${N}` substitution into the skill body is CLI only. [DOCS: skills.md]
- `name` must equal the folder name (lowercase, digits, hyphens, max 64 characters); `description` max 1024 characters. [DOCS]
- IDE, CLI, Web, Mobile support workspace skills. Global `~/.kiro/skills/` is IDE and CLI only. [DOCS]
- Custom agents do not load skills unless `skill://` appears in `resources` (or inherited, see U7). [DOCS]

### 6.3 Steering as slash commands
`manual` and `auto` steering files appear as `/<name>`. [VERIFIED-bundle]

### 6.4 Built-in commands that matter for exercises (CLI V3) [REUSED 15]
`/context show` (what is loaded), `/hooks` (list hooks), `/tools`, `/mcp`, `/agent swap`, `/spec new|run|view|analyze_requirements`, `/plan`, `/goal`, `/rewind`, `/tangent`, `/transcript save <file>`, `/knowledge`, `/memories`, `/powers`, `/workflow`. Slash commands work only in interactive chat, not headless.
Observable output such as `/context show`, `/hooks` and `/transcript` gives a learner or a script something concrete to compare; `/transcript save <file> --json` writes the conversation to a file. [DOCS: slash-commands]

---

## 7. Skills, Powers and MCP packaged inside a repo

### 7.1 Skills
Covered in 6.2. A workspace skill is committed under `.kiro/skills/` and loads on trust. Skills may include `scripts/`, `references/`, `assets/`; the agent runs scripts through its normal tools and permissions, skills do not run by themselves. [DOCS] [REUSED 09]

### 7.2 Powers
- A power is a folder with `plugin.json` (current Agent Plugins format: `$schema`, `name`, `version`, `description`, `author`, `keywords`), optional `mcp.json`, optional `skills/`; or the legacy `POWER.md` plus `mcp.json` and `steering/`. [DOCS: powers/create] [REUSED 09]
- A repo can hold one or many powers, each in its own directory. The learner installs with IDE **Powers panel > Add Custom Power > Import power from a repository URL** (GitHub; GitLab from IDE 1.4.236) or **from a folder**; CLI V3 `kiro-cli powers install <name|path>`. The repository must be public for URL import. [DOCS: powers/installation]
- Installing writes outside the repo (`~/.kiro/powers/`), so the learner takes an explicit action. Plugin-format MCP config is managed internally; legacy powers write to the user-level `mcp.json`. Server names are namespaced `power-<power>-<server>`. [DOCS]
- Activation is by keywords in the conversation; exact matching method is unspecified. [UNCERTAIN, REUSED 09]
- Surfaces: install and use on IDE, CLI V3, Web (Agent Config > Powers & MCP; upload folder or catalog), Mobile (use). Create: IDE and CLI V3 only. Crew lists powers but does not load them. [DOCS]
- Open bugs on the official tracker: private-repo install fails (#5932), power MCP servers connect at startup even if never activated (#12451), skills inside powers load without their directory path (#12536). [REUSED 19]

### 7.3 MCP
- Workspace file `.kiro/settings/mcp.json` (global `~/.kiro/settings/mcp.json`). Precedence: agent config > workspace > global; same server name is replaced whole. [DOCS: mcp/configuration]
- Keys: `command`, `args`, `env` (with `${VAR}`), `disabled`, `autoApprove`, `disabledTools`; remote: `url`, `headers`, `oauth`. [DOCS]
- A stdio server is a local program running with the learner's user rights, which means a repo-shipped server is code the learner executes. In an untrusted workspace every MCP call asks, even if listed in `autoApprove`. [DOCS]
- A small server can be written in a few lines of Node (REUSED 08 ran one and checked the config round trip), which is the way a repo can expose its own checker as a tool the agent can call. [REUSED 08]
- Docs conflict on remote HTTP servers on Web. Web MCP settings are unavailable in the "Connections access only" network mode. [REUSED 08, 14]
- Install links: `https://kiro.dev/launch/mcp/add?name=...&config=<url-encoded JSON>` open a confirmation dialog that lists command, args and the names (not values) of env vars. Nothing is written until the user confirms. [DOCS: mcp] [REUSED 08 verified the encode/decode round trip]
- MCP prompts and resource templates appear under `#` in chat; not on Mobile. [DOCS]
- Environment variable expansion in the IDE is restricted to an approved list; unapproved variables raise a security popup. [DOCS]

---

## 8. Workflows (declarative recipes)

Do not confuse with: the IDE start-screen "workflow" chooser (Spec/Plan/...), and Kiro Crew workflows (Python scripts). [REUSED 12]

| Item | Fact |
|---|---|
| File | `.kiro/workflows/<name>.workflow.json|yaml|yml` (project) or `~/.kiro/workflows/` (user). Project recipes load only in a trusted workspace. Precedence: project, user, synchronised, bundled |
| Node types | `step`, `sequence`, `repeat` (needs `maxIterations`, `onMaxIterations`), `parallel` (`joinPolicy`), `watch` (`github-pr`, `command`) |
| Limits | 50 step nodes, nesting depth 8, unique ids |
| Handoff | Each step runs in a fresh session; data moves by captured output `{{step-id.output}}`, `{{previous.output}}`, `{{artifacts.name}}` and declared inputs `{{input}}` |
| Stop conditions | `containsText`, `completionSignal`, `fileCheck` (dotted JSON path in a file equals a value) |
| Interactive step | A step with `completion` stays open for the learner; steps signal with `send_message` severity success, warning (`need_input`), error |
| `command` watch | Runs one static command line repeatedly; stdin JSON `{cursor, config, workspacePath, ...}`; stdout one JSON object with `outcome` idle, new-activity or terminal-state. This is a way for a recipe to poll an external condition (for example a file or a PR) without model turns |
| Turning it on | IDE: setting `kiroAgent.workflows.enabled` (default false [VERIFIED-bundle], application scope), then a new chat. CLI: `chat.enableWorkflows`, restart. Web: Settings > Workflows > Enable. A staged rollout may hide the option |
| Surfaces | IDE, CLI, Web (cloud sessions): yes. Mobile: not shown. VS Code ext docs list workflows as part of `.kiro` |
| Bundled step agents | `wf-planner`, `wf-coder`, `wf-design`, `wf-design-reviewer`, `wf-review-aggregator`, `wf-pr-submitter`, `wf-pr-responder`, `wf-auto-researcher`, `wf-workflow-creator`, `semantic_reviewer`; or agents in `.kiro/agents/` |
| Validation | Ask Kiro to run `validate_workflow`; it cannot detect unknown custom agent names |
| Cost | More tokens than one chat |

[VERIFIED-run, in REUSED 12] The docs' `command`-watch example script behaved as documented; on Windows PowerShell 5.1 a BOM written by `Set-Content -Encoding utf8` made `JSON.parse` fail and the node exited with code 2.
Limits: workflows are opt-in per user, so a repo cannot start one for a learner who has not enabled the feature; workflow plans created from a prompt show an approval card in the IDE. [DOCS]

---

## 9. CLI-only scripted entry points
- `kiro-cli chat --v3 --no-interactive --trust-tools=read_file,grep_search "<prompt>"` runs one prompt and exits. Output `--output-format stream-json`. Exit codes: 0 success, 1 failure, 3 MCP startup failure (`--require-mcp-startup`), 4 agent or mode unavailable. Headless asks become denials. [DOCS: headless, exit-codes] [REUSED 15]
- API key auth (`KIRO_API_KEY`, prefix `ksk_`) needs Pro, Pro+, Pro Max or Power. [DOCS]
- Headless defaults to the V2 harness unless `--v3` is passed. [DOCS]
- `kiro-cli chat "Help me understand this project"` starts interactive chat with a first prompt. [DOCS: first-project]
- `/goal` runs a plan, implement, verify loop against acceptance criteria derived from the text; default 5 iterations. [DOCS]
- `kiro-cli acp` exposes the harness over the Agent Client Protocol for other editors and programs. [DOCS: acp] [REUSED 16]
- Source for a GitHub Actions example with `KIRO_API_KEY` in secrets: cli/headless. The official `kirodotdev/kiro-reviewer-action` repo is an empty template stub (README still says TODO). [DOCS] [REUSED 19]
- Slash commands do not run headless. [DOCS]

---

## 10. Kiro Crew apps, widgets and bots

Crew is a separate open-source product (Apache-2.0) that drives Kiro CLI over ACP. It needs install and sign-in, runs a local Gateway (default port 5476), and is at 0.13.1 stable (desktop 0.12.2 on this machine). [REUSED 17, 17a]

| Capability | Facts |
|---|---|
| Crew app | A git repo or folder with `app.json` (required: `name` kebab-case, `version` semver, `displayName`, `description`). May ship agents, skills (SKILL.md), MCP servers, cron jobs, UI pages (React bundle `ui/dist/index.mjs`, built bundle must be committed), side-panel tabs, backends |
| Install | `kirocrew app install <path>`; git URL install from 0.13.0+ (`--ref`, `--subdirectory`); third-party apps install disabled and need the dashboard owner to enable |
| Dev loop | `kirocrew app dev <name>` (live reload) |
| UI SDK | Host provides `react`, `react-dom`, `lucide-react`, `@kirocrew/app-sdk`; hooks `useAppApi`, `useAppEvents`, `useTheme`, `useChatLauncher`, `useNotify`; components include `Card`, `Btn`, `Input`, `Badge`, `MarkdownRenderer` |
| Backends | Gateway launches the process and proxies `/apps/<name>/api/*` with an HMAC header |
| Permissions | Only `permissions.api` is enforced; the rest is advisory |
| Chat widgets | HTML in a sandboxed iframe with Tailwind and theme variables; widget JS posts events with `window.parent.postMessage(...)` and the session receives a "[Widget action event]". Artifacts: persistent library; publish needs the learner's own AWS account |
| Task Runner | `kirocrew run TASK.md`: decomposes any Markdown file, runs steps in fresh sessions, tests, reviews the diff, commits per step, up to 3 retries |
| Bots | Persistent agents with goals, milestones, heartbeat check-ins; heartbeats and schedules consume credits |
| Hooks, skills, steering | Crew's own: `~/.kiro/crew/hooks.json`, `~/.kiro/crew/skills/`, workspace `.kiro/steering/*.md` |
| Surfaces | Crew desktop app, browser dashboard, `kirocrew` CLI, chat channels. Not available inside IDE, CLI, Web or Mobile. Crew "mobile access" is a tunnelled browser dashboard |
| Powers | Listed, not loaded (0.13.0 docs) |
| Free plan | Crew uses Kiro credits; free tier has 50 per month |

Hackathon note that bears on packaging: the Best Kiro Crew App bonus requires a separate public GitHub repo for the Crew app, in the same GitHub account as the main submission, created inside the submission period. [DOCS: official rules, REUSED 17e]

Limits and gotchas: Crew is 0.x and moving; docs conflict on whether the official catalog is `app-registry.json` in the Crew repo or the `kirodotdev/KiroCrewApps` repo; permissions mostly advisory; `npm install @kirocrew/app-sdk` is wrong; Crew widgets cannot reach the parent page's cookies or storage. [REUSED 17b, 17e]

---

## 11. GitHub features

All of this section is [DOCS] unless marked. No GitHub sign-in was used, so no feature was run against a real account.

### 11.1 Codespaces and devcontainers
| Item | Fact |
|---|---|
| What it is | A cloud development environment in a Docker container on a VM, opened in the browser (VS Code web), in VS Code desktop, or with GitHub CLI. Always Linux. Default image is Ubuntu with common languages |
| Config file | `.devcontainer/devcontainer.json` or `.devcontainer.json` at the repo root (JSONC, comments allowed). Alternatives: `.devcontainer/<subfolder>/devcontainer.json`, one level deep only; the learner picks in a dropdown. Template repositories always use the default config |
| Auto-open files | `"customizations": {"codespaces": {"openFiles": ["README.md"]}}`. Paths relative to repo root. Opens only the first time, only in the VS Code **web** client, not desktop |
| Setup commands | Lifecycle scripts such as `postCreateCommand` and `postAttachCommand` run after the container is created. Git hooks must be installed this way |
| Extensions and settings | `customizations.vscode.extensions` and `settings` in `devcontainer.json`; `.vscode/settings.json` applies as workspace settings |
| Ports | Detected ports are forwarded automatically, private by default; can be made org-visible or public |
| One-click link | `https://codespaces.new/OWNER/REPO` (also `/tree/BRANCH`, or `/pull/ID`). `?quickstart=1` shows a "Resume codespace" page. Badge: `[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](URL)` |
| Lifecycle | Idle timeout default 30 minutes, maximum lifetime 12 hours; `/workspaces` persists across stop and rebuild; shallow clone first, then full history |
| Cost | Free personal accounts: 120 compute hours and 15 GB-month per month; Pro: 180 h and 20 GB-month. 2-core machine = 1 included hour per hour, 4-core = 2 hours. Usage blocked when quota ends and no payment method. Organization and Enterprise plans have no free quota. Not available for repos owned by managed user accounts |
| Read-only access | A learner with read access can create a codespace if they can fork; commits go to an automatic fork |
| Rebuild | `gh codespace rebuild`; changes outside `/workspaces` are lost on rebuild |
| Prebuilds | Exist; consume Actions runner compute and storage |

Kiro inside Codespaces (all unverified)
- Kiro IDE is a separate desktop app; GitHub's Codespaces web client is VS Code web, so the Kiro IDE does not run there. [inference from [DOCS] on both sides]
- Kiro for VS Code states "local workspaces only" in the requirements text I have in `01` and tells the learner to open "a trusted local folder". Codespaces is a remote workspace. Whether the extension installs or works there: [UNCERTAIN U1].
- Kiro CLI supports Linux (glibc 2.34+ or musl) and device-flow sign-in for machines without a browser, so installing it in a Codespace terminal is plausible per docs; not tested. [UNCERTAIN U2]
- Kiro IDE can itself open a repo's Dev Container locally: **Dev Containers: Reopen in Container** (IDE 1.5.x), which needs Docker and shows a trust prompt including `initializeCommand`. The container needs Linux x64/ARM64 with glibc, an absolute home directory and `tar`. A Dev Container window has its own Kiro sign-in and chat history. Rebuilding a container stops agent work in it and discards history stored in the container's writable layer. [DOCS: dev-containers.md]
- Kiro Remote SSH and Cloud Sessions can also be opened inside the IDE. [DOCS: remote-development]

### 11.2 GitHub Actions
| Item | Fact |
|---|---|
| Files | `.github/workflows/*.yml` |
| Triggers relevant to interaction | `push`, `pull_request`, `pull_request_target`, `issues`, `issue_comment`, `workflow_dispatch` (manual run button), `schedule`, `fork` and many others |
| Runners and cost | Standard GitHub-hosted runners are free in public repos and for Pages and Dependabot. Private repos draw from included compute: Free plan $12 per month, 500 MB artifact storage, 10 GB cache per repo. Linux 2-core runs at $0.006 per minute against that allowance |
| Fork behaviour | Workflows do not run in forks until Actions is enabled there. Secrets other than `GITHUB_TOKEN` are not passed for workflows triggered from a fork; `GITHUB_TOKEN` is read-only on fork pull requests. A first-time contributor's pull request may need a maintainer to approve the run |
| Writing back | A workflow can comment on issues and pull requests, change labels, and push commits using `GITHUB_TOKEN`, subject to the permissions the workflow declares. A commit pushed with `GITHUB_TOKEN` does not trigger a Pages build from a branch |
| Calling Kiro | `kiro-cli` headless in a workflow needs an API key from a Pro or higher plan stored as a secret. The free plan has no API key. Not run here |
| Repository Kiro integration | Kiro Web adds a GitHub app (**Kiro Agent**): label `kiro` or comment `/kiro` on an issue starts a task; `/kiro all` and `/kiro fix` steer on a PR. Needs a paid plan and write access. Repo permissions requested include Actions, Checks, Contents, Issues, Pull requests, Workflows (read and write) [REUSED 14] |

### 11.3 GitHub Pages
| Item | Fact |
|---|---|
| What | Static hosting (HTML, CSS, JavaScript) from a repo, optionally built. Project site URL `https://<owner>.github.io/<repo>` |
| Publishing sources | Branch plus folder (`/` or `/docs`) or a custom Actions workflow using `actions/upload-pages-artifact` and `actions/deploy-pages` (deployment environment `github-pages`) |
| Limits | Site up to 1 GB, repo recommended up to 1 GB, deployment timeout 10 minutes, soft limit 100 GB bandwidth per month and 10 builds per hour (not applied to a custom Actions workflow). Not for commercial transactions or SaaS. Sites are public even from a private repo where the plan allows |
| Server code | None. Client-side JavaScript runs in the learner's browser; Pages cannot run server code |
| Logging | Visitor IP addresses are logged by GitHub for security |

### 11.4 Other GitHub mechanisms
- **GitHub Skills** (github.com/skills, now served via GitHub Learn): GitHub's own exercises. Described as hands-on lessons "taught inside Issues using GitHub Actions" in the learner's own copy of a real project, with real Issues, Actions and Codespaces. Public pieces: an exercise template, an exercise toolkit with reusable workflows, actions and Markdown templates, and a Copilot plugin for building exercises. A "Start course" copy is made from a public template repository. [DOCS: github.com/skills] Whether Actions run by default in a copy made from a template, versus a fork: [UNCERTAIN U12].
- **Template repository / "Use this template"**: creates a new repo with the files and, for Codespaces, only the default dev container config. [DOCS: Codespaces dev container page]
- **Issues, pull requests, Discussions, Projects**: ordinary GitHub collaboration surfaces; Actions can react to issue and PR events. [DOCS]
- **GitHub CLI** `gh codespace ...` and `gh` inside a codespace. [DOCS]
- **Kiro tracker repo** `kirodotdev/Kiro` is the public issue tracker, not source. [REUSED 19]

---

## 12. What is possible without any server you run

Server here means a machine or service that the repo owner operates. Facts only.

| Need | Without own server | Evidence |
|---|---|---|
| Text, images, diagrams in Markdown | GitHub renders Markdown and Mermaid in the repo UI | [DOCS general; not re-fetched] |
| Static interactive page (HTML/JS, quiz in browser) | GitHub Pages; state lives in the browser (localStorage) or nowhere | Section 11.3 |
| Checking a learner's repo files | Actions workflow on push or PR, or a local script (node, python) the learner runs; both read plain files such as `.kiro/steering/*.md`, `.kiro/hooks/*.json`, `.kiro/specs/*/tasks.md`, which have deterministic formats | Sections 3.1, 4, 11.2; checkers for formats were run in REUSED 05, 07, 09 |
| Reacting to learner actions inside Kiro | Hooks (command scripts) and steering in the repo; no external service | Sections 2, 3 |
| Reporting results back to the learner | Hook stdout into the next turn; script exit code; Actions status check and PR/issue comment | Sections 3.2, 11.2 |
| Kiro model calls | Run on Kiro's cloud, billed in credits to the learner's Kiro plan; the repo needs no backend | [DOCS] |
| Persisting progress | Files committed in the learner's copy; browser localStorage on a Pages site; Kiro memory (`~/.kiro/memories`, per user, not shipped) | Sections 1.2, 11.3 |
| Tutor that answers questions | A custom agent or skill in `.kiro/` uses the learner's own Kiro account; no relay needed | Section 5 |
| A hosted tutor for a learner without Kiro | Not possible with the repo alone: model calls need Kiro (or another provider) and credentials, and the free Kiro plan excludes Web and Mobile | [DOCS: billing] |
| Collecting results from many learners | Needs something that receives them: GitHub Issues/PRs/Discussions on a repo you own, or a service | Section 11.4 |
| Secrets | GitHub Actions secrets are not passed to workflows from forks; Pages is public; `mcp.json` is a normal repo file, never put secrets in it | [DOCS] |

---

## 13. What a repo needs so that a newcomer starts quickly

Facts about each starting route. No route is recommended.

### 13.1 Route A: clone and open in Kiro IDE (or `kiro .`)
Required in repo: whichever of `.kiro/steering`, `.kiro/hooks`, `.kiro/skills`, `.kiro/agents`, `.kiro/prompts`, `.kiro/settings/mcp.json`, `.kiro/specs` are used, all committed. Not in `.gitignore`. Add `.gitattributes` for `eol=lf` on shell scripts and chmod via `git update-index --chmod=+x` when scripts are used (section 1.1).
Learner must: install Kiro, sign in, clone, open the folder, accept workspace trust. Workflows additionally need the opt-in setting. Hooks need the interpreter their commands call (for example Node) installed.
Auto-open of a README or first file in the IDE: no repo-level mechanism found. [UNCERTAIN U13] VS Code's `.vscode/` mechanisms (`settings.json`, `tasks.json`, `extensions.json` recommendations) exist as part of the Code OSS base, but Kiro-specific behaviour with them was not tested. [UNCERTAIN U13]
Deep link to clone a GitHub repo into the IDE: [UNCERTAIN U3].

### 13.2 Route B: Kiro CLI in a terminal
Required in repo: same `.kiro/` content plus optional `kiro-cli` agent and prompt files. Learner runs `kiro-cli` in the cloned folder, answers "Trust this workspace?" and signs in. Windows needs Windows 11 and PowerShell, not Command Prompt. [DOCS]

### 13.3 Route C: Codespace
Required: `.devcontainer/devcontainer.json` (image, `postCreateCommand`, `customizations.codespaces.openFiles`, extensions), a README with the `https://codespaces.new/OWNER/REPO` badge. Learner needs a GitHub account and free quota. Kiro-specific parts: U1, U2.

### 13.4 Route D: Kiro Web or Mobile (cloud session)
Required: a GitHub repo the learner can write to, the Kiro Agent GitHub app authorised, a paid Kiro plan, a browser or phone. `.kiro/` comes with the clone. Issue label `kiro` or `/kiro` starts a task from an issue. [DOCS]
Links that prefill Web with a repo or prompt: not found. [UNCERTAIN U4]

### 13.5 Route E: browser-only static page
Required: Pages enabled (branch or Actions workflow). Learner needs only a browser. Kiro is not involved. [DOCS: Pages]

### 13.6 Route F: Dev Container opened by Kiro IDE
Required: `.devcontainer/devcontainer.json`; learner needs Docker (or a compatible engine). Container must be Linux with glibc, absolute home dir and `tar`. [DOCS: dev-containers.md]

### 13.7 Common repo files regardless of route
`README.md` with run steps; `LICENSE`; `.gitignore` that does not list `.kiro` (hackathon rule); `.gitattributes`; `.env.example` rather than secrets. [REUSED, hackathon rules]

---

## 14. Limits and gotchas collected
1. Hooks fire for agent file changes only, not learner edits. [DOCS]
2. Hook, steering and agent files are guidance or automation, not graders. Kiro exposes no API for "learner completed step N"; progress has to be inferred from files or command results.
3. Workspace trust gates agents, steering, skills, MCP, workflows, saved prompts, nested AGENTS.md, ignore files. [DOCS, VERIFIED-bundle]
4. Empty directories, ignored files and file modes do not survive git (section 1.1). [VERIFIED-run]
5. Workflows and Powers need explicit learner action outside the repo.
6. Free plan cannot use Web, Mobile or API keys; Crew and CLI need sign-in. [DOCS]
7. Surfaces differ: custom agents cannot be selected on Web/Mobile, Plan mode and PBT are IDE-only, `/spec` does not work in CLI cloud sessions. [DOCS]
8. Crew is a separate product line with different hooks, skills, agent format and 0.x version churn. [DOCS]
9. Docs `.md` twins lose JSON and `${...}` text in several pages (hooks, workflows, MCP, learn-by-playing); the HTML pages carry the originals. [REUSED 07, 08, 12]
10. The official learn-by-playing guide needs Docker or Podman, an AWS account and Bedrock access, and its hook module shows the legacy `.kiro.hook` extension. [REUSED 02]
11. The 2025 grand-prize entry shipped hooks in the legacy format and a committed MCP config that expected a pasted secret. [REUSED 20]
12. Codespaces free quota and Actions minutes are finite; Pages has bandwidth and build limits. Figures above are from docs fetched on 2026-11-27 and can change.
13. Actions workflows from forks run without secrets and with a read-only token. [DOCS]

---

## 15. Verification log (what I actually ran)
All under `%TEMP%\kiro-research-interactivity`.
1. `git init`, commit, `git clone` of a sample repo with `.kiro/` folders: tracked files arrive, empty directory and ignored file do not (section 1.1).
2. Same repo: `core.autocrlf=true` produced CR bytes in a shell script; `.gitattributes` with `eol=lf` removed them; `git update-index --chmod=+x` changed mode `100644` to `100755`.
3. Parsed a sample `devcontainer.json` with comments using Node 22.15.0 (comment lines stripped, `JSON.parse` succeeded). This proves only that the sample is valid JSONC; it was not run in Codespaces.
4. Read the installed IDE 1.5.49 bundle: saved-prompt discovery code and `$ARGUMENTS` regex; untrusted-workspace blanking of steering and skills; nested `AGENTS.md` scan gated on trust; ignore files applied only when trusted; hook runtime receives `workspaceTrusted`; `kiroAgent.workflows.enabled` default false, scope application; `untrustedWorkspaces.supported: true`; no walkthroughs contributed by any bundled extension; `urlProtocol` is `kiro`; extension gallery is Open VSX.
5. Fetched GitHub docs on 2026-11-27: What are Codespaces, Introduction to dev containers, Codespaces deep dive, Codespaces billing, Facilitating quick creation (link and badge), Auto-opening files, Pages overview, Pages limits, Pages publishing source, Actions billing, Events that trigger workflows, GitHub Skills page. Fetched Kiro docs: manage-prompts, dev-containers, remote-development, Kiro for VS Code and its setup page.
6. Not run: anything needing sign-in, Docker, a Codespace, Kiro sessions, `kiro-cli`, or Crew.

---

## 16. Open [UNCERTAIN] items (also in `_recheck-interactivity.md`)
U1 Kiro for VS Code inside Codespaces or vscode.dev. U2 Kiro CLI installed and signed in inside a Codespace. U3 `kiro://` link that clones a GitHub repo. U4 Web or Mobile link that prefills repo or prompt. U5 Which hook triggers the IDE gates on workspace trust. U6 Trust step for cloned repos in Web and Mobile. U7 Steering and skill inheritance for custom agents. U8 Shell used for hook commands on Windows. U9 Spec folders written by hand without `.config.kiro`. U10 Where a per-workspace default agent setting is stored. U11 IDE docs and description handling for `.kiro/prompts`. U12 Actions defaults in a copy made from a template. U13 Repo-level auto-open of a file or walkthrough in the Kiro IDE. U14 Web hook and prompt support for repo-shipped `.kiro/prompts` and Web workflows.

---

## Sources
Kiro docs (base https://kiro.dev/docs/): steering.md, hooks.md, hooks/types.md, specs.md, specs/*.md, custom-agents.md, custom-agents/{creating,configuration-reference,subagents,built-in}.md, skills.md, powers.md, powers/{installation,create}.md, mcp.md, mcp/configuration.md, workflows.md, workflows/authoring.md, permissions.md, cloud-sessions.md, web.md, web/github.md, web/sandbox.md, mobile.md, cli/chat/manage-prompts.md, cli/headless.md, reference/slash-commands.md, reference/exit-codes.md, getting-started/{installation,authentication,first-project}.md, guides/learn-by-playing.md, ide/remote-development.md, ide/remote-development/dev-containers.md, extensions/vscode.md, extensions/vscode/setup.md, crew.md, crew/apps.md and children, crew/capabilities/*.md, memory.md, how-kiro-works.md, acp.md.
GitHub: https://docs.github.com/en/codespaces/about-codespaces/what-are-codespaces , /en/codespaces/about-codespaces/deep-dive , /en/codespaces/setting-up-your-project-for-codespaces/adding-a-dev-container-configuration/introduction-to-dev-containers , /en/codespaces/setting-up-your-project-for-codespaces/configuring-dev-containers/automatically-opening-files-in-the-codespaces-for-a-repository , /en/codespaces/setting-up-your-project-for-codespaces/setting-up-your-repository/facilitating-quick-creation-and-resumption-of-codespaces , /en/billing/managing-billing-for-your-products/about-billing-for-github-codespaces , /en/billing/concepts/product-billing/github-actions , /en/actions/reference/workflows-and-actions/events-that-trigger-workflows , /en/pages/getting-started-with-github-pages/what-is-github-pages , /en/pages/getting-started-with-github-pages/github-pages-limits , /en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site , https://github.com/skills .
Dev Container specification (linked from GitHub docs): https://containers.dev/implementors/spec .
Local: installed Kiro IDE 1.5.49 bundle and manifest (read only); topic files 01 to 20 in this folder.
