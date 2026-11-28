# 17a. Kiro Crew: what it is, install, run 24/7, LTS, System and storage

Part of the Crew knowledge set: 17a (this file), 17b chat/bots/capabilities, 17c features, 17d interfaces/CLI/config/security/troubleshooting, 17e Crew apps and the Best Kiro Crew App bonus prize.
Sources fetched 2026-11-27 from the Markdown twins of kiro.dev/docs pages (listed per section). Labels: [DOCS] stated by the docs, [VERIFIED] checked by me (method given), [UNCERTAIN] conflicting, vague or version dependent.

## 1. Plain-language explanation

Kiro Crew is a separate product from the Kiro IDE and Kiro CLI. It is an open-source "personal AI agent" that runs on your own machine (or a remote machine you control), keeps running after you close a chat, remembers things between sessions, runs jobs on a schedule, and can be reached from a desktop app, a browser dashboard, a CLI, and chat apps such as Slack, Discord, and Telegram. [DOCS] https://kiro.dev/docs/crew.md

Think of the IDE as "an assistant inside an editor, while you sit there" and Crew as "a long-lived background worker you give goals to". Crew does not replace the model: it drives an LLM *through Kiro CLI* over the Agent Client Protocol (ACP). [DOCS] https://kiro.dev/docs/crew/installation.md

Core nouns:
- **Gateway**: the server process (default port 5476) that holds sessions, memory, schedules, tasks and connects to channels. Everything else (desktop app, dashboard, CLI, Slack) is a client of the Gateway. [DOCS]
- **Dashboard**: the web UI served by the Gateway at `http://localhost:5476`. [DOCS]
- **Desktop app**: packaged app that starts a bundled Gateway if none is running, and bundles a tested Kiro CLI copy. [DOCS] The docs do not name Electron; the Windows install on this machine contains LICENSE.electron.txt [VERIFIED, section 14].
- **Channels / interfaces**: Slack, Discord, Telegram, Teams, Webex, WeCom, WeChat (Weixin) (plus WhatsApp and Feishu/Lark via optional extras). [DOCS]

Product claims on the quick-start page: persistent, self-learning, self-evolving; "Runs where you choose"; "One Gateway, many ways to work". [DOCS] https://kiro.dev/docs/crew.md

## 2. Versions and release facts

- The docs reference these Crew versions in prose: 0.7 (faster Windows cold start), 0.12.1 (transcript pruning; memory ceiling semantic change), 0.13.0 (Settings -> About holds release notes; System "Memory by part"), 0.13.1 ("Remind me tomorrow"/"Skip this version" stops an unattended build). Pinned install examples use `0.1.0`. LTS download links use `0.2.0`. [DOCS] installation.md, system.md, lts.md
- The newest actual release numbers are in section 13 (GitHub check). Local install is in section 14.
- Docs mix example versions (0.1.0) with feature-introduction versions (0.13.x). Treat `0.1.0` as a placeholder example. [UNCERTAIN] -> logged in _recheck-crew.md

## 3. Install paths (exact)

Source: https://kiro.dev/docs/crew/installation.md and https://kiro.dev/docs/crew.md [DOCS]

Prerequisites table:
| Requirement | Needed for | Notes |
|---|---|---|
| Python 3.12+ | backend runtime | 3.12 is the floor. One-line installer provisions pinned CPython 3.12 |
| Node.js 22+ | building dashboard from source only | 24 LTS recommended; not needed for wheel, desktop, Docker |
| Kiro CLI | talking to the LLM | included with desktop app; install on Gateway host for wheel/source/Docker |

