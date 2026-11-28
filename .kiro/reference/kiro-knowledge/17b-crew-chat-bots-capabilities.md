# 17b. Kiro Crew: chat, sessions, bots/crewmates, agents, capabilities (skills, steering, hooks, MCP, prompts)

Sources (all fetched 2026-11-27 as Markdown twins, read in full): https://kiro.dev/docs/crew/chat.md, /chat/sessions.md, /chat/message-controls.md, /chat/prompt-optimizer.md, /chat/voice.md, /chat/artifacts.md, /bots.md, /bots/quickstart.md, /bots/how-bots-work.md, /bots/manage-bots.md, /capabilities.md, /capabilities/agents.md, /agent-templates.md, /mcp-tools.md, /skills.md, /steering.md, /hooks.md, /prompts.md.
Labels: [DOCS] stated by docs; [VERIFIED] I checked; [UNCERTAIN] conflicting/version dependent.

## 1. Chat and sessions: plain language

Chat is Crew's main way to work. You type, the agent streams text and runs tools (read/write files, shell, browse, MCP tools). Every chat tab is an independent *session*: own context window, own history, own tool-approval state. All sessions share the long-term memory (preferences, lessons, project context). [DOCS chat.md, sessions.md]

Session facts:
- Tabs persist per surface; Slack/Telegram/Discord sessions are independent from dashboard tabs but share long-term memory. [DOCS]
- `/sessions` page: bookmarkable inventory with search, All/Unread, status chips, Today/Yesterday/Earlier. [DOCS]
- Dormant folding: idle past **7 days** (default) collapses under "Dormant sessions (N)". Setting: Settings -> Chat -> Collapse dormant sessions. [DOCS]
- **Memory modes** (Settings -> Chat -> Default Memory Mode; choice in the new-chat flow wins): [DOCS]
  | Mode | Reads memory | Writes memory |
  |---|---|---|
  | Persistent (default) | Yes | Yes |
  | Incognito | Yes | No |
  | Temporary | No | No |
- **Steer vs Queue** while a turn runs: Steer delivers to the running turn; Queue stores for the next turn. Cmd/Ctrl+Enter does the other once. Queued messages are written to disk and survive a Gateway restart. [DOCS]
- **Autopilot**: per-session toggle; tool calls that pass the security gate run without prompts; denied commands, sensitive paths and governance policy still apply. [DOCS]
- **Idle timeout**: sessions close after 60 min inactivity (`session.timeout_secs`, `0` disables the sweep); closing keeps the conversation for resume. [DOCS]
- **Turn time limit**: default `14400` s (4 h), range `300`-`86400`, cannot be turned off. `agent.chat_turn_timeout_secs` in `config.json`. Per-session options `30m,1h,2h,4h,8h,12h,24h`. For multi-day work use a heartbeat. [DOCS message-controls.md]
- **Compaction**: auto-compacts at **70%** context by default; `/compact` or session menu "Compact"; `!compact` in Slack. [DOCS]
- **Fork**: full-context fork or tail-only fork; `/fork <prompt>` (0.13.0+). Incognito/Temporary sessions can be forked and "Keep this chat" copies them into a regular session. [DOCS]
- **Conductor mode** (called Ultra Mode in 0.12.0, a Feature Preview then; on in every standard build in 0.13.0+; LTS does not offer it): one chat runs a crew of workers; default agent `kirocrew-conductor` unless `agent.crew_mode_agent`; Board tab; Pause all/Resume all. In 0.13.1+ turning it on in a chat with messages asks confirmation because it cannot be turned off for that chat. [DOCS sessions.md]
- Session ledger: `session_ledger_record` / `session_ledger_read` store goal/phase/next step across compaction; backed by the Crew log (disable with `KIROCREW_CREW_LOG=0`). [DOCS]
- Export/import: "Export to a file" / "Import a session from a file"; `dashboard.export_include_layer_b` off by default. [DOCS]
- Summaries: `session_summary.enabled` (off by default, costs a model turn). [DOCS]
- **Steering inheritance**: "A session whose workspace contains `.kiro/steering/*.md` inherits those project rules automatically." [DOCS sessions.md, capabilities/steering.md] This is the same folder the Kiro IDE and CLI use, so one steering file can serve IDE and Crew. [DOCS-based inference, not tested by me]

