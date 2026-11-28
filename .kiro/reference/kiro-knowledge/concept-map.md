# Concept map: what must be understood before what

Dependency order for a person who has never used Kiro, built from the topic files in this folder. It describes concept prerequisites only, not a course format. Labels follow `README.md` ([DOCS], [VERIFIED], [UNCERTAIN]). File numbers refer to this folder.

## Levels and learning outcomes

| Level | Name | Concepts | Learning outcome (the learner can...) | Files |
|---|---|---|---|---|
| L0 | Orientation | Kiro, agent, harness, surfaces, credits (idea only) | say what Kiro does and which surface (IDE, CLI, Web, Mobile, VS Code, Crew) fits a situation | 01 |
| L1 | First run | install, sign-in, plan/Free tier, project folder, `.kiro/` folder | install one surface, sign in, open a project, send a first prompt | 02, 04 s4 |
| L2 | Everyday chat | chat, session, context providers (`#`), agent selection, `/` commands, vibe vs spec, permission modes, Revert/checkpoints | direct the agent, review and undo its work, choose a permission mode on purpose | 03, 04 s1 |
| L3 | Cost and context control | context window, compaction, models, Auto, reasoning effort, credits, billing | pick a model/effort, read the context meter, explain what burns credits | 04 |
| L4 | Persistent knowledge | steering, inclusion modes, AGENTS.md, file references, memory | make Kiro follow project rules across sessions and predict what is loaded | 06, 13 |
| L5 | Structured work | specs, EARS, requirements/design/tasks, bugfix and quick specs, task execution, PBT, Plan mode | take a feature from idea to executed tasks and keep spec and code in sync | 05 |
| L6 | Safety model | permission rules, workspace trust, sandbox, `.kiroignore`, Kiro-scope denies | explain what the agent can touch and tighten it | 11, 03 s4 |
| L7 | Automation | hooks (triggers, matchers, actions, exit codes) | write a hook that reacts to an event and know when it can block | 07 |
| L8 | Extension | MCP servers, Tool Search, Agent Skills, Powers, Agent Plugins | add an external tool or capability and understand its context cost | 08, 09 |
| L9 | Specialised agents | custom agents, built-in agents, sub-agents, agent-scoped hooks/MCP/permissions | define an agent with limited tools and delegate to sub-agents | 10 |
| L10 | Configuration architecture | scopes (global/project/agent/cloud), precedence, Configuration Sync, `/config`, managed settings | predict which file wins and where each setting lives | 21 |
| L11 | Other surfaces | CLI V3, headless, ACP, cloud sessions, Web, Mobile, VS Code extension | run Kiro without the IDE and know what differs per surface | 14, 15, 16, 23 |
| L12 | Orchestration | workflows (recipes), Crew (bots, Task Runner, apps), enterprise controls | run multi-step or unattended work and manage its risk | 12, 17 to 17e, 23 |
| L13 | Diagnosis | logs, diagnostics, known issues, version drift | diagnose a failing hook/MCP/agent and tell a docs error from a bug | 22, 18, 19, facts-to-recheck |

## Dependency graph

An arrow `A --> B` means: understand A before B.