Four installers:
1. **Desktop app**: download from https://kiro.dev/downloads. macOS signed `.dmg`, Windows signed `.exe` installer, Linux `.deb`/`.rpm`/`.AppImage` (x86_64 and ARM64). Linux desktop needs glibc 2.34+ (not Ubuntu 20.04, Debian 11, Amazon Linux 2). Auto-updates on stable channel. Can connect to a remote Gateway over an SSH tunnel. `make desktop` builds it yourself. [DOCS]
2. **One-line wheel**: `curl -fsSL https://download.crew.kiro.dev/cli.sh | sh`. Options: `-s -- --channel insider|nightly|lts`, `-s -- --version 0.1.0`, `--system-python`, `--managed-python`. Verifies SHA-256, uses `pipx` if present, else managed venv `~/.kiro/crew-venv` (override `KIROCREW_VENV`), records channel in `~/.kiro/crew/channel`, pinned CPython in `~/.kiro/crew-python`. Channels: `stable`, `insider`, `nightly`; `KIROCREW_CHANNEL` sets default. [DOCS]
3. **From source**: `git clone https://github.com/kirodotdev/KiroCrew`, `cd KiroCrew`, `make build`, `source .venv/bin/activate`. `make build` builds the frontend (npm/Vite -> `website/dist` -> `src/kiro_crew/static/dist`) and installs backend into `.venv`; installs `kirocrew` and `kirocrew-browse`. [DOCS]
4. **Docker**: `docker run -d --name kirocrew -p 127.0.0.1:5476:5476 -v kirocrew-home:/home/kirocrew ghcr.io/kirodotdev/kirocrew:stable`, then `docker exec -it kirocrew kiro-cli login` and `docker exec kirocrew kirocrew token --ttl 2h`. [DOCS]

Windows native source install (docs): `py -3.12 -m venv .venv`, `.venv\Scripts\activate`, `pip install -e . tzdata`, `python -m kiro_crew gateway`. Windows: Computer Use via UI Automation; isolated pods via Task Scheduler; `pod api` unavailable on Windows. [DOCS]

Post-install for CLI paths:
```
kirocrew setup     # interactive wizard: data dir, agent, credentials
kirocrew doctor    # verify (kiro-cli binary, auth, Ollama/embeddings, Slack tokens, config validity, MCP servers)
kirocrew gateway   # start server -> http://localhost:5476
```
Desktop app does these automatically. First launch guides you through installing kiro-cli and sign-in. [DOCS]

Kiro CLI selection order: absolute `KIROCREW_KIRO_BIN` override, else desktop's bundled copy, then system and PATH installs. If Kiro CLI lacks the `acp` command, setup stops at "Kiro CLI update needed" and the **Update Kiro CLI** button runs `kiro-cli update`. [DOCS]

Embedding model: ~610 MB downloaded in the background on first start, stored under `~/.kiro/crew/models`; until then memory search falls back to keyword matching. `KIROCREW_EMBED_MODEL_URL` for mirrors. [DOCS]

Warning: do NOT `pip install "kirocrew[<extra>]"`; that installs a different PyPI package named kirocrew. Use the table's explicit pip commands. [DOCS] Extras: `voice-aws`, `voice`, `otlp`, `perf`, `teams`, `whatsapp`, `feishu`, `bedrock`. [DOCS]

Updating: `kirocrew update` for source checkouts; managed installs show updates in Settings -> About; desktop update applies on quit. `kirocrew config defaults [--adopt|--keep]` lists stored values still holding superseded defaults. [DOCS]

## 4. Data home (exact layout)

Everything lives under `~/.kiro/crew/` (override `KIROCREW_HOME`). Quoted layout [DOCS installation.md]:
```
~/.kiro/crew/
  config.json        user configuration
  .env               Slack tokens, owner ID, other credentials
  workspace/memory/  preferences.md, projects.md, history/
  workspace/lessons.jsonl   learned corrections
  workspace/knowledge/      ingested documents (FTS5 + vectors)
  conversations/     JSONL session logs
  crons.json         scheduled jobs
  audit.log          bash command audit trail
  agents/            generated kiro-cli agent configs
```
Other paths named elsewhere: `memory.db`, `memory.db-wal`, `memory.db-shm`, `memory_index.db`, `tasks/`, `skills/`, `.local_secret`, `sel_hmac.key`, `models/`, `channel`. [DOCS running-24-7.md]
Env vars: `KIROCREW_HOME` (default `~/.kiro/crew`), `KIROCREW_PORT` (5476), `KIROCREW_EMBED_MODEL_URL`. Validated at CLI entry, not config keys. `--port` overrides per invocation. [DOCS]

Gotcha: Crew's home is inside `~/.kiro/`, the same parent as the IDE/CLI global config. It is a different subfolder (`crew/`), so Crew state is not the IDE's `~/.kiro/settings` etc. Never edit it as a curriculum exercise. [DOCS inference, [VERIFIED] on this machine, see section 10]

## 5. Running 24/7 (five patterns)

