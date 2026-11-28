# 10. Custom agents, built-in agents and sub-agents

Research date: 2026-11-27. Pages were read in full through their Markdown twins (`https://kiro.dev/docs/<path>.md`).
Local install checked: Kiro IDE **1.5.49** (read from `%LOCALAPPDATA%\Programs\Kiro\resources\app\package.json`) [VERIFIED]. `kiro-cli` was NOT installed on this machine, so no CLI command was executed. Everything about the CLI is [DOCS].

Label key: [DOCS] = stated by official docs. [VERIFIED] = I checked it myself (method given). [UNCERTAIN] = docs conflict, are vague, or depend on version/account.

---

## 1. Plain-language explanation (for a first-time user)

Kiro is a chat agent that can read files, edit files, run commands and call external tools. By default one general agent does everything and asks you before most risky actions. A **custom agent** is a saved "job description" for that agent, stored as a small file in your project. The file says:

- which tools it may see (`tools`),
- what it may do with them without asking (`permissions`),
- which files it reads at startup (`resources`),
- its personality and rules (the prompt),
- optionally a model, extra tool servers (MCP), a greeting.

Commit the file to git and your whole team gets the same agent. A **sub-agent** is any agent that the main agent hands a focused task to. The sub-agent works in its own empty conversation, so it does not clutter your chat, and several can work at once. **Built-in agents** (Spec, Plan, Bug Fix and others) are agents Kiro ships already configured.

Mental model: a custom agent controls *what the agent can reach and do*. Steering files (see the steering topic file) control *how it thinks and writes*. You can combine both by loading steering through the agent's `resources`. [DOCS: custom-agents]

---

## 2. Surface availability

| Capability | IDE | CLI | Web | Mobile |
|---|:---:|:---:|:---:|:---:|
| Project agents in `.kiro/agents/` | yes | yes | yes | yes |
| Global agents in `~/.kiro/agents/` | yes | yes | no | no |
| Pick an agent as the primary session agent | yes | yes | no | no |
| Edit agent settings | yes | yes | no | no |
| Use a custom agent as a sub-agent | yes | yes | yes (agents committed to `.kiro/agents/`, plus personal agents uploaded via Agent Config > Cloud Config) | yes (same as Web) |
| Built-in Plan/Spec/Quick Spec/Bug Fix | yes | yes | no switching | no switching |
| Guide / Help agent | no | yes | no | no |
| Crew | Crew has its own agent system (section 11) | | | |

Sources: https://kiro.dev/docs/custom-agents.md , https://kiro.dev/docs/custom-agents/built-in.md , https://kiro.dev/docs/custom-agents/subagents.md [DOCS]

---

## 3. File locations and formats

### 3.1 Where agent files live [DOCS]
| Scope | Path | Notes |
|---|---|---|
| Workspace (project) | `.kiro/agents/<name>.json` or `.kiro/agents/<name>.md` | Shared via git. Loaded only if the workspace is trusted. |
| Global (user) | `~/.kiro/agents/<name>.json` or `.md` | Available in every project. |
| Nested folders | `~/.kiro/agents/team/planner.md` becomes agent `team/planner` | Name = path relative to the agents folder without the extension. |

Precedence: when both scopes have an agent with the same name, the workspace one wins (the creating page adds: "with a warning message"). Source: https://kiro.dev/docs/custom-agents.md and /creating.md.

Cloud sessions: personal agents are uploaded in Kiro Web at Agent Config > Cloud Config, then managed under Agent Config > Agents. [DOCS]

Legacy location: `kiro-cli agent upgrade` scans `.amazonq/cli-agents/` and `~/.aws/amazonq/cli-agents/` only when `.kiro/agents` directories do not exist. [DOCS: cli/v3/upgrade-agent] The env var `KIRO_AGENT_CONFIG_DIR`, when set, replaces the global scan dir and skips the workspace scan during upgrade. [DOCS]

