# 14. Cloud sessions, Kiro Web and Kiro Mobile

Research basis: kiro.dev Markdown twins fetched 2026-11-27. Labels: [DOCS], [VERIFIED], [UNCERTAIN]. No sign-in, paid plan or cloud session was used by the researcher, so everything about behaviour is [DOCS]. Local facts: IDE 1.5.49 [VERIFIED via `kiro.cmd --version`]; `kiro-cli` not installed [VERIFIED].

## 1. Plain-language explanation

A **cloud session** is a Kiro agent conversation that runs on Kiro's servers in an isolated sandbox instead of on your computer. You hand it a task, close your laptop, and look at it later from a browser, phone, terminal or the IDE. **Kiro Web** (app.kiro.dev) and **Kiro Mobile** are the two apps that exist only for cloud sessions; the IDE and CLI can also create or attach to the same sessions. [DOCS: cloud-sessions]

The usual end product is a pull request (GitHub) or merge request (GitLab) that you review. Kiro never merges for you. [DOCS: web]

## 2. Precise mechanics

### 2.1 What runs where [DOCS: cloud-sessions, guides/running-kiro-in-the-cloud]

| | Local machine | Cloud sandbox |
|---|---|---|
| Prompts and attachments | Composed here | Delivered to session (attachment contents uploaded) |
| Repository code | Never uploaded | Cloned **server-side** through your connected GitHub/GitLab |
| File reads/edits, shell, builds | - | Run in the sandbox |
| Project `.kiro/` in repo | - | Arrives with the clone |
| `~/.kiro/` personal config | Stays local | Not applied; use Configuration Sync |

Session state (history, bound repos, sandbox file state) lives in a cloud session store, so any client can attach and detach; disconnecting does not stop the agent. Permission requests wait for the next client that attaches. [DOCS]

### 2.2 Requirements and limits [DOCS: cloud-sessions, web]
- Plan: Pro, Pro+, Pro Max or Power (Web page); mobile setup page also lists Kiro Teams and Kiro Enterprise. No separate charge for cloud compute; normal credits apply. [DOCS] (The two pages list plans slightly differently: [UNCERTAIN])
- Up to **10 concurrent cloud sessions**. Web task state "Queued" occurs at 10 concurrent tasks. [DOCS]
- IDE create/attach: IDE v1.0.293+. CLI: v2.17+ (per the cloud page; the CLI `--cloud` flag itself is V3-only, so effectively 3.x). Europe (Frankfurt) profiles: IDE 1.4.215+, CLI 3.4.0+. [DOCS]
- Regions: Kiro profile in `us-east-1` or `eu-central-1` (Frankfurt users of IAM Identity Center are redirected to `eu-central-1.app.kiro.dev`). [DOCS]
- Web sessions expire 90 days after last activity; opening or messaging restarts the clock. PRs/MRs on GitHub/GitLab are unaffected. [DOCS: web/using-the-agent]
- Organizations: an admin must toggle **Cloud Sessions** under Settings > Kiro Settings (Identity Center), or add redirect `https://app.kiro.dev/signin/oauth` (Okta/Entra). Q Developer profiles do not work, only Kiro profiles. [DOCS: web/setup]

### 2.3 Capability table [DOCS: cloud-sessions]

| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Create a cloud session | yes | yes | yes | yes |
| Resume / steer | yes | yes | yes | yes |
| Autonomous mode | yes | yes | yes | yes |
| Declarative workflows | yes | yes | yes | no |
| Scheduled tasks | no | no | yes | no |

### 2.4 Kiro Web (app.kiro.dev)
Sign in with GitHub, Google, AWS Builder ID (social) or IAM Identity Center / external IdP. Free tier cannot use Web. [DOCS: web/setup]

Three working modes [DOCS: web]:
1. Default mode: collaborate and iterate; ask for a PR when ready.
2. **Spec mode**: requirements, design, task plan, then implement.
3. **Autonomous mode**: toggle **Autonomous** in the chat input bar (before or during a session); agent plans, uses sub-agents, opens PR/MR. Model is chosen automatically. Off by default. Not combinable with spec on Mobile. [DOCS]

Starting: **New session** -> **Select repo** (optionally branch selector; default branch otherwise) -> optional **Add to group** -> describe the task. If repos are not chosen up front you are asked when the task needs them. Multi-repo sessions work, including GitHub + GitLab mixed. [DOCS: web/using-the-agent, creating-tasks]

Task lifecycle states: Queued, In progress, Needs attention, Completed, Cancelled (cancelled cannot resume). Feedback on a completed task re-queues it. One task per session; for a different task start a new session. [DOCS: creating-tasks, chatting]

