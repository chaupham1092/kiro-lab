<!-- Digest of kiro.dev/docs as read on 2026-11-27. Every docs page has a Markdown twin: append ".md" (e.g. https://kiro.dev/docs/specs.md). Full index: https://kiro.dev/llms.txt -->

# Kiro digest (for this workspace)

> **SUPERSEDED for accuracy.** This was a fast first pass and contains errors (for example the hook trigger names in section 5 are wrong). Use `.kiro/reference/kiro-knowledge/README.md` and its files instead. Corrections are listed in `kiro-knowledge/facts-to-recheck.md`.

## 1. One agent, many surfaces
- Kiro has one **unified agent harness**. IDE, CLI, Web, Mobile (iOS) and any ACP editor (JetBrains, Zed) are front ends to it over the Agent Client Protocol. Config you write once (steering, agents, MCP, permissions, hooks) applies everywhere.
- Turn loop: assemble context (prompt + steering + attachments; Prompt Submit hooks) -> model plans (a chosen model or **Auto** router) -> each tool call checked by permissions (deny > ask > allow), kiroignore and Pre Tool Use hooks -> tools run (built-ins, MCP, Powers, subagents; Post Tool Use hooks) -> results loop back -> Agent Stop hooks -> compaction keeps long sessions alive.
- Config scopes: project `.kiro/` (travels with repo), user `~/.kiro/`, cloud config (synced to account), workspace trust in `~/.kiro/workspace-roots/` (never in repo).
- **IDE / CLI** run locally (optional OS sandbox for shell). **Web / Mobile** run in a managed cloud sandbox: clone repo, work, deliver PRs; sessions survive closing the laptop. Cloud sessions can be attached from IDE/CLI/Web/Mobile.
- **Kiro Crew**: open-source personal agent platform (desktop app for macOS/Windows/Linux, or `kirocrew` CLI; dashboard at http://localhost:5476). Persistent sessions, memory that learns from corrections, cron schedules, heartbeats, subagents, Task Runner (give it a spec and it plans, executes, tests, retries, checkpoints, commits per step), browser and computer-use tools, Slack/Discord/Telegram/Teams channels, artifact deploy to your own AWS account, workflows (fan-out, pipelines, judge-and-verify), and an **App Kit** (apps contribute agents, skills, MCP servers, cron, dashboard UI pages, backends; manifest `app.json`; install via App Store or `kirocrew app dev`). The **Best Kiro Crew App** bonus needs a separate public GitHub repo for a Crew app, built during the submission period.

## 2. Specs (spec-driven development)
- A spec is `.kiro/specs/<name>/` with `requirements.md` (or `bugfix.md`), `design.md`, `tasks.md`. Requirements use EARS ("WHEN ... THE System SHALL ...") with user stories and acceptance criteria.
- Feature specs: **Requirements-First** (behavior known, architecture flexible) or **Design-First** (fixed tech stack / NFRs). Choice is fixed per spec. **Quick Spec** generates all three files without approval gates. **Bugfix specs** capture current / expected / unchanged ("SHALL CONTINUE TO") behavior and generate tests for fix and preservation. **Analyze Requirements** finds contradictions and gaps before design. **Plan mode** for structured planning before execution.
- Tasks: run one, many, or all. "Run all" builds a dependency graph and runs independent tasks concurrently in waves. **Sync Files** on tasks.md re-syncs after requirement changes. Reference specs in chat with `#spec:<name>`. CLI: `/spec new <name>`, `/spec run <name>`. Vibe chat can be promoted: say "Generate spec".
- Markdown Review lets you comment on exact passages of a spec doc and send all comments at once.
- Several specs per repo, one per feature (e.g. `.kiro/specs/auth/`, `.kiro/specs/catalog/`).

## 3. Property-based testing (PBT / "Correctness")
- IDE only. Kiro extracts testable **properties** from EARS requirements ("for any user and any listing, ..."), adds them to design and tasks, then generates many random inputs and **shrinks** failures to the smallest counter-example. Optional by default in task lists.
- It is evidence, not proof. A weak property passes while behavior is wrong. Requirements that depend on external services need mocks or example tests.
- Good PBT targets: parsers/serializers (round-trip), scoring and economy math, state machines, sorting/filters, idempotent operations, invariants such as "currency never negative".

## 4. Steering
- Markdown in `.kiro/steering/` (workspace) or `~/.kiro/steering/` (global). Workspace wins on conflict. `AGENTS.md` is also read (always included, no inclusion modes), including in subfolders.
- Foundation files: `product.md`, `tech.md`, `structure.md`.
- Inclusion front matter (must be first lines): `inclusion: always` (default) | `fileMatch` with `fileMatchPattern` (string or array) | `manual` (invoke with `#name` or `/name`) | `auto` with `name` and `description`.
- Live file references: `#[[file:path]]`, `#[[file:path:12-28]]`, `#[[folder:dir]]`.
- Custom agents do NOT auto-load steering: add `"resources": ["file://.kiro/steering/**/*.md"]`.
- Best practice: one domain per file, explain why, give examples, never put secrets in steering.

## 5. Hooks
- JSON in `.kiro/hooks/*.json` (project) and `~/.kiro/hooks/` (global, CLI V3). Schema: `{"version":"v1","hooks":[{"name","description?","trigger","matcher?","action":{"type":"command|agent","command|prompt"},"timeout?","enabled?"}]}`.
- Triggers: PromptSubmit, Stop (agent finished; can ask the agent to continue), SubagentStop (CLI), SessionStart, SessionEnd (CLI), PreCompact, PostCompact, PreToolUse, PermissionRequest, PostToolUse, FileCreate, FileSave, FileDelete, PreTaskExecution, PostTaskExecution, Manual. Check https://kiro.dev/docs/hooks/types.md for exact current spellings before writing one.
- Command hooks get event JSON on STDIN. For PreToolUse: exit 0 allow, exit 2 block (STDERR goes to the model). Matchers for tools: category tags `read write shell web spec`, `@mcp`, `@powers`, `@builtin`, `@server`, `@server/tool`, wildcards, or anchored regex. File triggers react only to agent changes, not manual edits.
- Agent actions inject a prompt. Ask Kiro in chat to "create a hook" and it writes the JSON.
- Examples worth showing judges: lint/test on file save, auto-generate tests or docs for new files, block writes to protected paths, secrets scan before commit, update docs/README when specs change, inject context at session start.

## 6. MCP
- Config: `.kiro/settings/mcp.json` (workspace) or `~/.kiro/settings/mcp.json` (user); workspace overrides user. stdio and remote HTTP/SSE servers, OAuth for remote servers in IDE/CLI. Agents can declare their own `mcpServers` plus `includeMcpJson`.
- Tool name must match `^[a-zA-Z][a-zA-Z0-9_]*$`, max 64 chars including server prefix. Tool Search loads tools on demand to save context.
- Security: only trusted servers, secrets via env vars, never committed.
- Judges ask what MCP made possible that would otherwise be hard. Have a concrete answer (docs lookup with Context7, browser verification with Chrome DevTools/Playwright, backend inspection with Supabase, asset generation, etc.).

## 7. Powers, Skills, Custom agents
- **Powers** (Agent Plugins format: `plugin.json`, `skills/`, optional `mcp.json`; older `POWER.md` still works) bundle MCP tools + knowledge and activate by keyword, saving context. Browse https://kiro.dev/powers. Install from catalog, GitHub or a local dir.
- **Skills** follow the open Agent Skills standard (`SKILL.md`), standalone or inside a power; load on demand.
- **Custom agents**: `.kiro/agents/<name>.md` (front matter: name, description, model, tools, permissions) or `.json` (adds `resources`, `prompt`, `mcpServers`). Local beats global. Invoke as **subagents** for parallel isolated work. Built-in agents exist for planning, specs, debugging.
- **Workflows**: declarative recipes (steps, loops, branches) that run multi-step agent plans in the background in IDE/CLI/Web.
- **Permissions**: capability-based rules (`permissions.yaml` or in agent config), deny overrides ask overrides allow.

## 8. Models and credits
- **Auto** router is the recommended default. Models include Claude (Haiku/Sonnet/Opus/Fable families), GPT-5.6 Sol/Terra/Luna, Grok, others, each with a credit multiplier (for example Haiku 5.5 0.06x, GPT-5.6 Luna 0.6x, Sonnet 5.5 1.3x, Opus 5.5 2.0x, Fable 6x). Check https://kiro.dev/docs/models/available-models.md; availability varies by region.
- Plans: Free 50 credits, Pro 1,000, Pro+ 2,000, Pro Max 5,000, Power 10,000 per month. Hackathon grant: one-time 4,000 credits (see rules). Credits are used fractionally, so cheap models for routine edits and strong models for hard design stretch the budget.
- Reasoning effort is adjustable. Checkpoints and rewind undo agent changes. Compaction summarizes old history automatically.

## 9. Surface differences worth writing about in the Kiro write-up
| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Specs (feature, bugfix, quick) | yes | yes | yes | yes |
| Property-based testing | yes | no | no | no |
| Hooks | yes | yes | partial triggers | no |
| Steering | yes | yes | yes | yes |
| Powers | yes | v3 | yes | yes |
| Headless / CI | no | yes | scheduled tasks | no |
| Cloud sandbox, PR delivery | via cloud sessions | via cloud sessions | native | native |
| Crew | separate app | separate app | n/a | n/a |