### 3.2 Two formats, same fields [DOCS]
JSON: the system prompt lives in the `prompt` field. Markdown: YAML front matter holds the config; the Markdown body is the system prompt. The docs say both formats support identical fields and that mixing formats in one workspace is supported (https://kiro.dev/docs/ide/whats-new-v1/agent-config.md).

> Digest correction: the shallow digest says `.md` front matter has only name/description/model/tools/permissions and `.json` "adds" resources/prompt/mcpServers. The docs say the two formats support identical fields; the only difference is where the prompt goes. In Markdown the example front matter includes `resources`, `mcpServers`, `includeMcpJson`, etc.

JSON example (from the docs):
```json
{
  "name": "my-agent",
  "description": "A custom agent for my workflow",
  "tools": ["read", "write", "shell"],
  "excludedTools": ["knowledge"],
  "includeMcpJson": true,
  "includePowers": false,
  "resources": ["file://./ARCHITECTURE.md", "skill://backend-patterns"],
  "permissions": { "rules": [
    { "capability": "shell", "match": ["npm *", "git *"], "effect": "allow" } ] },
  "prompt": "You are a helpful coding assistant",
  "model": "claude-sonnet-4.6",
  "welcomeMessage": "Ready to help. What are you working on?"
}
```
Markdown example:
```markdown
---
name: my-agent
description: A custom agent for my workflow
model: claude-sonnet-4.6
tools: ["read", "write", "shell"]
permissions:
  rules:
    - capability: shell
      match: ["npm *", "git *"]
      effect: allow
---

You are a helpful coding assistant.
```

### 3.3 Verification I performed
In `%TEMP%\kiro-lab-agents-perms\proj\.kiro\agents\` I created `reviewer.json` and `backend-dev.md` from the docs' schema and confirmed the JSON parses (`ConvertFrom-Json` returned `tools = read,shell`). [VERIFIED: JSON well-formedness only]. I could not confirm Kiro itself accepts them, because loading needs the Kiro app/CLI and a trusted workspace; I was told not to change user settings. So schema acceptance remains [DOCS].

---

## 4. Full field reference (IDE 1.0 / CLI V3 schema)

Source: https://kiro.dev/docs/custom-agents/configuration-reference.md and https://kiro.dev/docs/ide/whats-new-v1/agent-config.md. [DOCS]

| Field | Type | Required | Meaning and gotchas |
|---|---|:---:|---|
| `name` | string | no | Identifier. Derived from the filename if omitted. |
| `description` | string | no | Shown in the agent picker. The main agent also uses it to choose a sub-agent automatically, so write it as "when to use me". |
| `prompt` | string | no | System-prompt-like context. Inline text or a `file://` URI. JSON only; in Markdown use the body. Relative `file://` paths resolve from the agent file's directory; absolute paths are used as-is. |
| `model` | string | no | A model ID such as `claude-sonnet-4.6`. Must match a model Kiro offers (list with `/model`). If unavailable, the first prompt can fail instead of falling back. |
| `tools` | string[] or `"*"` | no | Tools the agent can SEE. See selectors below. Empty or mistyped list means few or no tools. |
| `excludedTools` | string[] | no | Removed even if `tools` allows them. Useful with `"*"`. New in 1.0. |
| `mcpServers` | object | no | Embedded MCP server definitions (stdio with `command`/`args`/`env`, or remote with `url`/`headers`). Extra keys: `timeout` (handshake ms, default 60000), `requestTimeout` (default 120000), `oauth.clientId`, `oauth.redirectUri`, top-level `oauthScopes`. `env` values expand `$VAR` / `${VAR}` at runtime. |
| `includeMcpJson` | boolean | no | Also load servers from `~/.kiro/settings/mcp.json` and `<workspace>/.kiro/settings/mcp.json`. |
| `includePowers` | boolean | no | Also load IDE-installed Powers. |
| `permissions` | object `{rules: [...]}` | no | Agent-scope permission rules (see section 6 and file 11). |
| `resources` | array | no | Context to load: `file://`, `skill://`, or a `knowledgeBase` object. |
| `hooks` | array | no | Profile-scoped hooks, CLI V3 only (section 7). |
| `welcomeMessage` | string | no | Greeting shown when you switch to the agent. |
| Legacy: `allowedTools`, `toolsSettings`, `toolAliases`, `keyboardShortcut` | | | CLI 2.x only. CLI V3 and IDE 1.0 ignore `toolsSettings`; `toolAliases` and `keyboardShortcut` are not in the V3 schema. A 2.x profile with `allowedTools`/`toolsSettings` and no `permissions` block is skipped by V3 until `/upgrade-agent` converts it. |

### 4.1 `tools` selectors [DOCS: configuration-reference + tools.md]
| Value | Meaning |
|---|---|
| `read`, `write`, `shell`, `web`, `subagent` | Category tags |
| `@builtin` | All built-in tools (includes `invoke_sub_agent`, which can start ANY agent) |
| `@mcp` | All MCP tools |
| `@server_name` | All tools of one MCP server |
| `@server_name/tool_name` | One MCP tool |
| `subagent/<name>` | Permit spawning only that named agent (V3) |
| `*` | Everything (built-in + MCP) |
| direct tool id (e.g. `knowledge`) | Some built-ins have no category tag (`knowledge`, `invoke_sub_agent`) and are selected by ID, `@builtin`, or `*` |

Category membership (tools.md): `read` = read_file, list_directory, file_search, grep_search, code, introspect; `write` = fs_write, fs_append, str_replace, delete_file, code; `shell` = execute_bash / execute_pwsh (IDE may add process-control tools); `web` = web_fetch, remote_web_search. [DOCS]

Important distinction: `tools` and `permissions` use DIFFERENT vocabularies. `tools` takes selectors (`read`, `write`, `shell`, `@mcp`); `permissions` takes capability names (`fs_read`, `fs_write`, `shell`, `mcp`, ...). `tools` decides visibility; `permissions` decides what a visible tool may do. [DOCS]

[UNCERTAIN] The IDE what's-new example uses `"web_fetch"` inside `tools`, whereas the reference page lists the category tag `web`. Both appear in official pages; prefer `web` and test.

### 4.2 `resources` [DOCS]
```json
"resources": [
  "file://README.md",
  "file://.kiro/steering/**/*.md",
  "skill://.kiro/skills/**/SKILL.md",
  { "type": "knowledgeBase", "source": "file://./docs", "name": "ProjectDocs",
    "description": "Project docs", "indexType": "best", "autoUpdate": true }
]
```
- `file://`: loaded straight into context at agent start. Globs allowed.
- `skill://`: only name+description loaded at start; body loaded on demand. The skill file needs YAML front matter with `name` and `description`.
- `knowledgeBase` object fields: `type` (must be `"knowledgeBase"`), `source`, `name` (all required), `description`, `indexType` (`"best"` default or `"fast"`), `autoUpdate` (default false: re-index when the agent spawns).
- Limits for `file://` resources: CLI 3.1.0+: at most 32 files and 100,000 characters in total, 50,000 characters per file (longer files are truncated), a file over 1 MiB is skipped. IDE 1.4.86+ (the page says "1.4.86 and later"): the same 32 files / 100,000 chars / 50,000 per file / 1 MiB. When the total is reached, remaining files are NOT loaded and a marker says so.
- A sub-agent that declares its own `file://` resources uses those instead of the parent's; one that declares none inherits the parent's `file://` resources.
- Default resource inheritance: custom agents inherit the default resources (steering files, skills, `AGENTS.md`) alongside their own, unless the CLI setting `chat.disableInheritingDefaultResources` is `true` (default false; set with `kiro-cli settings chat.disableInheritingDefaultResources true`, or `--workspace`). Built-in agents always inherit. [DOCS]

> Digest/steering correction: the digest line "Custom agents do NOT auto-load steering: add resources" and the playbook rule "Custom agents need resources to load steering" conflict with the CLI configuration reference, which says custom agents inherit default steering/skills/AGENTS.md unless `chat.disableInheritingDefaultResources` is set. [UNCERTAIN] for the IDE (no page states IDE behaviour). Safe practice: list steering in `resources` explicitly; it is harmless if inheritance also happens.

[UNCERTAIN] Path base for `file://` in `resources`: the IDE what's-new page says paths are "relative to workspace root"; the config reference says the `prompt` file URI resolves relative to the agent config file's directory; examples use both `file://README.md` and `file://./ARCHITECTURE.md`. Treat workspace-root-relative as the safe reading for `resources` and test.

### 4.3 `mcpServers` quick example [DOCS]
```json
"mcpServers": {
  "git": { "command": "git-mcp", "args": [], "env": {"X": "${X}"}, "timeout": 120000 },
  "remote": { "type": "http", "url": "https://example.com/mcp", "headers": {"Authorization": "Bearer ${TOKEN}"} }
}
```

---

## 5. Built-in agents [DOCS: custom-agents/built-in]

| Agent | IDE | CLI | Purpose |
|---|:---:|:---:|---|
| Default (`kiro_default` in CLI) | yes | yes | General assistant; all built-in tools, MCP, workspace context. |
| Spec | yes | yes | Requirements -> design -> tasks with approval gates; files in `.kiro/specs/`. |
| Quick Spec | yes | yes | Same three phases, auto-generated, no gates. |
| Bug Fix | yes | yes | Root cause -> fix design -> tasks. |
| Plan | yes | yes | Read-only planning; hands off to Default after approval. |
| Guide | no | yes | Documentation-grounded CLI help (terminal UI), uses the `introspect` tool. |
| Help | no | yes | Same, classic interface; replaced by Guide in the terminal UI. |

Built-in SUB-agents (Kiro starts them itself): Context gathering, General purpose, Validation (rolling out gradually to CLI V3 and IDE, not 2.x or Web), Introspect (CLI V3). Plan mode can use file reads, code intelligence, search and web search but not file writing, command execution or MCP tools.

Switching:
- IDE: the "Let's build" screen shows Spec, Plan, Bug Fix, Quick Spec; mid-session click the agent name (e.g. "Default") in the bottom bar of the chat input to open the picker. "Build with spec" button also starts a spec.
- CLI: `/agent swap [name]`, `kiro-cli --agent my-agent`, `/plan` or `Shift+Tab`, `/guide`, `/spec new|run <name>`.
- Web/Mobile: no switching; the default stays the primary agent.

Validation sub-agent details [DOCS]: runs only for substantial, unverified changes (three or more files, a new module, or several requirements); checks up to five claims; one limited correction pass; inherits the session's permissions (no extra power); shown as "Sub-agent: validation" in the IDE. The Plan/Spec/Quick Spec/Bug Fix agents do not use it. [UNCERTAIN] whether it is enabled on a given account (gradual rollout).

---

## 6. Permissions inside an agent [DOCS]

The `permissions.rules` array uses the same schema as `permissions.yaml` (file 11): `capability`, `match`, `effect` (`allow`/`ask`/`deny`, plus `evaluate` in the permissions page), optional `exclude`. Capabilities: `fs_read`, `fs_write`, `shell`, `web_fetch`, `web_search`, `mcp`, `subagent`, `skill`, `power`, `context`, `diagnostics`, `sandbox_network`, and meta `all`, `builtin`, `filesystem`.

Deny-overrides: a `deny` in any scope wins. When the agent runs as a sub-agent its tool calls are checked against BOTH the parent session policy and its own rules; the stricter wins; its `allow` rules never grant more than the parent session allows. Its own `allow` rules only take full effect when it is the top-level agent (e.g. `kiro-cli chat --agent <name>`).

Security warning from the docs: if an agent has write tools (`write`, `shell`, MCP writers) it can modify anything your user account can, including `~/.kiro` (skills, steering, `mcp.json`, other agents). Skills are text and cannot run code alone, but a shell-capable agent could run commands a skill mentions. Mitigations listed: enable only needed tools, use narrow `permissions.rules`, review skills, audit with `PreToolUse` hooks. Note that writes to `agents`, `hooks`, `workflows`, `powers` directories under `.kiro` always ask (file 11).

---

## 7. Hooks inside an agent [DOCS]

Inline `hooks` is an array in CLI V3 (profile-scoped):
```json
"hooks": [
  { "name": "git-status", "trigger": "SessionStart",
    "action": { "type": "command", "command": "git status" } },
  { "name": "format-writes", "trigger": "PostToolUse",
    "matcher": "^(fs_write|fs_append|str_replace|delete_file)$",
    "action": { "type": "command", "command": "cargo fmt --all" } }
]
```
Fields: `name` (required), `trigger` (required, PascalCase such as `SessionStart`, `PreToolUse`, `PostToolUse`), `matcher` (optional tool selector or regex for tool-use triggers), `action` (required; command or agent). Legacy CLI 2.x form was an object keyed by camelCase events (`agentSpawn`, `preToolUse`, `postToolUse`); V3 still reads it, and `/upgrade-agent` flattens it into the array form with names like `agentSpawn-0` and a `timeout`.

[UNCERTAIN] IDE behaviour: the IDE what's-new page marks `hooks` as "CLI only. IDE ignores agents containing this field." The configuration reference does not say this. If you want a hook to work in both IDE and CLI, the docs recommend standalone `.kiro/hooks/*.json` files instead of inline agent hooks. (See the hooks topic file.)

---

## 8. Creating an agent (hands-on mechanics)

### IDE [DOCS]
1. Create `.kiro/agents/` in the workspace (or `~/.kiro/agents/`).
2. Add `my-agent.md` or `.json`. The filename becomes the agent name.
3. Click the agent name in the bottom bar of the chat input, choose your agent. The switch applies to the current session; tools, permissions and prompt take effect from the NEXT message.
4. The workspace must be trusted or the agent will not load (file 11, Workspace trust).

### CLI [DOCS]
```text
> /agent create                      (AI-assisted by default: asks name, description, scope, MCP servers)
> /agent create backend-specialist -D "Backend coding specialist" -m code-analysis
> /agent create my-agent --manual    (open editor with a basic config)
> /agent create my-agent --from backend-specialist
> /agent swap                        (picker)  |  /agent swap my-agent
$ kiro-cli --agent my-agent
$ kiro-cli agent create my-agent
$ kiro-cli agent list | edit [name] | validate --path ./my-agent.json | set-default my-agent | migrate
$ kiro-cli agent upgrade <directory> [--dry-run] [--no-backup]
```
`/agent generate` is an alias of `/agent create`. Options table: `--directory` (`workspace`, `global` default, or a path; both), `--from` (implies manual; both), `--description`, `--mcp-server`, `--manual` (slash command only). `--description`/`--mcp-server` cannot combine with `--manual` or `--from`. Without `--directory`, agents are saved to `~/.kiro/agents/` (global default) [DOCS: creating.md].

[UNCERTAIN] Troubleshooting page mentions `/agent list` and `/agent schema`; the creating page documents `/agent swap` and `/agent create`. `kiro-cli agent list` appears in the CLI commands reference. I could not run the CLI to confirm which slash commands exist in V3. The troubleshooting page also still says agent files need a `.json` extension and talks about `allowedTools`: it is stale relative to the `.md` format and `permissions`.

### Upgrading old configs [DOCS]
`/upgrade-agent` (and `/upgrade-agent diagnostics`) converts CLI 2.x agents: `toolsSettings.shell.allowedCommands` -> shell allow rules, `deniedCommands` -> deny rules, `write.allowedPaths` -> `fs_write` allow, `allowedTools` -> capability-level allow rules, `subagent.trustedAgents` -> `subagent` allow rule (skips only the start prompt), `availableAgents` -> `subagent/<name>` in `tools`. Originals are saved as `<file>.json.bak`. In CLI 2.37+ the upgrade also runs automatically at V3 start unless `chat.enableAutoAgentUpgrade` is `false`. Exit codes of `kiro-cli agent upgrade`: 0 ok, 1 a file failed, 2 bad path.

---

## 9. Sub-agents [DOCS: custom-agents/subagents]

How they work: you ask (or the main agent decides) -> Kiro picks an agent by `description` -> the sub-agent runs with its own context window, tools, permissions -> returns findings. Explicit request example: "Use the code-reviewer agent to analyze src/auth/ for security issues".

| Shared with parent | Isolated per sub-agent |
|---|---|
| Steering files, MCP servers, workspace file access, permissions configuration | Conversation history, context window, spec state, hook triggers |

- Parallel execution is supported on all surfaces. Task DAGs: the main agent plans the full graph upfront; it cannot change it mid-run.
- Review loops: stages can loop back using `target`, `trigger` text (at least 4 chars, e.g. `NEEDS_CHANGES`) and `max_iterations` (1 to 10); a stage cannot loop to itself; mutual loops are rejected.
- A custom orchestrator agent must include `subagent` in `tools` (or `@builtin`) to delegate. To limit which agents it may spawn in V3, list `subagent/<name>` entries and do NOT add `@builtin` or `*`.
- Skip the start prompt: `{ "capability": "subagent", "match": ["reviewer"], "effect": "allow" }`. That does not pre-approve the sub-agent's own tool calls.
- Sub-agent tool calls: V3/IDE check both policies, strictest wins; if the parent has no rule, you get prompted. Headless runs deny what the parent does not allow. `--trust-all-tools` approves would-be prompts; `deny` still applies. To pre-approve a sub-agent's tools, put its allow rules in the parent agent's `permissions.rules`, or in `~/.kiro/settings/permissions.yaml`, or workspace permissions.
- A request naming an unknown agent fails; it does not fall back to the default agent.
- CLI: `Ctrl+G` opens the execution monitor, `Ctrl+D` / `Ctrl+U` move between sub-agents, `q` returns. Working-directory reads are auto-approved. Sessions record their parent session ID.
- IDE: with Workflows disabled the main agent waits for all sub-agents; with Workflows enabled, custom-agent delegation can run as a background workflow run (see file 12).
- Crew sub-agents are a separate system (section 11).

Not-a-sub-agent warning: nested sub-agents inside a workflow step are not workflow nodes and cannot signal the workflow (file 12).

---

## 10. Interactions with other features
- Steering: agents can load steering through `resources` (and inherit defaults in CLI). Steering = how to think; agent = what it can do. [DOCS]
- MCP: via `mcpServers`, `includeMcpJson`, and `tools` selectors like `@git/git_status`. In CLI V3 keep full MCP selectors instead of `toolAliases`. [DOCS]
- Powers: `includePowers` (IDE); workflow bundled agents `wf-planner`, `wf-coder`, `wf-design` can use installed Powers. [DOCS]
- Hooks: inline (CLI) or standalone files. [DOCS]
- Permissions / sandbox / `.kiroignore`: see file 11. Agent-scope rules count in the deny-overrides algorithm.
- Specs: Spec/Quick Spec/Bug Fix are built-in agents writing `.kiro/specs/`.
- Workflows: step agents must be workflow-capable (bundled `wf-*`, `semantic_reviewer`, or your agents in `.kiro/agents/`); built-in sub-agents are not valid step agents (file 12).

## 11. Crew agents (separate system) [DOCS: crew/capabilities/agents, crew/features/subagents]
Kiro Crew has its own agents: a default `kirocrew` agent (model `auto`, MCP servers `kirocrew-core` and `kirocrew-cron`, full tool access), managed from **Customize -> Agents**, with JSON shown as `{ "name", "description", "model", "prompt", "tools": ["fs_read","grep"] }` (Crew-style tool names, different from IDE/CLI V3 selectors) placed under `~/.kiro/agents/` or referenced from the dashboard. Agents can follow a parent template with Inherited / Override / Removed per capability. Crew sub-agents: `kirocrew spawn run "..."`, `--async`, `kirocrew spawn list`; Activity panel; each sub-agent can run up to 3 hours and 1000 tool calls; they inherit the session's approval mode; results kept about an hour. [UNCERTAIN] how Crew's `tools` vocabulary relates to the V3 selectors (the Crew page does not say). Not installed or tested here.

---

## 12. Limits and gotchas
1. Workspace agents do not load until the workspace is trusted (CLI shows a "Trust this workspace?" screen at first start, 2.33+; `--trust-workspace` trusts for one launch, 2.34+).
2. Agent switch takes effect from the next message (IDE).
3. `file://` resource caps (32 files, 100,000 chars total) silently drop later files with a marker.
4. Empty or mistyped `tools` yields an agent that "has no tools" (`/tools` shows few).
5. `tools: ["@builtin"]` or `"*"` lets the agent start any sub-agent.
6. A `model` ID that is not available makes the first prompt fail rather than fall back.
7. Legacy fields (`allowedTools`, `toolsSettings`) are ignored in V3; unconverted profiles get skipped.
8. Sub-agent `allow` rules do not escape the parent's policy.
9. Web/Mobile cannot choose a custom agent as the main agent.
10. The CLI can write a symlinked `.json` target during automatic upgrade; turn off with `kiro-cli settings chat.enableAutoAgentUpgrade false`.

## 13. Common beginner misconceptions
- "A custom agent is a different AI." No: same harness, different configuration.
- "Listing a tool in `tools` pre-approves it." No: `tools` is visibility; approval is `permissions`.
- "Putting rules in a repo's agent file can grant my agent unlimited power." Workspace agents need trust, and a `deny` or ask rule anywhere wins; a workspace file cannot inject rules into `~/.kiro/workspace-roots`.
- "Sub-agents see my chat." They do not; hand them everything they need in the task text.
- "Markdown agents are weaker than JSON agents." Same fields.
- "Web can switch agents." It cannot.

## 14. Hands-on exercises

**Exercise A: write a read-only reviewer agent.**
Steps: create `.kiro/agents/reviewer.md` with front matter `name: reviewer`, `description: Reviews diffs, never edits`, `tools: ["read","shell"]`, rules allowing `git diff *`, `git log *` and denying `rm *`, `sudo *`. Open the agent picker and choose `reviewer`, then ask "show me the last commit diff", then "create a file x.txt".
Expected: diff command runs without a prompt; file creation is impossible (no `write` tool), the agent says it cannot write.
Check: manual (observe no prompt on diff and no write tool). Automated: parse front matter, assert `tools` has no `write`, assert a `deny` rule on `rm *`. (Parsing verified with the same JSON form in my scratch folder.)

**Exercise B: precedence.**
Create `~/.kiro/agents/helper.md` (global) and `.kiro/agents/helper.md` (workspace) with different `description` text. Pick `helper`.
Expected: the workspace description is shown; CLI warns about the conflict. Checker: read the description in the picker.

**Exercise C: explicit sub-agent.**
With a `reviewer` agent in place, prompt: "Use the reviewer agent to summarise the risks in src/. Tell me what agent ran."
Expected: IDE shows a sub-agent step; CLI shows a Subagent step and Ctrl+G opens the monitor. The reply mentions the reviewer.
Checker: a visible sub-agent row in the transcript; in CLI, the session record includes a parent session ID (docs state this; not tested).

**Exercise D: restrict spawning.**
Make an `orchestrator.json` with `"tools": ["read","subagent/reviewer"]` and a `subagent` allow rule for `reviewer`. Ask it to run `tester` (does not exist in tools).
Expected: it can start `reviewer` without a start prompt but cannot start others.
[UNCERTAIN] exact error wording; not run.

---

## 15. Sources
- https://kiro.dev/docs/custom-agents.md
- https://kiro.dev/docs/custom-agents/built-in.md
- https://kiro.dev/docs/custom-agents/creating.md
- https://kiro.dev/docs/custom-agents/configuration-reference.md
- https://kiro.dev/docs/custom-agents/subagents.md
- https://kiro.dev/docs/custom-agents/examples.md
- https://kiro.dev/docs/custom-agents/troubleshooting.md
- https://kiro.dev/docs/ide/whats-new-v1/agent-config.md
- https://kiro.dev/docs/cli/v3/upgrade-agent.md
- https://kiro.dev/docs/cli/agent-harness.md (V3 vs V2 harness; `--v3`, `--v2`)
- https://kiro.dev/docs/reference/cli-commands.md (`kiro-cli agent` subcommands)
- https://kiro.dev/docs/tools.md (tool selectors)
- https://kiro.dev/docs/crew/capabilities/agents.md , https://kiro.dev/docs/crew/features/subagents.md
- https://kiro.dev/docs/reference/settings.md (`chat.enableAutoAgentUpgrade`)
Cross-check: the sub-agent permission rule is stated identically in custom-agents/subagents.md, configuration-reference.md, permissions.md and cli/v3/permissions.md (4 pages). The format/fields claim is stated in custom-agents.md, configuration-reference.md and ide/whats-new-v1/agent-config.md.