```mermaid
flowchart TD
  subgraph L0[L0 Orientation]
    kiro[What Kiro is: agent + harness]
    surfaces[Surfaces: IDE, CLI, Web, Mobile, VS Code ext, Crew]
  end
  subgraph L1[L1 First run]
    install[Install and sign in]
    plans[Plans and credits basics]
    kirofolder[.kiro folder]
  end
  subgraph L2[L2 Everyday chat]
    chat[Chat and sessions]
    ctxprov[Context providers]
    agentsel[Agent selection: Default, Spec, Plan, Bug Fix]
    modes[Permission modes]
    undo[Revert, checkpoint, fork]
  end
  subgraph L3[L3 Cost and context]
    window[Context window]
    compact[Compaction]
    models[Models, Auto, effort]
    billing[Credits and billing]
  end
  subgraph L4[L4 Persistent knowledge]
    steering[Steering and inclusion modes]
    agentsmd[AGENTS.md]
    memory[Memory]
  end
  subgraph L5[L5 Structured work]
    specs[Specs: requirements, design, tasks]
    ears[EARS]
    pbt[Property-based testing]
    bugfix[Bugfix and quick specs]
    plan[Plan mode]
  end
  subgraph L6[L6 Safety]
    permrules[Permission rules]
    trust[Workspace trust]
    sandbox[Command sandbox]
    kiroignore[.kiroignore]
  end
  subgraph L7[L7 Automation]
    hooks[Hooks]
    exitcodes[Exit codes and decisions]
  end
  subgraph L8[L8 Extension]
    mcp[MCP]
    toolsearch[Tool Search]
    skills[Agent Skills]
    powers[Powers and Agent Plugins]
  end
  subgraph L9[L9 Specialised agents]
    custom[Custom agents]
    subag[Sub-agents]
  end
  subgraph L10[L10 Config architecture]
    scopes[Scopes and precedence]
    sync[Configuration Sync]
  end
  subgraph L11[L11 Other surfaces]
    cli[CLI V3 and headless]
    acp[ACP]
    cloud[Cloud sessions, Web, Mobile]
  end
  subgraph L12[L12 Orchestration]
    workflows[Workflows]
    crew[Crew: bots, Task Runner]
    crewapps[Crew apps]
    enterprise[Enterprise controls]
  end
  subgraph L13[L13 Diagnosis]
    logs[Logs and diagnostics]
    drift[Version drift and known issues]
  end

  kiro --> surfaces --> install --> plans
  install --> kirofolder
  install --> chat
  chat --> ctxprov
  chat --> agentsel
  chat --> modes
  chat --> undo
  modes --> permrules
  ctxprov --> window --> compact
  window --> models --> billing
  plans --> billing
  kirofolder --> steering
  steering --> agentsmd
  window --> steering
  compact --> memory
  steering --> specs
  agentsel --> specs
  specs --> ears
  specs --> bugfix
  specs --> pbt
  agentsel --> plan
  modes --> permrules --> trust
  permrules --> sandbox
  permrules --> kiroignore
  kirofolder --> hooks
  permrules --> hooks
  hooks --> exitcodes
  window --> toolsearch
  permrules --> mcp
  mcp --> toolsearch
  mcp --> powers
  steering --> skills
  skills --> powers
  hooks --> custom
  mcp --> custom
  steering --> custom
  permrules --> custom
  custom --> subag
  steering --> scopes
  hooks --> scopes
  mcp --> scopes
  custom --> scopes
  scopes --> sync
  surfaces --> cli
  surfaces --> cloud
  cli --> acp
  sync --> cloud
  custom --> workflows
  subag --> workflows
  cli --> workflows
  cli --> crew
  acp --> crew
  hooks --> crew
  crew --> crewapps
  scopes --> enterprise
  trust --> enterprise
  scopes --> logs
  hooks --> logs
  mcp --> logs
  logs --> drift
```

## Dependency table (reasons)

| Concept | Needs first | Why |
|---|---|---|
| Install and sign in | surfaces | choose where to install; auth differs per surface (02) |
| Context providers | chat | `#` mentions are chat input (04) |
| Compaction | context window | it is the response to a full window (04) |
| Credits | plans, models | credits per request depend on model multiplier (04) |
| Steering | `.kiro` folder, context window | files live in `.kiro/steering`, cost context (06) |
| Specs | steering, agent selection | specs are started by choosing the Spec agent or "Build with spec"; steering informs them (05) |
| PBT | specs, EARS | properties come from acceptance criteria (05) |
| Permission rules | permission modes | modes sit on top of rules (03, 11) |
| Hooks | `.kiro` folder, permission rules | hooks can block or rewrite tool calls (07) |
| MCP | permission rules | tools are gated by approval and `autoApprove` (08) |
| Tool Search | MCP, context window | exists to reduce tool-definition tokens (08) |
| Powers | MCP, steering, skills | a power bundles MCP + steering + (optionally) skills (09) |
| Custom agents | steering, hooks, MCP, permissions | an agent file selects or overrides all four (10) |
| Sub-agents | custom agents | parent policy intersects child tools (10) |
| Scopes/precedence | each configurable item | one precedence table over all of them (21) |
| Cloud sessions | Configuration Sync, scopes | local-only config does not reach the cloud (14, 21) |
| ACP | CLI | `kiro-cli acp` is the entry point (16) |
| Workflows | custom agents, sub-agents, CLI/IDE opt-in | recipes call bundled workflow agents (12) |
| Crew | CLI, ACP, hooks | Crew drives Kiro CLI over ACP and has its own hooks (17) |
| Enterprise | scopes, trust | managed settings layer on top of scopes (23) |
| Diagnosis | everything above | logs and known issues refer to the features (22) |

