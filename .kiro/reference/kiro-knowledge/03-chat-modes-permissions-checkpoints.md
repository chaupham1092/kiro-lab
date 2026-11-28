# 03 Chat, session modes, permission modes, checkpoints and rewind

Research date: 2026-11-27. Sources read in full via their Markdown twins (`https://kiro.dev/docs/<path>.md`) unless noted.
Versions seen: Kiro IDE latest on the changelog is **1.5.11** (released Nov 20, 2026) with patches up to **1.5.49** (Nov 25, 2026); the IDE installed on this machine reports `version=1.5.49` in its `product.json` [VERIFIED: read `resources\app\product.json`]. Kiro CLI latest is **3.6.0** (Nov 23, 2026), patches 3.6.1 and 3.6.2 (Nov 25, 2026) [DOCS: https://kiro.dev/changelog/cli]. The `kiro-cli` binary is not installed on this machine, so no CLI behaviour was run [VERIFIED: `Get-Command kiro-cli` returned nothing].

Label legend: [DOCS] stated on a kiro.dev page. [VERIFIED] I confirmed it myself (method named). [UNCERTAIN] docs conflict, are vague, or depend on version.

Companion file: `04-context-compaction-models-credits.md` (context providers, compaction, models, effort, credits).

---

## 1. Chat in plain language

Chat is the panel (IDE), terminal prompt (CLI), browser composer (Web) or phone screen (Mobile) where you type what you want and Kiro (the agent) answers, reads files, edits files and runs commands. All four are front ends to one agent program, called the unified agent harness, so rules you write once (steering, permissions, agents, MCP) apply everywhere [DOCS: https://kiro.dev/docs/how-kiro-works.md].

Kiro decides whether you asked a question or gave an instruction. "How does this work?" gets an explanation without edits. "Create a component" or "Fix this bug" is treated as an action request [DOCS: https://kiro.dev/docs/ide/chat.md, section "Smart intent detection"]. This is model behaviour, not a switch, so it can misjudge. [UNCERTAIN: docs describe it as automatic with no guarantee.]

### 1.1 Opening chat (IDE)
[DOCS: https://kiro.dev/docs/ide/chat.md]
- `Ctrl+L` (Windows/Linux) or `Cmd+L` (Mac) opens the chat panel.
- Command Palette (`Ctrl+Shift+P`): **Kiro: Open Chat**.
- Secondary Side Bar toggle: `Ctrl+Alt+B` / `Cmd+Opt+B`.
- With code selected, `Ctrl+L` adds the selection to the current chat and `Ctrl+Shift+L` starts a new session with it (Mac: `Cmd`). Inline chat was retired in IDE 1.0 [DOCS: https://kiro.dev/docs/ide/whats-new-v1.md].
- Chat understands many natural languages; it replies in the language you write in [DOCS].

### 1.2 The "Let's build" screen and agent picker
A new IDE session shows a "Let's build" welcome screen with an optional workflow selector. The agent selector sits in the chat input bar next to the model picker [DOCS: https://kiro.dev/docs/ide/chat.md].
Switching agent mid-session changes system prompt and tools; permissions persist; conversation history is preserved. The selector is disabled while the agent is running a multi-step workflow [DOCS].

### 1.3 Surfaces
| Capability | IDE | CLI | Web | Mobile | Crew |
|---|:-:|:-:|:-:|:-:|:-:|
| Chat with the agent | yes | yes (`kiro-cli`) | yes | yes | yes (own chat UI, https://kiro.dev/docs/crew/chat.md, not read in full) |
| Permission mode menu | yes | `/permissions` policies page, `/tools trust-all` | "Approve for me" switch only | not documented | not researched here |
| Checkpoints (restore files) | yes | experimental, CLI v2 | no | no | not researched here |
| Fork conversation | IDE 1.4.215+ | `/rewind` | no | no | not researched here |
[DOCS: checkpoints.md, permissions.md capability tables]. Crew cells are [UNCERTAIN] because the Crew pages were out of scope for this file.

---

## 2. "Vibe" versus "Spec": what is true in 2026

**The digest and many older articles describe a Vibe/Spec mode picker. That picker no longer exists in IDE 1.x.** [DOCS: https://kiro.dev/docs/ide/0x-reference.md#vibe-and-spec-session-types]
- IDE 0.x: you chose **Vibe mode** (free-form) or **Spec mode** (requirements, design, tasks with approval gates) when starting a chat.
- IDE 1.0 and later: every session starts with the **Default agent** (equivalent to old Vibe). The "Let's build" screen offers four **built-in workflow agents**; you can also switch mid-session [DOCS: https://kiro.dev/docs/ide/setup.md#starting-a-session and https://kiro.dev/docs/ide/chat.md].

| Built-in workflow | What it does (as documented) |
|---|---|
| Spec | Requirements, design, tasks with approval gates |
| Plan | Read-only planning: explores the codebase, produces a plan, makes no changes |
| Bug Fix | Root cause, fix design, implementation |
| Quick Spec | Clarify, then auto-generate requirements, design, tasks without approval gates |
The word "mode" is still used loosely: kiro.dev/pricing says prompts consume credits "whether in vibe mode or spec mode" [DOCS: https://kiro.dev/pricing]; the slash-command page says three commands exist "only in Spec sessions" and are hidden "in Vibe sessions" [DOCS: https://kiro.dev/docs/ide/chat/slash-commands.md]; the permission page says Supervised works "in both vibe chat and spec chat sessions". So "vibe" = Default-agent chat, "spec" = a session using the Spec / Quick Spec / Bug Fix agent. [UNCERTAIN: docs mix old and new vocabulary; there is no longer a toggle named Vibe.]

Other facts:
- Click **Build with spec** in the chat input to start a spec workflow mid-conversation [DOCS: ide/setup.md].
- Built-in workflow agents are not the same thing as "declarative workflows" (JSON/YAML recipes run as step sessions) [DOCS: ide/chat.md].
- `/architecture-selection`, `/quick-spec`, `/bug-fix` slash commands exist only in Spec sessions [DOCS: slash-commands.md].
- Concurrency (IDE 1.4.215+): a chat using Plan or a custom agent runs alongside other chats. A Spec, Quick Spec or Bug Fix turn waits for another chat's spec turn and shows "The agent is currently busy". Chats running together can edit the same workspace at once; the docs advise a separate workspace or git worktree per chat [DOCS: ide/chat.md].
- Mobile and Web: default mode is interactive; **Build with spec** and **Autonomous** are toggles chosen before the first message; spec and autonomous cannot be combined on Mobile [DOCS: https://kiro.dev/docs/mobile/sessions.md]. Web Autonomous mode: agent plans, delegates to sub-agents, opens a pull request; you cannot choose the model [DOCS: https://kiro.dev/docs/web/autonomous-mode.md].
- CLI: `/plan` switches to the Plan agent (`Shift+Tab` returns to the previous agent); `/spec`, `/spec new <name>`, `/spec run <name>`, `/spec view <name> [requirements|design|tasks]`, `/spec analyze_requirements [name]`; `/spec` is unavailable in cloud sessions [DOCS: https://kiro.dev/docs/reference/slash-commands.md]. Note the keyboard list in the same page says `Shift+Tab` = "Enter plan mode".
- CLI `/goal <objective>` runs an autonomous loop that self-verifies, default 5 iterations, `--max N` to raise, `/goal clear` to cancel [DOCS: https://kiro.dev/docs/cli/chat/goal.md]. `/autonomous on|off` (local V3 session) lets Kiro run shell commands without per-command approval, after activating the local command sandbox; it will not start if sandbox protection cannot be confirmed [DOCS: slash-commands.md#autonomous].

Misconception: "Spec mode is a switch I must pick first." Truth: you can start chatting and bring in a spec at any time; you can also promote chat to a spec by asking for one [DOCS: setup.md; the "Generate spec" phrasing in the shallow digest was not found in any page I read, so treat it as [UNCERTAIN]].

---

## 3. Sessions, history, export (IDE)
[DOCS: https://kiro.dev/docs/ide/chat.md, chat-export.md, chat-in-editor.md]
- `+` in the chat panel = new session; tab switcher = move between sessions; **History** button = past sessions (search, restore, delete); **Task list** button = task progress.
- Export: right-click the chat tab, **Export Chat** (the chat page also says "Export Conversation" producing `.md`; the export page says a zip). [UNCERTAIN: two pages disagree on output format. The dedicated export page and What's new 1.0 say a zip containing `<session-id>/session.json`, `messages.jsonl`, and `sub-executions/*.jsonl`; the chat page says markdown. Newer page wins as the more specific; not tested.] Exports are read-only and cannot be re-imported.
- Dockable chat: right-click a tab, **Open in Editor**. In IDE 1.4.236+, a session is in exactly one place (editor tab or panel); **Move Chat into Side Bar** / **Move Chat into Editor Area** switch it. Editor tabs show a green dot while working and a warning dot when waiting for input (IDE 1.3+).
- CLI sessions auto-save every turn per directory in a SQLite database under `~/.kiro/`; resume with `kiro-cli chat --resume`, `--resume-id <ID>`, `--resume-picker`, `--list-sessions`, `--delete-session <ID>`; in session: `/chat new`, `/chat resume`, `/chat save <file.zip>`, `/chat load`, `/sessions` (V3 dashboard), `/session-id` [DOCS: https://kiro.dev/docs/cli/chat/session-management.md]. One session can be active in only one process at a time.
- CLI `!command` runs a shell command without the AI; `Shift+Enter`/`Ctrl+J`/`Alt+Enter` insert newlines; `/editor` opens an editor [DOCS: https://kiro.dev/docs/cli/chat.md].
- CLI mid-turn steering: type while the agent works. Default **steer** mode delivers your message at the next safe point; **queue** mode holds it until the turn ends; `Ctrl+C` or `Esc` with a message pending cancels and sends it as a new prompt [DOCS: https://kiro.dev/docs/cli/chat/queue-steering.md]. That page says `Ctrl+S` toggles steer/queue; the slash-command reference lists `Ctrl+S` as "Fuzzy search commands and context files". [UNCERTAIN: conflicting key documentation; may be version or state dependent.]

---

## 4. Permission modes (IDE) and how they sit on top of permission rules

### 4.1 The three modes
[DOCS: https://kiro.dev/docs/ide/chat/autopilot.md, https://kiro.dev/docs/permissions.md]
| Mode (menu label) | What Kiro does | Typical use |
|---|---|---|
| **Supervised** | Pauses after every turn that edits files. Shows per-hunk diffs: Accept, Reject, or Chat inline per hunk; per-file accept; Accept All / Reject All. Rejecting restores the pre-turn state | New users, sensitive code |
| **Accept file changes** (called **Autopilot** before IDE 1.4.154) | Creates, edits, deletes files without asking. Asks before running commands unless a rule allows them | Experienced users, multi-file tasks |
| **Approve for me** | Your permission rules decide first. For actions no rule covers, a model approves actions it judges safe, blocks unsafe ones, and asks you when unsure. Approved actions are tagged **Approved for you** on the tool card | Long tasks where routine prompts interrupt |
The mode is chosen **per chat** from the permission mode menu in the chat input; it takes effect at Kiro's next action and stays with that chat. A chat where Approve for me is not available shows the older **Autopilot toggle** (Supervised vs Autopilot) instead. Settings key for the starting mode of new chats: **Settings → Agent → Agent Autonomy**, `kiroAgent.agentAutonomy`, whose values are still named Autopilot and Supervised [DOCS].

History: Approve for me and the three-mode menu arrived in **IDE 1.4.154, Nov 10, 2026** [DOCS: https://kiro.dev/changelog/ide]. Kiro Web gained Approve for me on Nov 6, 2026 [DOCS: https://kiro.dev/changelog/web].

Turning on Approve for me for new chats (IDE) [DOCS: permissions.md]:
1. **What's new** screen, switch **Use Approve for me by default** (all workspaces); or
2. Command Palette (IDE 1.4.178+): **Kiro: Approve For Me (User)...** or **(Workspace)...**, choose **Turn on (currently off)**. In 1.4.154 the commands were **Kiro: Enable Approve For Me (User)** / **(Workspace)**.
An untrusted workspace starts in Supervised with Approve for me off. Organizations can force it on or off.

Important truth from the security page: **Supervised is a review workflow, not a security control.** Both Autopilot and Supervised give the agent the same capabilities; the difference is whether you review a diff [DOCS: https://kiro.dev/docs/privacy-and-security.md#autopilot-versus-supervised-mode]. That page still uses the old names Autopilot/Supervised and calls Autopilot the default; the autopilot page recommends Supervised for new users. [UNCERTAIN: which mode is the out-of-the-box default is not stated on a page I could find; check Settings → Agent Autonomy on a fresh install.]

Change management in Accept-file-changes and Approve-for-me: **View all changes** (diff list), **Revert** (undo latest turn's file changes), interrupt at any time, or restore a checkpoint (Section 6) [DOCS].

### 4.2 Permission rules (the fine-grained layer)
[DOCS: https://kiro.dev/docs/permissions.md. Full page read, about 45 KB.]
- Concepts: **capabilities** `fs_read`, `fs_write`, `shell`, `web_fetch`, `web_search`, `mcp`, `subagent`, `skill`, `power`, `context`, `diagnostics`, `sandbox_network`; meta-capabilities `all` (everything except `sandbox_network`), `builtin`, `filesystem`.
- **Effects**: `deny`, `ask`, `allow`, `evaluate` (weakest; added by the approve-for-me preset; only active when Kiro's trust classifier is available). Priority: deny > ask > allow > evaluate. **No precedence between scopes: the most restrictive effect wins.**
- Rule fields: `capability`, `match` (globs), `exclude` (globs that must not match), `effect`.
- Files:
  - User scope: `~/.kiro/settings/permissions.yaml`
  - Workspace scope: `~/.kiro/workspace-roots/<hash>/permissions.yaml` (stored per-user outside the repo so a cloned repository cannot grant itself permissions)
  - Agent scope: `permissions` field inside a custom agent profile
  - Session scope: in memory from approval prompts
  - Administration (enterprise `managed-settings.json`) and Kiro (hardcoded) scopes allow only deny/ask.
- Minimal example [DOCS, verbatim schema]:
```yaml
rules:
  - capability: shell
    match: ["git *", "npm *", "npx *"]
    effect: allow
  - capability: fs_write
    match: ["*.env", "*.pem", "*.key"]
    effect: deny
```
- Pattern syntax: filesystem patterns use `*` (within one path component) and `**` (across); shell/web/MCP patterns support only `*`. Shell commands are split on `;`, `&&`, `||`, `|` and each part is checked separately. In IDE 1.4.51+ and CLI V3, unparseable bash/PowerShell commands are blocked and the agent is asked to rewrite them; `cmd.exe` commands still prompt.
- Default behaviour with no file: reads inside the workspace, read-only git commands (`git status/log/diff/branch`), system info (`pwd`, `whoami`, `uname`) and utility tools run silently; everything else prompts. A permissions file adds to these defaults.
- Hardcoded Kiro scope: **always denied** writes to `~/.kiro/settings/`, `.kiro/settings/`, `~/.kiro/workspace-roots/`, any `.kiroignore`, installed Power MCP config, and some state stores. **Always asks** for writes to `.git/**`, `.vscode/**`, `*.code-workspace`, and the `agents`, `hooks`, `workflows`, `powers` folders under `.kiro` and `~/.kiro`. In an untrusted workspace it also asks for `.kiro/steering`, `.kiro/skills`, `.kiro/extensions`, the `.kiro/specs` directory itself.
  - Beginner consequence: when Kiro writes a hook or an agent file into `.kiro/hooks` or `.kiro/agents` it will always ask, even in Accept file changes. [DOCS; consistent with the always-ask list.]
- **Workspace trust**: until you trust a workspace, Kiro does not load its custom agents, steering, MCP config, skills or workflow files, and asks before every shell command and MCP call. Trust is stored outside the repo. CLI shows a "Trust this workspace?" screen on first launch (CLI 2.33+ V3); `--trust-workspace` (2.34+) trusts for one launch. [UNCERTAIN: how the IDE presents its trust prompt is not described on this page; the IDE statement is only that an untrusted workspace starts Supervised.]
- Approval prompt buttons (IDE): **Allow** (once), **Always allow** (pick pattern and scope: All workspaces / This workspace / This session), **Deny**, **Always deny**. Persistent choices are hidden when Kiro cannot derive a rule that works.
- Sub-agents: the stricter of parent policy and sub-agent policy wins; a sub-agent's allow never exceeds the parent's.
- Headless (no interactive client): every `ask` becomes a deny.
- Policy presets (`allow-all`, `edit-workspace`, `read-workspace`, `read-all`, `read-only-shell`, `dev-shell`, `approve-for-me`) are named rule bundles that ACP clients request in `_meta.kiro.policyPreset` or that a permissions file lists under `policies:`.

### 4.3 CLI equivalents
[DOCS: permissions.md, https://kiro.dev/docs/cli/v3/permissions.md, reference/slash-commands.md]
- `/permissions` → **Policies** → **approve for me** or **ask for approval** (CLI 2.36+, V3, local interactive only; writes `policies: [approve-for-me]` into the workspace permissions file). Direct forms: `/permissions policies approve-for-me`, `/permissions policies ask-for-approval`. CLI 3.6.2+ also offers **Allow once and enable Approve for me** inside a prompt.
- `/tools` lists tools; `/tools trust-all` (or launch flag `--trust-all-tools`) trusts everything for the session after a confirmation warning; `--trust-tools=<ids>` works only with `--no-interactive`.
- Approval picker offers exact command, subcommand (`git pull *`), base command (`git *`), or entire tool; `s` cycles session/workspace/user scope.
- `/autonomous` local autonomous mode (see Section 2).

Surface availability summary for permissions [DOCS: permissions.md table]: `permissions.yaml` works in IDE and CLI; Web and Mobile do not use it. Web runs inside an isolated cloud sandbox and approves every action by default; turn on **Agent Config > Tool approvals > Approve for me** to add the model check (applies to sessions created afterwards; not to autonomous sessions).

### 4.4 Interactions
- **Hooks**: PreToolUse hooks can block a tool call; a Permission Request hook (IDE 1.4.236+, Nov 18, 2026) can answer prompts with a script [DOCS: changelog/ide]. See the hooks file in this folder for details.
- **kiroignore**: ignore patterns are checked together with permission rules before a tool runs [DOCS: how-kiro-works.md].
- **Custom agents**: an agent's `permissions` field is agent scope; switching agent keeps user and workspace permissions.
- **Local command sandbox** (https://kiro.dev/docs/sandbox.md, not read here): recommended companion to Approve for me [DOCS: permissions.md].

### 4.5 Gotchas and misconceptions
1. "Supervised protects my machine." No. It is a diff-review step; shell commands follow separate approval rules and network access is unchanged [DOCS: privacy-and-security.md].
2. "Approve for me = trust-all." No. It still consults deny/ask/allow rules first, can block an action, and asks when unsure. `/tools trust-all` trusts everything your rules do not deny [DOCS: permissions.md "Security and trust"].
3. "A deny in my user file can be overridden by a workspace allow." No. Most restrictive effect wins regardless of scope [DOCS].
4. "I can commit my permissions to the repo." No. Workspace permissions live in `~/.kiro/workspace-roots/<hash>/`, never in `.kiro/` of the repo [DOCS]. This matters for the hackathon: nothing about permission rules ships inside `.kiro/`, but agent profiles' `permissions` field (inside `.kiro/agents/`) does ship, and loads only after the workspace is trusted.
5. "Approve for me is always available." Only where Kiro offers it, and only when the trust classifier is reachable; otherwise Kiro keeps asking [DOCS].
6. Older articles call Accept-file-changes "Autopilot". Both names refer to the same behaviour [DOCS].

---

## 5. Hands-on exercises (permissions and modes)

Exercise 3.1: Supervised review of a one-file change
1. Open a scratch folder in Kiro IDE (any empty folder, not this repo). Open chat (`Ctrl+L`).
2. In the permission mode menu choose **Supervised**.
3. Prompt: `Create hello.txt containing the word ghost.`
4. Expected: Kiro finishes the turn and pauses with a review UI showing `hello.txt` with +1 line; per-hunk Accept / Reject / Chat inline controls appear. File on disk exists before you accept (the agent wrote it, review is tagged) [DOCS: privacy page says writes happen then revert on rejection].
5. Click **Reject**. Expected: `hello.txt` is removed (restored to pre-turn state).
Check: learner shows `Test-Path hello.txt` is False after Reject and True after a second run with Accept. An automated checker can only inspect the final file state, not the UI.

Exercise 3.2: Mode changes who asks
1. Switch the same chat to **Accept file changes**. Prompt: `Create hello.txt containing ghost, then run "git status".`
2. Expected: the file is written without a pause; a prompt appears for the shell command (unless `git status` is auto-allowed; per defaults, `git status` is silently allowed, so use `node --version` as the command to see the prompt).
3. Click **Always allow**, inspect the pattern dropdown, choose **This session**.
Check: running the same command a second time shows no prompt. [UNCERTAIN: exact pattern suggestion varies by command; I did not run this in the IDE, so the expected prompt text is [DOCS]-derived, not [VERIFIED].]

Exercise 3.3: Deny beats allow (read-only inspection)
1. Read `permissions.md` Scopes section. Write down, for rules {user: allow `shell git *`, workspace: deny `shell git push*`}, whether `git push origin main` runs.
2. Expected answer: denied (most restrictive effect wins regardless of scope).
Check: multiple-choice answer "deny"; no files are changed, so it is safe to automate. This exercise deliberately does not create a real `permissions.yaml`, because writing under `~/.kiro` is user-level state.

---

## 6. Checkpoints, revert, fork and rewind

### 6.1 Plain language
Every message you send creates a safety marker. If the agent wanders off, restore the marker and both your files and the conversation return to that point. A different tool, **fork**, copies the conversation up to an earlier turn into a new chat and leaves files alone.

### 6.2 Mechanics
[DOCS: https://kiro.dev/docs/checkpoints.md, full page read]
| Capability | IDE | CLI | Web | Mobile |
|---|---|---|---|---|
| Checkpoints (restore files) | yes | Experimental (v2) | no | no |
| Fork the conversation | 1.4.215+ "Fork conversation" | `/rewind` | no | no |
| Revert last turn's file changes | yes | no | no | no |

IDE:
- "Each time you send a prompt to Kiro, it creates a checkpoint." Checkpoints appear as markers in the chat history; select **Restore** on a marker. This reverts codebase changes Kiro made after it **and discards the conversation after it**.
- **Revert** (button above the chat input after a turn that changed files) only undoes the latest turn's file changes and keeps conversation context. Checkpoints can undo many turns and also rewind context.
- **Fork conversation** (IDE 1.4.215+): in a turn's footer, select **Fork conversation**. A new chat carries the conversation through that turn; the original chat and all files stay unchanged. Local chats only; artifacts are not copied; not offered in workflow step chats, the Agent Focus details panel, or a window attached to one cloud session.
- What is tracked: a snapshot of a file is taken each time Kiro's built-in file-modification tools change it. **Not tracked:** your manual edits (lost if you restore across them), formatter runs, changes by MCP tools, and changes made by bash commands Kiro runs.

CLI:
- `/rewind` (interactive turn picker, newest first, with prompt preview, tool calls and context % per turn) or `/rewind 4`. Creates a new session from that turn; **does not undo file changes**; original session is intact; return with `/chat resume` or `/chat load`.
- Experimental file checkpoints (CLI v2): `kiro-cli settings chat.enableCheckpoint true` or the `/experiment` list. In git repos it auto-enables; otherwise `/checkpoint init`. Commands: `/checkpoint list [--limit N]`, `/checkpoint expand <tag>`, `/checkpoint diff <tag1> [tag2|HEAD]`, `/checkpoint restore [<tag>] [--hard]`, `/checkpoint clean`. A hidden shadow bare git repo tracks files; it does not touch your real repo and is deleted when the session ends. Soft restore keeps files created after the checkpoint; `--hard` deletes them. [DOCS] The settings reference tags `chat.enableCheckpoint` "classic only" [DOCS: https://kiro.dev/docs/reference/settings.md]; whether V3 supports `/checkpoint` is [UNCERTAIN] (checkpoints.md labels it "CLI v2" and V3 is now the default harness).
- Limits: checkpoints exist only for the current session; only files within the working directory modified during the session; many or large files slow it down.

### 6.3 Interactions
- Compaction (file 04) is one-way inside a session; checkpoints/forks are the way to keep an earlier state. A fork preserves the original full conversation [DOCS: compaction.md "Limitations"; checkpoints.md].
- Permissions: checkpoints undo after the fact; permissions prevent beforehand [DOCS: checkpoints.md Related].
- Git: checkpoints are not commits. For a hackathon repo, commit before big agent runs; the docs name "your version control system" as the way to revert beyond checkpoints [DOCS: checkpoints.md].

### 6.4 Misconceptions
1. "Restoring a checkpoint is like git reset for everything." It reverts only files Kiro's own edit tools changed (not shell-made changes), and drops chat after the marker.
2. "/rewind undoes my files." In the CLI it does not.
3. "Fork and checkpoint are the same." Fork keeps files and branches the chat; checkpoint restores files and truncates the chat.
4. "My manual edit is safe." If it touches a file Kiro snapshotted, a restore overwrites it.

### 6.5 Exercises
Exercise 3.4: Checkpoint restore
1. Scratch folder, Accept file changes mode. Prompt 1: `Create a.txt with the text one.` Prompt 2: `Create b.txt with the text two and change a.txt to say uno.`
2. Find the checkpoint marker before prompt 2 in the chat history, click **Restore**.
3. Expected: `b.txt` is gone, `a.txt` reads `one`, and the messages after the marker are removed from the chat.
Check: file contents (`Get-Content a.txt` = `one`, `Test-Path b.txt` = False). Automatable by file state only. [UNCERTAIN: marker location in the UI was not observed by me; steps follow the docs.]

Exercise 3.5: Fork keeps files
1. After the exercise above, send Prompt 2 again, then on Prompt 1's turn footer click **Fork conversation** (IDE 1.4.215 or newer; installed IDE here is 1.5.49).
2. Expected: a new chat opens ending at Prompt 1's turn; `b.txt` still exists on disk because forks never touch files; the original chat still contains both prompts.
Check: `Test-Path b.txt` True; original chat message count unchanged.

Exercise 3.6: Tracked versus untracked changes
1. Ask Kiro to run a shell command that creates a file (`Run: echo hi > shellmade.txt`), approve it, then restore a checkpoint taken before that prompt.
2. Expected per docs: `shellmade.txt` remains, because bash-made changes are not tracked.
Check: `Test-Path shellmade.txt` True after restore. [UNCERTAIN: docs-based expectation; I did not run it.]

---

## 7. Source URLs per section
- Section 1, 2, 3: https://kiro.dev/docs/ide/chat.md, https://kiro.dev/docs/ide/setup.md, https://kiro.dev/docs/ide/0x-reference.md, https://kiro.dev/docs/ide/whats-new-v1.md, https://kiro.dev/docs/ide/chat/slash-commands.md, https://kiro.dev/docs/ide/chat/chat-export.md, https://kiro.dev/docs/ide/chat/chat-in-editor.md, https://kiro.dev/docs/cli/chat.md, https://kiro.dev/docs/cli/chat/session-management.md, https://kiro.dev/docs/cli/chat/queue-steering.md, https://kiro.dev/docs/cli/chat/goal.md, https://kiro.dev/docs/web/autonomous-mode.md, https://kiro.dev/docs/mobile/sessions.md, https://kiro.dev/docs/how-kiro-works.md, https://kiro.dev/docs/specs.md, https://kiro.dev/pricing
- Section 4: https://kiro.dev/docs/ide/chat/autopilot.md, https://kiro.dev/docs/permissions.md, https://kiro.dev/docs/cli/v3/permissions.md, https://kiro.dev/docs/ide/whats-new-v1/permissions.md, https://kiro.dev/docs/privacy-and-security.md, https://kiro.dev/docs/reference/slash-commands.md, https://kiro.dev/changelog/ide, https://kiro.dev/changelog/web, https://kiro.dev/changelog/cli
- Section 6: https://kiro.dev/docs/checkpoints.md, https://kiro.dev/docs/reference/settings.md, https://kiro.dev/docs/compaction.md
- Cross-check pairs: modes (autopilot.md + permissions.md + changelog 1.4.154 agree); Vibe/Spec removal (0x-reference + setup.md agree); checkpoints (checkpoints.md only, plus autopilot.md and privacy page mention checkpoints as revert path). Not found on GitHub: https://github.com/kirodotdev repos (Kiro, powers, KiroCrew, spirit-of-kiro) were not read for these topics; the `Kiro` repo is an issue tracker, not docs [UNCERTAIN: not opened].