Other Web features [DOCS]: session groups, auto-generated titles (rename sticks), model fallback under **Agent Config > Model fallback**, web search with citations, **Reviews** tab in Summary (GitHub PR detail inspect view; GitLab MR links out), file explorer (Files and Artifacts tabs, download one file at a time, no whole-workspace download), terminal (shell in the sandbox, reconnects after reload), **Schedule** (see 2.9).

### 2.5 GitHub integration [DOCS: web/github]
- Connect: Settings > Integrations > **Connect GitHub** > authorize the **Kiro Agent** GitHub app > pick repositories. App installed once per org/account by an owner; each user also connects their own account.
- A repo shows up only if the app has access **and** your GitHub user has access. Task assignment needs write permission. **Finish setup** appears under Settings > Integrations for orgs where the app exists but is not set up for you (only an org owner can finish an org).
- Branches/commits: agent creates a feature branch from the default branch; commits list you and the agent as co-authors; it cannot push to protected branches. PRs are opened by the Kiro Agent app by default; toggle **Create pull requests as your GitHub user** (Settings > Integrations > Pull request) for branch-protection/CI needs.
- Start from an issue: add the `kiro` label, or comment `/kiro` (at start of comment or after whitespace; `/kirocrew` and `src/kiro/index.ts` do not trigger).
- PR feedback commands: `/kiro all` (all comments across the PR), `/kiro fix` (one thread). Only the task creator's feedback steers the agent and "teaches" it.
- Repository permissions (read and write): Actions, Checks, Contents, Issues, Pull requests, Workflows; read-only: Metadata, Administration, Commit statuses. Org: Administration read-only. Owners can revoke by removing repos from the app. [DOCS]

### 2.6 GitLab integration [DOCS: web/gitlab]
Uses a **personal access token** (not an OAuth app). Fine-grained token recommended: Group/project: Code (Download, Push), Merge Request (Read, Create), Work Item (Read); User: Project (Read), User (Read). Legacy scopes: `api` (full), `read_api` (read-only), `write_repository` (no issues). Self-managed instances must be internet-reachable; Kiro Web source IPs are listed for allow-listing (us-east-1: 34.228.181.128, 44.219.176.187, 54.226.244.221; eu-central-1: 18.158.110.140, 52.57.96.160, 52.59.55.56). Expired tokens break access until replaced. Instances reachable only inside a VPC are not supported.

### 2.7 Sandbox [DOCS: web/sandbox/*]
Each task has its own sandbox; it has headless Chrome with Playwright MCP, agent-browser CLI and Chrome DevTools MCP preinstalled. Settings at app.kiro.dev/settings/sandbox.
- Network levels: **Connections access only** (clone and PR only; most secure), **Common dependencies** (adds package registries from a published domain allow-list, e.g. npmjs.org, pypi.org, github.com), **Open internet**; plus a custom allow-list (`api.example.com`, `.example.com` for subdomains).
- Environment variables and **Secrets** (encrypted at rest, exposed as env vars in the sandbox; if the same key is in both, the plain env var wins; the agent could leak them, so give only what a task needs).
- MCP settings and Powers: manage under Agent Config > Powers & MCP. MCP settings are unavailable in **Connections access only** mode. MCP stdio servers run with the agent's own privileges. `${NAME}` syntax references env/secret names inside `mcp.json` style config. Power OAuth tokens are stored encrypted and never exposed to the sandbox.
- Optional IAM role (Settings > AWS access): Kiro assumes your role and hands short-lived credentials to the sandbox; static `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY` env vars take precedence.
- Enterprise: admins can connect cloud sandboxes to an Amazon VPC (Enterprise plan, IAM Identity Center, `us-east-1` only); developers then see **Repository access only** fixed. [DOCS: cloud-sessions/vpc]

### 2.8 Configuration Sync [DOCS: web/cloud-configuration, configuration]
Path in Web: Agent Config > Cloud Config (app.kiro.dev/settings/cloud-config). Upload one top-level folder from `~/.kiro` (or a project `.kiro/workflows`) at a time. Seven supported folders: `steering/`, `agents/`, `hooks/`, `skills/`, `powers/`, `settings/` (only MCP servers from `mcp.json`), `workflows/` (suffix `.workflow.json|yaml|yml`). Anything else at the root of `.kiro` is rejected. Upload statuses: New, Update (opt-in, replaces cloud copy), Synced, Unsupported, Too large, Error. Limits: 4,000,000 bytes per item; 50 files per Skill or custom Power; text files only for Skills/custom Powers. Warning: uploaded `mcp.json` includes literal `env` values; prefer sandbox secrets. Sync is **local to cloud only**. Toggle **Apply your cloud configuration to local sessions** to load the cloud copy in new IDE/CLI sessions (it does not write to local `.kiro`). Project `.kiro/` content needs no sync because it is cloned with the repo. IDE 1.0.437+ shows cloud-managed items with a cloud indicator.

