# 13. Memory (IDE and CLI)

Research basis: kiro.dev Markdown twins fetched 2026-11-27. Labels: [DOCS] stated by a page, [VERIFIED] checked empirically (method given), [UNCERTAIN] vague, conflicting or version dependent.
Environment facts: Kiro IDE on this machine reports `1.5.49` via `kiro.cmd --version` [VERIFIED, read-only command]. `kiro-cli` is not installed on this machine (`Get-Command kiro-cli` empty, `~\.local\bin\kiro-cli.exe` absent) [VERIFIED], so no CLI behaviour in this file was run. No UI was driven, so every Memory behaviour below is [DOCS].

## 1. Plain-language explanation

Memory lets Kiro keep small notes about you and your repositories between chat sessions. Examples: a repository's test command, a correction you gave, an approach already ruled out, how you like to work. Kiro stores each as a short record (title, description, content), not a transcript. In a later session Kiro can look up a matching record while it works. [DOCS: memory]

Memory is not Steering. Steering is text you write and Kiro always follows when in scope. Memory is text Kiro learns and may recall. If a rule must hold every time, write Steering. [DOCS: memory]

## 2. Precise mechanics

### 2.1 What a memory is, where it lives
- Each memory is a record with title, description, content. [DOCS]
- Stored locally, per user account, not per workspace. Kiro IDE and Kiro CLI on the same machine share the stored memories, but each app has its own Memory setting. [DOCS: memory]
- The docs give no on-disk path or file format for the memory store. [UNCERTAIN] (see recheck file). Do not tell learners a folder to inspect.
- Each memory has a type and a location/scope:
  - IDE: type shown as **Preference** ("How you like Kiro to work."), **Fact** ("Something true about this repository."), or **Other** ("Not a preference or a fact."). Location is **Global** ("Used in every workspace.") or a repository name. [DOCS]
  - CLI: type plus scope; a repository scope looks like `repo:github/<owner>/<repository>`. [DOCS]

### 2.2 The learn/recall loop
1. The current request, conversation and Steering enter the agent harness as context.
2. The harness may identify useful context and create or refine a memory.
3. In a later session it may retrieve a matching memory while working. [DOCS]

Memory sits next to other context: Steering, session history, compaction, CLI knowledge bases. It adds to them; it replaces none. [DOCS]

### 2.3 IDE controls
Memories icon in the activity bar opens the Memory view. In IDE 1.4.236 or later, the gear in the view's title bar opens the access-level menu. [DOCS]

| IDE access level | Behaviour |
|---|---|
| Use and create automatically | Uses memories, can change them (subject to permissions), creates and refines automatically |
| Use and create when asked | Uses memories, changes them only when you ask; no automatic creation |
| Use but don't create | Read-only: never creates, updates or deletes, even if asked |
| Don't use | Neither uses nor changes memories. This is the default |
[DOCS: memory]

Version notes [DOCS]:
- 1.4.236+: level chosen from the Memories view gear menu; the old setting **Kiro Agent: Memory** is deprecated and points to this menu.
- 1.4.215+: the four levels were renamed; the default is named **Don't use**. Before 1.4.215 the levels were Use and learn, Use but don't learn, Use only, Off (default **Off**). Stored behaviour unchanged.
- 1.4.215+: Memory view and open memory tabs refresh automatically (before: **Refresh Memories** button).
- 1.4.121+: a sub-agent can read its parent's local memories, not change them.
- Changing on/off or to/from "Use but don't create" applies to **new sessions** (notice "Memory settings updated. The change applies to new sessions." with a **Start new session** action). Switching between the two "create" levels applies immediately in open local sessions.
- The Memory setting is a user setting; a workspace-settings value has no effect.
- Workspace trust: in an untrusted workspace Kiro can read memories but cannot add, change or delete them, even at a "create" level. See the Permissions page, "Workspace trust".

Inspecting in the IDE [DOCS]: the Memory view lists Global memories and memories for repositories open in the window. Rows show title, age, one-line summary, type, location. Controls: **Search memories...**, **Sort** (date created), **Filter** (Type, Applies to; **Clear filters**), footer count like `3 of 12 memories`. Click a row to open a tab with Summary, Content, and **Delete**. Deleting asks for confirmation and works even at "Use but don't create". To fix content, ask Kiro in chat (needs a create level and a trusted workspace). In chat, activity appears as collapsible entries **Memory accessed (N)**, **Memory created (N)**, **Memory updated (N)**, **Memory deleted**, **Memory imported**; failures appear as **Couldn't save memory** / **Memory not saved**. The context-usage popup (**Context Usage**) shows a **Memory** row after **Steering files** when memories use context.

### 2.4 CLI controls (V3 only)
Memory in the CLI requires the V3 harness (see 15-cli.md) and the controls appear only in **local** V3 sessions. [DOCS]

Steps: type `/memories` -> select `config` -> under **Memory access** choose a level -> if `read & write`, tick or clear **Automatic memory updates** ("Create and refine memories automatically"; help text "Includes updates after a session ends. Requires read & write access."). [DOCS]

| CLI access (3.5.0+) | Behaviour |
|---|---|
| `read & write` | Use memories and allow changes, subject to permissions |
| `read only` | Use existing memories; no changes or automatic updates |
| `off` | Do not use or change memories |
[DOCS]

