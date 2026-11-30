# Facts to recheck

Consolidated 2026-11-27. Sections: (1) contradictions between topic files and docs, (2) index of every [UNCERTAIN] item by topic, (3) digest errors in `.kiro/reference/kiro-docs-digest.md`, (4) the merged `_recheck-*.md` files, verbatim and attributed. Nothing here has been resolved by testing. The `_recheck-*.md` files are kept unchanged.

## 1. Contradictions found (docs vs docs, and file vs file)

| # | Topic | Statement A | Statement B | Where | Suggested resolution |
|---|---|---|---|---|---|
| X1 | Custom agents and default steering/skills/AGENTS.md | Steering and skills pages: not auto-included, add `resources` (files 06, 09) | CLI config reference: inherited unless `chat.disableInheritingDefaultResources` (file 10); string absent from IDE 1.5.49 bundle (file 21) | 06, 09, 10, 21; also workspace rules `kiro-writeup-playbook` and digest | Test in IDE and CLI with a marker word. Until then teach "add `resources` to be safe" |
| X2 | Steering scope conflict | `steering.md`: workspace wins (file 06) | `configuration.md`: all scopes merged (file 21) | 06 vs 21 | Test same-named file in both scopes |
| X3 | UserPromptSubmit blocking | File 07: IDE blocks on exit 2 (bundle), CLI V3 never blocks | IDE docs and GitHub issue #11050: did not block in 1.0.337 | 07 vs `_recheck-community` #2 | Live test on 1.5.49 |
| X4 | Hooks on Mobile | File 07: "Mobile: none" | Files 01, 02, 14: Mobile sessions run repo `.kiro/hooks/`; just cannot manage them in the app | 07 vs 01/14 | Clarify: cannot configure, but repo hooks may run |
| X5 | Hook timeouts | `timeout` seconds, default 60 (current schema) | `timeout_ms` 30,000 and `cache_ttl_seconds` shown on several docs pages | 07 | Treat latter as CLI-2.x profile |
| X6 | Exit-2 blocking set | whats-new-v1 lists 3 events | hooks types page lists 5 (adds PreCompact, PermissionRequest) | 07 | Bundle blocks on 5 |
| X7 | Mobile platforms | Files 17, 17a, `llms.txt` header: "mobile (iOS)" | File 14: Android 10+ (Google Play) and iPhone (iOS 26+; TestFlight / Enterprise app) | 14 vs 17/17a | File 14 is more complete; fix wording when teaching |
| X8 | Python requirement for Crew | `getting-started/installation.md`: Python 3.9+ | `crew/installation.md`: 3.12+ | 01/02 vs 17a | Use 3.12 |
| X9 | Crew memory setting names | `memory.persistence_enabled` (Memory, Configuration pages) | `memory.writes_enabled` / `lesson_extraction_enabled` (Troubleshooting) | 17d | See `_recheck-crew` #18 |
| X10 | Crew timeouts | Discord 30 min idle vs Sessions 60 min; auto-approve 30 min vs 6 h; dashboard tokens 1 h vs 20 h | | 17d | Layer differences probable |
| X11 | Heartbeat default | Quickstart: Heartbeat checked by default | how-bots-work: off by default | 17b | Test in Crew UI |
| X12 | Crew app registry path | publishing.md: `src/kiro_crew/apps/app-registry.json` in Crew repo | KiroCrewApps README: `catalog/official-registry.json` | 17e | Use KiroCrewApps repo |
| X13 | Default permission mode on fresh IDE | privacy-and-security.md: Autopilot is default | autopilot.md recommends Supervised, no default stated | 03 | Check clean profile |
| X14 | IDE chat export | `ide/chat.md`: Markdown | `chat-export.md`, whats-new-v1: zip with `session.json` + `messages.jsonl` | 03 | Right-click tab test |
| X15 | `/compact` in IDE | compaction.md: no manual compaction | whats-new-v1: works in chat input; slash-commands page: not in menu | 04 | Type `/compact` in IDE |
| X16 | Compaction session | cli/chat/context.md: creates new session | compaction.md: same session | 04 | CLI test |
| X17 | CLI `Ctrl+S` | queue-steering.md: steer/queue toggle | slash-commands.md: fuzzy search | 03, 15 | CLI test |
| X18 | CLI `Ctrl+T` | `/transcript` | tangent toggle (V2) | 15 | CLI test |
| X19 | CLI `/guide`, `/tools trust` | setup.md and slash-commands.md list them | terminal-ui.md, acp-migration.md, exit-codes.md: V2 only | 15 | Treat as V2 |
| X20 | Custom agent file format | custom-agents troubleshooting: `.json` only; cli/setup.md: `.yaml` example | File 10: `.md` and `.json` with identical fields | 02, 10, 22 | File 10 is the reference-based view |
| X21 | `/checkpoint` in CLI V3 | checkpoints.md: "Experimental (v2)" | settings.md: `chat.enableCheckpoint` "classic only" | 03 | CLI test |
| X22 | Cloud Preview label | GitHub README: Preview | docs pages: no label | 01/02 | Minor |
| X23 | `file://` path base in agents | IDE what's-new: workspace-root-relative | config reference: relative to agent file | 10 | IDE test |
| X24 | Remote MCP on Web | overview/sandbox page: supported | `mcp/usage`: not supported in Web | 08 | Web test |
| X25 | Agent Skeleton (2025) classification | File 20 heading: "Skeleton Crew entry, Bonus Blog Post winner" | `_recheck-community` B8: Devpost shows only "Bonus: Blog Post"; not a Skeleton Crew winner | 20 vs `_recheck-community` | Do not call it a category winner |
| X26 | InteractionKit | Devpost: 17 gestures | README table: 19 | 20 | Self-reported mismatch |
| X27 | Workspace rules vs findings | `skeleton-crew-strategy` calls InteractionKit "Skeleton Crew-style"; Devpost category not displayed | confirmed Skeleton Crew winner 2025 = Impulse Kit | 20 | Treat category claim as unconfirmed |
| X28 | Cloud plan list | Web page: Pro, Pro+, Pro Max, Power | mobile setup: also Teams, Enterprise | 14 | Teams/Enterprise included |
| X29 | Crew `.kiro/skills` | Docs name only `~/.kiro/crew/skills/` | Unknown if `.kiro/skills/` is read | 17b | Crew test |
| X30 | Auto on Free plan | models.md table: Free ticked | pricing summary: names only open-weight models and Sonnet 4.5 | 04 | Check pricing page |
| X31 | Crew "needs Kiro CLI" vs bundled | Crew docs: desktop bundles Kiro CLI | other Crew pages: needs signed-in Kiro CLI | 17, 17a | Minor |

## 2. Index of [UNCERTAIN] items

Full item text is in section 4 under the named source. Counts are as recorded by each researcher. Several items overlap (custom-agent inheritance appears in five lists).

| Topic | Count | Source section | Key items |
|---|---|---|---|
| Overview/install (01, 02) | 8 | `_recheck-overview-install` | Python 3.9 vs 3.12; Cloud "Preview"; CLI agent file format; stale Learn-by-Playing hook format; AWS prerequisites; IDE current version; iOS rollout; Web hooks |
| Chat/context (03, 04) | 19 listed (30 tagged) | `_recheck-chat-context` | export format, `/compact`, compaction thresholds and credit cost, default mode, trial/add-on credit order, effort setting, context meter |
| Specs (05) | 11 | `_recheck-specs` | hand-written `.config.kiro`, Quick Spec variant, `### Requirement` colon rule, task graph requirement, Verify First, no PBT evidence |
| Steering/hooks (06, 07) | 13 | `_recheck-steering-hooks` | agent inheritance, `fileMatch` definition, `auto` fields, AGENTS.md precedence, exit-2 set, timeouts, Windows shell |
| MCP/Powers/Skills (08, 09) | 15 | `_recheck-mcp-powers` | Web remote MCP, `autoApprove` name form, clientSecret, plugin.json fields, remote `type` value, activation mechanism |
| Agents/perms/workflows (10 to 12) | 17 | `_recheck-agents-perms` | `file://` base, inline hooks, Approve for me availability, IDE trust prompt, bundled recipes list |
| Memory/cloud/CLI/ACP (13 to 16) | 17 | `_recheck-cloud-cli` | memory storage, cloud memory, `/guide`, `/tools trust`, delegate on V3, ACP editor list |
| Crew (17 series) | 29 | `_recheck-crew` | python, service on Windows, heartbeat, timeouts, memory keys, registry path, bonus-prize "top 50" semantics |
| Community (18 to 20) | 10 | `_recheck-community` | powers token numbers, GitHub gotchas, `.kiro.hook` compatibility, 2026 entries unverified |
| Config/troubleshooting/enterprise (21 to 23) | 15 | `_recheck-config-trouble` | steering merge vs override, global hooks in IDE, logs folder undocumented, IDE settings precedence, enterprise preview regions |
| Interactivity | 14 | `_recheck-interactivity` | Codespaces, `kiro://` clone link, Web link badges, hooks in Restricted Mode, prompts in IDE, GitHub Actions in template copies, folder-open walkthrough |

