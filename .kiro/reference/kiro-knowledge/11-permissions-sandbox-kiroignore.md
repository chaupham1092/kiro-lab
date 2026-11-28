# 11. Permissions, workspace trust, command sandbox, `.kiroignore`

Research date: 2026-11-27. All pages read in full via Markdown twins. Local IDE version: 1.5.49 [VERIFIED from package.json]. `kiro-cli` was not installed here, so CLI commands were not run. Per the parent rule, no user-level Kiro settings or permissions were changed, so interactive behaviour was not exercised: permission, trust and sandbox claims are [DOCS] unless stated. The one thing I could verify offline is gitignore-pattern semantics (section 6.4).

Label key: [DOCS], [VERIFIED], [UNCERTAIN].

---

## 1. Plain-language explanation

Four separate safety layers, easy to confuse:

1. **Permissions**: before every tool action, Kiro asks "is this allowed, should I ask the user, or is it forbidden?" You write rules (or click "Always allow" in a prompt). This governs what the agent may do.
2. **Workspace trust**: a repo you just cloned can carry agents, steering, MCP configs and workflows that change the agent's behaviour. Until you say you trust the folder, Kiro does not load them and asks before nearly everything.
3. **Command sandbox** (optional, off by default): an operating-system fence around the shell commands the agent runs, limiting files and network those commands can reach.
4. **`.kiroignore`**: a gitignore-style list of files Kiro must not read at all (secrets, customer data).

Rule of thumb: permissions = "may it do this?", trust = "do I believe this repo's config?", sandbox = "even if it runs, how far can the command reach?", `.kiroignore` = "this file is invisible to the agent".

---

## 2. Surface availability

| Capability | IDE | CLI | Web | Mobile |
|---|:---:|:---:|:---:|:---:|
| `permissions.yaml` rules (user + workspace scope) | yes | yes | N/A | no |
| Interactive approval prompts | yes | yes | yes | no |
| Approve for me | yes (chat permission-mode menu) | V3 interactive, CLI 2.36+ | yes (Agent Config > Tool approvals) | no |
| Local command sandbox | IDE 1.3+ | CLI 2.31+ local V3 sessions | no (cloud sandbox instead) | no |
| `.kiroignore` | yes | V3 only | not yet | not yet |
| Workspace-trust screen | IDE trust (details not on these pages) | CLI 2.33+ interactive V3 | cloud sandbox | |
| Enterprise `managed-settings.json` policy | yes | yes | | |

Sources: permissions.md, sandbox.md, kiroignore.md, web/sandbox.md. [DOCS]

On Web, `permissions.yaml` does not apply: the agent runs in an isolated cloud sandbox and approves every action by default (optionally add Approve for me). The sandbox boundary does not itself grant external access; internet access, env vars, MCP servers and an AWS role are controlled separately. [DOCS]

---

## 3. Permissions (capability rules)

