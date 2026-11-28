# _recheck-crew.md: open items from the Crew research (2026-11-27)

Scope: files 17-kiro-crew.md, 17a, 17b, 17c, 17d, 17e. Docs read 2026-11-27 from kiro.dev Markdown twins. Installed Crew on this machine: 0.12.2. Latest stable on GitHub: v0.13.1; rc v0.14.0-rc.5.

## A. [UNCERTAIN] items (29)
1. Version placeholders: docs use `0.1.0` in install/pin examples and `0.2.0` for LTS downloads while features cite 0.13.x. Treat the numbers as examples. (17a)
2. `kirocrew service install` is described only for systemd (Linux) and launchd (macOS); Windows service support is not mentioned on running-24-7.md, although Windows pods use Task Scheduler. (17a)
3. Prompt optimizer shortcut is "Ctrl+Shift+Enter (Linux)" in one place and "Windows and Linux" elsewhere. (17b)
4. Bot Heartbeat default: quickstart.md says the goal card's Heartbeat checkbox is selected by default; how-bots-work.md says Heartbeat is off by default. (17b)
5. Naming drift: Bots vs Crewmates vs Mates (Feature Preview in 0.10/0.11 docs, "Goals ... placeholder" in agents.md versus full Goals in bots docs). (17b)
6. Crew agent JSON in the docs (`name, description, model, prompt, tools`) is simpler than the Kiro CLI custom-agent schema; the real file on disk has `allowedTools, resources, includeMcpJson, hooks, permissions, mcpServers`. Use `kirocrew agent validate --print-schema` (0.13.0+) to see the schema. (17b, 17d)
7. Whether Crew loads `.kiro/skills/` (IDE/CLI skill folders). Docs name only `~/.kiro/crew/skills/` and app/skill imports. (17b)
8. Whether Crew honours steering front-matter `inclusion` modes (`always`/`fileMatch`/`manual`) identically to the IDE. Docs say the dashboard "shows each file's inclusion mode" and 0.13.0 has a Context breakdown tab, but give no keys. (17b)
9. Whether Task Runner can consume IDE spec folders (`.kiro/specs/<name>/requirements|design|tasks.md`). Docs say any markdown spec file; the composer can `@`-list `.kiro/specs/`. (17c)
10. Whether the bot Heartbeat and the `HEARTBEAT.md` heartbeat service are the same mechanism. (17c)
11. The workflow script API (sandboxed Python) is not documented on workflows.md. (17c)
12. Agent backends page: description and table list backends in different orders and the description omits MiMo/DeepSeek naming parity. Cosmetic. (17c)
13. Auto-approve (YOLO) duration: Slack page says 30 min; message-controls says 6 h default; Task Runner trust 6 h window and 24 h ceiling. (17d)
14. Discord session idle timeout: Discord page says default 30 min; Sessions and Configuration pages say 60 min (`session.timeout_secs` 3600). (17d)
15. Dashboard link/token durations: Slack `/kirocrew dashboard` default 1 h max 6 h vs running-24-7 "1 hour default, up to 20 hours" tokens. Probably different layers. (17d)
16. `kirocrew computer apps` is "macOS only" in the CLI reference but Computer Use page says macOS and Windows. (17d)
17. `kirocrew update` described as "git pull + rebuild + pip install -e . + execv" (source installs) while installation.md describes signed-tree switching for wheel installs. Per-install-type difference not stated in the CLI page. (17d)
18. Memory write switch name: Memory page and Configuration use `memory.persistence_enabled`; Troubleshooting says `memory.writes_enabled` / `memory.lesson_extraction_enabled`. (17d)
19. Troubleshooting references keys that appear nowhere else (`skills.lazy_load`, `session.pool_size`, `agent.max_subagents`) and suggests `session.autocompact_pct: 95` while Configuration says custom range is 5 to 90. Possibly stale. (17d)
20. Documented data-home layout (installation.md) lists `conversations/`, `crons.json`, `audit.log`; the 0.12.2 install on this machine has `sessions/` and no `crons.json`/`audit.log` yet. Current names unverified. (17a)
21. Sandbox on Windows: security.md says read-only-folder features do not apply on Windows and "fail-closed ... on Windows when Kiro CLI's internal sandbox is off", but does not spell out the Windows sandbox model. (17d)
22. Publishing path: publishing.md says submit a PR editing `src/kiro_crew/apps/app-registry.json` in the Crew repo; the KiroCrewApps repo README/CONTRIBUTING say the official catalog is `catalog/official-registry.json` there. (17e)
23. apps.md "agent-only app" JSON omits required manifest fields (`version`, `displayName`, `description`). Illustrative only. (17e)
24. Bonus prize: "evaluated ... from among the top 50 eligible Submissions that include a Kiro Crew app GitHub repo link". Not stated if "top 50" is by overall score or by arrival. (17e)
25. Bonus prize: how strictly a repo must be a real installable Crew app (valid `app.json`, App Store listing) is not defined by the rules. (17e)
26. Version skew: local Crew 0.12.2 vs docs for 0.13.0+ features (git-URL app install, `agent validate`, `models`, `agentReadOnlyDirs`). Unknown which features the learner's build has. (17a, 17e)
27. Billing: docs say Kiro CLI reports credits and Crew uses them, but do not state whether Crew needs a paid plan or how free-tier credits apply. (17a)
28. LTS page says the agent "cannot read or write `~/.aws` or `~/.ssh`" always; security.md says `auto` sandbox leaves `.aws`, `.ssh`, `.kube` accessible. Likely LTS-specific. (17a, 17d)
29. Kiro Powers in Crew: "listed only, none loaded yet" as of 0.13.0 docs; may change in 0.14. (17b)