### Composer keys and actions [DOCS message-controls.md, chat.md]
| Action | Key / UI |
|---|---|
| Send / newline | Enter / Shift+Enter |
| Prompt optimizer | Cmd+Shift+Enter (macOS), Ctrl+Shift+Enter (Win/Linux), or the sparkle button |
| Attach file | `@filename`; `./path`, `../path`; drag from Files tab |
| Edit last message | Cmd+Up / Ctrl+Up with empty composer |
| Stop turn | Esc (first press graceful, second force-kills) or Stop button; `!stop` in Slack |
| Shell command | `! <command>` (shown for review, runs in project terminal; refused on remote crews/with attachments) |
| Command Bar | Cmd/Ctrl+K |
| Side Chat | `/side` or `/btw`: scratch chat on a frozen snapshot; writes no transcript or memory |
| Quote | hover message -> Quote |
| Attach spec by name | type `@.kiro/specs/` to list spec folders (0.13.0+) |
| Reopen closed session | Cmd+Shift+T (macOS), Ctrl+Shift+T (Win/Linux), Alt+Shift+T in browser tab (0.13.0+) |
| Upload file | Cmd/Ctrl+Shift+U |
| Refuse waiting tool call | Option/Alt+Shift+R |
Slash menu shows: `/agent /changelog /chat /clear /code /compact /context /editor /exit` (table is "excerpt", full list in CLI reference). Saved prompts in `~/.kiro/prompts` with front matter `slash_command: true` answer to `/<file name>` (0.13.0+). [DOCS]
Note the shared name: `~/.kiro/prompts` is a Kiro-wide location, not under `~/.kiro/crew/`. [DOCS]

Message tools: Edit & resend (replays from that point, discards later turns), Regenerate (variants with arrows), Undo/Redo tool calls (not for `execute_bash` or network), Approve/Reject, "Trust this command" (exact tool+args, session), "Trust this tool" (session), "Yolo" (global auto-approval, 6 h default), question cards (`AskUserQuestion`), injected messages (cron, subagent completion, context injection). Editing agent messages is local only; the model still sees the original until `/compact`. [DOCS]

### Prompt optimizer [DOCS prompt-optimizer.md]
Rewrites a vague prompt into a scoped one; no auto-send. Six rules (never change intent; return unchanged if already specific; add scope/constraints/structure; replace hedging; add "preserve existing behavior"; never exceed `min(3 x original length, 250 words)`). Runs on a dedicated `_optimizer` session with `kirocrew-lite` agent, tools disabled, 30 s timeout; on error the original is restored. Output passes `redact_credentials()` and `redact_exfiltration_urls()`. Settings -> Chat -> Composer -> Optimize Before Sending (0.13.0+).
The doc says Cmd+Shift+Enter (macOS) / Ctrl+Shift+Enter (Linux) in one place and Ctrl for "Windows and Linux" elsewhere; treat Ctrl+Shift+Enter as valid on Windows too. [UNCERTAIN, minor]