### 3.1 Concepts [DOCS: https://kiro.dev/docs/permissions.md]
| Concept | Values |
|---|---|
| Capabilities | `fs_read`, `fs_write`, `shell`, `web_fetch`, `web_search`, `mcp`, `subagent`, `skill`, `power`, `context`, `diagnostics`, `sandbox_network` |
| Meta-capabilities | `all` (every capability EXCEPT `sandbox_network`), `builtin` (all built-in tools), `filesystem` (`fs_read` + `fs_write`) |
| Effects | `deny` (block always), `ask` (prompt), `allow` (silent), `evaluate` (Kiro's classifier judges; weakest effect; only via the `approve-for-me` preset and only when the trust classifier is available) |
| Priority | deny > ask > allow > evaluate. There is no precedence between scopes: the most restrictive effect wins whatever its scope. |
| Rule properties | `capability`, `match` (globs; omitted = all resources), `exclude` (globs that must NOT match), `effect` |

Note: the older IDE 1.0 what's-new page lists only three effects and "deny > ask > allow"; the current permissions page adds `evaluate`. [DOCS, version difference]

### 3.2 Where rules live [DOCS]
| Scope | Location | Effects allowed |
|---|---|---|
| Kiro (hard-coded) | built into Kiro | deny, ask |
| administration | `managed-settings.json` (enterprise) | deny, ask |
| user | `~/.kiro/settings/permissions.yaml` | all |
| workspace | `~/.kiro/workspace-roots/<hash(workspaceRoot)>/permissions.yaml` (per-user, OUTSIDE the repo) | all |
| agent | `permissions` field of an agent file | all |
| session | in memory, from your approve/deny clicks | all |

Because workspace rules live outside the repository, a cloned repo cannot inject permission rules. [DOCS] (IDE 1.0 what's-new page worded the effect list as deny/ask/allow only.)

### 3.3 File format [DOCS]
```yaml
rules:
  - capability: shell
    match: ["git *", "npm *"]
    exclude: ["npm publish*"]
    effect: allow
  - capability: fs_write
    match: ["*.env", "*.pem", "*.key"]
    effect: deny
  - capability: mcp
    match: ["my-server/*"]
    exclude: ["my-server/dangerous-tool"]
    effect: allow
policies:
  - approve-for-me        # preset name; see below
```

Pattern syntax:
- Filesystem (`fs_read`, `fs_write`): `*` within one path component, `**` across separators, brace expansion and `[abc]` classes; a pattern without wildcards also matches children (`~/temp` matches `~/temp/child`).
- Shell, web, MCP: only `*` (any sequence of characters). No `**`, `?` or character classes.
- Regex is not supported; migrate `.*` to `*`. [DOCS: cli/v3/permissions]

Shell parsing: commands are split on `;`, `&&`, `||`, `|` and each part is evaluated separately, so a rule for `npm test *` does not match `npm test ; curl attacker.com`. Flags inside combined short options are inspected (`grep -iP`). Options that can launch other programs (`tar --use-compress-program`, `tar --to-command`) are never treated as read-only. In IDE 1.4.51+ and CLI V3, commands Kiro cannot parse well enough (bash/PowerShell) are blocked and the agent is asked to rewrite them; `cmd.exe` commands still ask. [DOCS]

### 3.4 Default behaviour with no rules [DOCS]
Allowed silently: `fs_read` on `./**` (workspace), common read-only git commands (`git status`, `log`, `diff`, `branch`), system-info commands (`pwd`, `whoami`, `uname`), utility tools. Everything else prompts. Creating a `permissions.yaml` adds to these defaults; it does not replace them.

Kiro-scope hard rules (cannot be changed by config):
- ALWAYS DENIED writes: `~/.kiro/settings/`, `.kiro/settings/`, `~/.kiro/workspace-roots/`, `.kiroignore` at any depth, an installed Power's `mcp.json`, and Kiro state stores (`~/.kiro/sandbox-state/`, `web-session/`, `cloud-cache/`, `sandbox-curl/`).
- ALWAYS ASKS on writes: `.git/**`, `.vscode/**`, `**/*.code-workspace`, and the `agents`, `hooks`, `workflows`, `powers` directories under both workspace `.kiro` and `~/.kiro`. (One exception inside the managed cloud sandbox: an unrestricted user-level `fs_write` allow lifts these in a trusted workspace.)
- ASKS while the workspace is untrusted: writes to `.kiro/steering`, `.kiro/skills`, `.kiro/extensions`, the `.kiro/specs` directory itself, and any `.kiro` directory Kiro does not declare.

Consequence for authors of agents/hooks/workflows: Kiro will prompt each time it writes into `.kiro/agents`, `.kiro/hooks`, `.kiro/workflows`; this is by design and no `allow` rule removes it. [DOCS]

### 3.5 Prompts and the "always" choices [DOCS]
A prompt offers **Allow** (once), **Always allow**, **Deny**, **Always deny**. "Always" opens a pattern picker (it suggests a generalised pattern, e.g. `git add contents/docs/` becomes `git add *`) and a scope choice: all workspaces (user file), this workspace (workspace file), or this session. Chained commands are approved one sub-command at a time. If Kiro cannot derive a working saved rule, the Always options are hidden.

CLI V3 picker tiers for shell commands: exact command, subcommand (`git pull *`), base command (`git *`), entire tool (`*`). Press `s` to cycle session / workspace / user persistence. No subcommand/base tiers are offered for commands starting with `sudo`, `env` or an env assignment. For writes outside the working directory the CLI offers specific paths / complete directory / entire tool; "Allow a folder" grants a folder tree (no `..`, `~`, or folder patterns). [DOCS]

### 3.6 Session controls [DOCS]
- IDE permission-mode menu (chat input): **Supervised**, **Accept file changes** (formerly Autopilot), **Approve for me** (where offered). Setting `kiroAgent.agentAutonomy` sets the starting mode (values still named Autopilot / Supervised). Capability rules apply after the mode decides whether to proceed.
- CLI: `kiro-cli chat --v3 --trust-all-tools`; `/tools` shows tools; `/tools trust-all` trusts everything for the session (confirmation warning shown). Per-tool `/tools trust`, `untrust`, `reset` are 2.x only. Headless: `--trust-tools=read_file,grep_search` works only with `--no-interactive`; the interactive terminal UI ignores it. `deny` rules still apply even with trust-all.
- Headless runs: every `ask` is treated as a deny because there is no one to answer. Rely on explicit allow rules or presets. CI example: user `permissions.yaml` with `capability: all, effect: allow`.

### 3.7 Policy presets [DOCS]
Presets are named allow-rule bundles requested by clients (ACP `_meta.kiro.policyPreset` on `session/new`/`session/load`) at session scope, or listed under `policies:` in a permissions file.
| Preset | Contributes |
|---|---|
| `allow-all` | all capabilities except `sandbox_network` |
| `edit-workspace` | `fs_read` + `fs_write` within `./**` |
| `read-workspace` | `fs_read` within `./**` |
| `read-all` | `fs_read` anywhere + `web_fetch` + `web_search` |
| `read-only-shell` | read-only system/git/cargo/npm/docker/kubectl/rustup queries |
| `dev-shell` | read-only shell set + git writes, cargo/npm/bun/yarn, mkdir/touch/mv/cp, ls/cat/grep/echo |
| `approve-for-me` | `edit-workspace` + `read-only-shell` + an `evaluate` rule for every capability; requires the trust classifier |
An unknown preset ID rejects the session request. Presets can never override deny rules, Kiro-scope invariants, admin rules, or the `sandbox_network` gate.

### 3.8 Approve for me [DOCS]
A model approves actions it judges safe, blocks unsafe ones, and asks you when unsure; approved actions are marked "Approved for you". It handles only what no rule settles. Turn on: IDE chat permission-mode menu, or "Use Approve for me by default" in What's new, or Command Palette "Kiro: Approve For Me (User)..." / "(Workspace)..." (IDE 1.4.178+; 1.4.154 used Enable/Disable commands). CLI 2.36+: `/permissions` -> Policies -> "approve for me" (writes `policies: [approve-for-me]` into the workspace permissions file), or from a prompt in CLI 3.6.2+ ("Allow once and enable Approve for me"). Web: Agent Config > Tool approvals. Untrusted workspaces start in Supervised. Keep deny rules and the sandbox on. [UNCERTAIN] availability: shown "in sessions where Kiro offers it"; depends on the trust classifier and account.

### 3.9 Enterprise policies [DOCS: enterprise/governance/permissions.md]
JSON `managed-settings.json`: macOS `/Library/Application Support/Kiro/managed-settings.json`, Windows `C:\ProgramData\Kiro\managed-settings.json`, Linux `/etc/kiro/managed-settings.json`. Format `{ "rules": [ {capability, match?, exclude?, effect: deny|ask} ] }`. Admin rules cannot `allow`. Malformed JSON, an `allow` effect, or an unknown field rejects the whole file and Kiro fails closed (all tool calls denied). Unknown capability names are skipped with a warning. Client-enforced only, so a local admin can circumvent.

---

## 4. Workspace trust [DOCS: permissions.md#workspace-trust]

Until you trust a workspace, Kiro:
- does not load its custom agents, steering, MCP server config, skills, or workflow files (your home/cloud/bundled/generated workflows still work);
- asks before EVERY shell command, MCP tool call and Power activation even if a rule allows it (a matching `deny` still refuses);
- asks before writing `.kiro/steering`, `.kiro/skills`, `.kiro/extensions`, the `.kiro/specs` dir itself, or undeclared `.kiro` dirs;
- refuses writes to `~/.kiro/memories/` and `~/.kiro/sessions/` and does not let the agent change memories.
Trust decisions are stored outside the repo, so a repo cannot trust itself. The per-workspace store under `~/.kiro/workspace-roots/` loads regardless.

CLI (2.33+, interactive V3): first launch in a folder shows **Trust this workspace?**; "Trust, continue" saves `workspaceTrusted` in the workspace permissions file; "Don't trust, exit" prints `Not trusted: <folder>. Kiro exited without loading this folder.` Non-interactive runs and V1/V2 are not gated. Home directory trust is never saved. `--trust-workspace` (2.34+) trusts for one launch without saving. Revoke by deleting the `workspaceTrusted` line. [UNCERTAIN] IDE trust UI: the pages here describe IDE effects but not the exact IDE prompt wording.

---

## 5. Local command sandbox [DOCS: https://kiro.dev/docs/sandbox.md]

Available: IDE 1.3+, CLI 2.31+ (local V3). **Off by default.** It wraps terminal commands the agent runs (and their children) and optionally stdio MCP servers. It does NOT cover the agent harness, built-in file tools (permissions govern those), or remote HTTP/SSE MCP servers. Cloud sessions use the managed cloud sandbox instead. Docs say plainly it reduces risk and is not a guarantee of isolation.

Platforms: macOS built-in Seatbelt (`sandbox-exec`, nothing to install). Linux: `bwrap` (bubblewrap) on PATH; `socat` also needed for `COMMON_DEPENDENCIES`, and for `DEFAULT_BLOCKED` with allowed hosts. Windows: one administrator setup before `COMMON_DEPENDENCIES` or `DEFAULT_ALLOWED` (IDE prompts; CLI `/sandbox setup`); `DEFAULT_BLOCKED` works without it. If the backend is missing, commands run unsandboxed unless an organization requirement forbids that.

Config: `sandbox.json`.
| Scope | Path |
|---|---|
| Global | IDE `~/.kiro/settings/sandbox.json`; CLI `$KIRO_HOME/settings/sandbox.json` if set else `~/.kiro/settings/sandbox.json` |
| Project | `<workspace-root>/.kiro/settings/sandbox.json` (multi-root IDE: first folder only) |

Keys (values are case-sensitive; unknown keys ignored):
| Key | Required | Values | Default |
|---|:---:|---|---|
| `enabled` | yes | `true`/`false` | |
| `networkAccess` | no | `DEFAULT_BLOCKED`, `COMMON_DEPENDENCIES`, `DEFAULT_ALLOWED` | `DEFAULT_BLOCKED` |
| `mcpSandboxing` | no | `true`/`false` | `false` |
```json
{ "enabled": true, "networkAccess": "COMMON_DEPENDENCIES" }
```
Combination rule: an active global policy can only be tightened by a project file (cannot disable, open the network, or turn off MCP wrapping). With no active global policy, a project file with `enabled: true` turns it on for that project. A cloned repo cannot loosen your global sandbox. Writes to `.kiro/settings/` by the agent are hard-denied (section 3.4), so the agent cannot switch its own sandbox off through file edits.

Network refinement: `sandbox_network` permission rules (host names, `*.suffix` wildcards, case-insensitive). Put specific denies BEFORE broader wildcard allows (first-match filters). `all` does not include `sandbox_network`. Your `fs_read`/`fs_write` rules also shape the paths sandboxed commands see.

Using it:
- IDE: click **Sandbox** in the status bar (called "Command sandbox" in IDE 1.4.51 and earlier). It opens the active config file (project if present, else global; creates a global file if neither). Command palette: "Open User Sandbox Config (JSON)". Status states: Off, Active, Applying, Error (previous settings stay), Unavailable.
- CLI: `/sandbox` (panel), `/sandbox on|off`, `/sandbox project on|off`, `/sandbox network`, `/sandbox setup`. `/autonomous on` switches to the Default agent, forces the sandbox with network blocked, and refuses to start if protection can't be confirmed; `/autonomous off` ends it (sandbox stays on). Headless: `kiro-cli chat --v3 --sandbox --no-interactive "..."` fails before starting if the sandbox cannot activate.
- Changing `mcpSandboxing` restarts local MCP servers (about a minute).

Enterprise sandbox controls need CLI 3.4.0+ / IDE 1.4.215+; organization network denies win over developer allows.

Kiro Web cloud sandbox (separate) [DOCS: web/sandbox.md, web/sandbox/internet-access.md]: each task gets an isolated environment with preinstalled Playwright MCP, agent-browser CLI and Chrome DevTools MCP. Internet access levels: Connections only (clone repos, open PRs), Common dependencies (package registries list), Open internet, plus a custom comma-separated allow-list (`.example.com` includes subdomains). Configure at app.kiro.dev Settings > Environments. The docs warn open internet exposes prompt-injection and secret-exfiltration risk.

---

## 6. `.kiroignore` [DOCS: https://kiro.dev/docs/kiroignore.md]

### 6.1 What it does
A gitignore-syntax file that stops Kiro from reading matching files. Where supported, it applies across tools; search results (filenames and matching content) from ignored files are filtered. CLI V3 blocks direct reads and filters content/filename search. The IDE enforces it across supported agent tools. Web and Mobile: not supported yet.

### 6.2 Files
- Workspace: `.kiroignore` in the project root or any subdirectory. Subdirectory files override/extend parent patterns for their subtree.
- Global: `~/.kiro/settings/kiroignore` (no dot, no extension) plus Git's global ignore file (`core.excludesfile`, only in git repos). Honored automatically, no config needed (CLI explicitly documented; IDE: table says yes).
- IDE setting: **Agent Ignore Files** (`kiroAgent.agentIgnoreFiles`), an array of filenames. Example `[".gitignore", ".kiroignore"]`; `[]` disables workspace-level ignore files. The docs say to add `.kiroignore` to this array. [UNCERTAIN] what the default array is and whether `.kiroignore` is on by default in the IDE; the page tells you to add it, so check Settings.
- The agent can NEVER write `.kiroignore` (Kiro-scope hard deny): it defines the agent's own boundary.

### 6.3 Syntax
| Pattern | Effect |
|---|---|
| `file.txt` | that file |
| `*.log` | by extension |
| `folder/` | a directory |
| `**/temp` | in any subdirectory |
| `!keep.txt` | re-include (negation) |
Cannot re-include a file whose parent directory is excluded (`secrets/` then `!secrets/public.txt` does not work). Comments with `#`.

### 6.4 Verification I ran
In `%TEMP%\kiro-lab-agents-perms\proj` I made a git repo with the docs' sample patterns (`.env`, `.env.*`, `!.env.example`, `*.pem`, `secrets/`, `!secrets/public.txt`) and used `git check-ignore -q <path>` (same gitignore engine semantics the docs refer to): `.env` ignored; `.env.example` NOT ignored; `secrets/public.txt` ignored (negation under an excluded directory fails, as the docs say); `secrets/x.txt` ignored; `src/ok.js` not ignored. [VERIFIED for gitignore semantics, which the docs say `.kiroignore` follows; I did not run Kiro against the file.]

### 6.5 Why not just `.gitignore`?
Use `.kiroignore` when the agent's access rules differ from version control, or to block files that are tracked in git. In the IDE `.gitignore` can also be listed in `agentIgnoreFiles`. Complement it with `deny` rules for `fs_read` (e.g. `**/.env`, `secrets/**`); note that `fs_read` deny rules and `.kiroignore` are separate mechanisms, and the docs state read tools apply both. [DOCS: tools.md]

---

## 7. Interactions with other features
- Agents: `permissions` inside an agent (file 10); sub-agent calls use the stricter of parent and own rules.
- Hooks: `PreToolUse` hooks can audit/block (exit 2 blocks) in addition to permissions; there is also a `PermissionRequest` trigger (see hooks topic file).
- MCP: `mcp` capability rules (`server/tool`), untrusted workspaces always ask for MCP calls; `mcpSandboxing` wraps stdio servers.
- Workflows: every workflow step goes through the same permission checks as the launching session; `command` watches run under its policy and inside its sandbox (file 12).
- Powers: `power` capability; untrusted workspace asks before activation.
- Enterprise: admin rules sit above user rules.

## 8. Limits and gotchas
1. A `deny` anywhere cannot be overridden by an `allow` anywhere, including presets and `--trust-all-tools`.
2. Workspace-scope rules are keyed by a hash of the workspace root path; moving or renaming the folder gives a new hash and loses the saved rules. [UNCERTAIN: inferred from `<hash(workspaceRoot)>`; the docs do not say what happens on move]
3. Headless/CI: unanswered asks become denies.
4. Shell patterns use `*` only: `?` and `**` do nothing.
5. `capability: all` does not open sandbox network access.
6. The sandbox is OFF by default; "Unavailable" may silently run commands unsandboxed unless an org requirement exists.
7. `.kiroignore` is not honored on Web/Mobile; V2 CLI is not covered (V3 only).
8. Agent writes to `.kiro/agents|hooks|workflows|powers` always prompt.
9. Admin policies fail closed on any field typo.
10. `/tools trust` etc. are CLI 2.x only; use the approval picker or `permissions.yaml` in V3.

## 9. Common beginner misconceptions
- "Autopilot means no rules apply." Deny/ask rules still gate specific capabilities in Accept-file-changes mode.
- "Trusting a folder lets the repo set its own permissions." Rules live in `~/.kiro`, outside the repo.
- "The sandbox makes `rm -rf` safe." It narrows what a command can reach; it is not a guarantee, and deny rules should stay.
- "`.gitignore` already hides secrets from Kiro." Not unless you list `.gitignore` in `kiroAgent.agentIgnoreFiles` (IDE) or use `.kiroignore`; CLI V3 reads Git's global ignore only in git repos.
- "Allowing `git *` allows `git status; curl evil`." Compound commands are split and each part is evaluated.

## 10. Hands-on exercises

**Exercise A: capture a rule from a prompt.**
Ask Kiro to run `git stash list` (or any command not in defaults). Choose **Always allow**, pick the pattern `git stash *`, scope "This workspace".
Expected: the same command no longer prompts. Checker: open `~/.kiro/workspace-roots/<hash>/permissions.yaml` (read-only) and see a `capability: shell` rule with `match: ["git stash *"]`, `effect: allow`. [DOCS; not run here, because it writes user-level state]

**Exercise B: deny beats allow.**
In a test workspace's permissions file add allow `shell` `["rm *"]` and deny `shell` `["rm -rf *"]`; ask the agent to run `rm -rf tmp-dir`.
Expected: blocked with no prompt, whichever scope the allow lives in.
Checker: transcript shows a denial citing a rule; automated: parse YAML, assert the deny rule exists. Do this ONLY in a scratch repo.

**Exercise C: `.kiroignore`.**
In a scratch project create `.env` with `FAKE=1` and `.kiroignore` containing `.env`. (IDE: add `.kiroignore` to Agent Ignore Files.) Ask "read .env".
Expected: Kiro reports access blocked; grep-style searches for `FAKE` return nothing from that file.
Checker: the response says blocked; remove the line and it can read it. Offline checker: `git check-ignore` on the same patterns (verified above).

**Exercise D: sandbox (CLI or IDE 1.3+).**
Write `{ "enabled": true, "networkAccess": "DEFAULT_BLOCKED" }` to the PROJECT `.kiro/settings/sandbox.json` of a scratch project (the docs say a project file turns it on when no global policy is active; do not edit the global file for this exercise). Ask the agent to run `curl https://example.com`.
Expected: the status bar shows Active; the request fails because the host is blocked. Add a `sandbox_network` allow rule for `example.com` to see it work.
Checker: status bar "Active"; command fails with a network error. Note that the agent itself cannot write `.kiro/settings/`; you must create the file yourself. [DOCS; not run: changes user-visible settings and Windows needs admin setup for non-default modes]

---

## 11. Sources
- https://kiro.dev/docs/permissions.md (primary)
- https://kiro.dev/docs/ide/whats-new-v1/permissions.md
- https://kiro.dev/docs/cli/v3/permissions.md
- https://kiro.dev/docs/enterprise/governance/permissions.md
- https://kiro.dev/docs/sandbox.md
- https://kiro.dev/docs/web/sandbox.md , https://kiro.dev/docs/web/sandbox/internet-access.md
- https://kiro.dev/docs/kiroignore.md
- https://kiro.dev/docs/tools.md
- https://kiro.dev/docs/custom-agents/subagents.md (sub-agent permission rule)
- https://kiro.dev/docs/mcp/security.md (referenced for MCP server safety; not summarised here)
Cross-check: deny-overrides and workspace-outside-repo are stated in permissions.md, ide/whats-new-v1/permissions.md and cli/v3/permissions.md. The "agent cannot write `.kiroignore` / `.kiro/settings`" rule appears in permissions.md in both Default behavior and Trust invariants.