Highest-impact items for anyone teaching beginners (verify first):
1. X1/X2 (steering inheritance and scope merging).
2. X3 (UserPromptSubmit blocking).
3. Legacy `.kiro.hook` vs `.kiro/hooks/*.json` (`_recheck-community` 7, `_recheck-overview-install` U4).
4. Default permission mode on a fresh IDE (X13).
5. Whether an IDE hand-made spec folder without `.config.kiro` gets full UI (`_recheck-interactivity` U9).
6. Compaction details (X15, X16, thresholds).
7. Kiro Web/Mobile trust and hooks (U5, U6, X4).

## 3. Where the shallow digest (`.kiro/reference/kiro-docs-digest.md`) was wrong or incomplete

Wrong (stated as fact, contradicted by docs or the bundle):
- Hook trigger names: digest uses `PromptSubmit`, `FileCreate`, `FileSave`, `FileDelete`, `PreTaskExecution`, `PostTaskExecution`. Correct: `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `PostTaskExec`.
- Vibe vs spec: "Vibe chat can be promoted: say 'Generate spec'" is not in any page; the Vibe/Spec picker was removed in IDE 1.0 (workflows are built-in agents).
- Checkpoints: CLI `/rewind` forks the conversation and does not undo files.
- Custom agent formats: `.md` and `.json` support identical fields.
- Agent permissions: omits `evaluate`, scope-less precedence (most restrictive wins), workspace trust gating, `.kiroignore` write-deny.
- MCP: "workspace overrides user" omits the agent layer (Agent > Project > Global; whole-entry replacement).
- Mobile is not iOS-only; Android and iOS (with a split rollout).
- Hooks on Mobile "no" is misleading (repo hooks run in cloud sessions).
- Crew: "install via App Store or `kirocrew app dev`": install is `kirocrew app install <path|git-url>`.
- Digest says custom agents never auto-load steering: disputed (X1).
- Digest says exit 2 blocks only PreToolUse: also PreTaskExec, PreCompact, PermissionRequest, IDE UserPromptSubmit.
- Models: lists Fable 6x/GPT 6.2 Astra as available without noting Enterprise-only; list outdated by Nov 2026 (Grok 4.7, Haiku 5.5 GA).

Incomplete:
- EARS: only the WHEN form shown; IDE uses six patterns; bugfix patterns missing.
- Specs: no `.config.kiro`, tasks.md grammar, task dependency waves, Run-all semantics, PBT/Analyze Requirements surface limits, Plan mode limits, bugfix.md headings, `Ctrl+X`, `#spec`.
- Billing: prices, add-on rate and packs, trial rules (Nov 1, 2026), proration, 80% notice, team pooling.
- Reasoning effort levels; compaction thresholds and manual compaction; permission modes (Supervised, Accept file changes, Approve for me) and `permissions.yaml` location `~/.kiro/workspace-roots/<hash>/`.
- Sandbox details (off by default, `sandbox.json` keys); workflows (opt-in keys, locations, limits, bundled agents); Memory feature; Kiro for VS Code extension; remote SSH/Dev Containers; Configuration Sync; cloud limits (10 sessions, 90 days, regions).
- Steering: `auto` inclusion, `fileMatchPattern` arrays, file references, limits (32 files, 100,000 chars, 50,000 per file, 1 MiB), AGENTS.md.
- MCP: `autoApprove`, `disabledTools`, env-var approval, install links, Tool Search, OAuth per surface, registry, `mcpSandboxing`.
- Skills locations and mechanics; Powers history and plugin format (Aug 7, 2026), GitLab import.
- Hooks: `confirm` block, structured decisions, Pre/Post Compaction, PermissionRequest, SubagentStop, global hooks, IDE ignoring agents with inline `hooks`.
- CLI: V3/V2 resolution, install commands, auth precedence, device flow, `ksk_` keys, exit codes, `stream-json`; ACP hidden command and harness choice.
- Crew: runs on Kiro CLI over ACP, versions, bots, separate hooks system, Task Runner caps, channel list, deploy costs, bonus-prize rules (top 50, same GitHub account), LTS, multi-instance, memory layers.
- Learn by Playing: not covered; `.kiro` absent on `main`/`challenge` of spirit-of-kiro.
- Config: agent scope and enterprise `managed-settings.json` layer missing.
- New features since the digest: Memory, Approve for me, local sandbox, Pre/Post Compaction hooks, PermissionRequest hook, Kiro for Android, Remote SSH/Dev Containers, IDE 1.5.x line.

Environment gotchas found along the way (not Kiro behavior):
- `.md` twins strip JSON blocks and `{{...}}`/`${...}`; use HTML pages.
- PowerShell 5.1 `Set-Content -Encoding utf8` writes a BOM that breaks `JSON.parse`; kiro.dev pages show mojibake if read with the wrong encoding.
- Devpost returns HTTP 403 to plain fetch; Playwright worked.

## 4. Merged recheck lists (verbatim, with source attribution)

Each block below is the unchanged content of the named file in this folder.

---

### Source: _recheck-agents-perms.md


#### agents-perms (files 10, 11, 12) — researched 2026-11-27

