# 17c. Kiro Crew features: subagents, scheduling, Task Runner, workflows, memory, knowledge, snapshot, browser, computer use, backends, artifact deploy, multi-instance

Sources (read in full 2026-11-27): https://kiro.dev/docs/crew/features.md and /features/{subagents,cron,task-runner,workflows,memory,knowledge,snapshot,browser,computer-use,agent-backends,artifact-deploy,multi-instance}.md
Labels: [DOCS] / [VERIFIED] / [UNCERTAIN].

## 1. Subagents [DOCS subagents.md]
Plain language: short-lived background agents you spawn (by asking in chat) to work in parallel while you keep chatting. Results are injected back into your conversation as they finish.
- CLI: `kirocrew spawn run "check my open CRs"` (blocking), `kirocrew spawn run --async "..."`, `kirocrew spawn list`.
- Activity panel shows task, elapsed time, status (running/done/failed/stalled), Stop, Stop-all, Retry.
- Isolation: own session with full memory injection but does NOT see your current conversation's in-progress work.
- Limits: concurrency auto-sized from host memory/CPU (see `resource_status`); each subagent up to 3 hours and 1000 tool calls; results retained about 1 hour after delivery. Under memory pressure a spawn is refused (back-pressure).
- Durable queue: accepted work survives Gateway restart.
- Delegation gate: `spawn_run` refuses single-task delegation unless justified by `parent_parallel`, `bulk_data`, `fresh_context`, `specialist`, or `user_requested` (or a different agent/model/Crew). `auto` is not a different-model justification.
- Approval: inherits the session's approval mode; headless channels deny by default when approval is needed.
- vs others: subagents (parallel research) / cron (recurring) / Task Runner (autonomous multi-step with checkpoints) / workflows (monitor loops, structured orchestration).
- Compare: Kiro CLI/IDE subagents are a different feature (see their knowledge files); Crew's are spawned through the `kirocrew-core` MCP server. [DOCS]

## 2. Scheduling: cron, heartbeats, webhooks, autonudge [DOCS cron.md]
Cron job = natural-language prompt + schedule; runs in its own session; result goes to Slack DM and/or dashboard notifications.
Create: dashboard **Schedule** panel -> Add; or ask in chat; or CLI:
```
kirocrew cron add "briefing" "give me a morning status report" --cron "0 9 * * 1-5"
kirocrew cron add "poll-status" "check the pipeline endpoint" --every 300
kirocrew cron add "reminder" "call the vet" --at "tomorrow 9am"
kirocrew cron add "disk" "" --every 600 --command "df -h /" --timeout 30 --no-persistent-session --minimal-context
```
Rules: `--script`, `--command`, `--agent` cannot be combined; one schedule per job (`--every`, `--cron`, `--at`); script file must already live under `~/.kiro/crew/crons/`. Manage: `kirocrew cron list|pause|resume|trigger|remove|remove-all`, `cron update` (0.13.0+), `--managed-by KEY` for tool-owned jobs.
Options: `--timeout-secs` (default 1800 s, up to 24 h), `--agent`, `--persistent-session` (default), `--silent`, `--strict-schedule` (no jitter), `--auto-pause-after <n>`, `--timezone` (IANA; default global config then UTC), `--skip-dates`.
Storage: `~/.kiro/crew/crons.json`; loaded at Gateway start. Missed runs while Gateway down are NOT replayed. `kirocrew gateway --no-crons` skips the scheduler. Command crons are validated (no command substitution, loops, brace expansion).
Safety: cron runs never get per-run auto-approve trust; hook deny-lists, sensitive paths, governance still apply.
**Heartbeats** (feature in cron page): reactive monitoring. Tasks in `~/.kiro/crew/workspace/HEARTBEAT.md`, read every 60 s, run in parallel; success clears the task, failure retries next tick. Delivery marker example `<!-- deliver:C0123CHANNEL -->` routes to a Slack channel. Do not confuse with the *bot* Heartbeat (hourly default, in how-bots-work.md). Two different things with the same name. [UNCERTAIN whether they share an implementation; docs do not say]
**Webhooks** (Feature Preview; Settings -> Developer -> Feature Previews): `POST /api/hooks/agent` with `Authorization: Bearer <token>` (tokens start `kc_whk_`; up to 20; shown once) and JSON `{"message": "..."}`; up to 6 concurrent sessions; 10-minute default timeout, up to `timeoutSeconds` about 1 h; optional HMAC signing.
**Autonudge**: in-session self-check loop on idle timer; stop with new message or `autonudge_stop`.
Cost: schedules use credits whenever they call a model.