Source: https://kiro.dev/docs/crew/running-24-7.md [DOCS]
1. **Local service**: `kirocrew service install|status|uninstall`, `kirocrew status`, `kirocrew logs -f`, `kirocrew restart`, `kirocrew stop`. systemd on Linux, launchd on macOS. Gateway runs as your user, not root; sudo only for `tee` of unit file and `systemctl`. `--port N` selects among several gateways. The docs list service installs only for systemd and launchd; Windows service support is not described on this page. [UNCERTAIN] -> recheck
   Alternative: tmux (survives SSH disconnect, no auto-restart).
2. **Docker**: multi-arch image `ghcr.io/kirodotdev/kirocrew`, tags `stable`/`latest`, `insider`, `nightly`, exact versions (immutable). SLSA provenance: `gh attestation verify oci://ghcr.io/kirodotdev/kirocrew:stable --repo kirodotdev/KiroCrew`. Credentials env vars: `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN`, `KIROCREW_OWNER_ID`, `DISCORD_BOT_TOKEN`, `KIROCREW_PORT`, `KIROCREW_BIND`, `KIROCREW_ALLOW_UNSANDBOXED`. Entrypoint moves env credentials into `.env` (mode 600). If the inner Linux user-namespace sandbox cannot work, agent command execution stays disabled (fail closed) until `KIROCREW_ALLOW_UNSANDBOXED=1`. All state in `/home/kirocrew` volume; no in-container auto-update.
3. **Kiro Cloud (your own AWS account)**: `kirocrew cloud doctor|launch|connect|login|stop|destroy|list|status|iam-policy|iam-boundary`. Provisions EC2 in your account; dashboard reached via SSM Session Manager tunnel to `localhost:5599` (`--local-port`). No inbound port or SSH key. Credentials resolved by `aws` CLI, never stored by Crew. Cost: EC2 billing in your AWS account (real money) so not a learner exercise.
4. **Remote host**: Linux, ~10 GB RAM minimum (16 GB comfortable), Node 20+ for `slack-mcp`. Access via `ssh -L 5476:localhost:5476 user@host`. Sync state with `scripts/sync-to-remote.sh user@host [--dry-run]` (include WAL files; never sync `.env`, `.local_secret`, `sel_hmac.key`).
5. **Mobile access**: expose port 5476 via named HTTPS tunnel (Cloudflare Tunnel, ngrok, Tailscale Funnel), set `dashboard.url` in `config.json`, run `/kirocrew dashboard [6h]` in Slack to get a presigned link. Dashboard token default 1 h, up to 20 h; presigned link click window 5 min. Warning: tunnel exposes dashboard to internet.

Health: `kirocrew doctor`.

## 6. Kiro Crew LTS (enterprise edition)

Source: https://kiro.dev/docs/crew/lts.md [DOCS]
- For organizations using Kiro Enterprise Management. Installs beside regular Crew; updates only from `lts` channel; Feature Previews, Debug tools and Remote Control off; no switch between LTS and regular.
- Needs Kiro profile in us-east-1 or eu-central-1 with Enterprise Management on, and Kiro CLI 3.1.0+ signed in via org SSO.
- Install: downloads at `download.crew.kiro.dev/desktop/lts/0.2.0/...` (dmg, arm64 dmg, x86_64 AppImage, Setup.exe) or `curl -fsSL https://download.crew.kiro.dev/cli.sh | sh -s -- --channel lts`.
- Sign-in: no dialog of its own; run `kiro-cli login`.
- Org rule capabilities: every-client `model_use`, `shell`, `fs_read`, `fs_write`, `mcp`; Crew-specific `messaging_channel`, `messaging`, `permission_mode`, `cron`, `network_egress`, `browser_use`, `tailnet_origin`, `theme_install`; setting `crew_sandbox_min_level`. Agent can never read/write `~/.aws` or `~/.ssh`.
- Irrelevant to a hackathon learner unless they work at such an org. Mention only as "exists".

## 7. System and storage screens

Source: https://kiro.dev/docs/crew/system.md [DOCS]
- **Tasks** view: active sessions, subagents, scheduled work, Task Runner steps, workflow calls. Queued background work is in a durable queue and survives a Gateway restart.
- **Services** tab: component health and capacity; the subagent limit is lowered by memory/CPU headroom. The `resource_status` tool exposes the same to the agent.
- Resource limits: `resource_limits` block in `config.json`: `max_total_memory_mb`, `max_total_processes`, `max_memory_mb`, `max_address_space_mb`, `scope_memory_high_pct` (default 90), `max_open_files` (default 1024), `max_processes`, `max_cpu_seconds`, `cpu_weight` (1-10000), `max_cpu_percent`. Out-of-range values are logged and ignored. Some enforcement is Linux only.
- **Crew log**: redacted event trail per chat (Status, Usage, Timeline, Tools, Approvals). `KIROCREW_CREW_LOG=0` disables recording process-wide.
- **Usage**: Settings -> Overview -> Usage card. Kiro CLI reports credits but no token counts, so tokens are estimates (output approx reply length / 4). Credit forecast in the Kiro Account modal (top-bar credits readout). Subagent runs show `credits · elapsed`.
- **Storage**: transcript/attachment/per-session disk use; trash and restore; empty trash frees bytes. Cron runs keep at most 20 newest transcripts and none older than 7 days (since 0.12.1).