- CLI 3.4.0 showed four combined choices instead; 3.5.0 split out the checkbox. Level changes apply to new sessions; the checkbox applies immediately. [DOCS]
- Confirmation messages printed by the panel: `Saved defaults: <level> · Automatic memory updates on|off.`, `Memory access will change to <level> in new sessions.`, and variants for the current session. [DOCS]
- CLI 3.1.0+: sub-agents read the dispatching agent's memories, cannot change them. [DOCS]
- The default CLI access level is not stated on the Memory page. [UNCERTAIN]
- Browse: `/memories` -> `list`. Filter by typing; `ctrl+p` or click previews; `Enter` or double-click opens detail (content, ID, timestamps). CLI 2.34+ (per docs; but Memory itself needs V3): `Ctrl+D` deletes, `y` confirms, `n` keeps. [DOCS]
- In a session, a recall shows a **Memory** entry with `command=get, title=<memory title>`. [DOCS]

### 2.5 Web and Mobile
Memory page: "Memory support coming soon" for Web. The Mobile page states Memory "isn't available in Kiro Web or Kiro Mobile". [DOCS: memory, mobile] Cloud sessions (including CLI/IDE-attached ones) run in a sandbox; the Memory page does not say whether local memories are read there. [UNCERTAIN]

### 2.6 Different thing: Kiro Crew memory
Kiro Crew (a separate open-source personal agent, `kirocrew` CLI) has its own, much larger memory system, documented at /docs/crew/features/memory: six layers (preferences, projects, recent history, semantic, episodic, lessons), files under `~/.kiro/crew/workspace/memory/`, decay rules, `kirocrew learn add "..."`, `kirocrew snapshot`. [DOCS: crew/features/memory]
- It is not the same store as IDE/CLI Memory. The Memory page does not describe any link between them. [UNCERTAIN: relationship]
- Do not run `kirocrew` or install Crew for lab work (repo rules forbid persistent installs).

## 3. Surface availability

| Surface | Memory |
|---|---|
| IDE | Yes. Memories view, 4 levels. Setting UI needs 1.4.236+ (this machine: 1.5.49 [VERIFIED]) |
| CLI | Yes, V3 only, local sessions only. `/memories` |
| Web | "Coming soon" [DOCS] |
| Mobile | Not available [DOCS] |
| Crew | Separate system, richer, own docs |
| VS Code extension | Not stated on the Memory page [UNCERTAIN] |

## 4. Interactions
- Steering: explicit rules win in practice because Memory is advisory context. Use Steering for must-follow rules. [DOCS]
- Compaction/session history: Memory persists across sessions; compaction only shortens one long session. [DOCS]
- Permissions/workspace trust: writes blocked in untrusted workspaces. [DOCS]
- Sub-agents: read-only access to parent memories (IDE 1.4.121+, CLI 3.1.0+). [DOCS]
- Context window: recalled memories cost context (visible in Context Usage). [DOCS]
- Web feature "teaching the agent through PR comments" (GitHub page) is a separate Kiro Web learning behaviour; the docs do not say it writes to this Memory store. [UNCERTAIN]

## 5. Limits and gotchas
- Default is off in the IDE (**Don't use**): a new user sees no memories until a level is chosen. [DOCS]
- Turning Memory on only affects new sessions; start a new session to see it. [DOCS]
- Memory is per user, not committed to the repo, so it does not travel with a git clone and a teammate or a cloud session will not have it. (Inference from "stored locally per user account"; [UNCERTAIN] for cloud sessions.)
- "Use but don't create" blocks Kiro from editing but you can still delete from the view. [DOCS]
- Memory content is not guaranteed to be recalled; it is retrieved "when relevant". [DOCS]
- CLI menu wording changed between 3.4.0 and 3.5.0; screenshots from older versions will differ. [DOCS]

## 6. Beginner misconceptions
1. "Kiro remembers my whole chat." No, it stores short records, not transcripts.
2. "Memory is shared with my team through the repo." No, local to the user account.
3. "Memory replaces steering files." No.
4. "Memory works in Kiro Web / on my phone." Not yet.
5. "Kiro Crew memory and IDE Memory are the same." Different systems.

## 7. Hands-on exercises
Exercise A (IDE, read-only inspection). Open the Memories icon in the activity bar. Expected: a Memory view with a search box, Sort, Filter, and gear in the title bar (1.4.236+). Check: open the gear menu and confirm which level has a checkmark; default state should show **Don't use** selected on a fresh profile. A checker can capture a screenshot or read that the four level names appear.

Exercise B (IDE, change a level). Choose **Use and create when asked**. Expected: notice "Memory settings updated. The change applies to new sessions." with **Start new session**. Click it, then in chat say "Remember that this repo's tests run with `npm test`". Expected: a **Memory created (1)** entry appears in chat listing a title; the Memories view lists the record with type Fact and location = repo name. Verify: open the record tab and read Summary and Content; delete it with **Delete** and confirm. (Changes a user setting; the project's own research rules forbid doing this inside the lab, so run it only as a learner on their own machine.)

Exercise C (CLI, requires V3 and sign-in). `kiro-cli --v3`, type `/memories`, select `config`, set `read only`. Expected line: `Saved defaults: read only · ...` and `Memory access will change to read only in new sessions.` Then `/memories` -> `list` to see the count line. Verify by re-opening `config` and reading the selected level.

Exercise D (concept check, no tools). Given three rules ("always use tabs", "last time the DB needed seeding", "never edit /vendor"), decide which belong in Steering vs Memory. Answer key: tabs and /vendor in Steering (must always hold); DB seeding is a learned Fact.

## 8. Sources
- https://kiro.dev/docs/memory.md (all of sections 1-6)
- https://kiro.dev/docs/crew/features/memory.md (2.6)
- https://kiro.dev/docs/mobile.md (2.5)
- https://kiro.dev/docs/web/github.md (4, Web learning)
- https://kiro.dev/docs/cli/v3.md (V3 requirement context)
- Local check: `kiro.cmd --version` -> 1.5.49 (VERIFIED)