##### [UNCERTAIN] items (17)
1. [10] `file://` path base in `resources`: IDE what's-new says workspace-root-relative; config reference says prompt URIs are relative to the agent file's directory. Test in IDE.
2. [10] Inline `hooks` in agent files: what's-new says IDE ignores agents that contain `hooks`; the config reference does not say so. Use standalone `.kiro/hooks/*.json` for cross-surface hooks.
3. [10] Whether custom agents inherit default steering/skills/AGENTS.md in the IDE (CLI docs say yes unless `chat.disableInheritingDefaultResources`). Conflicts with steering file skeleton-crew/playbook rule "custom agents need resources to load steering".
4. [10] Custom-agents troubleshooting page is stale (`.json` only, `allowedTools`, `/agent list`, `/agent schema`); which slash commands exist in V3 unconfirmed (kiro-cli not installed).
5. [10] `tools` entry `web_fetch` (IDE what's-new) vs category tag `web` (reference).
6. [10] Validation sub-agent: gradual rollout, per-account availability.
7. [10] Crew agent `tools` vocabulary (`fs_read`, `grep`) vs V3 selectors; relationship not documented.
8. [11] Approve for me availability (needs trust classifier; "where Kiro offers it").
9. [11] Exact IDE workspace-trust prompt (pages describe effects, not IDE UI).
10. [11] IDE default of `kiroAgent.agentIgnoreFiles`; page says to add `.kiroignore`.
11. [11] What happens to workspace-scope permissions when the folder is moved/renamed (path hash).
12. [12] Whether Mobile can run workflows (only Web is listed).
13. [12] Workflows option may be absent per account (staged rollout).
14. [12] Exact current list of bundled recipes (not enumerable offline; none found in local IDE 1.5.49 files).
15. [12] Model names in the `feature-pipeline` description (`claude-fable-5`, `gpt-5.6-sol`, "Opus 5") not confirmed against any model list.
16. [12] github.com/kirodotdev not searched for recipe/agent examples within time budget.
17. [10] Exercise D error wording when an orchestrator spawns an agent not in `tools` (not run).

##### Where the shallow digest (kiro-docs-digest.md) was wrong or incomplete
- Line 48: says `.md` agents support only name/description/model/tools/permissions and `.json` "adds" resources/prompt/mcpServers. Docs: both formats support identical fields (JSON uses `prompt`, Markdown uses the body).
- Line 29 (and playbook): "Custom agents do NOT auto-load steering". CLI docs: custom agents inherit default steering, skills and AGENTS.md unless `chat.disableInheritingDefaultResources` is true. IDE behaviour unstated.
- Line 50: permissions "deny overrides ask overrides allow" omits the fourth effect `evaluate` (Approve for me) and that there is NO scope precedence (most restrictive wins), plus Kiro-scope hard denies/asks, workspace trust and `.kiroignore` write-deny.
- Line 9: says optional OS sandbox but gives no detail: off by default, IDE 1.3+/CLI 2.31+, `sandbox.json` keys `enabled`/`networkAccess`/`mcpSandboxing`, project can only tighten global.
- Line 49: workflows are summarised in one line; missing: opt-in setting keys (`kiroAgent.workflows.enabled`, `chat.enableWorkflows`), recipe locations/suffixes, node types, limits (50 steps, depth 8), bundled `wf-*` agents, three bundled recipes, CLI/IDE controls. Also name collision with Crew Workflows (Python) and the IDE "Start with a workflow" agent chooser.
- Line 8: "workspace trust in ~/.kiro/workspace-roots/" is incomplete: workspace trust also gates loading of the repo's agents, steering, MCP config, skills and workflows; the CLI trust screen is 2.33+.
- Digest never mentions: `permissions.yaml` paths, presets, enterprise `managed-settings.json`, `excludedTools`, `includePowers`, `welcomeMessage`, `/upgrade-agent`, sub-agent permission rule (parent policy intersects).
- Markdown-twin gotcha: the `.md` twin of workflows/authoring drops `{{...}}` in inline code/tables. Anyone scripting extraction should use the HTML page.
- Local env gotcha: PowerShell 5.1 `Set-Content -Encoding utf8` writes a BOM that breaks `JSON.parse` in the documented `command` watch example.

---

### Source: _recheck-chat-context.md

### Recheck list: chat-context agent (files 03 and 04)

Date: 2026-11-27. Each item is tagged [UNCERTAIN] in the topic files (14 tags in 03, 16 in 04, 30 total; items that share one root cause are grouped below).
Per-item action: re-read the named page or test in the IDE before the curriculum states it as fact.

#### A. Docs conflicts or vague statements
1. Export format of an IDE chat: ide/chat.md says Markdown (.md), ide/chat/chat-export.md and whats-new-v1.md say a zip with session.json and messages.jsonl. Right-click the tab and test. (03, section 3)
2. CLI `Ctrl+S`: queue-steering.md says it toggles steer/queue; reference/slash-commands.md says it fuzzy-searches commands and context files. (03, section 3)
3. Manual compaction in the IDE: compaction.md says none; whats-new-v1/compaction.md says `/compact` works in chat input; ide/chat/slash-commands.md says `/compact` is not in the IDE menu. Type `/compact` in the IDE chat to settle. (04, section 2.3)
4. Compaction creates a new session (cli/chat/context.md) or continues in the same session (compaction.md). (04, section 2.3)
5. IDE 1.x automatic compaction threshold is not stated (IDE 0.x said 80%; CLI V3 default is 80). (04, section 2.2)
6. What "80%" counts on two-tier context models. (04, section 2.3)
7. Whether compaction itself costs credits: not stated anywhere. (04, section 2.4)
8. Default permission mode on a fresh IDE install: privacy-and-security.md calls Autopilot the default; autopilot.md recommends Supervised for new users and gives no default. Check Settings > Agent > Agent Autonomy on a clean profile. (03, section 4.1)
9. IDE workspace trust prompt wording and flow: only the CLI flow is documented in permissions.md. (03, section 4.2)
10. `/checkpoint` in CLI V3: checkpoints.md labels it "Experimental (v2)"; reference/settings.md says `chat.enableCheckpoint` is "classic only". (03, section 6.2)
11. Crew availability of permission modes, checkpoints and fork: Crew pages were out of scope. (03, section 1.3)
12. "Smart intent detection" is described as automatic with no guarantee. (03, section 1)
13. Order of use between trial credits and add-on credits is not stated. (04, section 4.4)
14. Meaning of "keep the $20 discount" for pre-Nov-1 upgraders (pricing FAQ). (04, section 4.3)
15. How hackathon grant credits are ordered against plan, trial and add-on credits. Also the grant itself is only in the workspace rules file; re-check on Devpost. (04, section 4.7)
16. Context-provider details: open-file inclusion depth, `#codebase` and `#docs` semantics, any per-provider limits are undocumented. (04, section 1.2 and 1.6)
17. Free-plan listing of Auto: models.md table ticks Free for Auto; the pricing page summary names only open-weight models and Sonnet 4.5. (04, section 3.2)
18. IDE settings key for default effort; none found. (04, section 3.4)
19. Location and wording of the IDE context usage meter: docs say it exists in all surfaces but not where. (04, exercise 4.4)

#### B. Not executed by me (documented, not verified)
20. Exercises 3.2, 3.4, 3.5 (UI marker location), 3.6, 4.1, 4.2, 4.5, 4.7, 4.8: written from docs; the CLI is not installed on this machine and I made no UI interaction in the IDE.
21. Shallow digest phrase "Vibe chat can be promoted: say 'Generate spec'": no page I read contains this; vibe-to-spec path is the "Build with spec" button or switching agents.
22. kirodotdev GitHub repos and kiro.dev blog were not read for these topics.

#### C. Places the shallow digest (`kiro-docs-digest.md`) was wrong or incomplete
- Section 2 "Vibe chat can be promoted": the Vibe/Spec picker was removed in IDE 1.0; sessions start in the Default agent and workflows are chosen as built-in agents (Spec, Plan, Bug Fix, Quick Spec). (File 03, section 2)
- Section 8 model list presents Fable 6x as available; Fable 5.1/5.2 and GPT 6.2 Astra are Enterprise-only. (File 04, section 3.2)
- Section 8 plan list omits prices ($0/$20/$40/$100/$200 per month), add-on rate ($0.04/credit, $5 to $100 packs, 5 packs max, 12-month expiry), first-upgrade free month and 500 trial credits (from Nov 1, 2026), second-level proration, 80% usage notification, and team credit pooling ($20 per seat, 500 credits per seat). (File 04, section 4)
- Section 8 "Checkpoints and rewind undo agent changes": CLI `/rewind` forks the conversation and does not undo files; IDE has three distinct tools: Revert (last turn), Restore checkpoint (files plus context), Fork conversation (IDE 1.4.215+, files untouched). (File 03, section 6)
- Section 8 "Compaction summarizes old history automatically": omitted manual `/compact` (CLI), thresholds, and the doc conflicts above. (File 04, section 2)
- Section 8 omitted permission modes: Supervised, Accept file changes (formerly Autopilot), Approve for me (IDE 1.4.154, Nov 10, 2026), their relation to `permissions.yaml`, and the fact that workspace permission rules live outside the repo at `~/.kiro/workspace-roots/<hash>/permissions.yaml`. (File 03, section 4)
- Section 8 reasoning effort: omitted the five levels (`low`, `medium`, `high`, `xhigh`, `max`; GPT-5.6 also `none`), per-surface mechanics and precedence. (File 04, section 3.4)
- Digest Section 1 turn-loop line matches how-kiro-works.md; no correction needed there.

---

### Source: _recheck-cloud-cli.md

### Recheck list: cloud-cli step (files 13 to 16)

Source date: kiro.dev Markdown twins fetched 2026-11-27. Not verifiable here: `kiro-cli` is not installed (Get-Command empty); IDE is 1.5.49 (`kiro.cmd --version`). No sign-in, no cloud session, no CLI run.

#### [UNCERTAIN] items (count: 17)
1. Memory: on-disk location and format of the memory store not documented (13).
2. Memory: default access level in the CLI not stated (13).
3. Memory: whether cloud sessions read local memories is not stated (13/14).
4. Memory: relation between Kiro Web "learning from PR comments" and Memory not stated (13).
5. Memory: whether the VS Code extension supports Memory not stated (13).
6. Memory vs Kiro Crew memory: no documented link between the two stores (13).
7. Cloud: plan list differs between pages (Web page lists Pro, Pro+, Pro Max, Power; mobile setup also lists Kiro Teams and Kiro Enterprise) (14).
8. Cloud: CLI minimum for cloud attach cited as v2.17, yet `--cloud` is described as V3-only, so the practical minimum for creating is 3.x (14).
9. CLI: `/guide` conflict. cli/setup.md and slash-commands.md say `/guide` switches to the Guide agent; terminal-ui.md says "CLI 2.x only", v3/acp-migration.md says retired, exit-codes.md says V3 has no guide agent and `--agent kiro_guide` exits 4 (15).
10. CLI: `/tools trust|untrust|reset` shown in slash-commands.md and cli/setup.md; terminal-ui.md says per-tool trust and reset are CLI 2.x-only in V3 (only `trust-all` remains) (15).
11. CLI: `Ctrl+T` documented both as transcript (terminal-ui, `/transcript`) and as tangent toggle (V2 experimental) (15).
12. CLI: `Ctrl+S` documented as steer/queue toggle (queue-steering.md) and as fuzzy search of commands/context files (slash-commands.md) (15).
13. CLI: whether experimental `delegate` works on V3 is not stated; page only says deprecated in favour of sub-agents (15).
14. CLI: slash-commands.md `/chat save` examples with `.json` and `/save`, `/load` entries are CLI 2.x style; V3 uses zip archives (15).
15. ACP: which third-party editors besides JetBrains and Zed are officially supported is not listed; Windows install path of `kiro-cli` for editor config not stated (16).
16. ACP: whether stdout must stay protocol-only is implied, not stated (16).
17. ACP: `agentInfo.version: "1.5.0"` in the doc example is illustrative; unclear if real format (16).

#### Where the shallow digest (kiro-docs-digest.md) is wrong or incomplete
- Mentions no Memory feature for IDE/CLI (only Crew memory). Missing: levels, versions, Memories view, `/memories` (13).
- "Web / Mobile (iOS)": Mobile is Android (Google Play, Android 10+) and iPhone (iOS 26+; TestFlight for social/Builder ID, Kiro Enterprise App Store app for org sign-in) (14).
- Does not give the 10-concurrent-session limit, 90-day session expiry, no Supervised mode in cloud, Configuration Sync folders and limits, VPC option, Web GitHub/GitLab details (14).
- "Headless / CI: IDE no; CLI yes": correct, but missing that headless defaults to V2 unless `--v3`/`--trust-all-tools`/`--cloud` are used, exit codes 0/1/3/4, `stream-json` (15).
- Does not state that `kiro-cli acp` is hidden, ACP harness choice via `acp.agentEngine`, V3 vs v2 extension methods, editor config paths (16).
- Digest says global hooks live in `~/.kiro/hooks/` (CLI V3): consistent with configuration.md, which lists them for both IDE and CLI.
- Digest workspace trust path `~/.kiro/workspace-roots/` matches configuration.md (permissions.yaml per workspace root), no error found.

---

### Source: _recheck-community.md

### Recheck list: community agent (files 18, 19, 20)

Date: 2026-11-27. Part A lists every [UNCERTAIN] item (10). Part B lists where the shallow digest (`.kiro/reference/kiro-docs-digest.md`) or the workspace steering files were wrong or incomplete.

#### Part A. [UNCERTAIN] items
1. **Powers launch token numbers** (file 18, section 4). The Dec 3, 2025 post says five MCP servers can use 50,000+ tokens (about 40 percent of a context window). This is the post's own estimate, not a measured constant. Do not teach as a fact.
2. **Does Prompt Submit block on a non-zero exit?** Docs for CLI V3 say it never blocks (use PreToolUse). The IDE-side docs and issue https://github.com/kirodotdev/Kiro/issues/11050 conflict (the issue reports it does not block in IDE 1.0.337 though a docs passage said it would). File 07-hooks.md says IDE code blocks on exit 2. Needs a live test on the current IDE build before teaching.
3. **All GitHub "known gotchas" in file 19 section 2** (#12502 steering 32-file limit, #10804 `inclusion: auto`, #11467 fileMatch in multi-root, symlink issues, #12451 and #12536 powers loading, etc.). They are open reports as of 2026-11-27 with versions 1.0.293 to 3.4.0. They may be fixed in later releases. Retest each before the curriculum asserts it.
4. **Bring-your-own API key / Bedrock model** (issues #695, #34). Open feature requests; current docs may offer a different model path. Check the models docs.
5. **Crew App manifest `app.json` and `kirocrew app dev`** (from the digest) were not confirmed in the KiroCrewApps README. Covered by the Crew files.
6. **InteractionKit gesture count**: Devpost says 17, the README table lists 19 entries. Self-reported mismatch.
7. **Whether the current IDE still reads the 2025 `.kiro.hook` file format.** The InteractionKit repo (grand prize) ships three `.kiro.hook` files. Current docs say `.kiro/hooks/*.json` was introduced in IDE 1.0. No doc I read states backward compatibility for `.kiro.hook`. Test: copy the repo's hook into a throwaway workspace on the current IDE and see whether it appears in the hooks panel.
8. **2026 Devpost entries** (nullspec, Skeleton Crew, GhostOps, MicroAgent): only the opening snippets were read; claims about their design are unverified. Gallery for 2026 is unpublished.
9. **Powers directory vs MCP directory overlap.** https://kiro.dev/powers shows an "MCP servers" filter and https://kiro.dev/mcp lists 22 servers; I did not reconcile whether they are the same list.
10. **Whether the `{filePath}` placeholder used in 2025 askAgent hook prompts is still substituted in v1 `agent` prompts.** Not stated in the docs I read; see 07-hooks.md.

#### Part B. Where the shallow digest or workspace steering was wrong or incomplete
1. **Hook trigger spellings (digest section 5)** are wrong. The digest lists PromptSubmit, FileCreate, FileSave, FileDelete; the docs example JSON uses `PostFileSave`, `Stop` and 07-hooks.md lists `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`. Also the digest did not mention that 2025 tutorials and repos use a different file format (`.kiro.hook`, `when`/`then`).
2. **Global hooks** (digest says `~/.kiro/hooks/` is "global, CLI V3"). Incomplete: the changelog entry IDE 1.0.182 (Jul 20, 2026) is titled "Global Hooks, Session Search, and Reliability Fixes", and the Aug 3, 2026 harness post says global hooks shipped to all clients. [VERIFIED]
3. **Steering limits missing from the digest**: open issue #12502 (CLI 3.4.0) reports 32 files or 100,000 characters per `file://` reference, with silent drops. Also `inclusion: auto` reportedly inactive (#10804), `fileMatch` not crossing roots in multi-root workspaces (#11467), symlinked steering ignored (#9787).
4. **Digest section 8 (models)**: it lists GPT-5.6 Sol/Terra/Luna and Fable 6x. The changelog since then added GPT 6.2 Astra (Preview, Enterprise, 7.2x, 14.4x over 272K tokens, Nov 25, 2026) and Claude Fable 5.2 (Preview, Enterprise, 6x, Nov 23, 2026), Grok 4.7 (Nov 10, 2026), Haiku 5.5 GA (Nov 4, 2026). The digest numbers for Haiku/Luna/Sonnet were not rechecked by me. Pricing tiers: Pro Max ($100/month) was introduced Jun 10, 2026; the digest lists it correctly but without a price.
5. **Digest does not mention these shipped features** (all in the changelog): Memory (CLI 2.29.0 Oct 9 and IDE 1.4.0 Oct 19, 2026, off by default), Approve for me (CLI 2.36.0 Oct 29; IDE 1.4.154 Nov 10; Web Nov 6), local command sandbox (IDE 1.3.0 and CLI 2.31.0, Oct 13, 2026), Pre/Post Compaction hooks (Nov 5), PermissionRequest hook and `updatedInput` rewriting (CLI 3.4.0 Nov 16; IDE 1.4.236 Nov 18), SubagentStop hooks and `/compact <instructions>` (CLI 3.6.0 Nov 23), Kiro for VS Code extension (1.5.0, Nov 19, needs VS Code 1.145+), Kiro for Android (Nov 12), remote SSH and Dev Containers in the IDE (1.5.11, Nov 20), IDE 1.5.x patch line to 1.5.49.
6. **Digest: "Powers (Agent Plugins format ... older POWER.md still works)"** is correct, but the Agent Plugins support date is Aug 7, 2026 (blog "Kiro powers now support Agent Plugins", IDE 1.0.288), and the Powers launch was Dec 3, 2025 (IDE 0.7). Added.
7. **Digest "Crew" section**: the repo is `kirodotdev/KiroCrew` (Apache-2.0), 0.13.0 on Nov 19, 2026 (conductor mode, formerly Ultra Mode). The App catalog is a separate repo `kirodotdev/KiroCrewApps` that holds data and schemas only.
8. **Workspace steering `skeleton-crew-strategy.md`**: 
   - "Agent Skeleton" is listed as a pattern from 2025 entries. Its Devpost prize is only "Bonus: Blog Post"; it is not a Skeleton Crew winner. Its KIRO_USAGE.md describes application-level Python hooks and MCP toolsets as if they were Kiro hooks and MCP; the repo's `.kiro` folder contains only one spec (no hooks, no steering, no mcp.json) and its steering sits in `docs/steering/`. [VERIFIED]
   - "Extension Bro" and "Dashtact" are listed as pattern examples; I confirmed Extension Bro was submitted with no winner label on its Devpost page. Dashtact was not checked.
   - "Grand prize 2025 was a Skeleton Crew-style entry (Kiro InteractionKit)": Devpost says "Winner, Overall Prize: 1st Place". Its submission category is not displayed on the page I read, so "Skeleton Crew entry" is plausible (it is a template plus two apps) but not confirmed. 
   - The strategy file's description "3 hooks ... steering docs on architecture and testing ... Context7 MCP ... a setup script" is accurate. It omits that the same repo's optional PBT/test tasks were never executed (14 of 26 tasks unchecked in Math-O-Lantern, all optional).
   - The confirmed 2025 **Best Skeleton Crew** winner is **Impulse Kit** (https://devpost.com/software/impulse-kit), which the steering file does not mention.
9. **Workspace steering `kiroween-2026-hackathon.md`** says the Kiroween 2026 page lists `Kiroween 2026 deadline: 2:00 PM PT`. The Devpost resources page shows "Dec 4, 2026 @ 5:00pm EST" and the gallery page shows "@ 2:00pm PST"; they are the same instant (5 pm ET equals 2 pm PT). Fine, but note both spellings appear.
10. **2025 winners announcement date**: the 2025 rules page says "on or around Friday, January 30, 2026". The 2026 rules page says "on or around February 3, 2027". Consistent with the steering file ("around Feb 3, 2027").
11. **Digest: Hooks surfaces table** says Hooks are "partial triggers" on Web and "no" on Mobile. The hook types docs say Web runs Prompt Submit, Agent Stop, Session Start, Pre Tool Use and Post Tool Use; the Mobile column shows ticks that my text extraction could not distinguish. File 07-hooks.md says "Mobile: none". Left to that file.
12. **Fetch quirk**: PowerShell and similar tools decode kiro.dev pages with mojibake for curly quotes and dashes; always read as UTF-8.

---

### Source: _recheck-config-trouble.md

### Recheck list: config scopes, troubleshooting, enterprise/extensions (2026-11-27, IDE 1.5.49, CLI docs to 3.6.x)
Files: 21-config-scopes-and-precedence.md, 22-troubleshooting-diagnostics.md, 23-enterprise-extensions-overview.md. Agent: config-trouble.

#### A. [UNCERTAIN] items (15)
C1. Steering conflict rule. https://kiro.dev/docs/configuration.md "Resolving conflicts" says steering from all scopes is merged (not overridden). https://kiro.dev/docs/steering.md (via file 06) says workspace wins on conflict. Same-name file handling is undocumented. Test: put `scope-test.md` with different codewords in `~/.kiro/steering` and `.kiro/steering` (global write is manual only) and ask the codeword.
C2. Do custom agents inherit default steering, skills and AGENTS.md? Steering and skills pages say no (add `resources`); the CLI configuration reference says yes unless `chat.disableInheritingDefaultResources`. Also logged in `_recheck-steering-hooks.md` item 1 and file 09/10. The string `disableInheritingDefaultResources` is absent from the IDE 1.5.49 bundle [VERIFIED: string search], so the setting may be CLI only.
C3. Global hooks folder `~/.kiro/hooks/`: configuration.md lists it as global scope generally; hooks page (file 07) says CLI V3. Whether the IDE loads it is unknown. The folder exists on this machine.
C4. `~/.kiro/logs/<timestamp>-<pid>/{kiro.log,mcp.log,powers.log}` exists on disk [VERIFIED] but no docs page describes it, who writes it, or retention.
C5. Custom agent file formats: custom-agents troubleshooting says the file needs a `.json` extension; the custom-agents pages (file 10) also describe `.md` agents with front matter.
C6. Cloud config in local sessions: configuration.md says new local CLI sessions load cloud steering, agents, skills, powers, hooks; cloud-sessions page describes IDE 1.0.437+ showing cloud items read-only. Same-name local vs cloud resolution is undocumented.
C7. Skills: configuration.md lists skills as "all scopes merged"; the skills page says same name, workspace overrides global. Probably consistent (merge by name) but not stated.
C8. CLI workspace settings: reference/settings.md says `--workspace` stores a project value but does not name the file; file 04 says `.kiro/settings/cli.json` for `chat.modelDefaults`.
C9. IDE (VS Code-style) editor settings precedence and file locations are not documented by Kiro. `%APPDATA%\Kiro\User\settings.json` exists [VERIFIED]; workspace override presumed from VS Code, not tested.
C10. Logs or diagnostics for Web and Mobile sessions: none documented.
C11a. Commands `kiroAgent.debug.captureLog` and `captureLLMLog` ("Capture logs", "Capture LLM logs") exist in the manifest [VERIFIED] but are undocumented.
C11b. Only one Kiro extension (Kiro for VS Code) is documented; requirement "VS Code 1.145 or later" taken from the setup page, not tested; the extension was not installed.
C11c. Extension registry page: only the Windows section was read by me in detail; its sample policy cites version 0.11.133, so the page may predate current behaviour. macOS and Linux sections not read.
C11d. Enterprise Management is a preview with Region limits (us-east-1, eu-central-1); everything in file 23 is docs only, no console access.
C12. All GitHub issue statuses in file 22 section 5 (from file 19 snapshot of 2026-11-27) may have changed, and the underlying behaviours were not retested.

#### B. Errors in the shallow digest (`kiro-docs-digest.md`) or earlier files, corrected in my files
1. Digest line 40 (MCP): "workspace overrides user" omits the agent layer. Correct: Agent > Project > Global, whole-entry replacement by server name [DOCS: configuration.md, mcp/configuration.md].
2. Digest line 25 (steering): "Workspace wins on conflict" is stated as fact, but configuration.md says all scopes are merged. Both are docs claims; see C1.
3. Digest line 33 (hooks): global hooks listed as "CLI V3" only; configuration.md lists `~/.kiro/hooks/` as a global scope without that limit. See C3.
4. Digest line 8 lists three scopes plus trust but not the agent scope or the enterprise `managed-settings.json` layer; configuration.md defines Global, Project and Agent scopes, with cloud as a fourth source.
5. Digest line 48: "Local beats global" for agents is right, plus a warning is shown on conflict [DOCS].
6. Workspace rule `kiro-writeup-playbook` and digest say custom agents need `resources` for steering. Still disputed (C2); safe advice is to add `resources`.
7. File 01 section on scopes omits the official "Configuration scopes" page (https://kiro.dev/docs/configuration.md), which is the primary source and also defines `/config` (V3). Not an error, a gap.

#### C. Count
[UNCERTAIN] items logged: 15 (C1 to C10, C11a to C11d, C12).

---

### Source: _recheck-crew.md

### _recheck-crew.md: open items from the Crew research (2026-11-27)

Scope: files 17-kiro-crew.md, 17a, 17b, 17c, 17d, 17e. Docs read 2026-11-27 from kiro.dev Markdown twins. Installed Crew on this machine: 0.12.2. Latest stable on GitHub: v0.13.1; rc v0.14.0-rc.5.

#### A. [UNCERTAIN] items (29)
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

#### B. Places the shallow digest (.kiro/reference/kiro-docs-digest.md) was wrong or incomplete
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

#### C. Other notes
- Playwright MCP wrote four snapshot/console files into `d:\Projects_2\Kiro Hackathon\.playwright-mcp\` while reading the live Devpost pages. I deleted exactly those four files and the folder if empty.
- Kiro blog: no Crew-specific blog post was found through kiro.dev/blog (SPA returned no text via fetch). Changelog fetch had one Crew mention (kirocrew restart for model list). Not exhaustively searched.
- Devpost pages returned HTTP 403 to plain HTTP fetch; read through Playwright instead.

---

### Source: _recheck-interactivity.md

### Recheck list: interactivity-capabilities.md

Each item is an [UNCERTAIN] in `interactivity-capabilities.md`. "How to resolve" names the cheapest check. Nothing here was resolved because it needs a sign-in, a paid plan, Docker, a Codespace, or a change to the user's Kiro profile.

| ID | Claim in question | Why uncertain | How to resolve |
|---|---|---|---|
| U1 | Kiro for VS Code works inside GitHub Codespaces or vscode.dev | Docs ask for a trusted local folder and list local workspaces; nothing says remote workspaces are supported or not | Create a Codespace on a free account, install the extension from Open VSX or the Marketplace, run Kiro: Sign In |
| U2 | Kiro CLI installs and signs in (device flow) inside a Codespace terminal | Docs support Linux glibc 2.34+ and device flow; no page mentions Codespaces | In a Codespace run the install one-liner, `kiro-cli login --use-device-flow`, `kiro-cli whoami` |
| U3 | A `kiro://` (or similar) link can clone a GitHub repo into Kiro IDE | No docs found. IDE protocol is `kiro` and an `onUri` activation exists, but no clone route is documented | On a throwaway profile try `kiro://vscode.git/clone?url=<repo>` from a browser, or search the Kiro changelog for "open in Kiro" |
| U4 | A web link or badge that opens Kiro Web with a repo or prompt prefilled | Not found in the Web docs read | Read https://kiro.dev/docs/web/using-the-agent and the Web changelog; try a URL query parameter in a signed-in session |
| U5 | In Kiro IDE, which hook triggers are blocked in an untrusted workspace | Kiro for VS Code docs say no hooks run in Restricted Mode. The IDE bundle passes `workspaceTrusted` into the hook runtime and confirms the gate only for compaction hooks | Open a folder with a `SessionStart` command hook in Restricted Mode and check whether it runs and whether the Kiro output panel logs a skip |
| U6 | Whether Web and Mobile show a trust step for a cloned repo | Cloud docs only warn to select trusted repos; the permissions page leaves the Web trust cell empty | Start a Web session on a repo with a workspace agent and a hook, observe prompts; read web/sandbox.md |
| U7 | Custom agents inherit default steering, skills and `AGENTS.md` | Steering page says add `resources`; CLI configuration reference says inherited unless `chat.disableInheritingDefaultResources` is true; no IDE statement | In IDE and CLI, make one agent with and one without `resources`, ask each for a marker word from an `always` steering file, run `/context show` in CLI |
| U8 | Shell used to run hook commands on Windows | Not stated in docs; this machine has `powershell` but no `pwsh` | Create a `SessionStart` hook that runs `echo %COMSPEC% & echo $PSVersionTable` style probe and read the output |
| U9 | A hand-written spec folder without `.config.kiro` gets all IDE affordances (Start task, Review, Sync Files) | The IDE validator only checks the four `.md` files and the path regex accepts the folder; behaviour of `workflowType`-dependent UI was not observed | Commit a minimal spec folder to a scratch repo, open it in IDE, check the Specs panel and CodeLens |
| U10 | Where CLI `--workspace` settings (for example `chat.defaultAgent`) are stored and whether they can be committed | Docs say per-workspace via `kiro-cli settings --workspace` without a path; no IDE per-repo default-agent setting was found in the extension manifest (only 12 properties there) | Run `kiro-cli settings --workspace chat.defaultAgent x` in a scratch folder and look for the file it writes |
| U11 | IDE documentation, front matter and description handling for `.kiro/prompts/*.md` | The IDE bundle discovers `.md` files and parses `$ARGUMENTS`, `${@}`, `${1}`..`${10}`; the only docs page found is the CLI one; no front matter handling seen | Create a prompt with front matter in a scratch folder, open in IDE, type `/` and inspect the entry; search Kiro changelog for "saved prompts" |
| U12 | GitHub Actions run by default in a repo created with "Use this template" or "Start course" | GitHub Skills says exercises run in the learner's own copy; the Actions docs say workflows do not run in forks until enabled; template copies are not forks but this was not tested | Create a repo from a template on a free account that contains a workflow with `on: push` and look at the Actions tab |
| U13 | A repo-level way to open a file or walkthrough automatically in Kiro IDE on first open | None found: no bundled walkthroughs, no documented setting. Codespaces `openFiles` works only in the VS Code web client | Test `.vscode/tasks.json` with `runOn: folderOpen` and a recommended-extensions file in Kiro IDE; read the Kiro IDE settings reference |
| U14 | Whether Web and Mobile read repo-shipped `.kiro/prompts` as slash commands and whether Web workflows need only the Web toggle | Prompt discovery verified only in the IDE bundle; Web pages read do not mention prompts; workflows doc lists Web with an enable switch | Start a Web session on a repo with `.kiro/prompts/x.md`, type `/`; enable workflows in Web settings and run a recipe |

Count: 14 items.

---

### Source: _recheck-mcp-powers.md

### Recheck list: MCP, Powers, Skills (files 08 and 09)

Date: 2026-11-27. Each [UNCERTAIN] item in 08-mcp.md and 09-powers-and-skills.md, then the shallow-digest corrections.

#### [UNCERTAIN] items (15)
1. Remote HTTP/SSE MCP on Kiro Web: overview table and Web sandbox page say supported; `mcp/usage` says "not supported in Web". Test in a Web session. (08 s2)
2. IDE settings toggle: docs say "Enable the MCP support setting" without naming it. (08 s4)
3. Full flag list of `kiro-cli mcp add`: only part captured. Run `kiro-cli mcp add --help`. (08 s4)
4. Whether CLI also enforces the approved-env-var list (`Mcp Approved Env Vars`) for `${VAR}` expansion; docs describe it for the IDE. The registry page example uses `$VAR` without braces. (08 s5)
5. `autoApprove` entry form: docs examples use prefixed names (`mcp_aws_docs_search_documentation`); other places use bare tool names or `@server/tool`. Exercise 3 asks the learner to find out. (08 s5)
6. OAuth `clientSecret`: docs say "CLI only" in one place; the Figma example carries no IDE caveat. (08 s6)
7. Whether `kiro-cli mcp add` / `/mcp add` can write `.kiro/settings/mcp.json` although agent writes there are "always denied" by permissions. Likely exempt (user action) but not stated. (08 s9)
8. Working directory of a stdio MCP server started from `mcp.json` (relative `args` paths). Use absolute paths. (08 s11a)
9. Plugin-format `plugin.json`: which fields Kiro enforces (Kiro page lists `version`, `description`, `author`, `keywords` as required; spec marks only `$schema` and `name`). (09 A3)
10. `mcp.json` server `type` value for remote servers in powers: `streamable-http` (spec reference) vs `http` (datadog legacy example) vs omitted (neon). (09 A3)
11. Power activation mechanism: exact keyword match or model judgement; not documented. (09 A4)
12. Semantics of the custom-agent field `includePowers` (seen only in a field list). (09 A4)
13. Process to get a power listed in kiro.dev/powers (only a "Kirobuilders: share it" call to action seen). (09 A6)
14. Do custom agents load skills by default? Skills page: no, add `skill://` resources. Custom-agents reference: they inherit default steering, skills, AGENTS.md unless `chat.disableInheritingDefaultResources`. Conflict or version difference. (09 B4)
15. `allowed-tools` frontmatter in SKILL.md: listed as experimental by the Power Builder reference, not in Kiro's skills page. (09 B5)
(Also labelled UNCERTAIN in text: generic keywords causing accidental activation, which is my reasoning not a docs claim.)

#### Docs-site defect found (not a Kiro behaviour)
The `.md` twins on kiro.dev drop JSON/`${}` lines (empty code blocks, `${VAR}` shown as `$`). Any extractor reading `https://kiro.dev/docs/*.md` will miss config examples. Use the HTML page. Affects at least mcp, mcp/configuration, mcp/examples-adjacent pages and the learn-by-playing MCP module.

#### Where the shallow digest (`kiro-docs-digest.md`) was wrong or incomplete
- Section 6: says workspace overrides user. Docs give three layers: Agent config > Workspace > Global, same-name entries replace whole (no field merge).
- Section 6: omits `autoApprove` (incl. `"*"`), `disabledTools`, `disabled`, tool-name validation, env-var approval, install links (`https://kiro.dev/launch/mcp/add?...`), Tool Search (IDE 1.3+, CLI 2.31+ V3 default), prompts/resources via `#`, elicitation, org sign-in, registry/governance, `mcpSandboxing`, and that stdio servers run outside the sandbox by default.
- Section 6: "OAuth for remote servers in IDE/CLI" is right but on Web/Mobile OAuth works only through Powers.
- Section 7: Skills locations and mechanics missing: `.kiro/skills/` (workspace), `~/.kiro/skills/` (global), SKILL.md frontmatter rules, `/skill-name` invocation, `skill://` resources for custom agents. Powers are not Web-only-IDE: Install = IDE yes, CLI V3, Web yes, Mobile yes; Create = IDE, CLI V3 only.
- Section 7: "install from catalog, GitHub or a local dir" now also includes GitLab (IDE 1.4.236) and `/powers install` / `kiro-cli powers install` in CLI V3.
- Digest silent on how plugin-format and legacy powers register MCP servers differently.
- Hook matcher `@powers` in digest line 35 was not rechecked by me.

#### Housekeeping
Scratch folders `%TEMP%\kiro-research-mcp` and `%TEMP%\kiro-lab-mcp-powers` were deleted at the end. No global npm/pip installs; the `npm install` of `@modelcontextprotocol/sdk` and `zod` was local to the scratch folder.

---

### Source: _recheck-overview-install.md

### Recheck list: overview and install topics (files 01 and 02)

Date: 2026-11-27. Source of truth for items: `01-what-is-kiro-and-surfaces.md`, `02-install-auth-first-run.md`.

#### [UNCERTAIN] items (8)
- **U1** Crew Python requirement: https://kiro.dev/docs/getting-started/installation.md says "Python 3.9+ required for source installs"; https://kiro.dev/docs/crew/installation.md says Python 3.12+ ("3.12 is the supported floor"). Probably the Crew page is right, recheck before teaching.
- **U2** Cloud sessions labelled "Preview" in https://github.com/kirodotdev/Kiro README but not in the docs pages (cloud-sessions.md, how-kiro-works.md).
- **U3** Custom agent file format in the CLI: https://kiro.dev/docs/cli/setup.md says the Guide agent writes `.kiro/agents/code-review.yaml`; IDE 1.0 and CLI v3 pages describe Markdown (`.md`) agents (the digest also says `.md` or `.json`). Check https://kiro.dev/docs/custom-agents/configuration-reference.md.
- **U4** Learn-by-playing module 06 tells learners to save `image-asset-remover.kiro.hook` (legacy format). IDE 1.0 replaced it with `.kiro/hooks/*.json`, legacy hooks do not run until migrated. The guide may be stale. Also the `.md` twins of modules 06 and 07 lost their JSON snippets (hook and MCP config), so exact content could not be captured.
- **U5** Learn-by-playing prerequisites (AWS account, Bedrock access to "Anthropic Claude Sonnet 5" or "Amazon Nova Pro", Cognito, Docker/Podman) not verified. No sign-ups or AWS use allowed in research, and model names may drift.
- **U6** IDE "current version": changelog headline 1.5.11 (Nov 20) with patches to 1.5.49 (Nov 25); downloads page gives no IDE number. Local install reports 1.5.49.
- **U7** Mobile iOS availability (TestFlight limited invites, Kiro Enterprise app for org sign-in only, iOS 26 minimum) is a moving rollout; recheck at teaching time.
- **U8** First-project guide: the `.md` twin dropped the MCP JSON example (only a fragment `"disabled": false, "autoApprove": ["search"]` remains). Hooks availability on Web ("partial triggers" in the digest) not confirmed by pages read here; first-project says Web runs `.kiro/hooks/` and Agent Config > Hooks.

#### Where the shallow digest (`.kiro/reference/kiro-docs-digest.md`) was wrong or incomplete
1. Surfaces: digest lists "IDE, CLI, Web, Mobile (iOS) and any ACP editor". Missing the **Kiro for VS Code** extension (https://kiro.dev/docs/extensions/vscode.md). Mobile is not iOS-only: Android 10+ via Google Play; iPhone is split between Kiro Enterprise (App Store, org sign-in) and TestFlight (social/Builder ID).
2. Digest table row "Hooks on Mobile: no" is misleading. Mobile sessions run repo hooks (`.kiro/hooks/`) and Web-configured hooks, you just cannot manage them in the app.
3. Digest table row "Steering/Specs on Mobile: yes" is right (Build with spec toggle), but "Powers on Mobile: yes" was not verified here.
4. Digest says Web needs no paid plan implicitly; docs say Web, Mobile and CLI API keys require Pro or higher (Free tier excluded).
5. Digest omits: Web/Mobile region limits (us-east-1, eu-central-1), Identity Center admin must enable Cloud Sessions, Q Developer profiles unsupported, 10 concurrent cloud sessions, minimum IDE/CLI versions for cloud sessions (IDE v1.0.293, CLI v2.17; Frankfurt IDE 1.4.215, CLI 3.4.0).
6. Digest billing: tiers correct (Free 50, Pro 1,000, Pro+ 2,000, Pro Max 5,000, Power 10,000), but omits the Nov 1, 2026 rule: first upgrade from Free gets the rest of the month on Pro free plus 500 trial credits (expire in 12 months), and per-second proration.
7. Digest Crew: omits that Crew needs Kiro CLI (it talks ACP to it), data home `~/.kiro/crew/`, that desktop app bundles Kiro CLI, current version 0.13.1, and Python 3.12 requirement for non-desktop installs.
8. Digest silent on CLI install commands, V3/V2 harness resolution, `--v3`/`--v2`, first-launch harness prompt, auth precedence (browser session, then `KIRO_API_KEY`), device flow, `kiro-cli whoami`, API key prefix `ksk_`, Windows needs Windows 11 and PowerShell.
9. Digest does not cover Learn-by-Playing at all (Spirit of Kiro, challenge branch, module list, AWS prerequisites). Note `.kiro` does not exist on either `main` or `challenge` of spirit-of-kiro (GitHub contents API 404).
10. Digest says "Hackathon grant 4,000 credits" under plans: that is hackathon info, not billing docs; fine but not sourced from docs.
11. Digest "Config scopes ... workspace trust in `~/.kiro/workspace-roots/`": docs say `~/.kiro/workspace-roots/<hash>/` and it matches the local `~/.kiro` listing. Correct, but the digest does not mention Cloud scope needs Configuration Sync (local to cloud only).
12. Extra Kiro-specific finding not in docs: `kiro --help` includes `--agents` ("Opens the agents window..."), seen on IDE 1.5.49.

#### Method notes
- All .md twins fetched with HTTP GET to the `.md` path (no 403s). Changelog and downloads pages read as HTML with tags stripped.
- Nothing installed, signed in, or changed. Local read-only checks: `kiro --version`, `kiro --help`, `Get-Command`, names of entries in `~/.kiro` (no contents read).
- Scratch folder `%TEMP%\kiro-research-overview` deleted at the end.

---

### Source: _recheck-specs.md

### Recheck list: specs topic (05-specs.md)

Kiro IDE 1.5.49, 2026-11-27.

#### [UNCERTAIN] items (11)
1. Whether a hand-written `.config.kiro` is honoured (`workflowType`). Kiro normally creates it.
2. When Quick Spec's "skipClarification" variant is used (seen only in bundled prompt code).
3. Name of the setting for "default spec workflow" (docs mention it, no key found in extension package.json).
4. What CLI/Web bugfix specs do with the PBT tasks (docs say bugfix tasks have PBTs; correctness page says PBT is IDE-only).
5. `### Requirement 1` (bundle template, no colon) versus the validator regex `^### Requirement \d+:` (requires colon). Prefer `### Requirement 1: Title`.
6. `## Task Dependency Graph` JSON block is an error if missing in 1.5.49. Not in public docs; older versions may differ.
7. Whether Crew Task Runner treats a Kiro `tasks.md` specially (docs: any markdown file).
8. Exercise A UI outcome (Specs list, CodeLens) taken from docs and bundle; IDE UI not opened to avoid persistent state.
9. "Verify First" workflow (SMT model, `verification.md`): in the bundle, flag-gated, undocumented.
10. No empirical PBT result (no model run). Whether PBT beats unit tests is untested here.
11. GitHub kirodotdev repos and blog not reviewed for specs; changelog showed no spec-specific entries.

#### Where the shallow digest (kiro-docs-digest.md) was wrong or incomplete
- EARS: digest shows only "WHEN ... THE System SHALL ...". The IDE uses six patterns (ubiquitous, event, state `WHILE`, unwanted `IF...THEN`, optional `WHERE`, complex) and bugfix uses `WHEN ... THEN the system SHALL`, `SHALL CONTINUE TO`.
- Digest omits `.config.kiro` (JSON: `specId`, `workflowType`, `specType`).
- Digest omits the tasks.md format: `- [ ] N.` / `N.M`, markers `[ ] [x] [-] [~]`, optional `*`, `_Requirements:_` lines, `## Task Dependency Graph` waves JSON.
- Digest says "Run all" runs independent tasks in waves; omits that it runs only incomplete required (non-optional) tasks.
- Digest omits that PBT/Correctness is IDE-only and that Analyze Requirements is IDE+CLI only and feature-specs only (`/spec analyze_requirements`).
- Digest omits Plan mode surface limits (IDE and CLI only, read-only, CLI V3 harness for auto-handoff).
- Digest omits design.md required sections and bugfix.md exact headings; bugfix tasks order (Property 1 exploration test, Property 2 preservation).
- Digest omits `Ctrl+X` spec review keys, `#spec` vs `#spec:<name>`, Web "tasks" being a different concept, and Crew Task Runner being separate from spec tasks.

---

### Source: _recheck-steering-hooks.md

### Recheck list: steering and hooks (2026-11-27, Kiro IDE 1.5.49, CLI V3 up to 3.6)

#### A. [UNCERTAIN] items (13)
1. Custom agents and steering: steering.md says steering is NOT auto-included for custom agents (add `resources`); custom-agents/configuration-reference.md says custom agents inherit default steering, skills, AGENTS.md unless `chat.disableInheritingDefaultResources` is true (CLI setting, default false). Could be per-surface or version. Test live in IDE and CLI.
2. `fileMatch`: docs do not define "working with a file" (open tab, file read, file edited?).
3. `auto` mode: docs call `name` and `description` required; the IDE 1.5.49 schema marks them optional. Behaviour of an auto file without them is unknown.
4. `specOnly` flag on steering-like documents exists in the IDE bundle but is undocumented.
5. AGENTS.md vs `.kiro/steering` precedence on conflict is not documented; AGENTS.md on Crew not stated.
6. Foundation names (`product.md` etc.): not searched for name-specific handling in the bundle.
7. Misspelled `trigger` passes the bundle's schema (only non-empty string). Whether Kiro warns or silently ignores is untested.
8. UserPromptSubmit matcher: whats-new-v1/hooks.md says it matches prompt text; hooks/types.md gives no matcher for it.
9. Exit-2 blocking set: whats-new-v1/hooks.md lists PreToolUse, UserPromptSubmit, PreTaskExec; types.md adds PreCompact and PermissionRequest; CLI cannot block UserPromptSubmit. Bundle (IDE) blocks on exactly those five.
10. PreToolUse malformed output: docs say "not a decision, exit code alone applies"; bundle returns a `deny` ("Hook returned invalid structured tool output.") when `hookSpecificOutput` is non-object/invalid.
11. Timeouts/caching: standalone `timeout` (seconds, default 60, `0` = none) vs legacy `timeout_ms` (30,000 ms) and `cache_ttl_seconds` still shown on actions, management, best-practices, troubleshooting pages without saying they are CLI-2.x-profile only.
12. `confirm.options[].continueReason` exists in the bundle but not in public docs.
13. Which shell the IDE uses for command hooks on Windows is undocumented (only `powershell` verified present; `pwsh` absent on this machine).

#### B. Shallow digest (kiro-docs-digest.md) wrong or incomplete
- Section 5 trigger names are wrong for JSON: digest lists `PromptSubmit`, `FileCreate`, `FileSave`, `FileDelete`, `PreTaskExecution`, `PostTaskExecution`. Correct: `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `PostTaskExec`. (Verified in the IDE bundle enum.) Also add `PermissionRequest` availability: IDE 1.4.236+, CLI 3.4.0+.
- Digest schema omits the `confirm` block (Stop command hooks) and says `timeout?` without unit/default (seconds, default 60, 0 = none).
- Digest says "hooks: partial triggers" on Web: correct detail is 5 triggers (UserPromptSubmit, Stop, SessionStart, PreToolUse, PostToolUse); Mobile none.
- Digest says exit 2 blocks PreToolUse only; it also blocks PreTaskExec, PreCompact, PermissionRequest (deny), IDE UserPromptSubmit. Structured decisions (`hookSpecificOutput.permissionDecision` / `updatedInput`, PermissionRequest `decision.behavior`) are missing.
- Digest steering section lacks: inclusion mode `auto` front matter, `fileMatchPattern` array form, file references (`#[[file:...]]`, line ranges, `#[[folder:...]]`), `/` slash commands for manual/auto, `chat.disableInheritingDefaultResources`, resource limits (32 files, 100,000 chars, 50,000/file, 1 MiB).
- Digest says global hooks `~/.kiro/hooks/` (CLI V3): fine, but IDE support for global hooks is not stated in docs.
- Digest says "hooks in agents: ok"; missing: the IDE ignores agent profiles that contain a `hooks` field.

#### C. Tooling gotcha for later research
`kiro.dev/docs/*.md` twins strip JSON code blocks (and `$`-expressions) in several hook examples, leaving empty fences. Recover them from the HTML page (fetch tool) or the installed IDE bundle.

### Source: spot-check pass (2026-11-27)
- SC-1 (`05-specs.md`): "A bugfix spec cannot become a feature spec." Not found on specs.md or specs/bugfix-specs.md. Re-test in the IDE before teaching.
- SC-2 (`15-cli.md`): built-in agent identifiers `kiro_default`, `kiro_help`, `kiro_planner` and "cannot be edited". Live built-in agents page lists Default, Spec, Quick Spec, Bug Fix, Plan, Guide, Help (Guide and Help CLI only) with no identifiers.
- SC-3 (`15-cli.md`): `kiro-cli integrations install kiro-command-router` and `kiro set-default cli|ide`. Not found on the CLI setup or install pages. Run `kiro-cli integrations --help` after installing the CLI.
- SC-4 (`07-hooks.md`): JSON event strings `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `PostTaskExec`, `UserPromptSubmit`. The live `.md` twins and SPA HTML do not expose them. Originally taken from the installed IDE bundle; confirm in a real hook file.

### Hook smoke test result (2026-11-27, IDE 1.5.49, workspace run)
- [VERIFIED-run] A workspace hook file `.kiro/hooks/<name>.json` in format v1 with trigger `PostFileSave` and a `matcher` regex ran its `command` action after the agent's file-write tool created a matching new file (marker line observed within about 6 seconds). This narrows SC-4 for `PostFileSave` on this version and surface only. Still open: saves typed by a person in the editor, edits of existing files, the other trigger names, which shell runs the command on Windows, and `PreToolUse` exit 2 blocking.

### Day 2 assets, not yet observed in the IDE (2026-11-27)
- [UNCERTAIN] Project hooks lint-unit (PostFileSave) and guard-global-kiro (PreToolUse, exit 2) are contract-tested as scripts only. Firing and blocking inside Kiro are not observed. Agents lesson-author and lesson-reviewer (permissions and resources fields) and prompts new-unit and review-unit ($ARGUMENTS) are written from the docs and not loaded in the IDE.

### LESSON.md formatted view in Kiro IDE (content-build, requirement 2.7)
- [FAILED-owner-test] A lab workspace file `.vscode/settings.json` with `workbench.editorAssociations` mapping `LESSON.md` to `vscode.markdown.preview.editor` did NOT make Kiro IDE open `LESSON.md` as formatted text. The owner still saw raw Markdown. Decision: the setting and the `.vscode` folder were removed from `skeleton/template/workspace-base`, and requirement 2.7 now asks every "Your turn" section to explain how to open the preview by hand.
- [UNCERTAIN, verify in Kiro] The lessons say: click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. Both come from the VS Code editor base and are not in Kiro's own documentation. The exact UI wording (button label, tooltip, whether the shortcut is unchanged) is to be verified in a real Kiro window in the verification step, then this line should be marked VERIFIED or the lesson text corrected.
### Live check observed by the orchestrator (2026-11-30, Kiro IDE 1.5.49)
Observed by the orchestrator, not by the learner: the lab workspace of lesson 02 was opened in a new Kiro window. One trial each.
- [VERIFIED-run] `LESSON.md` opened as a formatted Markdown Preview tab in the lab window. The editor showed a "Markdown Preview" button and "Reopen as source file". The orchestrator attributed this to the `workbench.editorAssociations` setting. Conflict: the content-build `skeleton/template/workspace-base` has no `.vscode/settings.json` since the failed owner test above, and the lab workspace was deleted before this could be checked. [UNCERTAIN] whether the preview came from a leftover setting, from an editor state Kiro remembered, or from something else. The lessons now say "it may already open formatted" and keep the manual Open Preview / `Ctrl+Shift+V` route.
- [VERIFIED-run] The trust step happened: a new `workspace-roots\<hash>` folder appeared in the Kiro home, and it was empty.
- [VERIFIED-run] In a new session with the default agent, Kiro asked for approval before running a read-only `Get-ChildItem` shell command. The prompt had three buttons: Allow, Deny, Always deny. There was no "Always allow" button on that prompt. This differs from the documented four-button prompt (`03-chat-modes-permissions-checkpoints.md` 4.2). [UNCERTAIN] whether Always allow appears for other commands or other permission modes.
- [VERIFIED-run] The first reply to "In one sentence, what is this folder for?" did NOT end with CRYPT-ALWAYS, although `.kiro\steering\crypt-always.md` (inclusion: always, LF, front matter at byte 0) existed before the session started. Bundle evidence (`kiro-static-verification.md`): always files are sent under "## Included Rules" with a note telling the model not to acknowledge or summarize the rules. [UNCERTAIN] whether that note, the old rule wording, or plain model variance caused the miss. Lesson 02 now uses a reply-format wording, a new session, one retry, and a quote question as a fallback.
- [VERIFIED-run] The chat input sends with its send button. Pressing Enter after typed text did not send.