## 8. Surface availability

| Surface | Crew relation |
|---|---|
| Kiro IDE | Separate product. Crew drives Kiro CLI, not the IDE. [DOCS] |
| Kiro CLI | Required as the LLM runtime for Crew (ACP). `kiro-cli` is different from `kirocrew` (Crew's own CLI). [DOCS] |
| Kiro Web / Mobile | Separate products (llms.txt lists web and mobile iOS). Crew's "mobile access" is a browser tunnel to the dashboard, not the Kiro iOS app. [DOCS] |
| Crew | Desktop app, dashboard, `kirocrew` CLI, channels. |

## 9. Limits, gotchas, misconceptions

- Misconception: "Crew is a feature of the IDE." No: separate download, separate repo (kirodotdev/KiroCrew), separate data home.
- Misconception: "pip install kirocrew works." It installs the wrong package.
- Gotcha: dashboard login links expire within minutes; mint with `kirocrew token --ttl 2h` and open immediately.
- Gotcha: Crew needs a signed-in Kiro CLI (a Kiro account) and uses Kiro credits. Crew itself is open source; the LLM usage is billed through the Kiro account. [DOCS: "Kiro CLI reports credits"; billing details beyond that [UNCERTAIN]]
- Gotcha: the ~610 MB embedding download on first start.
- Gotcha: ports: 5476 gateway, 5599 cloud tunnel local port.

## 10. Local state check (read-only) [VERIFIED]

Method: read-only listing of `%USERPROFILE%\.kiro` and `%USERPROFILE%\.kiro\crew` and checks for a `kirocrew` command and Crew installation folders. Results are in section 14.

## 11. Hands-on exercises

Ex 1 (no install, verifiable by reading): "Map the data home". Read installation.md's data-home block; write which file holds scheduled jobs (`crons.json`), which holds learned corrections (`workspace/lessons.jsonl`), which is the audit trail of bash commands (`audit.log`). Verification: automated checker compares the three answers.
Ex 2 (needs Crew installed): run `kirocrew doctor`. Expected: a report line for the kiro-cli binary and auth, embeddings, config validity, MCP servers. Success: exit code 0 and learner can state which check failed (if any).
Ex 3: run `kirocrew gateway`, open http://localhost:5476. Expected: dashboard loads (or login/sign-in prompt). Verify: `kirocrew status` reports a gateway answering on the port.
Ex 4 (read-only, safe): open Settings -> Overview -> Usage in the dashboard and note estimated tokens vs credits. Expected: tokens labelled "Estimated".

## 12. Sources
https://kiro.dev/docs/crew.md ; /installation.md ; /lts.md ; /running-24-7.md ; /system.md ; /features.md

## 13. Release facts [VERIFIED 2026-11-27 via GitHub API https://api.github.com/repos/kirodotdev/KiroCrew/releases]
- Repo https://github.com/kirodotdev/KiroCrew: Apache-2.0, default branch `main`, about 5,100 stars, description "A persistent workspace for development work that self-improves and continues beyond one session." Repo root contains `AGENTS.md`, `CLAUDE.md`, a `.kiro/` folder with `settings` and `specs`, `skills/`, `packages/`, `docs/`, `Makefile`. (So the Crew team uses Kiro specs on Crew itself.)
- Latest stable release tags: **v0.13.1 (2026-11-22)**, v0.13.0 (2026-11-19), v0.12.2 (2026-11-12). Pre-release: **v0.14.0-rc.5 (2026-11-26)**.
- The docs text mixes features introduced across 0.8 to 0.13.x; many say "in Kiro Crew 0.13.0 or later". A learner on 0.12.x will not see them.
- The Kiro changelog (https://kiro.dev/changelog/, Nov 23, 2026 entry) mentions that users "run `kirocrew restart` for Crew" to load the latest model list, which confirms Crew is on the same model rollout as other Kiro clients. [DOCS]
- Kiro overall surfaces per https://kiro.dev/llms.txt header: IDE, CLI, web, mobile (iOS), Kiro Crew, any ACP-compatible editor. The changelog (Nov 24, 2026) says the "Kiro Enterprise" iOS app is on the App Store (organization accounts, iOS 26+). So a Kiro mobile surface exists but it is not Crew's "mobile access". [DOCS]

## 14. Local machine check (read-only) [VERIFIED 2026-11-27]
Method: `Get-ChildItem`/`Test-Path`/`Get-Command` only, plus reading the *key names* (not secret values) of two agent JSON files. Nothing was written, started or installed.
- A Kiro Crew desktop app IS installed at `C:\Program Files\KiroCrew\KiroCrew.exe`, file/product version **0.12.2**; it ships `LICENSE.electron.txt` and `ffmpeg.dll`, so the desktop shell is Electron-based (resolving the open point in section 1: docs do not name Electron but the install does). An updater folder `%LOCALAPPDATA%\kirocrew-desktop-updater` exists.
- `kirocrew` and `kiro-cli` are NOT on PATH (desktop-only install; the CLI is bundled inside the app per docs). `pipx` is not installed; `docker` is. Port 5476 had no listener at check time (Gateway not running).
- `~/.kiro/crew/` exists and matches the docs layout in part: `config.json`, `config.local.json.lock`, `memory.db` (+ `-wal`, `-shm`), `memory_index.db`, `workspace/`, `skills/`, `tasks/`, `apps/`, `app-sources/`, `artifacts/`, `models/`, `browser-harness/`, `crew-log/`, `cron-history/`, `members/`, `memory_stores/`, `sessions/`, `trust/`, `kas/`, `bg-runtime/`, `gateway.log`, `security_events.jsonl`, `telemetry_salt`, `token_signing.key`, `.local_secret`. Differences from the documented layout: there is a `sessions/` folder (docs say `conversations/`), and no `crons.json` or `audit.log` yet (no cron job created; audit file name not seen). [UNCERTAIN] which name is current; docs' layout block may be outdated.
- `~/.kiro/agents/` contains Crew-generated files: `kirocrew.json`, `kirocrew-lite.json`, `kirocrew-conductor.json`, `kirocrew-worker.json`, `kirocrew-heartbeat.json`, `kirocrew-knowledge.json`, `kirocrew-research.json`, `kirocrew-team-lead.json`, `kirocrew-guest.json`, `kirocrew-dashboard-author.json`, `kirocrew-dashboard-manager.json`, `kirocrew-ledger-conductor.json`, `kirocrew-pipeline-conductor.json`, `kirocrew-security-conductor.json`, plus lock files. So Crew DOES write into the shared global agents folder, resolving the troubleshooting.md vs installation.md conflict in favor of troubleshooting.md. Key names in `kirocrew.json`: `name, description, model, tools, allowedTools, resources, includeMcpJson, hooks, prompt, mcpServers, permissions`; in `kirocrew-lite.json`: `name, model, tools, mcpServers, prompt, includeMcpJson` with `tools` empty and `includeMcpJson` false (matches the docs: tools-disabled optimizer agent). `kirocrew.json`'s `mcpServers` keys include `kirocrew-cron`, `kirocrew-core` (as documented) and also `kirocrew-guide`, `kirocrew-mate`, which the docs do not list in the built-in servers table, plus servers copied from the user's own config. [VERIFIED; docs gap]
- Other Crew-adjacent folders seen directly under `~/.kiro/`: `mates/`, `crew/`, `crew-auth-staging/`, `tasks/`, `memories/`, `workspace-roots/`, `session-index/` etc. These belong to Crew/Kiro desktop and must not be edited by learners.
- Because the installed Crew is 0.12.2, 0.13.0-only docs features (git-URL app install, `kirocrew agent validate`, `kirocrew models`, `agentReadOnlyDirs`, conductor mode without a preview switch) may be missing locally. [UNCERTAIN until tested on the learner's machine]

## 15. Sources
https://kiro.dev/docs/crew.md ; /installation.md ; /lts.md ; /running-24-7.md ; /system.md ; /features.md ; https://kiro.dev/llms.txt ; https://kiro.dev/changelog/ ; https://github.com/kirodotdev/KiroCrew (API: repo, releases, contents).