## Glossary

One line per term; "File" is where it is explained.

| Term | Definition | File |
|---|---|---|
| Kiro | Agentic development environment (IDE, CLI, Web, Mobile, Crew) built around one agent harness. | 01 |
| Agent harness | The loop that sends prompts, runs tools and returns results; shared by all surfaces ("unified harness"). | 01 |
| V3 harness | Newer CLI harness (CLI 3.x); headless defaults to V2 unless `--v3` or related flags are used. | 15 |
| Surface | A place Kiro runs: IDE, CLI, Web, Mobile, VS Code extension, Crew, ACP editor. | 01 |
| Kiro IDE | Code-OSS-based desktop editor with the agent built in. | 01, 02 |
| Kiro CLI | Terminal agent (`kiro-cli`) with a TUI, slash commands and headless mode. | 15 |
| Kiro Web / Mobile | Browser and phone apps that run cloud sessions on repos. | 14 |
| Kiro for VS Code | Extension that brings the Kiro agent into VS Code. | 23 |
| Cloud session | Agent conversation running in Kiro's isolated cloud sandbox; max 10 concurrent, expires after 90 days. | 14 |
| Configuration Sync | Uploads local config folders to cloud so cloud sessions see them. | 14, 21 |
| Session | One chat conversation with history, context and settings. | 03 |
| Context window | The token budget the model can see in one request. | 04 |
| Context provider | `#`-mention that injects files, folders, specs, docs, etc. into a prompt. | 04 |
| Compaction | Summarising old history to free context; automatic near a threshold, manual `/compact` in CLI. | 04 |
| Context meter | UI indicator of context usage. | 04 |
| Model | The LLM behind the agent; each has a credit multiplier. | 04 |
| Auto | Router option that picks a model per request at 1.0x. | 04 |
| Reasoning effort | Level of model thinking: low, medium, high, xhigh, max (GPT-5.6 also none). | 04 |
| Credit | Billing unit; plans include monthly credits; add-ons at $0.04 each. | 04 |
| Plan | Free, Pro, Pro+, Pro Max, Power (plus Teams/Enterprise). | 04, 02 |
| Vibe chat | Informal prompt-and-edit conversation; no longer a picker in IDE 1.x (Default agent). | 03 |
| Spec agent / Plan / Bug Fix / Quick Spec | Built-in agents that start structured workflows. | 03, 05, 10 |
| Permission mode | IDE setting for how much the agent may do without asking: Supervised, Accept file changes (Autopilot), Approve for me. | 03 |
| Autopilot | Mode where the agent edits files and runs allowed actions without per-change review. | 03 |
| Supervised | Mode that shows diffs for review; a review workflow, not a security control. | 03 |
| Approve for me | Classifier-based approval of actions judged safe (IDE 1.4.154+). | 03, 11 |
| Checkpoint / Restore | IDE snapshot of files plus context you can return to. | 03 |
| Revert | Undo file changes from the last turn. | 03 |
| Fork conversation | Branch a conversation without touching files (IDE 1.4.215+). | 03 |
| `/rewind` | CLI command that forks the conversation; does not undo files. | 03, 15 |
| Spec | Folder under `.kiro/specs/<name>/` with requirements, design and tasks. | 05 |
| Requirements-First / Design-First | Two feature-spec orderings. | 05 |
| EARS | Structured requirement phrasing (WHEN/WHILE/IF-THEN/WHERE patterns plus SHALL). | 05 |
| Bugfix spec | Spec with `bugfix.md`; preserves unchanged behavior (SHALL CONTINUE TO). | 05 |
| `.config.kiro` | JSON file per spec (`specId`, `workflowType`, `specType`). | 05 |
| Task Dependency Graph | JSON waves block in `tasks.md` used for parallel runs. | 05 |
| Analyze Requirements | IDE/CLI check of feature spec requirements. | 05 |
| Property-based testing (PBT) | Tests from correctness properties; IDE spec feature. | 05 |
| Plan mode | Read-only planning agent; not a spec. | 05 |
| Steering | Markdown files in `.kiro/steering` (or global) that give persistent instructions. | 06 |
| Inclusion mode | `always`, `fileMatch`, `manual` or `auto` front matter that decides when a steering file loads. | 06 |
| AGENTS.md | Cross-tool instruction file read as always-on steering. | 06 |
| File reference | `#[[file:path]]` syntax to pull files into steering. | 06 |
| Hook | Event-triggered automation defined in `.kiro/hooks/*.json`. | 07 |
| Trigger | Hook event name, e.g. `PreToolUse`, `PostFileSave`, `UserPromptSubmit`, `Stop`. | 07 |
| Matcher | Pattern filtering which tools/files/agents a hook applies to. | 07 |
| Command hook / Agent hook | Hook that runs a shell command / injects a prompt (costs credits). | 07 |
| Exit code 2 | Convention that blocks certain pre-events and returns stderr to the model. | 07 |
| `.kiro.hook` | Legacy 2025 hook file format; may not run on IDE 1.0+. | 07, 20 |
| MCP | Model Context Protocol; standard for giving agents external tools and data. | 08 |
| `mcp.json` | MCP config (workspace `.kiro/settings/mcp.json`, user `~/.kiro/settings/mcp.json`, agent). | 08 |
| autoApprove | MCP config list of tools exempt from approval. | 08 |
| Tool Search | On-demand loading of MCP tool definitions to save context. | 08 |
| Elicitation | MCP server asking the user for input. | 08 |
| Power | Packaged bundle (MCP, steering, optional skills) activated by keywords. | 09 |
| Agent Plugins | Open format for powers/plugins (`plugin.json`); legacy `POWER.md` still works. | 09 |
| Agent Skill | `SKILL.md` folder with on-demand instructions (agentskills.io standard). | 09 |
| Custom agent | Agent profile (`.md`/`.json`) with prompt, tools, resources, hooks, MCP, permissions. | 10 |
| `resources` | Custom agent field loading `file://`, `skill://` etc. into context. | 10 |
| Sub-agent | Agent spawned by another agent for a scoped task; permissions intersect with the parent. | 10 |
| Permission rules | allow/ask/deny/evaluate rules in `permissions.yaml`; most restrictive wins across scopes. | 11 |
| Workspace trust | Prompt gating whether a folder's config (agents, hooks, MCP, steering) is loaded. | 11 |
| Command sandbox | Optional OS sandbox for agent terminal commands (IDE 1.3+, CLI 2.31+); off by default. | 11 |
| `.kiroignore` | gitignore-style file hiding paths from the agent; writes denied. | 11 |
| Workflow (recipe) | Declarative multi-step background run defined in a recipe file (opt-in). | 12 |
| Memory | Opt-in feature that stores learned facts across sessions (IDE 1.4.0+, CLI 2.29.0+). | 13 |
| Headless mode | `kiro-cli chat --no-interactive` for scripts/CI; exit codes 0/1/3/4. | 15 |
| API key | `ksk_...` key for CI (Pro or higher); `KIRO_API_KEY`. | 02, 15 |
| ACP | Agent Client Protocol: editors talk to the Kiro agent via `kiro-cli acp`. | 16 |
| Kiro Crew | Separate open-source multi-agent product that drives Kiro CLI over ACP. | 17 |
| Gateway | Crew's single process (port 5476) holding sessions, memory, tasks. | 17 |
| Bot / Crewmate | Persistent Crew agent with goals, workers, heartbeat. | 17b |
| Task Runner | Crew feature that executes a markdown spec step by step with git commits. | 17c |
| Crew app / App Kit | Git repo with `app.json` extending Crew with agents, skills, UI. | 17e |
| Kiro Crew LTS | Enterprise edition of Crew. | 17a |
| Config scope | Global (`~/.kiro`), project (`.kiro`), agent, cloud. | 21 |
| `/config` | CLI V3 command showing active configuration sources. | 21 |
| `managed-settings.json` | Enterprise-managed settings layer. | 21, 23 |
| Learn by Playing / Spirit of Kiro | Official interactive guide repo (`kirodotdev/spirit-of-kiro`). | 02, 19 |
| Skeleton Crew (category) | Kiroween hackathon category; unrelated to Kiro Crew. | 17, 20 |
| Kiroween | Kiro's Halloween hackathon (2026 edition on Devpost). | 20 |
| llms.txt | Index of all kiro.dev docs pages with `.md` twins. | `_llms-index.md` |
