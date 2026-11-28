# 17. Kiro Crew: index and one-page summary

Research date 2026-11-27. All Crew docs pages in https://kiro.dev/llms.txt (54 pages under /docs/crew) were read in full from their Markdown twins. GitHub repos kirodotdev/KiroCrew, kirodotdev/KiroCrewApps and KiroCrewCaptain/kirocrew-app-template were read through the GitHub API. The hackathon rules were read from the local copy and from the live Devpost pages (via Playwright, because plain HTTP returned 403).

Split files (each has the full detail, source URLs, exercises):
| File | Covers |
|---|---|
| 17a-crew-install-run-system.md | what Crew is, versions, install paths, data home, run 24/7, LTS, System and storage screens, release facts, local machine check |
| 17b-crew-chat-bots-capabilities.md | chat and sessions, composer keys, memory modes, prompt optimizer, voice, widgets, bots, agents, templates, skills, steering, hooks, MCP, prompts |
| 17c-crew-features.md | subagents, scheduling (cron, heartbeat, webhooks), Task Runner, workflows and conductor, memory (six layers), knowledge, snapshot, browser, computer use, backends, artifact deploy, multi-instance |
| 17d-crew-interfaces-cli-config-security.md | channels (Slack, Telegram, Discord, Teams, Webex, WeCom, WeChat, etc.), full `kirocrew` CLI, configuration, security model, troubleshooting |
| 17e-crew-apps-and-bonus-prize.md | Crew apps (App Kit), `app.json`, SDK, publishing, KiroCrewApps catalog, AWS Control, and the Best Kiro Crew App bonus rules |
| _recheck-crew.md | 29 [UNCERTAIN] items and the list of digest errors/gaps |

## Ten facts a learner needs first
1. Crew is a separate, open-source (Apache-2.0) product from the IDE and Kiro CLI. It drives Kiro CLI over ACP and uses your Kiro credits. [DOCS, VERIFIED licence on GitHub]
2. One Gateway process (default port 5476) holds sessions, memory, schedules and tasks. Desktop app, dashboard, `kirocrew` CLI and chat apps are clients of it. [DOCS]
3. State lives in `~/.kiro/crew/` (override `KIROCREW_HOME`). Crew also writes `~/.kiro/agents/kirocrew*.json`. [DOCS, VERIFIED on disk]
4. Stable release v0.13.1 (2026-11-22); rc v0.14.0-rc.5; the installed desktop build here is 0.12.2. Many docs features are "0.13.0 or later". [VERIFIED]
5. Crew hooks, skills, agents, MCP and steering are Crew's own config surfaces (`hooks.json`, `~/.kiro/crew/skills/`, `.kiro/steering/*.md` is shared). [DOCS]
6. Memory is automatic (six layers, lessons override defaults); Knowledge is manual (files, folders, URLs, Bedrock KB). [DOCS]
7. Unattended features (bots, heartbeat, cron, Task Runner) spend credits and can act on files; the default approval mode is Automatic, bots start in Trust. [DOCS]
8. A Crew app is a git repo with `app.json` (required: `name`, `version`, `displayName`, `description`). Only `permissions.api` is enforced. [DOCS]
9. Best Kiro Crew App: $1,000, one winner, needs a separate public GitHub repo for a Crew app created in the submission period, same GitHub account as the main submission, plus a write-up. Judged on value/usefulness and technical innovation. [DOCS from local rules and live Devpost]
10. Skeleton Crew (the category) and Crew (the product) are different things that share a word. [DOCS]

## Surface availability summary
Crew: desktop app (macOS, Windows, Linux), browser dashboard, `kirocrew` CLI, channels. IDE, CLI, Web and iOS Mobile are other Kiro surfaces; Crew's "mobile access" is a tunnelled browser dashboard. Crew reads `.kiro/steering/*.md` from the workspace; Kiro Powers are only listed in Crew (not loaded) as of 0.13.0 docs. [DOCS]

## Source URLs
https://kiro.dev/docs/crew.md and every page listed in the 17a to 17e headers; https://kiro.dev/llms.txt; https://kiro.dev/changelog/; https://github.com/kirodotdev/KiroCrew; https://github.com/kirodotdev/KiroCrewApps; https://github.com/KiroCrewCaptain/kirocrew-app-template; https://kiroween.devpost.com/ and /rules.
