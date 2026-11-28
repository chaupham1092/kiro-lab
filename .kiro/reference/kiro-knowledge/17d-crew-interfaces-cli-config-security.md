# 17d. Kiro Crew: interfaces and messaging channels, CLI reference, configuration, security, troubleshooting

Sources (read in full 2026-11-27): https://kiro.dev/docs/crew/interfaces.md, /interfaces/{slack,discord,telegram,teams,webex,wecom,wechat,cli-reference}.md, /configuration.md, /security.md, /troubleshooting.md
Labels: [DOCS] [VERIFIED] [UNCERTAIN].

## 1. Interfaces: plain language
One Gateway, many doors. The desktop app, web dashboard (`http://localhost:5476`), `kirocrew` CLI, and messaging apps all talk to the same Gateway. A dashboard tab and a Slack thread are *independent sessions* with separate context, but they share long-term memory, skills, lessons and cron jobs. Messaging channels connect *outbound* from the Gateway (no public dashboard port needed), except Microsoft Teams, which needs a public HTTPS URL. [DOCS interfaces.md, teams.md]

| Interface | Auth model | Transport | Notes [DOCS] |
|---|---|---|---|
| Desktop app | local | bundled Gateway | macOS/Windows/Linux, multi-tab to local or remote Gateways |
| Web dashboard | token (cookie or minted link) | HTTP, React SPA | exceptions: `/api/health`, `/api/live`, `/api/ready`, static assets, loopback bootstrap |
| Slack | owner lock `KIROCREW_OWNER_ID` | Socket Mode (outbound) | richest channel; slash `/kirocrew`, `!` bang commands, Block Kit approvals, Home Tab, code channels |
| Telegram | `telegram.allowed_user_ids` (empty = nobody) | Bot API | quickest: one token from @BotFather; user ID from @userinfobot |
| Discord | `discord.allowed_users` (deny by default) | Gateway WebSocket + REST | 2000-char message cap, 3 buttons max, 2 h approval timeout |
| Teams | `teams.allowed_emails` | Bot Framework push to `POST /api/messaging/teams` | needs public HTTPS URL, Azure Bot, `PyJWT[crypto]==2.15.0`, DM only |
| Webex | `webex.allowed_emails` | outbound WebSocket | bot token from developer.webex.com; DMs by default |
| WeCom (enterprise WeChat) | `wecom.allowed_users` | outbound WebSocket (AI bot) | `WECOM_BOT_ID`, `WECOM_SECRET` |
| WeChat (Weixin, personal) | `weixin.dm_policy` allowlist | iLink HTTP long-poll, QR sign-in via dashboard | **unofficial API, may violate ToS, accounts can be banned**; DM only |
| WhatsApp, iMessage, Feishu | allowlists | QR link / local bridge (macOS) / app | listed in interfaces.md; only brief detail on that page |
| CLI | local | HTTP to Gateway | `kirocrew chat`, one-shots, scripting |

Shared facts: attachment defaults 10 MB images, 512 KB text, 20 MB documents, 25 MB audio, 50 MB opaque, max 10 attachments per message; a message arriving while the Gateway restarts gets a "please resend" reply next start (not replayed). Per-session `/yolo` and Trust work on Teams, Webex, WeCom, WeChat, iMessage. [DOCS]
Dashboard <-> Slack sync: the chat bubble button on a dashboard tab links the session to a Slack thread (bidirectional); `slack.auto_link_sessions` (default `false`).
Slack config keys: `slack.command` ("kirocrew"), `slack.tracking_channels`, `slack.dm_single_session`, `slack.show_thinking` (true), `slack.reactions_enabled`, `slack.sessions_limit` (10), `slack.code_channels` (false), etc. Slack credentials: `SLACK_APP_TOKEN=xapp-...`, `SLACK_BOT_TOKEN=xoxb-...`, `KIROCREW_OWNER_ID=U0...` in `~/.kiro/crew/.env`; helper `kirocrew manifest --url` opens Slack "Create New App" with scopes.
Telegram config: `telegram.enabled` (false), `allowed_user_ids`, `allow_forum`, `allowed_forum_chat_ids`, `forum_activation` (`always|mention|off`), `soft_threshold_pct` 80, token env `TELEGRAM_BOT_TOKEN`; commands `/new /compact /steer /queue /sessions /help`.
Teams commands: `/new /compact /stop /yolo on|off|renew /sessions /link /unlink /dashboard /steer /queue /help`; `messaging.queue_mode` `steer` (default) or `queue`; approval Adaptive Card, 5 min timeout.
Setup path common to channels: Settings -> Messaging Channels -> <channel> -> paste token -> add yourself to the allowlist -> Save (Gateway restarts and connects; green badge). [DOCS]
Credentials live in the encrypted secrets vault or `~/.kiro/crew/.env` (owner-only, mode 600) never in `config.json`.

