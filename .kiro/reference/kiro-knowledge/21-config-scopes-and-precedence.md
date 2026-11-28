# 21. Configuration scopes and precedence

Research date: 2026-11-27. Agent: config-trouble. Versions: IDE 1.5.49 (installed, [VERIFIED] `kiro --version` and `product.json`), kiro-agent extension 1.1.1191 (agent core 0.66.123-hotfix.2) [VERIFIED `package.json`], CLI 3.6.x per docs (CLI not installed here, so no CLI behaviour was run).
Labels: [DOCS] stated on a kiro.dev page (URL given). [VERIFIED] checked by me (method given). [UNCERTAIN] docs conflict, are vague or version dependent; every one has an ID (C#) and is copied to `_recheck-config-trouble.md`.
Primary source for the whole file: https://kiro.dev/docs/configuration.md (the "Configuration scopes" page, read in full as a Markdown twin; it is not mentioned in several earlier files, so it is the anchor here). Cross-checked against files 06 to 15 of this folder.

## 1. Plain-language explanation

Kiro reads instructions and settings from more than one place. Think of it as three rings, from widest to narrowest: your whole machine (`~/.kiro/`), the current project (`.kiro/` inside the repo), and a single custom agent (a JSON or Markdown file that can carry its own settings). A fourth place, your Kiro account in the cloud, exists for Web and Mobile sessions. Each kind of thing (steering, hooks, MCP servers, and so on) has its own rule for what happens when two rings say different things. There is no single rule. For some things the nearer ring wins, for some things everything is combined, and for permissions the strictest answer wins. This file is the lookup table for those rules.

## 2. The scopes [DOCS: https://kiro.dev/docs/configuration.md]

| Scope | Where | Which surfaces read it |
|---|---|---|
| Global (user) | `~/.kiro/` (Windows: `C:\Users\<you>\.kiro\`). Override the folder with env var `KIRO_HOME` | IDE, CLI. Not Web or Mobile (no local filesystem) |
| Project (workspace) | `<project-root>/.kiro/` | IDE, CLI, Web, Mobile (Web and Mobile read it from the cloned repo) |
| Agent | inside one agent file in `~/.kiro/agents/` or `.kiro/agents/` | IDE, CLI (not Web or Mobile as a config scope; Web does delegate to project agents) |
| Cloud (account) | uploaded through Kiro Web, Agent Config > Cloud Config ("Configuration Sync") | always applied in cloud sessions; opt-in for local IDE and CLI |
| Workspace trust and per-user permissions | `~/.kiro/workspace-roots/<hash>/` | your machine only; a cloned repo cannot write there |
| Administration (enterprise) | `managed-settings.json` (macOS `/Library/Application Support/Kiro/`, Windows `C:\ProgramData\Kiro\`, Linux `/etc/kiro/`) plus the AWS console "Controls" | enforced by the client; see file 11 and section 8 here |

Notes:
- `KIRO_HOME` must be an absolute path. A relative path, a filesystem root, your home directory, or one of its ancestors is ignored and `~/.kiro` is used. In V3 it holds global config, sign-ins, sessions and agent state. [DOCS: configuration.md and reference/settings.md]
- [VERIFIED, bundle] The installed IDE extension reads `process.env.KIRO_HOME` and falls back to the home directory, and logs a warning when the value is ignored (string search in `extensions\kiro.kiro-agent\dist\extension.js`). So `KIRO_HOME` is honoured by the IDE agent code too, not only the CLI. The configuration page lists the capability matrix for IDE and CLI together.
- [VERIFIED] On this Windows machine `~/.kiro` contains (names only): `agents, cache, cloud-cache, crew, enterprise-management, extensions, hooks, logs, memories, powers, settings, skills, steering, workspace-roots, ...`. Inside `settings`: `mcp.json`, `mcp.json.bak`, `mcp.lock`, `permissions.yaml`, `permissions.yaml.bak`. Nothing was read or changed.

## 3. Master table: item, path per scope, who wins, sources, label

Paths come from https://kiro.dev/docs/configuration.md ("File paths", "What each scope supports", "Resolving conflicts"). "Global" and "Project" are the two file scopes; "Agent" means the field inside an agent profile.

| Item | Global path | Project path | Agent scope | Which wins on conflict | Primary sources | Label |
|---|---|---|---|---|---|---|
| Steering | `~/.kiro/steering/*.md` | `.kiro/steering/*.md` | `resources` field | Configuration page: all scopes merged, not overridden. Steering page: on conflict workspace wins. Same-name file behaviour is not specified | https://kiro.dev/docs/configuration.md ; https://kiro.dev/docs/steering.md ; file 06 | [DOCS] both statements; the relationship is [UNCERTAIN C1] |
| Hooks | `~/.kiro/hooks/` | `.kiro/hooks/*.json` | `hooks` field in the agent file, CLI only (IDE ignores agent profiles that carry a `hooks` field) | All scopes merged and all run. No same-name rule documented | configuration.md ; https://kiro.dev/docs/hooks.md ; file 07 | [DOCS]; IDE reading `~/.kiro/hooks` is [UNCERTAIN C3] |
| MCP servers | `~/.kiro/settings/mcp.json` | `.kiro/settings/mcp.json` | `mcpServers` field, or `includeMcpJson` to also pull global and workspace files | Agent > Project > Global. Same server name: the whole entry from the highest layer wins (no field merge). Different names: all load | configuration.md ; https://kiro.dev/docs/mcp/configuration.md ; file 08 | [DOCS] |
| Permissions | `~/.kiro/settings/permissions.yaml` | `~/.kiro/workspace-roots/<hash>/permissions.yaml` (per user, outside the repo) | `permissions` field | No scope precedence. A `deny` in any scope wins; strictest effect wins: deny > ask > allow > evaluate | configuration.md ; https://kiro.dev/docs/permissions.md ; files 03, 11 | [DOCS] |
| Local command sandbox | `~/.kiro/settings/sandbox.json` | `.kiro/settings/sandbox.json` | not supported | An active global policy is the floor. A project file can turn it on or tighten it, never weaken it | configuration.md ; https://kiro.dev/docs/sandbox.md ; file 11 | [DOCS] |
| Custom agents | `~/.kiro/agents/` | `.kiro/agents/` | n/a | Same name: project wins, with a warning | configuration.md ; https://kiro.dev/docs/custom-agents.md ; file 10 | [DOCS] |
| Skills | `~/.kiro/skills/<name>/SKILL.md` | `.kiro/skills/<name>/SKILL.md` | `resources` field (`skill://...`) | Configuration page: all scopes merged. Skills page: same name, workspace overrides global | configuration.md ; https://kiro.dev/docs/skills.md ; file 09 | [DOCS]; reconciled in C7 |
| Powers | `~/.kiro/powers/` | none (powers install globally) | `includePowers` field | No conflict rule documented. Powers have no project scope | configuration.md ; https://kiro.dev/docs/powers.md ; file 09 | [DOCS] |
| Specs | none | `.kiro/specs/<feature>/` | none | Project only | configuration.md ; file 05 | [DOCS] |
| Workflows | `~/.kiro/workflows/` | `.kiro/workflows/` | none | Project > Global > synchronised account recipes > bundled recipes. An invalid higher recipe does not hide a valid lower one with the same name | configuration.md ; https://kiro.dev/docs/workflows.md ; file 12 | [DOCS] |
| CLI settings | `~/.kiro/settings/cli.json` | workspace value set with `kiro-cli settings --workspace` (stored per project; exact file is not named on the page) | none | Workspace beats global for workspace-overridable keys in terminal UI sessions. Some keys are global only (`chat.agentEngine`, `chat.uiMode`, `chat.terminalTitle`). Lowest layer: file named by `KIRO_DEFAULT_SETTINGS` (CLI 3.1.0+, macOS and Linux, root-owned) | https://kiro.dev/docs/reference/settings.md ; file 15 | [DOCS]; workspace file location [UNCERTAIN C8] |
| Per-model defaults (CLI) | `~/.kiro/settings/cli.json` `chat.modelDefaults` | `.kiro/settings/cli.json` | none | Session override > workspace `cli.json` > user `cli.json` > model built-in default | file 04 (cites https://kiro.dev/docs/cli/chat/settings.md) | [DOCS via file 04] |
| `.kiroignore` | `~/.kiro/settings/kiroignore` (no dot) plus Git global ignore | `.kiroignore` in root or any subfolder | none | Subfolder file extends or overrides its parent for its subtree | https://kiro.dev/docs/permissions.md ; file 11 | [DOCS via file 11] |
| Memory | local per-user store, not per workspace; each memory carries a Global or repository scope | same store | none | Memory adds to steering, replaces nothing. On-disk path is not documented | https://kiro.dev/docs/memory.md ; file 13 | [DOCS]; path [UNCERTAIN, file 13] |
| Workspace trust | `~/.kiro/workspace-roots/<hash>/` | never inside the repo | none | Untrusted workspace: custom agents, steering, MCP config, skills and workflow files are not loaded and every shell and MCP call asks | https://kiro.dev/docs/permissions.md ; files 03, 11 | [DOCS] |
| IDE editor settings (VS Code style) | `%APPDATA%\Kiro\User\settings.json` on Windows | `.vscode/settings.json` presumably | none | Not documented by Kiro for the IDE as a whole; Kiro for VS Code settings are listed under `kiroExtension.*` | https://kiro.dev/docs/extensions/vscode/settings.md | file exists [VERIFIED]; precedence [UNCERTAIN C9] |
| Crew config | `~/.kiro/crew/config.json`, overrides in `config.local.json` | none | none | `config.local.json` overrides `config.json`; omitted keys use shipped defaults; env var `KIROCREW_HOME` moves the folder | https://kiro.dev/docs/crew/configuration.md ; file 17d | [DOCS via file 17d] |
| Enterprise policy | AWS console "Controls" (Enterprise Management, preview) and `managed-settings.json` | none | none | Admin rules can only deny or ask, so they can restrict but never grant; organisation network denies win over developer allows | https://kiro.dev/docs/enterprise/enterprise-management.md ; file 11 | [DOCS] |

Quick reading of the table:
1. Nearest-ring wins: MCP servers (agent > project > global), custom agents (project > global), workflows, CLI settings.
2. Everything is combined: hooks, and (per the configuration page) steering and skills.
3. Strictest wins: permissions, sandbox, subagent policy (the stricter of parent and subagent; a subagent `allow` never exceeds the parent's).

## 4. Cloud configuration and the surfaces

- Configuration Sync (Kiro Web, Agent Config > Cloud Config) uploads one top-level folder at a time from a local `.kiro` directory. Seven folders are supported: `steering`, `agents`, `hooks`, `skills`, `powers`, `settings` (only MCP servers from `mcp.json`), `workflows`. Anything else, such as sessions and caches, is rejected. [DOCS: https://kiro.dev/docs/web/cloud-configuration.md]
- Limits: each item up to 4,000,000 bytes; a skill or a custom power up to 50 files; skills and custom powers are text files only; an "Update" replaces the cloud copy (no merging). [DOCS, same page]
- Upload is one-way, local to cloud. Edits in Web settings are not written back to your machine. [DOCS, same page]
- An uploaded `mcp.json` includes literal values from each server's `env` object. Keep secrets in sandbox environment variables and Secrets instead. [DOCS, same page]
- The toggle "Apply your cloud configuration to local sessions" loads cloud steering, custom agents, skills, powers and hooks into new local IDE or CLI sessions without writing files into your local `.kiro`. The `/config` section of the configuration page says "new local CLI sessions"; the cloud-sessions page describes IDE support from 1.0.437, with cloud items shown as read-only previews and an "Edit in web" action. Standalone MCP servers are not surfaced as cloud-managed items in the IDE. [DOCS: https://kiro.dev/docs/cloud-sessions.md#configuration-in-the-cloud] The exact overlap of the two descriptions is [UNCERTAIN C6].
- Web and Mobile read project steering, skills, MCP servers, custom agents and hooks from the cloned repo. They do not read `~/.kiro/` and have no permissions YAML or interactive approvals. Mobile sessions are Web cloud sessions, so both load the same configuration. [DOCS: configuration.md "Web and Mobile"]
- Powers sync: a power whose name exactly matches a catalog power is installed by name; other powers upload as text files. [DOCS: cloud-configuration.md]

Surface availability of configuration scopes [DOCS: configuration.md capability matrix]:

| Capability | IDE | CLI | Web | Mobile | Crew |
|---|:---:|:---:|:---:|:---:|---|
| Global scope `~/.kiro/` | yes | yes | no | no | Crew keeps its own state under `~/.kiro/crew/` and also writes `~/.kiro/agents/kirocrew*.json` (file 17a) |
| Cloud configuration | opt-in | opt-in | yes | yes | not stated |
| Project scope `.kiro/` | yes | yes | yes | yes | steering in `.kiro/steering/` (file 06) |
| Agent scope | yes | yes | no | no | Crew has its own agents (file 10) |

## 5. Inspecting what is active: `/config` (V3)

In a local or cloud V3 CLI session, `/config` opens a category summary (agents, MCP servers, powers, steering, skills, hooks) and `/config steering` opens one category. When origin data exists, a Source column shows `local`, `cloud` or `local + cloud`. It is read-only for powers, steering and skills; agents, MCP and hooks route to their existing panels. It does not exist in V1 or V2. [DOCS: https://kiro.dev/docs/configuration.md "Inspect configuration in V3"]
Also useful: `/agent list` (which same-name agent version loaded), `/tools`, `kiro-cli settings list --all`, and in the IDE the Kiro panel sections for steering, hooks, MCP servers and agents. [DOCS: custom-agents/troubleshooting.md, reference/settings.md]

## 6. Interactions between scopes

- Trust gates the project ring. In an untrusted workspace the project ring (agents, steering, MCP, skills, workflows) is skipped, so a cloned repo's `.kiro` looks "ignored" until you trust the folder. [DOCS: permissions.md] This is the first thing to check when project steering seems to have no effect.
- Agent scope plus MCP: an agent's own `mcpServers` win. `includeMcpJson: true` adds the global and workspace servers; the layers still resolve Agent > Project > Global by name. `disabled: true` in a higher layer prevents the lower entry from loading (file 08). [DOCS: https://kiro.dev/docs/mcp/configuration.md#mcp-server-loading-priority]
- Agent scope plus steering and skills: whether a custom agent also gets default steering, skills and AGENTS.md without a `resources` entry is documented in two conflicting ways (C2). Writing an explicit `resources` entry is correct under both readings.
- Permissions are layered in a different way from everything else: the project permissions file lives under `~/.kiro/workspace-roots/`, so committing `.kiro/` never ships permission rules. An agent profile's `permissions` field does travel with the repo and is checked together with the rest (strictest wins). [DOCS via files 03, 10, 11]
- Agent writes: the agent's own write tools are always denied for `~/.kiro/settings/`, `.kiro/settings/`, `~/.kiro/workspace-roots/` and `.kiroignore`. You must edit `mcp.json`, `sandbox.json` and permissions yourself or through the UI. [DOCS via file 11, https://kiro.dev/docs/permissions.md]
- Enterprise: admin rules sit above all user and project rules and can only deny or ask; developers cannot override them. [DOCS via file 11]
- Cloud plus local: if the cloud toggle is on, local sessions see cloud items in addition to local files. How a same-named local and cloud item resolve is not documented. [UNCERTAIN C6]

## 7. Limits and gotchas

- Steering file limits (reported, version dependent): 32 steering files per reference and a 100,000-character cap reported on CLI 3.4.0, with silent drops (GitHub issue #12502). Treat as [UNCERTAIN C12] until retested; see file 19.
- Symlinks: global steering that is a symlink is ignored in CLI V3, and symlinked skills in `~/.kiro/skills/` were not seen by the IDE (issues #9787, #2921, #6401). [UNCERTAIN C12]
- Multi-root IDE workspaces: `fileMatch` steering looks only at the same root as the file (issue #11467); the project sandbox file is read from the first folder only. [DOCS file 11; issue UNCERTAIN C12]
- `.md` twins of the docs drop some JSON blocks and `${...}` text (files 07 and 08). The configuration page itself came through intact. [VERIFIED by comparing with the HTML in files 07 and 08]
- The agent cannot rewrite its own config. If a lesson says "ask Kiro to add the MCP server", the learner may need to approve or edit the file by hand.
- A relative path, a filesystem root, your home directory, or one of its ancestors as `KIRO_HOME` is ignored in favour of `~/.kiro`; use an absolute path to a dedicated folder. [DOCS: configuration.md, corrected in 2026-11-27 spot-check]
- `kiro-cli settings` without a flag writes global settings; `--workspace` writes the project value. [DOCS: reference/settings.md]

## 8. Common beginner misconceptions

1. "Workspace config always overrides global config." Only for some items. Hooks and (per the configuration page) steering and skills combine; permissions use strictest-wins, so a global deny beats a workspace allow.
2. "I can commit my permissions with the repo." No. Workspace permissions live in `~/.kiro/workspace-roots/<hash>/`. [DOCS]
3. "Powers can be project-scoped like skills." The configuration page shows powers at global scope only (and via an agent's `includePowers`). [DOCS]
4. "Web and Mobile read my `~/.kiro` folder." They cannot. Use Configuration Sync or commit to the repo. [DOCS]
5. "Uploading to Cloud Config edits my local files, or syncs both ways." It is one-way and never writes locally. [DOCS]
6. "My repo's steering is broken." Often the workspace is not trusted. [DOCS]
7. "A custom agent file in the repo is enough." The workspace must be trusted too, and the agent must have the tools it needs. [DOCS]
8. "`allow` in an agent file bypasses prompts for sub-agents." A sub-agent's allow never exceeds the parent session's. [DOCS via file 10]

## 9. Hands-on exercises

All exercises use a scratch folder, never `~/.kiro`. Fixtures prepared by me at `%TEMP%\kiro-research-config\fixture\proj\.kiro\` ([VERIFIED]: the JSON files parse with `ConvertFrom-Json`; contents: `steering/scope-test.md`, `agents/scope-agent.json`, `settings/mcp.json`). Kiro itself was NOT run against them (the IDE is interactive and the CLI is not installed), so the expected outcomes below are [DOCS], not [VERIFIED].

**Exercise 1: project vs global custom agent (nearest wins).**
1. Open the fixture `proj` folder in the IDE and trust it. 2. Pick the `scope-agent` agent in the agent picker. 3. Skip creating a global copy unless you accept writing under `~/.kiro/agents/` (optional, manual).
Expected [DOCS]: with both a global and a project `scope-agent`, the project description is shown and a conflict warning appears. Checker: read the description in the picker, or in CLI run `/agent list`. Without the global copy you only confirm the project agent loads.

**Exercise 2: trust gate.**
1. Open `proj` for the first time. 2. If it is untrusted, ask in chat "What is the scope-test codeword?". 3. Trust the folder and ask again.
Expected [DOCS]: untrusted, the steering file is not loaded and the agent cannot answer `WORKSPACE-PINEAPPLE`; after trust it can (the file uses `inclusion: always`). Checker: the answer text. A first-time IDE launch may already ask you to trust; if you have already trusted the folder, test on a fresh copy of the folder.

**Exercise 3: MCP same-name layers (CLI or IDE).**
1. Use the fixture `settings/mcp.json` (server `scope-mcp`, workspace version). 2. In an agent file, define `mcpServers.scope-mcp` with a different `args`. 3. Run the agent and open the MCP servers view (IDE) or `/mcp` (CLI).
Expected [DOCS]: the agent's definition wins as a whole entry (no merge of `args`); a global entry with the same name would be ignored. Checker: the displayed command and args. Note that the fixture's `node workspace-version.js` does not exist, so the server will show a failure; the point is which entry is displayed. If you want a connecting server, use the mini MCP server from file 08 exercise 11a.

**Exercise 4: find what is loaded (V3 CLI).**
1. In `proj` run `kiro-cli`, then `/config`. 2. Open `/config steering`. 3. Run `/config` again from an untrusted folder.
Expected [DOCS]: the summary counts steering, agents, MCP servers, skills, powers and hooks, with Source `local` for project items; nothing is listed from the untrusted project until trusted. Checker: the summary counts. Not run: CLI not installed here.

## 10. Sources
- https://kiro.dev/docs/configuration.md (core page, fetched 2026-11-27)
- https://kiro.dev/docs/web/cloud-configuration.md ; https://kiro.dev/docs/cloud-sessions.md
- https://kiro.dev/docs/reference/settings.md ; https://kiro.dev/docs/mcp/configuration.md ; https://kiro.dev/docs/permissions.md ; https://kiro.dev/docs/steering.md ; https://kiro.dev/docs/skills.md ; https://kiro.dev/docs/custom-agents.md ; https://kiro.dev/docs/hooks.md ; https://kiro.dev/docs/workflows.md
- https://kiro.dev/docs/extensions/vscode/settings.md
- Files 03, 04, 06 to 15, 17a, 17d, 19 in this folder
- Local checks: installed IDE `product.json`, `extensions\kiro.kiro-agent\package.json` and `dist\extension.js` string search (read-only)
