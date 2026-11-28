# 01. What Kiro is, the unified harness, and every surface

Research date: 2026-11-27. Labels: **[DOCS]** stated on an official page (URL given), **[VERIFIED]** I checked it myself (method given), **[UNCERTAIN]** docs conflict, are vague or depend on version. Every [UNCERTAIN] has an ID (U#) that is also logged in `_recheck-overview-install.md`.

Versions seen on 2026-11-27 (from https://kiro.dev/changelog/ide, /changelog/cli, https://kiro.dev/downloads):
- Kiro IDE: changelog headline release 1.5.11 (Nov 20, 2026) with patches up to 1.5.49 (Nov 25, 2026). **[VERIFIED]** the IDE installed in this workspace's session reports `1.5.49` (command `kiro --version` prints `1.5.49`, a commit hash, `x64`; `kiro --help` heading is `Kiro 1.5.49`; `product.json` says `version 1.5.49`, `dataFolderName .kiro`, x64, Windows).
- [UNCERTAIN U6] The IDE changelog shows "1.5.11" as the headline release with 1.5.x patches (1.5.37, 1.5.44, 1.5.49), and the downloads page shows no IDE version number, so which number to call "current stable" is unclear. Quote the version a learner actually sees.${([char]10)}- Kiro CLI: 3.6.0 (Nov 23, 2026), patches 3.6.2 (Nov 25). Downloads page shows CLI 3.6.2. [DOCS]
- Kiro Crew: 0.13.1 on the downloads page. [DOCS]
- Kiro for VS Code: requires VS Code 1.145+. [DOCS]
- Kiro Web: no version, always latest. [DOCS]

---

## 1. What Kiro is (plain language)

Kiro is an AI coding agent from AWS. You describe what you want in chat, and the agent reads your project, edits files, runs commands, and asks you before risky actions. Beyond free chat, Kiro adds structure you can commit to your repo: **specs** (requirements, design, tasks), **steering** (standing instructions), **hooks** (automations that fire on agent events), **MCP** and **Powers** (extra tools), **custom agents**, and **permissions** (what the agent may do).

Docs' own definitions:
- "Kiro is an AI-powered development environment that helps you build software from prototype to production. One unified agent harness powers every surface (IDE, VS Code, CLI, Web, and Mobile)..." paraphrase of https://kiro.dev/docs [DOCS]
- GitHub tracker README: "an agentic AI development platform that helps developers and teams plan, build, and review software", carrying "the same project context across the IDE, CLI, Web, Mobile, and Crew." https://github.com/kirodotdev/Kiro [DOCS]. Note: that repo is only the public issue and feedback tracker; product source is not hosted there. [DOCS]
- The IDE is "built on a VS Code foundation" (Code OSS). https://kiro.dev/docs/ide.md and https://kiro.dev/docs/upgrade-guides/migrating-from-vscode.md [DOCS]

Sources: https://kiro.dev/docs , https://kiro.dev/docs/ide.md , https://github.com/kirodotdev/Kiro

## 2. The unified agent harness (the central idea)

[DOCS] https://kiro.dev/docs/how-kiro-works.md and blog https://kiro.dev/blog/one-agent/ (Aug 3, 2026, by Clare Liguori et al.).

Mechanics:
- The **agent harness** is the orchestration layer: conversation loop, tool execution, context management, permission evaluation, talking to model providers.
- It is a **standalone process**, not a library inside each app. Same harness can start on a laptop or inside a cloud sandbox.
- Boundary is the open **Agent Client Protocol (ACP)**. Kiro's own IDE, CLI, Web and Mobile are ACP clients, extended with Kiro-specific methods under the spec's `_kiro/` namespace (live steering, spec workflows, rich permission prompts, context usage). Local clients use **stdio**; Web and Mobile use a **WebSocket** transport to a sandboxed harness. ACP 1.0 reached in June 2026 per the blog. [DOCS]
- Third-party ACP editors (JetBrains IDEs, Zed, Xcode, Obsidian, Emacs, Neovim per blog) can use Kiro as their agent. [DOCS] (https://kiro.dev/docs/acp.md, blog)
- In CLI this harness is called **V3**; the CLI can also still run the earlier **V2** harness. [DOCS] https://kiro.dev/docs/cli/agent-harness.md
- History from the blog: before 2026 the IDE (TypeScript), CLI (Rust) and web (Python) each had their own harness, session format, permission syntax and feature set; Kiro consolidated them. Practical consequence for learners: features once only in the IDE (specs, powers) or only in the CLI (plan mode, code intelligence) are now available in the shared harness, though per-surface availability still differs (section 4). [DOCS] blog

### The turn loop (same on every surface)
[DOCS] https://kiro.dev/docs/how-kiro-works.md "Anatomy of a turn":
1. Context assembled: prompt, conversation, steering files, attachments. Prompt Submit hooks run here.
2. Model plans: your selected model, or **Auto** routing. Output is text and/or tool calls.
3. Every tool call is checked: permission rules (deny overrides ask, ask overrides allow), kiroignore patterns, Pre Tool Use hooks.
4. Tools execute: built-in tools, MCP servers, Powers, sub-agents. Post Tool Use hooks react.
5. Results feed back, loop repeats until done. Agent Stop hooks fire at turn end.
6. Compaction summarizes older history near the context limit.

### Where config lives (scopes)
[DOCS] same page, "Your setup travels with you":

| Scope | Location | Travels with |
|---|---|---|
| Project | `.kiro/` in the repo | the repo, teammates, every surface that opens it |
| User | `~/.kiro/` | you, across local projects |
| Cloud | local `~/.kiro` synced with Configuration Sync | you, in every cloud session |
| Workspace trust | `~/.kiro/workspace-roots/<hash>/` | your machine only (a cloned repo cannot grant itself trust) |

**[VERIFIED]** on this machine `~/.kiro` exists (Windows: `C:\Users\<name>\.kiro`) and contains these entries (names only listed, nothing read or changed): `agents, cache, cloud-cache, crew, crew-auth-staging, enterprise-management, extensions, hooks, identities, logs, mates, memories, powers, scripts, session-index, session-leases, session-relationships, sessions, settings, skills, steering, tasks, workspace-roots`, plus `.trust-migration.json`, `argv.json`. This matches the user and workspace-trust scopes above (`workspace-roots`) and shows there is no single "config file", it is a directory tree.

### What the harness owns (feature list, each documented once)
Specs, Steering, Hooks, MCP, Permissions, Custom agents, Agent Skills, Powers, Cloud sessions, Compaction, Kiroignore, Checkpoints and rewind, Built-in tools, Models. [DOCS] how-kiro-works.md. Each feature page opens with an availability table by surface (other research files cover them).

## 3. Where the agent runs

[DOCS] https://kiro.dev/docs/how-kiro-works.md, https://kiro.dev/docs/cloud-sessions.md
- **IDE and CLI**: harness runs on your machine by default, with your filesystem, shell and toolchain. Optional local command sandbox (OS-level) for shell commands (https://kiro.dev/docs/sandbox.md).
- **Web and Mobile**: harness runs in a managed **cloud sandbox**. Kiro clones your repo server-side, works there, and delivers pull requests or merge requests. "Kiro never merges changes automatically." (https://kiro.dev/docs/web.md)
- **Cloud sessions** belong to your account and can be created or attached from IDE, CLI, Web and Mobile (section 5).

## 4. Surfaces

Docs install page lists: "a desktop IDE, an extension for VS Code, a command-line interface, a web app, a mobile app, and a personal AI agent (Crew)." https://kiro.dev/docs/getting-started/installation.md [DOCS]. So there are six entries, five of which share the harness (IDE, VS Code extension, CLI, Web, Mobile) and Crew, which is a separate open-source product that drives Kiro CLI over ACP (https://kiro.dev/docs/crew/installation.md).

### 4.1 Kiro IDE (1.x)
- Desktop editor, Code OSS base. Adds: editor integration, inline diffs, checkpoints UI, spec panes, dockable chat, `#Problems` context (how-kiro-works.md). [DOCS]
- OS: macOS (Intel and Apple Silicon), Windows 10/11 x64 or ARM64, Linux (Ubuntu 24+, Debian 13+, Fedora 40+, Arch, Mint 22+) x86_64 or ARM64. [DOCS] installation.md
- **IDE 1.0** (the line we are in; this machine is 1.5.49) introduced: capability-based permissions, structured v1 hooks JSON in `.kiro/hooks/`, Markdown custom agents in `.kiro/agents/`, Agent Focus Mode (experimental, opt-in via top-right toggle), dockable chat ("Right-click a chat tab, Open in Editor"), Export Chat (zip with `session.json`, `messages.jsonl`, `sub-executions/*.jsonl`), improved compaction, new session storage (0.x sessions need migration), inline chat retired. [DOCS] https://kiro.dev/docs/ide/whats-new-v1.md
- IDE 0.x had a binary "Vibe vs Spec" choice at session start; removed in 1.x. [DOCS] https://kiro.dev/docs/ide/setup.md
- Recent IDE releases (changelog): 1.5.x adds Remote SSH, Dev Containers, "Open in IDE" for cloud sessions; 1.4.236 adds GitLab installs for powers/skills, Permission Request hooks; 1.4.215 adds forking a chat from any turn. [DOCS] https://kiro.dev/changelog/ide
- Open with `kiro .` in a terminal. **[VERIFIED]** `kiro` resolves to `...\Programs\Kiro\bin\kiro.cmd` and `kiro --help` prints standard Code OSS options plus a Kiro-specific `--agents` ("Opens the agents window. If a folder is provided, opens a new session with that folder selected.") which I did not find in docs.
- Chat shortcut: `Ctrl+L` / `Cmd+L` opens chat; Command Palette "Kiro: Open Chat"; `Ctrl+Alt+B` / `Cmd+Opt+B` toggles the secondary side bar. [DOCS] https://kiro.dev/docs/ide/chat.md

### 4.2 Kiro for VS Code (extension)
- Lets you stay in VS Code. Reads the workspace `.kiro`, same agent as Kiro IDE, included in every plan. Requires VS Code 1.145+, local workspaces only. Sign in via Command Palette "Kiro: Sign In". Sign-in state is separate from Kiro IDE. Do not install it inside Kiro IDE. [DOCS] https://kiro.dev/docs/extensions/vscode.md and .../vscode/setup.md
- In Restricted Mode, workspace MCP servers do not start and hooks do not run. [DOCS] setup.md
- Kiro IDE-only: Agent Focus Mode and managed enterprise settings. [DOCS]
- Gap in the shallow digest: it does not mention this surface at all.

### 4.3 Kiro CLI (V3)
- Command is `kiro-cli`. Terminal UI chat, headless mode, session management, ACP server (`kiro-cli acp`). [DOCS] https://kiro.dev/docs/cli.md
- Since 3.0.0: single standalone binary; the old desktop app, inline shell autocomplete, `kiro-cli translate`, dashboard and `doctor` are retired. [DOCS] installation.md, cli/v3.md
- V3 is default for interactive chat on machines that can run it. Resolution order for choosing a harness: `--v3`/`--v2`, then `--agent-engine`, then `--cloud`/`--repo` imply V3, then saved `chat.agentEngine`, then the launch-type default. Headless runs without a named harness default to V2 (except `--trust-all-tools`, `--cloud`, `--repo`, or a V3 session ID). [DOCS] https://kiro.dev/docs/cli/agent-harness.md
- V3 welcome line "Welcome to Kiro CLI V3"; V2 shows "Kiro CLI V3 is here. This version will no longer receive feature updates." [DOCS] agent-harness.md. Use that as the observable check of which harness is running.
- V3 features: Spec agent (`/spec new <name>`), capability-based `permissions.yaml`, enhanced hooks (`.kiro/hooks/*.json`), Markdown agent config, introspect sub-agent, Workflows (opt-in `chat.enableWorkflows`), Tangent (`/tangent`), cloud sessions (V3 only), voice input, LSP code intelligence. [DOCS] https://kiro.dev/docs/cli/v3.md
- Built-in agents: Default, Plan (`Shift+Tab`), Guide (`/guide`). `Ctrl+G` opens the crew monitor for subagents. [DOCS] https://kiro.dev/docs/cli/setup.md
- OS: macOS, Windows 11 (PowerShell, not cmd), Linux glibc 2.34+ or musl build. [DOCS]

### 4.4 Kiro Web
- Browser agent at https://app.kiro.dev. Three ways to work: default (interactive), Spec mode, Autonomous mode (toggle **Autonomous** in the chat input bar; plans, uses sub-agents, opens PR). Requires Pro, Pro+, Pro Max or Power (not free tier). GitHub or GitLab connection for repos. Features: sandbox, scheduled tasks, file explorer, terminal (added Nov 16, 2026), "Approve for me" (Nov 6, 2026), Frankfurt region (Nov 13, 2026). [DOCS] https://kiro.dev/docs/web.md, https://kiro.dev/changelog/web
- Org users on AWS Identity Center: admin must toggle **Cloud Sessions** in Settings > Kiro Settings; regions `us-east-1` and `eu-central-1` only; Kiro profile required (Q Developer profiles do not work). [DOCS] web/setup.md

### 4.5 Kiro Mobile
- Native app that attaches to the same cloud sessions as Web. Start sessions, choose repos and model, spec mode, autonomous mode, follow live, review diff cards, reply, stop runs, track PR status. Sessions run in the cloud, not on the phone. [DOCS] https://kiro.dev/docs/mobile.md
- Availability: Android 10+ via Google Play (social, Builder ID or org). iPhone iOS 26+: **Kiro Enterprise** (App Store, org sign-in only) or the original app through **TestFlight** (social/Builder ID, limited invites, request at https://kiro.dev/mobile/). [DOCS] mobile.md, installation.md. This rollout is moving, so treat as [UNCERTAIN] U7.
- Not in the app: connect Git providers, manage Schedule, Configuration Sync, sandbox settings, file explorer, manage hooks or MCP, Memory, workflow runs. [DOCS] mobile.md, getting-started/first-project.md
- The shallow digest said Mobile is "iOS"; wrong or incomplete: Android is supported, and iOS has two app routes.

### 4.6 Kiro Crew
- "Open-source personal AI agent that runs locally or remotely on your hardware. It is persistent, self-learning, and self-evolving." Desktop app, web dashboard (default `http://localhost:5476`), CLI `kirocrew`, plus Slack, Discord, Telegram, Teams, Webex, WeCom, WeChat channels. Features seen on the quick start: chat tabs as independent sessions, Projects panel with Task Runner (spec to steps, tests, retries, checkpoints), Schedule panel (natural-language cron), memory/lessons from corrections, parallel subagents, heartbeats. [DOCS] https://kiro.dev/docs/crew.md
- Drives an LLM through Kiro CLI over ACP (`agent.provider = acp`). Source: https://github.com/kirodotdev/KiroCrew ; apps repo https://github.com/kirodotdev/KiroCrewApps . [DOCS] crew/installation.md, index
- Data home: `~/.kiro/crew/` (override `KIROCREW_HOME`), port env `KIROCREW_PORT` default 5476. [DOCS]
- Crew is a separate product line with its own version (0.13.1) and does not use the same "unified harness" page; it relies on Kiro CLI. Hackathon note: the "Best Kiro Crew App" bonus is out of scope for this file.

## 5. Cloud sessions across surfaces

[DOCS] https://kiro.dev/docs/cloud-sessions.md and guide https://kiro.dev/docs/guides/running-kiro-in-the-cloud.md

| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Create a cloud session | yes | yes | yes | yes |
| Resume and steer | yes | yes | yes | yes |
| Autonomous mode | yes | yes | yes | yes |
| Declarative workflows | yes | yes | yes | no |
| Scheduled tasks | no | no | yes | no |

Facts:
- Up to **10 concurrent** cloud sessions. No separate compute charge; uses the credit model. Needs Pro or higher. IDE needs v1.0.293+ (Frankfurt: 1.4.215+), CLI needs 2.17+ (Frankfurt: 3.4.0+). [DOCS]
- Repos are cloned server-side from your connected GitHub/GitLab; "your local working copy is never uploaded". Local `~/.kiro` is not applied; project `.kiro/` arrives with the clone. The agent opens a PR and never pushes to the default branch. [DOCS]
- CLI: `kiro-cli --cloud`, `kiro-cli --cloud --repo owner/repo`, resume with `kiro-cli --resume-id <id>`, list with `kiro-cli chat --list-sessions`. Quit prompt "Would you like the agent to continue working?" [DOCS]
- IDE: Agent Focus Mode, Cloud Sessions section, `+` New Cloud Session; menu items Pin, Open in Kiro Web, Open with Kiro CLI, Delete. [DOCS]
- Sandbox network levels: repository access only, common dependencies, open internet. [DOCS] running-kiro-in-the-cloud.md
- [UNCERTAIN U2] The GitHub README says "Cloud sessions are currently in Preview", the docs pages do not use the label. Say "may still be labelled preview".

## 6. Availability matrix (docs-backed, corrects the digest)

| Capability | IDE | VS Code ext | CLI | Web | Mobile | Crew |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Free tier usable | yes | yes (all plans) | yes | **no** (Pro+) | **no** (Pro+) | needs Kiro CLI sign-in |
| Specs | yes | yes (spec sessions, CodeLens) | yes (`/spec`) | yes | yes ("Build with spec") | Task Runner on specs (own feature) |
| Steering from `.kiro/steering/` | yes | yes | yes | yes | yes | own capabilities page |
| Hooks | yes | yes (trusted workspace) | yes | repo `.kiro/hooks/` + Agent Config > Hooks | runs repo hooks, cannot manage | own hooks page |
| MCP | yes | yes | yes | repo `.kiro/settings/mcp.json` + sandbox settings | uses Web's, cannot change | yes |
| Run on your machine | yes | yes | yes | no (cloud) | no (cloud) | yes |
| Headless / CI | no | no | yes (`--no-interactive`, API key) | scheduled tasks | no | cron |

Sources: first-project.md, mobile.md, web.md, cli.md, extensions/vscode.md. Property-based testing and per-feature surface tables belong to other files; the shallow digest claims PBT is IDE only, which I did not re-verify here.

## 7. Interactions with other features
- Same `.kiro/` folder is read by IDE, VS Code extension, CLI, Web, Mobile, so committing it gives teammates and cloud sessions identical steering, specs, agents, hooks and MCP servers. [DOCS] how-kiro-works.md
- Permission rules (`permissions.yaml`) are one file for IDE and CLI. [DOCS]
- Harness improvements ship without client updates (example: global hooks in `~/.kiro/hooks/`). [DOCS]
- Per blog: editing a file in `.kiro/agents/` mid-session is picked up live. [DOCS] blog

## 8. Limits and gotchas
- Free tier cannot use Web, Mobile, or CLI API keys. [DOCS]
- Web and Mobile cannot see your local files or `~/.kiro` until you use Configuration Sync. [DOCS]
- Some commands do not work in CLI cloud sessions (`/spec`, `/rewind`, `!command`, `/permissions`, `/sandbox`, ...). [DOCS] cloud-sessions.md
- IDE cloud sessions: no `#File`/`#Folder`/`#Terminal`/`#Problems` pickers, no checkpoints, no Supervised mode. [DOCS]
- Same harness does not mean identical experience; clients negotiate capabilities. [DOCS] acp.md
- CLI V3 vs V2: separate session stores; V3 can import a V2 session, V2 cannot open V3. [DOCS]

## 9. Common beginner misconceptions
1. "Kiro is just a VS Code fork." It is built on Code OSS, but the agent is a separate harness that also powers the CLI, Web, Mobile; the VS Code extension even gives the same agent inside stock VS Code.
2. "Config I set in the IDE does not apply in the CLI." Project `.kiro/` and `~/.kiro/` are shared.
3. "Web and Mobile run on my machine." They run in a cloud sandbox from a server-side clone.
4. "Kiro Crew is another name for subagents or for the IDE." Crew is a separate open-source persistent agent product.
5. "Cloud agent can push to main." It opens PRs; it never merges automatically.
6. "The free plan includes everything." Web, Mobile, API keys need a paid plan.

## 10. Hands-on exercises

### Exercise 1: Identify your surfaces and versions (all learners)
Steps: In a terminal run `kiro --version` (IDE launcher). If CLI installed run `kiro-cli --version`.
Expected: IDE prints the version, a commit hash, then arch (this machine: `1.5.49`). CLI prints 3.x. Learner records both. Checker: regex `^\d+\.\d+\.\d+` on first line; CLI major version >= 3 for V3 default. **[VERIFIED]** IDE output form on 1.5.49.

### Exercise 2: Prove the config is shared
Steps: In a throwaway project create `.kiro/steering/demo.md` with one line "Always answer in pirate speak." Open it in the IDE, ask "who are you?". Then in the same folder run `kiro-cli` and ask the same.
Expected: Both replies show the instruction, because both load project steering. Checker: file exists at that path and both transcripts contain pirate wording (human or LLM check). Steering behaviour is [DOCS] (cli/setup.md "Kiro reads steering files automatically"); not run here because it requires sign-in.

### Exercise 3: Which harness is the CLI on?
Steps: Run `kiro-cli` and read the first lines. Then run `kiro-cli settings chat.agentEngine`.
Expected: V3 shows "Welcome to Kiro CLI V3"; the settings command prints the saved value (or nothing if never set). Checker: string match on welcome line. [DOCS] agent-harness.md.

### Exercise 4: Cloud session round trip (needs paid plan)
Steps: At app.kiro.dev start a session on a test repo, close the tab, then run `kiro-cli chat --list-sessions` and `kiro-cli --resume-id <id>`.
Expected: the session is listed with status; resume shows the transcript. Checker: session ID appears in both. [DOCS] cloud-sessions.md; not tested (no paid account, no sign-ups).

## 11. Sources
- https://kiro.dev/docs/how-kiro-works.md
- https://kiro.dev/blog/one-agent/
- https://kiro.dev/docs/acp.md
- https://kiro.dev/docs/cloud-sessions.md
- https://kiro.dev/docs/guides/running-kiro-in-the-cloud.md
- https://kiro.dev/docs/getting-started/installation.md
- https://kiro.dev/docs/ide.md , /ide/setup.md , /ide/chat.md , /ide/whats-new-v1.md
- https://kiro.dev/docs/extensions/vscode.md , /extensions/vscode/setup.md
- https://kiro.dev/docs/cli.md , /cli/v3.md , /cli/agent-harness.md , /cli/setup.md
- https://kiro.dev/docs/web.md , /web/setup.md
- https://kiro.dev/docs/mobile.md , /mobile/setup.md
- https://kiro.dev/docs/crew.md , /crew/installation.md
- https://kiro.dev/changelog/ide , /changelog/cli , /changelog/web , https://kiro.dev/downloads
- https://github.com/kirodotdev/Kiro (README via fetch)
- Local checks: `kiro --version`, `kiro --help`, listing of `~/.kiro` names.