**Doc inconsistencies to know (details in _recheck-crew.md):**
- YOLO/auto-approve duration: Slack page "global 30-min auto-approve"; message-controls page "Yolo ... configurable duration (6 hours by default)". [UNCERTAIN]
- Discord page says sessions time out "per `session.timeout_secs` (default 30 min idle)"; Sessions and Configuration pages say default 60 min (`3600`). [UNCERTAIN]
- Slack troubleshooting says `/kirocrew dashboard` default 1 h, max 6 h; running-24-7 says token up to 20 h with `/kirocrew dashboard 6h` example. Different limits for different layers (presigned link vs token); fine but confusing. [UNCERTAIN]

## 2. `kirocrew` CLI (cli-reference.md) [DOCS]
Global flags: `--port <n>`, `--home <path>`, `--verbose`/`-v` (goes BEFORE the subcommand), `--help`, `--version`. Run `kirocrew <cmd> --help` for the authoritative flag list on the installed version.
Exit codes: `0` success, `1` generic error, `2` invalid arguments, `3` gateway not running, `10` health-check failure (`doctor`).
Command groups (exact command names from the page):
- Lifecycle: `setup` (`--agent-only`, `--clean`, `--slack`, `--whatsapp`), `doctor` (`--bundle`), `gateway` (`--port auto|N`, `--no-crons`, `--test-mode`, `--approval reads|yolo`), `stop`, `restart`, `open [session] [--print]`, `logs [-f] [-n N]`, `service install|status|uninstall`, `update`, `token --ttl 2h`, `logout`, `status [--json]`.
- Chat: `kirocrew chat` (REPL; one-shot `kirocrew chat "text"`; `--agent`, `--json`; stdin `echo "prompt" | kirocrew chat`); REPL slash `/compact /model /incognito /clear /help /exit`.
- Tasks: `run TASK.md [--fresh|--no-test|--timeout N|--agent NAME]`, `run status`, `run cancel [id]`.
- Cron: `cron add|list|remove|pause|resume|trigger|update|adopt|preview` (flags in 17c). `cron add` exit: `2` flag-combination error, `1` validation/security/store refusal. `--project-path <dir>` loads that repo's own `.kiro/steering/` and `AGENTS.md` for the job's agent session. [DOCS] <- shows Crew reading `AGENTS.md` and IDE steering.
- Subagents: `spawn run [--async] [--agent] [--crew] [--model]`, `spawn list`.
- Learning/memory: `learn add|list|remove` (categories `knowledge` default, `tool`, `preference`; `--negative`; `--repo-scope`), `memory create-store|forget|dream|list|search|show|stats|audit|export|migrate|backup|backups|restore|carve|retired|import`.
- Backup: `snapshot [dir] [--keep N] [--list]`, `restore <tar.gz> [--mode] [--components] [--dry-run] [--list-components]`.
- Config: `config get|set|unset|edit [--local]`, `config defaults [--adopt|--keep]`, `config pending [apply|discard <file> <signature>]` (0.13.0+, Linux sandbox hosts).
- Agents/policy: `models [--json]` (0.13.0+), `agent validate [path] [--print-schema] [--allow-unknown-fields]` (0.13.0+, offline JSON-schema check of agent files; exit 1 on problem), `agent pin`, `policy show|validate|explain`, `trace show <id>`.
- Apps: `app install|list|enable|disable|update|info|uninstall|dev|import` (see 17e).
- Other: `remote-control status|off`, `tmp reclaim`, `artifact save --slug`, `knowledge stats|dedup`, `manifest`, `eval`, `computer apps|call`, `pod provision|up|ls|status|token|url|logs|down|prune|api`, `cloud launch|list|status|connect|tunnel|login|logout|stop|start|destroy|iam-policy|iam-boundary|doctor`, `security events|audit|verify`, `file-delivery approve`, `sandbox status|install-profile|remove-profile`, `telemetry disable`.
- `kirocrew computer apps` is labelled "(macOS only)" in the CLI reference but the Computer Use page says macOS and Windows. [UNCERTAIN]
- `kirocrew update` is described as "git pull + rebuild + pip install -e . + execv restart" (source install behavior) while installation.md says wheel/cli.sh installs update into a fresh signature-verified tree. Both can be true per install type. [UNCERTAIN, low]

