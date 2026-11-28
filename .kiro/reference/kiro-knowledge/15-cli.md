# 15. Kiro CLI (V3 harness, TUI, slash commands, headless, goal, sessions, tangent, delegate, flags, install, auth, config)

Research basis: kiro.dev Markdown twins fetched 2026-11-27. The CLI changelog index (kiro.dev/changelog/cli) lists releases up to **3.6** (individual pages `/changelog/cli/3-0` ... `3-6`; docs also mention 3.6.2). Labels: [DOCS], [VERIFIED], [UNCERTAIN].
Local check: `kiro-cli` is NOT installed on this machine ([VERIFIED]: `Get-Command kiro-cli` empty, `%USERPROFILE%\.local\bin\kiro-cli.exe` absent). Installing it is a persistent change, so no CLI command was run. Everything about CLI behaviour below is [DOCS] unless said otherwise. (`kiro.cmd`, the IDE launcher, exists at `%LOCALAPPDATA%\Programs\Kiro\bin\kiro.cmd`, version 1.5.49 [VERIFIED]; it is not `kiro-cli`.)

## 1. Plain-language explanation
Kiro CLI is the Kiro agent in a terminal. You `cd` into a project, run `kiro-cli`, and chat. It can read files, edit code, run commands and asks before risky actions. Since 3.0.0 it is a single binary that uses the same agent engine ("harness") as the IDE and Kiro Web, so your Steering, custom agents, hooks, permissions and MCP servers work the same way. [DOCS: cli]

## 2. Precise mechanics

### 2.1 Install and sign in [DOCS: getting-started/installation, authentication]
- macOS (Homebrew): `brew install kiro-cli`. macOS/Linux script: `curl -fsSL https://cli.kiro.dev/install | bash`. Windows (PowerShell, Windows 11, Windows Terminal or PowerShell, not Command Prompt): `irm 'https://cli.kiro.dev/install.ps1' | iex`.
- Linux extras: Amazon Linux 2023/2027 RPM repo (`sudo dnf install kiro-cli`), Ubuntu `.deb` (amd64 only), zip (glibc 2.34+) or musl zip; installs to `~/.local/bin`; `--global` installs to `/usr/local/bin`.
- First run: `kiro-cli` (or `kiro-cli login`), press Enter, finish sign-in in the browser. Providers: GitHub, Google, AWS Builder ID, IAM Identity Center, external IdP (Okta/Entra), plus API key for headless. Remote/SSH: `kiro-cli login --use-device-flow` (device code + URL; external IdP not supported with device flow).
- `kiro-cli login` flags: `--license pro|free`, `--identity-provider <URL>`, `--region`, `--social google|github`, `--use-device-flow`. `kiro-cli logout` keeps agents, chats, settings, MCP config. `kiro-cli whoami [--format plain|json|json-pretty]`.
- Update: auto-updates in background (installs on exit). `kiro-cli update [--check] [--force]`. Disable: `kiro-cli settings app.disableAutoupdates true` or env `KIRO_NO_AUTO_UPDATE` (any value). Uninstall: `kiro-cli uninstall` (keeps `~/.kiro`). Only the latest CLI is distributed, no downgrades.
- Diagnostics: `kiro-cli diagnostic` (prints version, OS, env; plain output is TOML), `kiro-cli issue`, `kiro-cli version --changelog`. Log file on Windows: `%TEMP%\kiro-log\logs\kiro-chat.log`; override with `KIRO_CHAT_LOG_FILE`; `KIRO_LOG_LEVEL=error|warn|info|debug|trace`.
- Proxy: honours `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` (v1.8.0+).
- Retired in 3.0.0: the desktop app, inline shell autocomplete, `kiro-cli translate`, `autocomplete`, `inline`, `theme`, `dashboard`, `doctor` (use `diagnostic`/`issue`). Chats, settings and login carry over. [DOCS]
- `kiro` command router (macOS/Linux): `kiro-cli integrations install kiro-command-router`, then `kiro set-default cli|ide`. [UNCERTAIN: not found in cli/setup.md, cli.md or getting-started/installation.md at 2026-11-27 spot-check; see facts-to-recheck.md SC-3]