### Voice [DOCS voice.md]
STT default provider `local` (in-process; `base` ~148 MB default, `turbo` ~1.6 GB); optional AWS Transcribe (`"stt": {"provider": "transcribe"}`). TTS default Piper (`voice.tts_provider`, `voice.tts_voice` = `en_US-amy-medium`, `voice.tts_speed` 0.5 to 2.0). Voice input is dashboard-only; Kiro CLI has its own voice mode (https://kiro.dev/docs/cli/voice.md). Voice files in `~/.kiro/crew/voices/`. Retired STT providers: `whisper`, `mlx`, `parakeet`, `faster`.

### Rich output and widgets [DOCS artifacts.md]
Widgets: sandboxed iframe HTML with Tailwind and theme vars (`var(--bg)`, `var(--text)`, `var(--accent)`); widget JS calls `window.parent.postMessage(...)`; session receives `[Widget action event]`. Artifacts: persistent library with versions, folders, comments; `kirocrew artifact save --slug <slug>`; **Publish** to public HTTPS in *your own AWS account* needs AWS profile, `capabilities.publish` governance gate and `publish.allowed_destinations` in `config.json`. (Published content is public.) See 17c for deploy.

## 2. Bots (also called Crewmates / Mates) [DOCS bots.md, quickstart.md, how-bots-work.md, manage-bots.md]

Plain language: a **bot** is a persistent agent that takes *ongoing ownership of a goal*. It has one standing conversation (its **thread**), its own memory store, its own workspace, goals and milestones, optional scheduled check-ins, and it delegates long tasks to **workers** (separate sessions). The bot you talk to is the **conductor**; workers report back.

Decision table from the docs: bot (ongoing goal), custom agent (reusable instructions/tools/skills), regular chat (interactive task), scheduled job (predefined task at set times), subagent/workflow (delegate inside a session). The key difference: ongoing ownership. [DOCS bots.md]

Mechanics:
- Open: left nav **Bots** (below Sessions) -> built-in bot -> name it -> state an ongoing goal -> approve goal card -> approve milestones -> choose check-ins (Daily Goal Reminder, Weekly Report, Monthly Review; all off by default) -> Dashboard tab. [DOCS quickstart.md]
- Heartbeat: wakes the bot periodically (30 min, 1 h default, 2 h, 4 h), needs a goal, skipped while thread busy. Each wake uses credits. [DOCS how-bots-work.md]
- **Docs conflict**: quickstart says the goal card's Heartbeat checkbox is *selected by default*; how-bots-work says Heartbeat is *off by default*. Both can be true (checkbox on the card vs. the stored setting) but a learner must read the card before approving. [UNCERTAIN] -> recheck file.
- Permissions: **Normal / Reads / Trust**. New bots start in Trust; bots imported by an app start in Normal. Security policy and blocked commands apply in every mode. Bot changes (model, permissions, goals, milestones, check-ins, abilities) are proposed as approval cards. [DOCS]
- Isolation: separate memory per bot; one bot cannot read another's memory or control its workers; separate Git working tree + branch per bot (0.12.0+), branch prefix `agent.member_branch_prefix` default `crew/`. Neither memory isolation nor the worktree is a filesystem permission boundary. [DOCS]
- Profile card tabs: Sessions, Schedules, Goals, Profile. Export as `.kirobot` file (0.12.0+): name, description, picture, rules, goals, schedules, model hint, skills, dashboard choice, typed lessons; memory, transcripts, grants, approval mode, MCP servers never leave. Older `.crewjam`/`.crewmate` import too. [DOCS]
- Settings in 0.13.0+: Show in my Sessions list (off by default), Workers at once (1-32, `0` = no limit), Download as HTML, Sessions per creator (10-450, default 50). [DOCS]
- Fresh start clears conversation context, not memory/workspace/goals; does not stop workers or schedules. Delete bot keeps workspace, memory and transcripts; clean worktrees removed. [DOCS]
- **Naming drift [UNCERTAIN]**: the same concept appears as "bots" (current Bots docs, left nav **Bots**), "Crewmates"/"Mates" (agents.md: `Settings -> Developer -> Feature Previews -> Mates`, "In Kiro Crew 0.11"; bots.md: "In Kiro Crew 0.10.0 or later, with ... Crewmates on"). The Goals tab is described as "a placeholder ... not available yet" in agents.md but fully documented in bots docs. The docs are mid-rename; the learner's installed version decides which words appear. Teach "bot" and mention the old names.

## 3. Agents, templates and the capability panels

Dashboard: **Agent Capabilities** (older) / **Customize** (0.13.0+) in sidebar: Agents, Agent Templates, Integrations (MCP) -> "MCP Servers", Skills, Steering, Hooks, Prompts, and (0.13.0+) Kiro Powers. [DOCS capabilities.md]

### Agents [DOCS agents.md]
Every session runs under an agent. Default agent `kirocrew`: model `auto`, MCP servers `kirocrew-core` (spawn, learn, task, wait, messaging) and `kirocrew-cron` (scheduling tools), full tool access. Custom agent JSON example from docs:
```json
{ "name": "reviewer", "description": "Independent code reviewer", "model": "auto",
  "prompt": "You are a code reviewer. Focus on correctness, security, and clarity.",
  "tools": ["fs_read", "grep"] }
```
"Place it under `~/.kiro/agents/` or reference it from the dashboard." That is the same folder as Kiro CLI global agents (compare 04/CLI agent notes). [DOCS]
Approval modes (Settings -> Security or Autopilot): Automatic (default), Interactive, Trust this command, Trust this tool, Autopilot. Denied commands/sensitive paths always apply. [DOCS]
Note: Crew's agent JSON here (`name`,`description`,`model`,`prompt`,`tools`) is a simplified shape; the Kiro CLI custom-agent schema has more fields (see CLI knowledge files). Do not assume they are the same file format. [UNCERTAIN]

### Templates [DOCS agent-templates.md]
Reusable model+prompt+tools+skills configs. Per capability: **Inherited / Override / Removed** when following a parent template (Kiro backend). First edit forks a private copy, agent marked **Customized**. "Chat with this template" (one-off) vs "Enroll as crewmate" (own memory). Built-in set depends on version.

### Skills [DOCS skills.md]
Markdown files: `~/.kiro/crew/skills/<name>/SKILL.md`. Front matter example: `name`, `description`, `triggers: [..]`, `always: false`. Load modes: always-on, on-demand (default; usage-ranked index + `skill_search`), triggered (`skills.max_triggered` > 0; default `0`). Import: Settings -> Skills -> Discover with `owner/repo`, `owner/repo@v2`, `owner/repo:path` (pinned to commit; snapshot not subscription; agent can `skill_fetch` but install is dashboard-only).
Compare IDE/CLI Skills (`SKILL.md` in `.kiro/skills/`) in the skills knowledge file; Crew's global dir is `~/.kiro/crew/skills/`. [UNCERTAIN whether Crew also reads `.kiro/skills`; not stated]

### Steering [DOCS steering.md]
`.kiro/steering/*.md` in the workspace; every session launched from that workspace inherits them; changes apply on the next session (no restart). Dashboard lists each file's **inclusion mode**. "Additional steering" directories per folder: up to 16, absolute or `~` paths, only dashboard owner. 0.13.0+: side panel **Context breakdown** tab lists each steering file and whether it reached the chat. Crew docs do not list the front-matter keys (`inclusion`, `fileMatchPattern`); see the steering knowledge file for IDE semantics. [UNCERTAIN how identically Crew honors `inclusion: fileMatch`/`manual`]

### Hooks (Crew) [DOCS hooks.md] ** different system from IDE hooks **
Stored in `~/.kiro/crew/hooks.json`; manage in Agent Capabilities -> Hooks. Three parts: trigger, optional matcher, action (shell command, or load Skills).
Automatic triggers: `AgentSpawn`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`. Six KAS-stored events (`PreTaskExecution`, `PostTaskExecution`, `FileCreated`, `FileEdited`, `FileDeleted`, `UserTriggered`) are saved disabled and "none fires automatically in Crew 0.8"; only **Test** runs them. [DOCS]
Matchers: tool events glob on tool name; message events glob / case-insensitive regex / pipe-delimited contains.
Command action env: `KIROCREW_HOOK_EVENT`, `KIROCREW_HOOK_CONTEXT`, event JSON on stdin; shell `/bin/sh` (POSIX) or `%ComSpec%` (Windows); limited environment (PATH, home, temp, locale, TLS trust, `KIROCREW_HOME`).
Exit codes: `0` allows PreToolUse (stdout enters context for AgentSpawn/UserPromptSubmit); `2` denies PreToolUse and sends stderr to model; any other exit/timeout/crash also blocks PreToolUse (fails closed); other events: warning only. A PreToolUse hook can block only when the Gateway controls approval.
Messaging channels: only saved `UserPromptSubmit` and `Stop` hooks run (0.12.0+).
Gotcha: IDE hooks are `.kiro/hooks/*.json` with natural-language "askAgent"/"runCommand" and file events. Crew hooks are a Claude-Code-like event model in a global JSON file. Same word, different feature. [DOCS; comparison with IDE hooks from the IDE hooks knowledge file]

### MCP (Crew) [DOCS mcp-tools.md]
Customize -> MCP Servers (0.13.0+; earlier Agent Capabilities -> Integrations (MCP)). Built-in servers: `kirocrew-core` and `kirocrew-cron`. **Discover & Sync** scans MCP config files and adds new servers; **Probe All** checks handshake. Per-tool **Always allow** toggle (0.13.0+). Per-agent tool sets. Google Workspace cards (Gmail, Drive, Calendar, Sheets, Docs, Slides) use read-only scopes through your own Google Cloud OAuth client; redirect URIs `http://127.0.0.1:48104/callback` (Gmail), `48103` Drive, `48105` Calendar, `48109` Sheets, `48110` Docs, `48111` Slides. External apps in Testing lose grant after 7 days.

### Prompts [DOCS prompts.md]
System prompt per agent; default at `agents/prompt.md` in the project directory. Table: Prompt = per-agent, always loaded; Steering = per-workspace, always; Skills = on demand/always. Suggested prompt length 200-500 words.

### Kiro Powers in Crew [DOCS capabilities.md]
0.13.0+: Customize -> Kiro Powers *lists* Powers/Agent Plugins under `~/.kiro/powers`, but "none of their skills or MCP servers reach your sessions yet". So Powers do not work inside Crew as of the docs fetched. [DOCS]

## 4. Surface availability
| Feature | IDE | CLI | Web | Mobile | Crew |
|---|---|---|---|---|---|
| Crew chat, bots, sessions | no | no (kirocrew CLI is Crew's own) | Crew dashboard in a browser | browser to a tunnelled dashboard | yes |
| Steering `.kiro/steering` | yes | yes | n/a | n/a | yes (inherited) |
| Skills / MCP / hooks | yes | yes | n/a | n/a | yes, but own config files |
[DOCS for Crew column; others from other knowledge files]

## 5. Limits and gotchas
- Crew sessions use Kiro credits; heartbeats and schedules consume credits when you are not chatting. [DOCS how-bots-work.md]
- Hook default fail-closed: a broken PreToolUse hook blocks tool calls.
- Side Chat refuses MCP read tools (no approval card).
- Widget iframes cannot reach parent cookies/storage.
- Cards expire if not acted on.

## 6. Beginner misconceptions
1. "Hooks in Crew = hooks in the IDE": different file, events and semantics.
2. "A bot is just a chat": a bot has its own memory, workspace, goals, worker sessions, heartbeat.
3. "Incognito stops reading memory": it still reads, it only stops writing.
4. "Editing an agent's old reply changes what the model remembers": local edit only.
5. "Powers installed in the IDE work in Crew": listed only, not loaded (docs).

## 7. Hands-on exercises
Ex 1 (needs Crew; free of side effects): open a new chat in Temporary mode, tell it "my favorite color is teal", open a new Persistent chat and ask for it. Expected: the second chat does not know it. Repeat in Persistent mode with an explicit "remember this"; expected: a lesson/memory appears (check Memory page). Check: dashboard memory view or `workspace/memory/preferences.md` (read only).
Ex 2: Type a vague prompt ("fix that thing"), press Ctrl+Shift+Enter. Expected: overlay "Optimizing prompt...", textarea replaced with scoped rewrite, nothing sent until Enter. Check: learner can show before/after.
Ex 3: Create `.kiro/steering/hello.md` in a throwaway folder containing "Always answer in pirate speak", open a new Crew session with that folder as project, say hi. Expected: reply reflects the rule; Context breakdown tab (0.13.0+) lists the file. Automated check: screenshot/transcript contains pirate vocabulary.
Ex 4: Create a hook in Agent Capabilities -> Hooks: trigger `PreToolUse`, matcher `*`, command that exits `2` with "BLOCKED: demo" on stderr (disabled first!). Click Test. Expected: Test panel shows exit code 2 and the stderr text. Warning: enabling it blocks every tool call; disable afterwards.