## 3. Configuration [DOCS configuration.md]
- Files: `~/.kiro/crew/config.json` and `config.local.json` (local overrides, survive updates; `kirocrew config set --local`). Both plain JSON; omitted keys use shipped defaults. The Gateway watches both; most changes apply without restart; some fields carry "Changes need a restart".
- Settings panel sections: Overview, Import / Export, Agent Harness, Chat, Display, Voice, Notifications, Secrets, Shortcuts, Skills, Messaging Channels, Browser, Computer Use, Remote Crew, Security, Developer, Advanced, About (plus Privacy per telemetry text). Agent configuration sits under **Customize** (named **Agent Capabilities** before 0.9).
- Key defaults [DOCS]: `agent.chat_turn_timeout_secs` 14400; `agent.subagent_timeout_secs` 10800; `agent.subagent_max_turns` 1000; `session.timeout_secs` 3600; `session.autocompact_pct` 70 (custom 5-90); `agent.sandbox` `"auto"`; `dashboard.default_memory_mode` `"persistent"`; `skills.max_triggered` 0; `telemetry.enabled` true; `instances.enabled` false; `agent.crew_mode_agent` `"kirocrew-conductor"`; `session.max_per_creator` 50; `agent.member_branch_prefix` `"crew/"`; `monitoring.max_runtime_secs` 604800.
- Telemetry: on by default in 0.13.0+; off via Settings -> Privacy, `kirocrew telemetry disable`, `KIROCREW_TELEMETRY=0`, or `DO_NOT_TRACK=1`. Traces: `telemetry.traces_enabled` (false) writes spans to `~/.kiro/crew/traces`.
- Feature Previews (Settings -> Developer -> Feature Previews; each off by default): Crewmates/Mates, Dynamic Dashboard, Chat on a crew, Webhooks, Decisions (Jev), Shared Crew, Secrets vault redesign, MCP sign-in by Kiro Crew, and more. [DOCS] Because Previews change, do not teach exact lists as stable.
- Kiro Memory Preview (Settings -> Agent Harness): lets Crew read memories saved by other Kiro clients, read-only. [DOCS] That is a cross-product bridge worth noting.

## 4. Security model [DOCS security.md]
Every tool call goes through (in order): owner lock -> denied commands -> governance ceiling (Policy intersect Profile, tightest wins) -> sensitive paths and sandbox masks -> tool approval -> input validation -> OS sandbox (Linux namespaces / macOS Seatbelt) -> output redaction. Security event log records every step.
Sandbox modes (`agent.sandbox`): `auto` (default; hides `.gnupg .gcloud .azure .docker`; leaves `.aws .ssh .kube` accessible), `strict` (hides those too, only `~/.ssh/known_hosts`), `off`. Fail-closed when sandbox cannot apply; override with `agent.sandbox=off` or `agent.sandbox_allow_unsandboxed_exec=true`. On Windows, read-only-folder and the OS sandbox features do not apply the same way ("Neither applies ... on Windows"). [DOCS; exact Windows sandbox story is [UNCERTAIN]]
Tool approval levels: Automatic (default), Interactive, Trust this command, Trust this tool, Autopilot. Denied commands and sensitive path blocks are never bypassed, even in Autopilot. Built-in deny examples: `rm -rf /`, `rm -rf ~`, `git push` to protected branches, `cat ~/.aws/credentials`, `curl 169.254.169.254`, `aws ec2 terminate-instances`, `cdk destroy`, `DROP TABLE`.
**Important default nuance**: the *global* default is "Automatic" (tools passing the gates run without a prompt), whereas the *bot* default is Trust and the *LTS* default is `normal` (asks for writes). The Crew docs do not say that a fresh install asks before every write. [DOCS; learner must not assume prompts]
Secrets vault: Settings -> Secrets; reference as `secret://NAME` in MCP env. Redaction of 15+ credential patterns on all outputs.
Governance files: `~/.kiro/crew/security_policy.json`, `~/.kiro/crew/profiles/`; `kirocrew policy show|validate|explain`. SSH agent forwarding by consent file `~/.kiro/crew/ssh_auth_sock_consent.json` = `{"enabled": true}`.
Audit CLI: `kirocrew security events|audit|verify`. `audit.log` bash trail (installation.md) and the HMAC signing key `sel_hmac.key`.
`mcp.honour_auto_approve` (default true): owner-written `autoApprove` lists in MCP/agent files skip Crew's gate and hooks, so a tool in an `autoApprove` list is trusted. [DOCS]
Subject to change: the doc points to the KiroCrew GitHub repo for implementation detail (`docs/system-specs/modules/`).