### 2.2 Harness V3 vs V2 [DOCS: cli/agent-harness, cli/v3]
- "Harness" = the process that plans, calls tools and talks to the model. In 3.0.0+, interactive chat starts **V3** by default on a machine that can run it (old-glibc Linux gets V2). V2 still runs but gets no new features. Classic UI is retired.
- Launch defaults: interactive -> V3; local headless (`--no-interactive` or non-tty stdin) -> V2 (exceptions: `--trust-all-tools` gives V3; `--cloud`, `--repo` or a V3 session ID gives V3); `kiro-cli acp` -> V3 unless a V2-only flag or recognised V2-only client; `--cloud`/`--repo` -> V3; `--resume-id` of a V1/V2 session -> V2.
- Resolution order: `--v3`/`--v2` flag; `kiro-cli chat --agent-engine <v3|v2|v1>`; V3 implied by `--cloud`/`--repo`; saved `chat.agentEngine`; launch default. `chat.agentEngine` is global-only and never used for `kiro-cli acp` (which uses `acp.agentEngine`).
- Commands: `kiro-cli --v3`, `kiro-cli --v2`, `kiro-cli settings chat.agentEngine v3`. Confirm: V3 opens with "Welcome to Kiro CLI V3"; V2 opens with "Kiro CLI V3 is here. This version will no longer receive feature updates."
- First launch after upgrading with saved 2.x sessions prompts: Continue with V3 / Stay on V2 (remind in 14 days) / Stay on V2 (don't ask again).
- Separate session stores: V3 can resume a V2 session as a copy; V2 cannot open V3 sessions. V3 auto-upgrades V2 agent configs unless `chat.enableAutoAgentUpgrade` is `false`; run `/upgrade-agent` (originals backed up as `.json.bak`).
- Breaking changes 2.x -> V3 [DOCS]: built-in `use_aws` tool gone (use MCP); hooks moved from embedded camelCase objects to PascalCase arrays / `.kiro/hooks/*.json` with new trigger names (`agentSpawn` -> `SessionStart`); per-tool `toolsSettings` trust replaced by capability-based `permissions.yaml`; sub-agent calls checked against parent policy; experimental `/checkpoint` unavailable in V3 (use `/rewind` and version control).
- Admins can disable V2 with `"cli_v2.enabled": false` in `managed-settings.json`. [DOCS]

### 2.3 Terminal UI [DOCS: cli/terminal-ui, cli/chat]
Syntax-highlighted Markdown, tables, overlay panels (`/help /context /tools /mcp /knowledge /code`; all searchable and closed with `Esc`), activity tray (`Ctrl+X`), crew monitor for sub-agents and `/spawn` sessions (`Ctrl+G`, navigate `Ctrl+D`/`Ctrl+U`, `q` closes), workflow monitor (`/workflow`; keys `p`, `r`, `s`, `Ctrl+X`), spec review screen (`Ctrl+X` stage line comments), Mermaid diagrams drawn as terminal art (`/diagram`, `Ctrl+]`), themes dark/light/safe (`/theme`, respects `NO_COLOR`), fullscreen (`/fullscreen`), voice (`/voice`, local speech-to-text).
Key shortcuts [DOCS: slash-commands, chat]: `Shift+Enter` / `Ctrl+J` / `Alt+Enter` newline (`/settings terminal` auto-configures; tmux needs `set -s extended-keys on`); `Shift+Tab` Plan mode; `Esc` cancel agent / close panel / clear queue; `Ctrl+C` cancel input/exit; `Ctrl+D` exit; `Ctrl+O` expand collapsed output; `Ctrl+R` history search; `Ctrl+S` toggle steer/queue mode (also documented as fuzzy search in the slash-command page, see recheck); `Ctrl+X` activity tray; `@path` file reference with Tab; `!cmd` shell escape; `Tab` drill into approval. Approval prompt: `y` yes, `n` no, `Tab` for options/feedback; choices Yes, Trust, No.
Approval trust scopes for shell: exact command, prefix, or base command. [DOCS]
Interactive commands that need input (`sudo`, `npm init`) are not supported via the agent's shell. [DOCS]

### 2.4 Slash commands (V3 unless noted) [DOCS: reference/slash-commands]
Core: `/help` (agent or `--legacy` text), `/quit` (`/exit`, `/q`), `/clear`, `/recap` (3.6+), `/context show|add|remove|clear`, `/model` (`set-current-as-default`, `fallback`, `edit`), `/effort <low|medium|high|xhigh|max>`, `/agent list|create|edit|generate|schema|set-default|swap`, `/upgrade-agent [diagnostics]`, `/spawn [--name n] <task>`, `/chat new|resume|save|load|save-via-script|load-via-script`, `/sessions [clean [--yes]|rename <name>]`, `/session-id`, `/fullscreen`, `/editor`, `/reply`, `/plan [prompt]`, `/spec new|run|view|analyze_requirements`, `/guide`, `/knowledge show|add|search|remove|update|clear|cancel`, `/compact`, `/paste`, `/tools [schema|trust|untrust|trust-all|reset]`, `/permissions [policies ask-for-approval|approve-for-me]`, `/prompts list|details|get|create|edit|remove`, `/hooks`, `/usage`, `/mcp [auth|cancel-auth|logout]`, `/config [category]`, `/powers [install|uninstall]`, `/theme`, `/title`, `/copy [N|last N]`, `/diagram`, `/transcript [save <file>] [--plain|--json]`, `/code init|overview|status|logs`, `/experiment`, `/tangent`, `/todos`, `/issue`, `/logdump [--mcp]`, `/settings [theme|keybindings|terminal|display|output-details|features|history]`, `/autonomous [on|off]`, `/sandbox`, `/workflow`, `/goal`, `/rewind [N]`, `/changelog`, `/memories` (see 13-memory.md), `/repo`, `/disconnect` (cloud). Skills in `.kiro/skills/` and `~/.kiro/skills/` also appear as `/skill-name`. In V3, saved and MCP prompts also appear as `/prompt-name [args]`; other harnesses use `@prompt-name`.
Slash commands work only in interactive chat (not headless). [DOCS]

### 2.5 `/goal` [DOCS: cli/chat/goal]
```
/goal refactor the auth module to use JWT tokens and ensure all tests pass
/goal --max 10 migrate the entire test suite from Jest to Vitest
/goal clear
```
Starts an autonomous loop: plan, implement, verify against acceptance criteria derived from your text, iterate. Default 5 iterations, `--max <n>` raises it. File changes stay on disk after `/goal clear`. Steer mid-loop with queue steering (`Ctrl+S`). Stops and reports if context runs out or it hits a repeated failure. Be explicit about "done" (for example "all tests pass").

### 2.6 Queue steering [DOCS: cli/chat/queue-steering]
While the agent works: **Steer** mode (default) sends your typed message mid-turn at the next safe point (one slot, messages joined with `\n\n`); **Queue** mode buffers and sends after the turn. `Ctrl+S` switches. `Ctrl+X` shows the tray; `Delete`/`Backspace` clears. `Esc`/`Ctrl+C` with a pending message cancels the turn and sends that message as a new prompt. Startup default: `/settings` -> terminal -> interrupt behaviour.

### 2.7 Sessions [DOCS: cli/chat/session-management]
Auto-saved every turn, per directory, in a local SQLite DB under `~/.kiro/`, UUID IDs, owner-only permissions. Flags: `--resume`/`-r`, `--resume-picker`, `--resume-id <ID>`, `--list-sessions`, `--delete-session <ID>`, `--sessions` (V3 dashboard). In 3.3.0+ `--resume` skips empty sessions. 3.6+: resuming a session open in another terminal exits with a message (earlier: "Session is active in another process (PID ...)"). `/chat save x.zip` (V3 zip archive; 2.x JSON), `/chat load`. Dashboard (`/sessions`): search titles, workspaces, IDs, tags (`#tag`), content (3+ chars; prompts and optionally responses via `chat.sessionDashboard.indexResponses`; tool output never indexed), filters (`current workspace only`, `main sessions`, `bookmarked`, `includes empty`), sort, group, `Ctrl+D` delete, `Ctrl+X` reset filters; `/sessions clean --yes` deletes empty sessions permanently. On exit Kiro prints a resume hint with the ID.
`/rewind`: forks the conversation at an earlier turn into a new session, original preserved. [DOCS: slash-commands]

### 2.8 Tangent [DOCS: cli/chat/tangent]
V3: `/tangent` (branch at root, or go back one level inside a tangent), `/tangent <name>` (create/switch), `/tangent ls` (tree picker), `/tangent root`, `/tangent merge [root|<name>]` (sends a short summary into the destination; the tangent is kept). Needs at least one message first. Footer chip `↯ name`. Merge errors listed on the page (for example "Already on the root session — nothing to merge into"). V2 experimental tangent mode: single checkpoint toggled by `/tangent` or `Ctrl+T`, no naming or nesting. [DOCS: cli/chat/tangent info box; the experimental page itself was fetched but not analysed]

### 2.9 Delegate [DOCS: cli/experimental/delegate]
Experimental background-task tool, **deprecated** in favour of sub-agents. Enable: `kiro-cli settings chat.enableDelegate true` or `/experiment`. You ask in natural language ("create a background task to ..."); Kiro asks you to approve an agent (tools, resources) and runs it in the background; ask for status/results later; tasks are session-scoped and may not survive restarts. Tasks without an agent run with trust-all-style access. Prefer sub-agents (Ctrl+G monitor) or `/spawn`. Whether `delegate` works at all on V3 is not stated: [UNCERTAIN].

### 2.10 Headless mode [DOCS: cli/headless]
```
kiro-cli chat --v3 --no-interactive --trust-tools=read_file,grep_search "Review the changes"
printf '%s\n' "prompt" | kiro-cli chat --v3 --no-interactive
KIRO_API_KEY=ksk_... kiro-cli chat --no-interactive "prompt"
kiro-cli chat --v3 --no-interactive --output-format stream-json "prompt"
```
- Instruction is a positional arg or stdin (not both). Name the harness every time.
- Auth: stored login wins over `KIRO_API_KEY`; API keys (prefix shown `ksk_`) come from app.kiro.dev > API Keys, Pro/Pro+/Pro Max/Power only.
- Approvals: `--trust-all-tools` or `--trust-tools=<ids>` (V3 tool IDs; in 3.3.0+ also V2 names, `@server`, `@builtin`, `*`/`?` patterns). Un-trusted call prints `[denied] tool permission approval is not supported in non-interactive mode. Use --trust-all-tools to auto-approve.`
- Other flags: `--agent`, `--model`, `--effort`, `--mode default|spec` (3.5.0+, `vibe` alias), `--sandbox`, `--require-mcp-startup`, `--cloud`, `--repo`, `--resume`, `--resume-id`, `--wrap always|never|auto`, `--list-models [--format json]`.
- Output: `stream-json` JSON Lines; V3 failures end with a `runError` record (`sessionId`, `stage`, `message`, optional `errorType`, `retryErrorType`) from 3.5.0.
- Workflows: headless V3 waits up to 6 h (`KIRO_HEADLESS_WORKFLOW_TIMEOUT_SECS`).
- Exit codes [DOCS: reference/exit-codes]: 0 success, 1 failure, 3 MCP startup failure (`--require-mcp-startup`), 4 requested agent or mode unavailable. Hook exit codes: 0 ok, 2 block (PreToolUse only).
- GitHub Actions example: install via `curl -fsSL https://cli.kiro.dev/install | bash`, set `KIRO_API_KEY` from secrets, run with `--trust-tools=read_file,grep_search`.

### 2.11 Config files and settings [DOCS: configuration, reference/settings, reference/cli-commands]
| Item | Global | Project |
|---|---|---|
| CLI settings | `~/.kiro/settings/cli.json` | per-workspace via `kiro-cli settings --workspace` |
| MCP | `~/.kiro/settings/mcp.json` | `.kiro/settings/mcp.json` |
| Agents | `~/.kiro/agents/` | `.kiro/agents/` |
| Steering | `~/.kiro/steering/` | `.kiro/steering/` |
| Hooks | `~/.kiro/hooks/` | `.kiro/hooks/` |
| Skills | `~/.kiro/skills/` | `.kiro/skills/` |
| Permissions | `~/.kiro/settings/permissions.yaml` | `~/.kiro/workspace-roots/<hash>/permissions.yaml` (outside repo) |
| Sandbox | `~/.kiro/settings/sandbox.json` | `.kiro/settings/sandbox.json` |
Override the global dir with `KIRO_HOME` (absolute path). Settings commands: `kiro-cli settings list [--all]`, `kiro-cli settings <key> [value]`, `--delete`, `--global`, `--workspace`, `open`, `--format`. Notable keys: `chat.agentEngine` (v3/v2/v1, global only), `acp.agentEngine`, `chat.defaultAgent`, `chat.defaultModel`, `chat.enableWorkflows`, `chat.enableKnowledge`, `chat.enableDelegate`, `chat.enableAutoAgentUpgrade`, `chat.enableCheckpoint` (V2), `chat.showThinking`, `chat.terminalTitle`, `chat.sessionDashboard.*`, `app.disableAutoupdates`, `auth.portalUrl`, `telemetry.enabled`.
Agent files: scope order project > global for same-name agents; steering and skills and hooks from all scopes merge; permissions use deny-overrides. Built-in agents `kiro_default`, `kiro_help`, `kiro_planner` cannot be edited. [UNCERTAIN: custom-agents/built-in.md lists Default, Spec, Quick Spec, Bug Fix, Plan, Guide, Help and gives no identifiers or edit rule; see facts-to-recheck.md SC-2]

### 2.12 Other `kiro-cli` subcommands [DOCS: reference/cli-commands]
`chat` (default), `agent list|create|edit|validate|migrate|set-default`, `mcp add|remove|list|import|status|idp`, `acp`, `crew`, `login`, `logout`, `whoami`, `settings`, `update`, `integrations`, `diagnostic`, `issue`, `version`. Global flags: `-v/-vv/-vvv`, `--agent`, `--v3`, `--v2`, `-h`, `-V/--version`, `--help-all`. `kiro-cli crew` forwards to Kiro Crew and offers to install it on macOS/Linux; do not run it in lab work.

## 3. Surface availability
CLI is its own surface. Shared with IDE/Web via V3 harness: Steering, agents, hooks, permissions, MCP, Skills, Powers (IDE-installed Powers via `/powers`), workflows (opt-in `chat.enableWorkflows`, restart), specs (`/spec`, local only). CLI-only: headless/API key, `/goal`, `/tangent` (V3 version), queue steering, slash-command set, `kiro-cli acp`. IDE equivalents: Autopilot/Supervised, checkpoints (IDE), Agent Focus for cloud sessions. [DOCS]

## 4. Interactions
Cloud sessions (14-cloud-sessions-web-mobile.md), Memory (13), ACP (16), permissions (`/permissions policies approve-for-me` writes to workspace permissions file), sub-agents (`Ctrl+G`), hooks (PreToolUse can deny in headless), Skills (as slash commands), MCP (`/mcp`, `kiro-cli mcp ...`), Powers, specs (`/spec`, spec mode via `--mode spec`).

## 5. Limits and gotchas
- Windows needs Windows 11; Command Prompt unsupported. [DOCS]
- Headless defaults to V2 unless told otherwise; always pass `--v3`/`--v2`. [DOCS]
- `--trust-all-tools` interactive shows a confirmation warning. [DOCS]
- Sessions are per directory; a session is open in one process at a time. [DOCS]
- Home dir may fill on CloudShell: `KIRO_SKIP_BINARY_PINNING=1`, `KIRO_RUNTIME_DIR` (2.37+). [DOCS]
- `/model` selection is per session; use `/model set-current-as-default` to persist. [DOCS]
- Docs inconsistencies listed in `_recheck-cloud-cli.md` (the `/guide` command, `/tools trust`, `Ctrl+T`, `Ctrl+S`).

## 6. Beginner misconceptions
1. "`kiro` and `kiro-cli` are the same." `kiro` launches the IDE by default; `kiro-cli` is the CLI, unless the router integration is installed.
2. "V3 is a different product." It is the engine shared with IDE/Web; V2 is the old one.
3. "`--no-interactive` runs V3." Not by default (V2).
4. "`/goal` never stops." Default 5 iterations.
5. "A tangent changes my main chat." Isolated until `/tangent merge`.
6. "Sessions sync across machines." Local sessions do not; cloud sessions do.

## 7. Hands-on exercises (each needs `kiro-cli` installed and signed in; none was run by the researcher)
A. Version and harness. Run `kiro-cli --version`; expected `3.x`. Run `kiro-cli --v3`; expected welcome text contains "Welcome to Kiro CLI V3". Check: first lines of session; `kiro-cli settings chat.agentEngine` prints unset or the saved value (read-only).
B. Slash commands tour. In a scratch folder: `kiro-cli`, type `/help`, `/context show`, `/tools`, `/session-id`, `/quit`. Expected: panels open with `Esc` closing; exit prints a resume hint with the ID. Verify with `kiro-cli chat --list-sessions` (ID listed) and `kiro-cli chat --resume-id <ID>`.
C. Headless with exit codes. `kiro-cli chat --v3 --no-interactive --agent does-not-exist "hi"; echo $?`. Expected exit code `4` (documented). Then `kiro-cli chat --v3 --no-interactive --trust-tools=read_file "List files"` expected exit `0`. Checker: compare `$LASTEXITCODE`.
D. Goal and tangent. In a scratch git repo with a failing test: `/goal --max 3 make the test pass`. Expected: up to 3 iterations then completion message; `git diff` shows changes. Then `/tangent scratch`, ask a side question, `/tangent merge`, observe a summary prompt in the parent. Footer shows `↯ scratch` while inside.

## 8. Sources
https://kiro.dev/docs/cli.md, /cli/setup.md, /cli/agent-harness.md, /cli/v3.md (+ /cli/v3/migration-guide.md, upgrade-agent.md, permissions.md, hooks-migration.md), /cli/terminal-ui.md, /cli/chat.md, /cli/chat/goal.md, /cli/chat/tangent.md, /cli/chat/queue-steering.md, /cli/chat/session-management.md, /cli/headless.md, /cli/experimental/delegate.md, /cli/troubleshooting.md, /reference/cli-commands.md, /reference/slash-commands.md, /reference/exit-codes.md, /reference/settings.md, /configuration.md, /getting-started/installation.md, /getting-started/authentication.md.