### 2.9 Scheduled tasks (Web only) [DOCS: web/automations]
Schedule page in the left sidebar. Task name, Status, Prompt (max 10,000 characters), repositories, up to **5 schedules** per task: Hourly, Daily, or CRON. Custom cadence at most once per hour; evaluated in **UTC**. Each run creates a session and runs in autonomous mode; a PR/MR is opened if there is something to review. Same plans as Web.

### 2.10 CLI side [DOCS: cloud-sessions "CLI" tab, cli/headless]
```
kiro-cli --cloud
kiro-cli --cloud --repo owner/repository
kiro-cli --cloud --repo owner/repo-one,owner/repo-two
kiro-cli chat --v3 --no-interactive --cloud --repo owner/repository "Review this repository"
kiro-cli --resume-id <session-id>
kiro-cli --cloud --resume
kiro-cli chat --list-sessions
kiro-cli chat --delete-session <session-id>
```
- `--cloud` selects V3. `--repo` requires `--cloud`. `--cloud`/`--repo` cannot combine with `--resume-id`; `--repo` cannot combine with `--resume`. `--sandbox` cannot combine with `--cloud`; `--trust-tools` has no effect.
- In-session: `/repo` or `/repo owner/repository` attaches repositories; `/disconnect` detaches without stopping the agent; `/quit` asks "Would you like the agent to continue working?"; CLI 3.4.0+: Ctrl+C twice opens the same prompt, a third press within 2 seconds picks Yes. `/sessions` opens a combined local+cloud picker; `/sessions rename <name>` works on cloud sessions from 3.5.0. [DOCS]
- Not available in cloud sessions: `/spec`, `/rewind`, `!command`, `/upgrade-agent`, `/permissions`, `/sandbox`, `/agent create|edit`, `/context add|remove|clear` (`show` works), `/chat save|load`, `/tools trust-all`, `/powers install|uninstall`. `/mcp`, `/tools`, `/hooks` reflect the sandbox. `@` file picker searches your local disk, not the sandbox. [DOCS]
- Headless: plain-text runs print `[cloud] session <id>` on stderr; `--output-format stream-json` records carry `sessionId`. `--cloud --resume` with no cloud session exits with code 1 (3.4.0+). `--mode spec` with `--cloud` exits 4. [DOCS]
- 3.5.0+: a headless cloud prompt naming a local file path (absolute or `~/`) uploads it (limit 100 MB). [DOCS]

### 2.11 IDE side [DOCS: cloud-sessions IDE tab, ide/remote-development/cloud-sessions]
Cloud sessions are in **Agent Focus Mode** (top-right of the IDE window; "Cloud Sessions" section in the session rail). **+** (New Cloud Session) opens a draft; choose repos with **Select repos**, model, agent/workflow, and **Autopilot** or **Autonomous** (no Supervised mode). Repos are fixed at creation. Session menu: **Pin Session**, **Open in Kiro Web**, **Open with Kiro CLI**, **Open in IDE** (opens the sandbox as a remote workspace window with file tree, terminal, chat), **Delete Session** (permanent). Unavailable in cloud sessions: editor file/diff opening, checkpoints and revert, `#File`/`#Folder`/`#Terminal`/`#Problems` pickers, hook config links, clickable spec task actions, rename. [DOCS]

### 2.12 Kiro Mobile [DOCS: mobile, mobile/setup, mobile/sessions, mobile/settings]
- Android 10+: Google Play (`dev.kiro.mobile`), social login, Builder ID or organization. iPhone (iOS 26+): social login/Builder ID via TestFlight early access (request at kiro.dev/mobile); organization sign-in via **Kiro Enterprise** on the App Store. Plans: Pro, Pro+, Pro Max, Power (setup page also lists Teams and Enterprise).
- Cannot connect or change GitHub/GitLab (do it in Web), manage Schedule, Configuration Sync, sandbox config, or browse the file explorer. Network level (including custom domain display) can be switched in app Settings. Memory not available; workflow runs not shown.
- New session: bottom-right button -> **Connect repositories** -> toggle **Build with spec** or **Autonomous** (not both) -> pick model (**Auto**) -> describe task. Session rows show title, repo (+N), age, PR badge (e.g. 1 open). Swipe left to delete (removes from Web too). Stop a run with **Stop**; attach images; answer agent questions; spec session shows Requirements/Design/Tasks tabs.
- Settings: Theme, App lock, Git Providers, Network, Log out (sessions keep running).