## 5. Troubleshooting (condensed) [DOCS troubleshooting.md]
Start with `kirocrew doctor`; `kirocrew -v doctor`; `kirocrew doctor --bundle` (redacted zip in `~/.kiro/crew/diagnostics/`); `kirocrew logs -f`.
| Symptom | Fix |
|---|---|
| `kirocrew: command not found` | put `~/.local/bin` (pipx) or `~/.kiro/crew-venv/bin` on PATH |
| `AcpTimeoutError` | kiro-cli missing / not logged in (`kiro-cli login`) / broken MCP (`kirocrew setup --agent-only --clean`) / first launch slow (60+ s) |
| Dashboard 403 | token expired or IP changed; `kirocrew token --ttl 2h` |
| Memory search empty | embedding model (~610 MB) still downloading; keyword fallback meanwhile |
| Memory not persisting | Incognito mode, writes switched off (`memory.writes_enabled: false` per this page; the Memory page names `memory.persistence_enabled`) [UNCERTAIN key name], consolidator triggers (30 msgs / 3 h idle), disk full |
| Cron didn't fire | Gateway was down, job paused, or `--no-crons` |
| Docker agent exec disabled | sandbox probe failed: permit userns via seccomp profile or `-e KIROCREW_ALLOW_UNSANDBOXED=1` |
| Ubuntu 23.10+ AppImage no exec | `kirocrew sandbox status`, `sudo kirocrew sandbox install-profile` |
| Task "Loop detected" | same error 3 times; fix acceptance criterion/dependency |
Also: Troubleshooting says Crew's kiro-cli agent file is `~/.kiro/agents/kirocrew.json` with `includeMcpJson: false`, i.e. Crew writes a file into the same global agents folder the Kiro CLI uses, while installation.md lists `agents/` under the Crew home for "generated kiro-cli agent configs". [UNCERTAIN where exactly; both paths appear in docs]. The page also says `kirocrew-core`/`kirocrew-cron` should not appear in interactive `kiro-cli` sessions.
Another oddity: "Autocompact too often -> `session.autocompact_pct: 95`" vs Configuration page saying the Custom option accepts 5 to 90. [UNCERTAIN] and `skills.lazy_load: true` / `session.pool_size` / `agent.max_subagents` appear only here. [UNCERTAIN: may be stale keys]

## 6. Surface availability
The whole page set is Crew-only. Two bridges to other Kiro surfaces: (a) Crew sessions inherit `.kiro/steering/*.md` (and, for cron `--project-path`, `AGENTS.md`); (b) Crew runs on top of `kiro-cli` and shares your Kiro account/credits; (c) "Kiro Memory" preview reads memories from other Kiro clients; (d) `~/.kiro/agents/` and `~/.kiro/prompts` are shared global folders. [DOCS]

## 7. Limits and gotchas
- A channel with an empty allowlist ignores everybody (Discord, Telegram, Webex, WeChat default deny).
- Anyone you admit to a channel can drive an agent with tool access on your machine; keep allowlists tiny.
- Tunnelling the dashboard to the internet is a risk; prefer private network (Tailscale) or SSH.
- Teams is the only channel needing inbound HTTPS.
- WeChat personal uses an unofficial API.

## 8. Misconceptions
1. "Slack app = Crew app": a Slack *channel* is a way to talk to the Gateway; a Crew *app* (17e) is an extension package. Different words, same site.
2. "Autopilot disables all safety": deny rules and sensitive paths still apply.
3. "Crew config lives in `.kiro/settings`": no, `~/.kiro/crew/config.json`.
4. "`-v` can go after the subcommand": docs say it is a global flag placed before.

## 9. Hands-on exercises
Ex 1 (read-only): `kirocrew --version`, `kirocrew doctor`. Expected: version string; doctor report. Check: exit code 0 (doctor failure is exit 10).
Ex 2: `kirocrew agent validate --print-schema` (0.13.0+, offline). Expected: a JSON Schema for agent spec files. Check: output parses as JSON and contains `tools`. This is a safe way for a learner to see Crew's real agent-file schema.
Ex 3: `kirocrew config get agent.sandbox` and `kirocrew policy explain commands "git push origin"`. Expected: `auto` and an explanation that pushes to protected branches are denied or require approval. Check: text output; do not `config set` anything.
Ex 4 (paper exercise, no accounts): given a table of channels, decide which need a public URL (Teams only), which default to deny-by-default (all allowlisted ones), and which are unofficial (WeChat). Checker compares to the table above.