## 3. Task Runner [DOCS task-runner.md]
Plain language: give it a markdown spec; it breaks it into steps, runs each in a fresh session, tests, commits, has a separate reviewer session read `git diff`, retries or re-plans. Designed for 10+ hours unattended.
Loop: `Spec -> LLM decomposes -> Tasks -> Execute -> Test -> Self-review -> Commit or retry`.
Run: dashboard **Projects** panel -> Compose -> optional **Refine into Spec** -> **Run**; or CLI:
```
kirocrew run TASK.md              # auto-resume from checkpoint
kirocrew run TASK.md --fresh
kirocrew run TASK.md --timeout 3600
kirocrew run TASK.md --no-test
kirocrew run cancel <task_id>
```
Spec format: any markdown; example uses `# Title`, `## Goal`, `## Requirements`, `## Acceptance criteria`. Steps may carry `force_approval: true`, which blocks even in YOLO mode.
Constants table (all [DOCS]): `MAX_RETRIES` 3, `MAX_RECOVERIES` 2, `MAX_REPLAN` 2, `MAX_TOTAL_TASKS` 50, `_MAX_PARALLEL_TASKS` 3, `_MAX_CONCURRENT_TASKS` 3, `CONTEXT_COMPACT_PCT` 80.0, `TEST_TIMEOUT` 5400 s, `STALL_TIMEOUT` 3600 s (warn), `STALL_CANCEL_TIMEOUT` 7200 s (reset session), progress file `TASK_PROGRESS.md` next to the spec.
Git: own branch `kirocrew/task/<id>`; existing repo -> `git worktree add`; none -> `git init`; per step `git add -A && git commit`; on review failure `git reset --hard HEAD~1` (inside the task's own worktree) then retry.
State: `~/.kiro/crew/tasks/runs.json`, `tasks/tasks.db`. Crash recovery: git-coordinated runs resume automatically; others reopen Paused. Pause/resume/cancel via dashboard, Slack `run pause <task_id>`, REST `POST /api/taskrunner/{task_id}/pause`.
`auto_approve` toggle per run: TTL bounded (6 h dashboard window, 24 h hard ceiling), never leaks to cron/MCP-launched runs.
Note for a learner: the spec format of Task Runner is *free-form markdown*, not the Kiro IDE spec trio (`requirements.md`/`design.md`/`tasks.md`). Crew docs do not say Task Runner reads `.kiro/specs/`. The composer does list `.kiro/specs/` folders for `@` attach (0.13.0). [DOCS; whether Task Runner can consume IDE spec files is [UNCERTAIN]]

## 4. Workflows and conductor [DOCS workflows.md; sessions.md]
Workflow = authored Python script that orchestrates agents: **fan-out**, **pipeline**, **judge-and-verify**. The agent usually writes the script from a plain-English request. `/workflow <name>` invokes a saved definition; versioned global library (Agent Capabilities / Customize -> Workflows). `session_send` delivers a message into another session. Built-in **conductor** decomposes a goal, starts a session per item, checks acceptance criteria, decides next round; runs on a monitoring loop surviving tab close. Monitor tools: `monitor_start`, `monitor_watch` (PR watches: GitHub needs `gh`; GitLab `glab`; Azure DevOps `az`; Bitbucket Cloud), `monitor_stop`, `monitor_inspect`. `monitoring.max_runtime_secs` default 7 days (max 30). The **Workflows app** ships disabled: `kirocrew app enable workflows` -> sidebar `/workflows`.
The workflow script's sandboxed API is not documented on this page. [UNCERTAIN] -> recheck.

## 5. Memory [DOCS memory.md]
Six layers, injected into a ~55K-token context budget:
| Layer | Source | Cap | Lifecycle |
|---|---|---|---|
| Preferences | `workspace/memory/preferences.md` | 4,250 chars | replaced wholesale by consolidator every 30 messages |
| Projects | `workspace/memory/projects.md` | 6,400 | same |
| Recent history | `workspace/memory/history/*.md` | 26,600 | updated on 3 h idle; tiered decay (0-13 d full; 14-60 d first entry+count; 61-180 d date+count; 181-364 not loaded; 365+ deleted) |
| Semantic memory | SQLite `semantic_memory` (+ optional FAISS) | 12,000 | key prefixes `pref.*`, `project.*`, `user.*`; LLM writes need confidence >= 0.8; user-explicit always wins; retrieval `0.6 x vector + 0.4 x keyword` |
| Episodic memory | SQLite `episodic_memories` | 3,000 chars, top-8 | 10-2,000 chars per entry; dedup cosine > 0.88; max 10,000 entries; score `cosine x (0.7+0.3 x importance) x exp(-0.03 x days)`; MMR lambda 0.6 |
| Lessons | `lesson.<md5>` semantic entries (confidence 1.0) | 37,250 chars, max 50 | injected as `[Learned corrections]` block that overrides defaults |
Priority on conflict: lessons > user-explicit semantic > LLM semantic (>=0.8) > prefs/projects > episodic > history.
Teach it: `kirocrew learn add "always use TypeScript over JavaScript"` (`--category tool`), `kirocrew learn list`, `kirocrew learn remove "prefer pytest"`; agent tool `learn_add`.
Switches in `config.json`: `memory.persistence_enabled`, `memory.inject_memory`, `memory.inject_lessons`, `memory.inject_activity` (all default `true`). Embeddings: `memory.embedding_provider` (`llama_cpp` default; `ollama_http` 0.13.0+), `memory.ollama_url`, `memory.ollama_model`, `memory.ollama_allow_remote`, `memory.embedding_dim` 1024. 0.13.0+: `memory.session_affinity`, `memory.recency_boost`, `memory.dream` (`propose`), `memory.extraction_instructions`; `kirocrew memory dream list`. Named stores: `memory_stores` + `kirocrew memory create-store <name>`.
Dashboard: Memory Graph Explorer, Settings -> Overview -> Memory card -> Edit saved memories (with Revision history and Restore).
Per-session modes (Persistent/Incognito/Temporary) are in 17b. Channel behavior: DM always records; group channel `mention`/`observe`/`off` activation.
Do not confuse with Kiro IDE "steering" (static files you write) or Kiro CLI "knowledge bases" (`/knowledge`): Crew memory is *automatic and learned*. [DOCS comparison]

## 6. Knowledge Library [DOCS knowledge.md]
Intentional store: files, folders (recursive, watched, scan cycle about 5 minutes; confirm with **Start Scanning**), web pages (must first allow host: `kirocrew config set knowledge.doc_ingest_hosts '["example.com"]'`; https only; exact host), Amazon Bedrock Knowledge Bases (live query, billed per search in your AWS account, needs `boto3`, up to 10 Knowledge Base IDs per source, owner only). Searched by `local_knowledge_search` (full / keyword+graph / keyword only). UI: Customize -> Knowledge (Sources and Settings tabs). CLI: `kirocrew knowledge stats [--json]`, `kirocrew knowledge dedup [--apply]`. Defaults: `knowledge.max_ingest_file_mb` 100, `knowledge.folder_ingest_chunk_budget` 300, `knowledge.sweep_chunk_budget` 500, `knowledge.embed_rate_limit` 120/min, `knowledge.dedup_every_n_sweeps` 12, `knowledge.extraction_pool_size` 3. Indexing consumes Kiro requests (credits). Deleting a source is permanent for derived chunks; the file stays on disk.

## 7. Snapshot and restore [DOCS snapshot.md]
`kirocrew snapshot` -> `~/.kiro/crew/snapshots/` (`snapshot ~/dir --keep 3`, `--list`); `kirocrew stop`, `kirocrew restore snapshot.tar.gz [--components memory,crons] [--dry-run] [--mode replace|merge]`, `kirocrew restart`. Auto mode: existing `memory.db` -> Merge, else Replace. Replace moves old state to `pre-restore-<timestamp>/`. Covers memory, workspace, crons, config, skills, notifications, `telemetry_salt` (not `sel_hmac.key`). Not covered: `kiro-cli` credentials, `~/.aws`, channel app definitions, installed app code. Local snapshots are not automatic. S3 snapshot options retired in 0.5; cloud backup moved to the AWS Control app (17e). Snapshots contain sensitive data.

## 8. Browser and Computer Use
Browser [DOCS browser.md]: agent drives one real browser (your Chrome with `chrome://inspect/#remote-debugging` allowed; Edge on Windows without Chrome; headless Kiro Chromium on servers); watch live in chat; click to take over, Esc to hand back; Replay; agent never types a password (sign-in sheet fills the page without the model seeing it); localhost/private IPs refused except `dashboard.browser_local_origins`. Keys: `browser.choice` (`auto`), `browser.live.enabled`, `browser.recording.enabled`, recordings in `browser-recordings/` under the data home. Page content is untrusted.
Computer Use [DOCS computer-use.md]: off by default; Settings -> Computer Use; macOS (accessibility) and Windows (UI Automation); Linux unsupported; password fields never read; every call audited; CLI `kirocrew computer apps`, `kirocrew computer call computer_list_apps`.

## 9. Agent backends [DOCS agent-backends.md]
Settings -> Agent Harness (0.10.0+; no Developer Mode needed). Kiro CLI (default, fullest integration), Claude Code, Kiro Agent (KAS; "Use the built-in KAS engine", off by default), Codex (needs sandbox), OpenCode, Pi (no Crew MCP tools), goose, MiMo Code (0.13.0+), DeepSeek Harness (`dsh --profile acp`). Non-Kiro-CLI backends are labelled Experimental. A running session keeps its backend. Security: a tool pre-approved in Claude Code's own settings can bypass Crew's approval flow; Codex refuses to start with `agent.sandbox` = `off`.
Note: the page title/description list backends in slightly different orders and the description omits MiMo; the table is authoritative. [UNCERTAIN, cosmetic]

## 10. Artifact Deploy [DOCS artifact-deploy.md]
App Store -> Artifact Deploy; register AWS profile (named profile from `~/.aws/config`, Verify via STS read; Crew never stores credentials); artifact `kind: "webapp"` -> **Deploy** -> plan + cost -> confirm -> CloudFront URL. Tiers: Static (S3 + CloudFront), Fullstack (+ Lambda URL under `/api/*`), Stateful (+ DynamoDB). First deploy creates base stack `kirocrew-deploy-base` (5-15 min). Default TTL 72 h needs reaper stack `./install-reaper.sh --profile my-profile --region us-east-1`; `ttl_hours: 0` persistent. Without reaper finite-TTL deploys return 409. Crew never writes IAM; you apply the generated policy. Tear down / Promote to persistent / Redeploy. Costs are real AWS charges: not a learner exercise. Publish menu alternative requires `capabilities.publish` and `publish.allowed_destinations`.

## 11. Multi-instance (remote crews) [DOCS multi-instance.md]
Off by default: `kirocrew config set instances.enabled true` then restart; Settings -> Remote Crew -> Add remote crew (SSH, AWS SSM, Fargate). Preview switch "Chat on a crew". Loopback tunnels (`ssh -N -L`), ports from base 7778, registry `~/.kiro/crew/instances.json`, both machines should run the same Crew version, deep links `kirocrew://remote-crew/add?host=...` (0.13.0+).

## 12. Surface availability
All Crew features: Crew only. Overlaps with other Kiro surfaces: scheduling and memory have no IDE equivalent; hooks/steering/skills/MCP/subagents exist in IDE/CLI under different config files. Voice dictation: dashboard only. [DOCS]

## 13. Gotchas
- Unattended features spend credits and can act on your files: heartbeats, cron, Task Runner `auto_approve`, bots in Trust mode.
- Task Runner can `git reset --hard HEAD~1` in its own worktree; keep it away from repos with uncommitted work you care about (it uses a separate worktree, per docs).
- Cron misses are not replayed; webhooks need a token; web-page Knowledge needs a host allowlist.
- Docs frequently say "in Kiro Crew 0.13.0 or later": always check Settings -> About for the learner's version.

## 14. Misconceptions
1. "Crew's Task Runner = IDE spec tasks." Different inputs and engine.
2. "Heartbeat is a cron." Different semantics (reactive vs schedule), and "heartbeat" also names a bot setting.
3. "Memory is a file I edit." Mostly generated; preferences.md is replaced by the consolidator, so manual edits can be overwritten. [DOCS: "Replaced wholesale ... not append-only"]
4. "Snapshots are encrypted backups." They are tarballs with sensitive data.

## 15. Hands-on exercises (all local, no AWS, no paid services)
Ex 1 Subagents: in a chat, ask "Research these three topics in parallel: A, B, C and recommend one." Expected: Activity panel shows three subagent rows moving through running -> done; results appear in the chat. Check: 3 rows visible, each with elapsed time/credits.
Ex 2 Cron (throwaway): `kirocrew cron add "demo" "say hello" --every 3600 --silent` then `kirocrew cron list` (job appears), `kirocrew cron trigger <id>`, then `kirocrew cron remove <id>`. Expected: list shows job, then not. Check: `cron list` output before/after. Note: creates then deletes an entry in `crons.json` (a Crew-state change; do it on a learner's own install only).
Ex 3 Task Runner dry spec: write `TASK.md` with Goal/Requirements/Acceptance criteria for a "hello.txt" file in a scratch git repo; `kirocrew run TASK.md`. Expected: plan notification, step passes, a commit on branch `kirocrew/task/<id>`, `TASK_PROGRESS.md` beside spec. Check: `git log --all --oneline` shows the commit; `hello.txt` present in the worktree.
Ex 4 Memory: `kirocrew learn add "answer with one sentence"`, `kirocrew learn list` (shows it), start a new Persistent chat and ask something. Expected: one-sentence answer. Clean up: `kirocrew learn remove "answer with one"`.