## B. Places the shallow digest (.kiro/reference/kiro-docs-digest.md) was wrong or incomplete
Digest Crew paragraph (section on Crew) and the surface table row `| Crew | separate app | separate app | n/a | n/a |`.
1. Incomplete: no mention that Crew runs on top of Kiro CLI via ACP and requires a signed-in Kiro CLI/account (credits).
2. Incomplete: no versions. Added: stable v0.13.1 (2026-11-22), rc v0.14.0-rc.5; local desktop 0.12.2.
3. Incomplete: "Task Runner (give it a spec ...)" omits that the spec is free-form markdown, retry/replan caps (3/2/50), per-step git commits on branch `kirocrew/task/<id>`, independent reviewer session. See 17c.
4. Incomplete: bots (persistent agents with goals, workers, heartbeat) are the newest headline feature and are absent. See 17b.
5. Incomplete: Crew hooks are a separate system (`~/.kiro/crew/hooks.json`, events AgentSpawn/UserPromptSubmit/PreToolUse/PostToolUse/Stop), not IDE hooks. Digest does not warn.
6. Incomplete: Crew inherits `.kiro/steering/*.md` and writes `~/.kiro/agents/kirocrew*.json`; the "n/a" cells in the digest table hide this overlap.
7. Imprecise: "install via App Store or `kirocrew app dev`". `app dev` is live-reload for an already installed app; install is `kirocrew app install <path|git-url>` or REST `/api/apps/install`.
8. Imprecise: "App Kit (apps contribute agents, skills, MCP servers, cron, dashboard UI pages, backends)" is right but misses side-panel tabs, file menu items, session controls, Command Bar rows, and that only `permissions.api` is enforced.
9. Imprecise: "artifact deploy to your own AWS account" omits the reaper stack, 72 h default TTL, and that it costs real AWS money.
10. Imprecise: channels list omits Webex, WeCom, WeChat (personal, unofficial iLink), WhatsApp, iMessage, Feishu; and that Teams needs a public HTTPS endpoint.
11. Imprecise: "Best Kiro Crew App bonus needs a separate public GitHub repo for a Crew app, built during the submission period" is correct but omits: $1,000, one winner, judged by the Kiro team on value/usefulness and technical innovation/idea, "from among the top 50 eligible Submissions that include a Kiro Crew app GitHub repo link", and GitHub account must match the main submission. See 17e.
12. Imprecise: dashboard URL `http://localhost:5476` is right; the digest omits that every request needs a token.
13. Missing: Crew LTS (enterprise edition), multi-instance remote crews, snapshot/restore, memory model (six layers), knowledge library (Bedrock KB), security layers.

## C. Other notes
- Playwright MCP wrote four snapshot/console files into `d:\Projects_2\Kiro Hackathon\.playwright-mcp\` while reading the live Devpost pages. I deleted exactly those four files and the folder if empty.
- Kiro blog: no Crew-specific blog post was found through kiro.dev/blog (SPA returned no text via fetch). Changelog fetch had one Crew mention (kirocrew restart for model list). Not exhaustively searched.
- Devpost pages returned HTTP 403 to plain HTTP fetch; read through Playwright instead.