## 3. Surface availability summary
IDE: create/attach/open in IDE; CLI: `--cloud`; Web: native, schedule, file explorer, terminal, config sync, sandbox settings; Mobile: native but reduced; Crew: not a cloud-session client (not mentioned on the cloud page). [DOCS]

## 4. Interactions with other features
- Steering, specs, custom agents, hooks, MCP in `.kiro/` apply in cloud via the clone. Permissions YAML and interactive approvals do not apply on Web/Mobile. [DOCS: configuration]
- Autonomous mode, workflows, specs: available as described; workflows need opt-in (**Agent Config > Workflows** on Web). [DOCS]
- Approve for me: Web has a model-based approval option as substitute for Supervised mode. [DOCS]
- Memory: not available on Web/Mobile (13-memory.md). [DOCS]
- Hooks: project hooks apply. Global `~/.kiro` hooks do not unless synced. [DOCS]

## 5. Limits and gotchas
- Local working copy is never uploaded: uncommitted/unpushed local changes are invisible to the cloud agent. (Implied by "cloned server-side"; [DOCS].)
- Agent only works on repos selected at creation (IDE/CLI); add more via `/repo` in CLI only. [DOCS]
- Only select trusted repos: the agent follows instructions in repo code, including malicious ones. [DOCS warning]
- A GitHub repo missing from the picker usually means the Kiro Agent app is not installed/authorized for it or you lack write access. [DOCS]
- Open internet raises prompt-injection and secret-leak risk. [DOCS]
- Docs conflict on IDE minimum for cloud-managed config (1.0.437) vs create/attach (1.0.293): they describe different features, not a conflict. [DOCS]
- CLI v2.17 is cited as the minimum for attach, but the `--cloud` flag is described as V3-only; real minimum is therefore [UNCERTAIN] (3.x for creation).

## 6. Beginner misconceptions
1. "Cloud session uploads my project." No, it clones from GitHub/GitLab; local files are not read.
2. "Closing the browser stops the agent." No.
3. "Mobile runs Kiro on the phone." No, sandbox in the cloud.
4. "The agent can push to main." No, it opens a PR and respects branch protection.
5. "My ~/.kiro steering applies automatically in the cloud." No, sync it or commit it to `.kiro/`.
6. "Kiro Web is free." Paid plan required.

## 7. Hands-on exercises
All exercises that start a session need a paid plan and an account, so mark them optional for learners without one.

Exercise A (offline, read-only). Ask the learner to open `.kiro` of a repo and decide which of: `steering/*.md`, `~/.kiro/steering/x.md`, `.kiro/specs/`, `.kiro/settings/mcp.json` would be present in a cloud session. Key: all except `~/.kiro/steering/x.md` (unless synced). Checker: matches the table in 2.1.

Exercise B (Web, paid). app.kiro.dev -> Settings > Integrations -> Connect GitHub; pick one test repo. Expected: repo appears in **Select repo**. Start a session: "Add a line to README.md and open a PR". Expected: Task moves In progress -> Completed; **Reviews** shows a PR with state Open; PR has co-authors. Verify on GitHub: branch name, co-author trailer, PR body.

Exercise C (CLI, paid, V3). `kiro-cli --cloud --repo owner/repo`. Expected startup checklist: "Connected to kiro.dev", "Connected to GitHub", "Cloud session created". Type `/` and confirm `/permissions` and `/upgrade-agent` are absent. Run `/session-id`, then `/disconnect`, then `kiro-cli chat --list-sessions` and confirm the ID appears as running/cloud. Resume with `kiro-cli --resume-id <id>`. Clean up: `kiro-cli chat --delete-session <id>`.

Exercise D (Web, schedule, paid). Create a scheduled task with prompt "If nothing changed, do nothing" and a Daily schedule; Expected: row in Schedule list showing Active and the cron generated in UTC; disable it afterwards.

## 8. Sources
- https://kiro.dev/docs/cloud-sessions.md, /cloud-sessions/vpc.md, /ide/remote-development/cloud-sessions.md
- https://kiro.dev/docs/guides/running-kiro-in-the-cloud.md
- https://kiro.dev/docs/web.md, /web/setup.md, /web/github.md, /web/gitlab.md, /web/using-the-agent.md and children, /web/autonomous-mode.md, /web/automations.md, /web/cloud-configuration.md, /web/sandbox.md and children
- https://kiro.dev/docs/mobile.md, /mobile/setup.md, /mobile/sessions.md, /mobile/settings.md
- https://kiro.dev/docs/configuration.md, /getting-started/installation.md, /getting-started/authentication.md, /cli/headless.md
