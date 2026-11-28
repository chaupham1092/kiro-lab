# 18. Kiro blog and changelog: dated timeline with version numbers

Research date: 2026-11-27. Author: research agent "community". Labels: [DOCS] = stated on an official kiro.dev page; [VERIFIED] = I fetched the page and read the stated fact (method noted); [UNCERTAIN] = conflicting, vague or version dependent.

How this file was built: I downloaded the paginated kiro.dev changelog (22 pages of "All", plus the IDE and CLI category pages) and the kiro.dev blog (3 index pages, about 40 individual posts) on 2026-11-27 and extracted dates, version numbers and titles by script. Every version/date row below is [VERIFIED] against those pages unless marked otherwise. Where the changelog lists a minor release (for example "IDE 1.4") with a list of patches, the date shown is the minor release date, not the patch date.

Sources (index pages): https://kiro.dev/changelog , https://kiro.dev/changelog/ide , https://kiro.dev/changelog/cli , https://kiro.dev/blog , feeds https://kiro.dev/changelog/feed.rss , https://kiro.dev/blog/feed.rss

---

## 1. What the changelog and blog are, in plain language

- The **changelog** is the release-notes page. There is no separate "release notes" URL (the digest and llms index already noted this). Each entry has a date, a version number (for IDE, CLI, Crew, Extensions), a product tag (IDE, CLI, Web, Crew, Mobile, Extensions, Models, GovCloud, General), and a "Latest Patches" list for minor releases. [VERIFIED: page structure read on 2026-11-27]
- The **blog** has two kinds of posts: product announcements ("Introducing X") and engineering/essay posts (architecture, evaluations, spec practice). Authors are Kiro team members. [VERIFIED]
- Kiro ships very fast. Between Jul 14, 2025 (preview) and Nov 25, 2026 the changelog has roughly 300 dated entries. Anything older than a few months can already be out of date, so a curriculum should link to docs, not freeze behaviour from a blog post. [VERIFIED: entry count from my extraction, 303 date-lines including patch rows]

### Gotchas when reading the changelog and blog
1. **Blog dates can be older than the content.** The post https://kiro.dev/blog/cli-3/ shows "October 9, 2026" but its text says CLI 3.0 launched on Nov 3, 2026. The post was edited after publication. [VERIFIED]
2. **Version numbers restart.** IDE went 0.x (2025) to 1.0.x (Jun 25, 2026) then 1.1 to 1.5. CLI went 1.x to 2.0 (Apr 13, 2026) to 3.0 (Nov 3, 2026). Crew started at 0.1. "Kiro for VS Code" (Extensions) has its own line, 1.5.0 on Nov 19, 2026. [VERIFIED]
3. **Two different "V3" meanings can confuse learners.** CLI "V3" is the new CLI harness/TUI (early access Jun 17, 2026, default Nov 3, 2026). It is not the IDE version. Many docs say "CLI V3 only". [VERIFIED]
4. **Preview/Experimental/GA labels move.** Models and features are labelled Preview or Experimental and later "Generally Available" (for example Oct 21, 2026 and Oct 30, 2026 GA announcements). A feature learnt as "preview" in a blog may be GA now. [VERIFIED]
5. **Hook file format changed between 2025 and 2026** (see section 5). Old tutorials show `.kiro.hook` with `"when"/"then"`; current docs show `.kiro/hooks/<name>.json` with `"version":"v1"` and a `hooks` array. [VERIFIED: read the 2025 blog post, a real 2025 hackathon repo, and current docs]

---

## 2. Master timeline (all surfaces, dated)

### 2025
| Date | What | Version | Source |
|---|---|---|---|
| Jul 14, 2025 | Kiro announced as an agentic IDE (specs, hooks, steering, MCP, agentic chat; built on Code OSS). Code with Kiro Hackathon announced the same day. | IDE 0.1 preview | https://kiro.dev/blog/introducing-kiro/ |
| Jul 15-16, 2025 | Posts: Marc Brooker "Kiro and the future of AI spec-driven software development" (spec as a version-controlled "super prompt"); "From chat to specs" deep dive; "Automate your development workflow with Kiro's AI agent hooks". | n/a | https://kiro.dev/blog/kiro-and-the-future-of-software-development/ |
| Aug 15, 2025 | Paid tiers and waitlist codes. Several pricing posts follow (Aug 1, Aug 7, Aug 15, Aug 22, Aug 28). | IDE 0.2.13 | https://kiro.dev/changelog/ide |
| Sep 15-17, 2025 | New pricing plans and **Auto** agent; unified credit system. | IDE 0.2.59 (Sep 17) | https://kiro.dev/blog/new-pricing-plans-and-auto/ |
| Sep 23, 2025 | Security update for CVE-2025-10585 and command execution. | IDE 0.2.68 | changelog IDE page |
| Oct 2, 2025 (0.3 line from Sep 29) | Spec MVP tasks, intelligent diagnostics, AI commit messages. | IDE 0.3 | changelog |
| Oct 15, 2025 | Dev server support, new spec workflows, per-prompt usage and notifications. Also waitlist ended (Oct 16 post). | IDE 0.4 | changelog; https://kiro.dev/blog/waitlist-is-over/ |
| Oct 31, 2025 (notes Nov 3) | Remote MCP servers (one-click install), global steering, project-specific agent config, sequential hooks, simplified trusted commands. **Kiroween 2025 launched** (post "This is Kiroween"). | IDE 0.5 | https://kiro.dev/blog/introducing-remote-mcp/ ; https://kiro.dev/blog/kiroween-2025/ |
| Nov 4, 2025 | Blog on global steering (`~/.kiro/steering/`). | n/a | https://kiro.dev/blog/stop-repeating-yourself/ |
| **Nov 17, 2025** | **Kiro generally available** ("Build with your team in the IDE and terminal"); checkpointing; Kiro CLI announced; startup credits program. | IDE 0.6 | https://kiro.dev/blog/ (Nov 17 posts) |
| Nov 24, 2025 | "The Kiro CLI is here": Kiro CLI uses the Auto agent, supports agent modes, MCP, steering. Same release train: spec correctness (property-based testing), enterprise billing, multi-root workspaces, checkpointing in the IDE. Claude Opus 4.5 added. | CLI 1.20.1, IDE 0.6.18 | changelog; https://kiro.dev/blog/introducing-kiro-cli/ |
| Nov 25, 2025 | Web search and fetch for the CLI. | CLI 1.21.0 | changelog |
| Dec 2, 2025 | Kiro autonomous agent preview (later "autonomous mode"). | Web/IDE | https://kiro.dev/blog/introducing-kiro-autonomous-agent/ |
| **Dec 3, 2025 (notes Dec 6)** | **Powers introduced** (dynamic loading of MCP tools plus a POWER.md steering file); slash commands for hooks/steering; auto summarization of conversations. | IDE 0.7 | https://kiro.dev/blog/introducing-powers/ |
| Dec 11, 2025 | Code Intelligence and Knowledge Index (CLI). | CLI 1.22.0 | changelog |
| Dec 18, 2025 | Subagents, built-in Plan agent, grep/glob tools, MCP registry (CLI). PBT-found security bug post. | CLI 1.23.0 | changelog; https://kiro.dev/blog/property-based-testing-fixed-security-bug/ |

### 2026, January to June
| Date | What | Version | Source |
|---|---|---|---|
| Jan 14, 2026 (0.8 line from Dec 18, 2025) | Web tools, subagents, contextual hooks (new action types), per-file code review. | IDE 0.8.135 | changelog IDE |
| Jan 16, 2026 | Skills, custom diff tools, improved code intelligence, conversation compaction (CLI). Blog "Run all tasks". | CLI 1.24.0 | changelog |
| Feb 4, 2026 | ACP (Agent Client Protocol) integration, Help agent (CLI); blog "Kiro adopts ACP" (Feb 5). | CLI 1.25.0 | https://kiro.dev/blog/kiro-adopts-acp/ |
| Feb 5-12, 2026 | Custom subagents, Agent Skills, new Hook triggers (IDE 0.9); Opus 4.6 added Feb 5. | IDE 0.9 / 0.9.40 | https://kiro.dev/blog/custom-subagents-skills-and-enterprise-controls/ |
| Feb 18-20, 2026 | New spec workflows: **Design-first** and **Bugfix specs**; hunk-based edits, task hooks, MCP prompts. AWS GovCloud support Feb 18. | IDE 0.10 / 0.10.16 | https://kiro.dev/blog/specs-bugfix-and-design-first/ |
| Mar 2, 2026 | Simplified agent creation, granular tool trust, session settings. | CLI 1.27 | changelog |
| Mar 11, 2026 (notes Apr 8) | MCP registry governance, model governance, document attachments. | IDE 0.11 | changelog |
| Mar 18, 2026 | Kiro for Students (free year, 1,000 credits/month). | General | changelog |
| Mar 20, 2026 | Refreshed terminal UI behind `--tui` (experimental). | CLI 1.28.0 | changelog |
| Apr 13, 2026 | **CLI 2.0**: Windows support, headless mode for CI/CD, TUI becomes default. | CLI 2.0 | https://kiro.dev/blog/cli-2-0/ |
| Apr 24, 2026 | Real-time shell streaming, **Tool Search** (on-demand MCP tool loading), skills as slash commands. | CLI 2.1 | changelog |
| May 7, 2026 | **Kiro Web (Preview)** launched. Opus 4.7 with adaptive thinking. | Web | https://kiro.dev/blog/introducing-kiro-web/ |
| May 12, 2026 | Rewind conversations, effort control (CLI 2.4); blog on requirements analysis and faster specs. | CLI 2.3 (May 12), 2.4 (May 20) | https://kiro.dev/blog/deep-spec-analysis/ |
| May 6 to Jun 8, 2026 | Parallel task execution, **Quick Plan** (skip approval gates), **Requirements Analysis**. | IDE 0.12 / 0.12.316 | https://kiro.dev/blog/faster-smarter-specs/ |
| Jun 10, 2026 | Kiro Pro Max tier ($100/month, between Pro+ $40 and Power $200). | General | https://kiro.dev/blog/kiro-pro-max/ |
| Jun 11, 2026 | Kiro Web adds GitLab and Specs in the browser. | Web | https://kiro.dev/blog/kiro-web-specs-gitlab/ |
| Jun 16-17, 2026 | `/goal`, queue steering (CLI 2.7); **CLI V3 early access** (`kiro-cli --v3`, runs beside 2.x). Kiro for iOS announced (Jun 17 post). | CLI 2.7 / 2.8 | changelog; https://kiro.dev/blog/introducing-kiro-for-ios/ |
| Jun 19, 2026 | Automations (scheduled work) in Kiro Web, later renamed Schedule. | Web | changelog |
| **Jun 25, 2026** | **IDE 1.0**: unified agent harness in the IDE, capability-based permissions, custom agents with tag-based tools, Agent Focus mode. | IDE 1.0.0 | https://kiro.dev/blog/one-agent/ (Aug 3 post describes it) |

### 2026, July to September
| Date | What | Version | Source |
|---|---|---|---|
| Jul 14, 2026 | "One year of Kiro" post; GPT-5.6 Sol/Terra/Luna (first OpenAI models in Kiro). | n/a | https://kiro.dev/blog/one-year/ |
| Jul 20-22, 2026 | **Global hooks** (IDE 1.0.182); introspect subagent and global hooks (CLI 2.13). | IDE 1.0.182, CLI 2.13 | changelog |
| Jul 23-28, 2026 | `/upgrade-agent` V2 to V3 migration; spec drafting and plan auto-execution (`/spec new` gets a guided step). | CLI 2.14 / 2.15 | changelog |
| Aug 4, 2026 | **Kiro Crew open sourced** (0.1.2). Tangents (side conversations) in CLI 2.16. | Crew 0.1.2, CLI 2.16.1 | https://kiro.dev/blog/introducing-kiro-crew/ |
| Aug 3, 2026 | Engineering post "One agent, every surface" (single harness, ACP, Cedar-based permissions). | n/a | https://kiro.dev/blog/one-agent/ |
| Aug 7, 2026 | **Powers support Agent Plugins 1.0.0** (open spec; plugin.json, skills/ folders). IDE adds Agent Plugin support. | IDE 1.0.288 | https://kiro.dev/blog/powers-supports-plugins/ |
| Aug 11-14, 2026 | Cloud sessions in IDE (1.0.293) and CLI preview (2.17); voice mode and spec review in CLI 2.18. | IDE 1.0.293, CLI 2.17/2.18 | changelog |
| Aug 13, 2026 | Nested `AGENTS.md` support and long-session efficiency. | IDE 1.0.309 | changelog |
| Sep 1, 2026 | **Kiro Web generally available**; cloud configuration sync; ISO/IEC 27001 coverage. | Web, IDE 1.0.437, CLI 2.21 | changelog |
| Sep 14, 2026 | Agent artifacts, native ARM64 builds, Code OSS 1.131. | IDE 1.1.14 | changelog |
| Sep 30, 2026 | **Workflows** (reusable multi-agent plans run in the background) in IDE 1.2, CLI 2.26 and Web. Safer untrusted workspaces. | IDE 1.2 / 1.2.4, CLI 2.26.0 | https://kiro.dev/blog/introducing-workflows/ |

### 2026, October to November 27
| Date | What | Version | Source |
|---|---|---|---|
| Oct 2, 2026 | Live file and folder context in steering; saved prompts as slash commands. | CLI 2.27 | changelog |
| Oct 9-10, 2026 | **Memory** across chat sessions (local V3 sessions). | CLI 2.29.0 | https://kiro.dev/blog/memory-in-ide-cli/ (Oct 20) |
| Oct 13, 2026 | **Local command sandbox** (OS-enforced limits on agent-run commands). | IDE 1.3.0, CLI 2.31.0 | https://kiro.dev/blog/local-sandboxing/ |
| Oct 15, 2026 | Markdown Review, What's New announcements, workflow step notifications. | IDE 1.3.11 | changelog |
| Oct 19-20, 2026 | IDE Memory; Memory setting default Off. | IDE 1.4.0 / 1.4.10 | changelog |
| Oct 29, 2026 | **Approve for me** in CLI (blog Nov 10). | CLI 2.36.0 | https://kiro.dev/blog/introducing-approve-for-me/ |
| Oct 30, 2026 | Kiroween 2026 period opens (rules file). Claude Opus 5.5 and GPT-5.6 Sol GA. | CLI 2.37.0 | changelog; `.kiro/reference/kiroween-2026/` |
| **Nov 3, 2026** | **CLI 3.0.0**: V3 by default; Classic mode and the CLI desktop app retired. | CLI 3.0.0 | https://kiro.dev/changelog/cli |
| Nov 5, 2026 | **Pre/Post Compaction hooks** (IDE 1.4.121, CLI 3.1.0). Memory for subagents. | IDE 1.4.121, CLI 3.1.0 | changelog |
| Nov 10, 2026 | Approve for me in the IDE (permission mode menu: Supervised, Accept file changes, Approve for me). | IDE 1.4.154 | https://kiro.dev/blog/introducing-approve-for-me/ |
| Nov 12, 2026 | Kiro for Android; `/copy N`, compaction threshold setting. Grok 4.7 added Nov 10. | CLI 3.3.0, IDE 1.4.178 | https://kiro.dev/blog/android/ |
| Nov 16, 2026 | Hooks that rewrite tool inputs (`updatedInput`) and **PermissionRequest** hook in CLI; fork conversation in IDE. | CLI 3.4.0, IDE 1.4.215 | changelog |
| Nov 17-18, 2026 | Cloud sessions in your VPC; organization MCP sign-in; GitLab installs for powers/skills; Permission Request hook in IDE. | CLI 3.5.0, IDE 1.4.236 | changelog |
| Nov 19-20, 2026 | **Kiro for VS Code** (Visual Studio Marketplace/Open VSX; needs VS Code 1.145+); IDE remote SSH, Dev Containers, open cloud session in IDE; Crew 0.13.0 conductor mode. | Extensions 1.5.0, IDE 1.5.11, Crew 0.13.0 | https://kiro.dev/blog/kiro-for-vs-code/ ; https://kiro.dev/blog/remote-workspaces/ |
| Nov 23, 2026 | SubagentStop hooks, saved hook output over 3,000 characters, `/compact <instructions>`. Claude Fable 5.2 preview (Enterprise). | CLI 3.6.0 | changelog |
| Nov 24-25, 2026 | Kiro Enterprise iPhone app; referral codes; SOC 2 Type II scope; credit-pool limits; GPT 6.2 Astra preview (Enterprise). Latest patches: IDE 1.5.49, CLI 3.6.2. | IDE 1.5.37-1.5.49, CLI 3.6.1-3.6.2 | https://kiro.dev/changelog |
| Nov 26, 2026 | Blog "Benchmarking coding agents on the work developers bring to Kiro" (latest post at research time). | n/a | https://kiro.dev/blog |

[VERIFIED] for every row above (method: fetched pages and cross-read changelog entry text with the blog where both exist). Rows that merge two dates (for example "Sep 29 line / Oct 2 notes") are because the changelog lists a minor-version date and a separate notes date.

---

## 3. Per-surface version tables

### IDE (Kiro IDE, Code OSS based)
0.1 Jul 14 2025 (preview) | 0.2.13 Aug 15 2025 | 0.2.59 Sep 17 2025 | 0.3 Sep 29 2025 | 0.4 Oct 15 2025 | 0.5 Oct 31 2025 | 0.6 Nov 17 2025 (GA) | 0.7 Dec 3 2025 | 0.8 Dec 18 2025 | 0.9 Feb 5 2026 | 0.10 Feb 18 2026 | 0.11 Mar 11 2026 | 0.12 May 6 2026 | **1.0.0 Jun 25 2026** | 1.1.14 Sep 14 2026 | 1.2 Sep 30 2026 | 1.3.0 Oct 13 2026 | 1.4.0 Oct 19 2026 | 1.5.11 Nov 20 2026 (patches to 1.5.49 on Nov 25). [VERIFIED]

### CLI
1.20 Nov 17 2025 (Kiro CLI branding Nov 24) | 1.21 Nov 25 | 1.22 Dec 11 | 1.23 Dec 18 | 1.24 Jan 16 2026 | 1.25 Feb 4 | 1.26 Feb 13 | 1.27 Mar 2 | 1.28 Mar 20 | **2.0 Apr 13** | 2.1 Apr 24 | 2.2 Apr 27 | 2.3 May 12 | 2.4 May 20 | 2.5 May 29 | 2.6 Jun 5 | 2.7 Jun 12 | 2.8 Jun 17 (V3 early access) | 2.9 Jun 24 | 2.10 Jun 26 | 2.11 Jul 2 | 2.12 Jul 9 | 2.13 Jul 17 | 2.14 Jul 22 | 2.15 Jul 27 | 2.16 Jul 31 | 2.17 Aug 11 | 2.18 Aug 12 | 2.19 Aug 19 | 2.20 Aug 26 | 2.21 Sep 1 | 2.22 Sep 16 | 2.23 Sep 21 | 2.24 Sep 23 | 2.25 Sep 28 | 2.26 Sep 30 | 2.27 Oct 1 | 2.28 Oct 5 | 2.29 Oct 9 | 2.30 Oct 12 | 2.31 Oct 13 | 2.32 Oct 15 | 2.33 Oct 20 | 2.34 Oct 23 | 2.35 Oct 27 | 2.36 Oct 29 | 2.37 Oct 30 | **3.0.0 Nov 3** | 3.1.0 Nov 5 | 3.2.0 Nov 10 | 3.3.0 Nov 12 | 3.4.0 Nov 16 | 3.5.0 Nov 17 | 3.6.0 Nov 23 (patches 3.6.1, 3.6.2 on Nov 25). [VERIFIED]

### Crew
0.1.2 Aug 4 2026 (open source) | 0.2 Aug 9 | 0.3 Aug 17 | 0.4 Aug 25 | 0.5 Aug 29 | 0.6 Sep 5 | 0.7 Sep 24 | 0.8 Sep 27 | 0.9 Oct 16 | 0.10 Oct 25 | 0.11 Oct 30 | 0.12 Nov 5 | 0.13.0 Nov 19 (conductor mode, formerly Ultra Mode). [VERIFIED]

### Web and Mobile
Web: Preview May 7 2026; GitLab + Specs Jun 11; Automations Jun 19 (later Schedule); GA Sep 1; Workflows Sep 30; Approve for me Nov 6; Terminal in Kiro Web Nov 16; Frankfurt region Nov 13. Mobile: iOS announced Jun 17 2026; Android Nov 12 2026; Kiro Enterprise iPhone app Nov 24 (needs iOS 26). [VERIFIED]

---

## 4. Blog posts worth knowing, by topic (what they teach and how reliable they are)

### Spec-driven development
- "Introducing Kiro" (Jul 14, 2025) https://kiro.dev/blog/introducing-kiro/ : the three-step flow. A prompt becomes requirements with EARS acceptance criteria, then a design (data-flow diagrams, interfaces, schemas, endpoints), then tasks with sub-tasks linked back to requirements. [VERIFIED: read]
- Marc Brooker (Jul 15, 2025) https://kiro.dev/blog/kiro-and-the-future-of-software-development/ : specification as a version-controlled "super prompt"; three benefits (shared agreement among people, a guide for agents, taming vibe coding). It also shows the practical move: add a missing behaviour to `requirements.md`, then ask for the change, so the change is version controlled. [VERIFIED]
- "New spec types" (Feb 18, 2026) https://kiro.dev/blog/specs-bugfix-and-design-first/ : requirements-first vs design-first, and Bugfix spec for "fix this and keep everything else". It cites the "circular specification problem" (a complete spec is as much work as the software). [VERIFIED]
- "Run all tasks" (Jan 16, 2026) https://kiro.dev/blog/run-all-tasks/ : Kiro deliberately did not ship "run all" until PBT, dev servers/LSP diagnostics and subagents made it safe. Explains why tasks were one-at-a-time at first. [VERIFIED]
- "Specs just got faster" and "Requirements analysis" (May 12, 2026) https://kiro.dev/blog/faster-smarter-specs/ , https://kiro.dev/blog/deep-spec-analysis/ : parallel tasks, Quick Plan, and automated detection of contradictions and gaps in requirements. [VERIFIED: titles and intro read; deeper mechanics belong to the specs agent's file]
- "Spec it safe" (Oct 30, 2026) https://kiro.dev/blog/spec-it-safe/ : security requirements written into specs ("shift left"). [DOCS: title and intro only skimmed]
- "Property-Based Testing Caught a Security Bug" (Dec 18, 2025) https://kiro.dev/blog/property-based-testing-fixed-security-bug/ : Kiro derived a round-trip property for storing API keys; on the 75th generated case the test failed and shrank to the counterexample provider `"__proto__"` with key `" "`. This is a real, citable PBT story. [VERIFIED: read]
- "Test Driven Development with Kiro" (May 21, 2026) https://kiro.dev/blog/how-tdd-should-feel/ . [DOCS: listed, not read in depth]

### Hooks
- "Automate your development workflow with Kiro's AI agent hooks" (Jul 16, 2025) https://kiro.dev/blog/automate-your-development-workflow-with-agent-hooks/ : defines a hook as trigger plus action; lists `fileEdit`, `fileCreate`, `fileDelete`, `userTriggered` and action `askAgent`, with glob patterns; hooks live in `.kiro/hooks/` as `*.kiro.hook`. **Historic format**. [VERIFIED: read]. See section 5 for what replaced it.

### Steering
- "Stop repeating yourself" (Nov 4, 2025) https://kiro.dev/blog/stop-repeating-yourself/ : global steering in `~/.kiro/steering/` ("a `.bashrc` for AI context"); workspace steering overrides global. [VERIFIED: read]
- "Teaching Kiro new tricks with agent steering and MCP" (Oct 23, 2025) https://kiro.dev/blog/teaching-kiro-new-tricks-with-agent-steering-and-mcp/ . [DOCS: listed]

### MCP and Powers
- "Introducing remote MCP servers" (Oct 31, 2025) https://kiro.dev/blog/introducing-remote-mcp/ . [DOCS]
- "Introducing Kiro powers" (Dec 3, 2025) https://kiro.dev/blog/introducing-powers/ : the problem is context bloat. The post claims five MCP servers can consume 50,000+ tokens (about 40 percent of a context window) before the first prompt, and says a power activates on keywords (mention "payment" and the Stripe power loads). A power then was `POWER.md` plus MCP config plus optional steering/hooks. Launch partners named: Datadog, Dynatrace, Figma, Neon, Netlify, Postman, Supabase, Stripe, Strands. [VERIFIED: read] The numbers are the post's own estimates. [UNCERTAIN as a general statement]
- "Kiro powers now support Agent Plugins" (Aug 7, 2026) https://kiro.dev/blog/powers-supports-plugins/ : Agent Plugins 1.0.0 is an open, vendor-neutral spec with AWS as founding member of its Technical Steering Committee alongside Cursor, Microsoft, OpenAI and Vercel. A power can now carry `skills/` (each with `SKILL.md`, `scripts/`, `references/`) and `mcp.json`. Old `POWER.md` powers keep working. [VERIFIED: read]

### Agents, harness, surfaces
- "One agent, every surface" (Aug 3, 2026) https://kiro.dev/blog/one-agent/ : the harness is a standalone server process; IDE, CLI, Web and iOS talk to it over ACP (reached 1.0 in June 2026) with a WebSocket transport for remote clients; Kiro extensions are namespaced under `_kiro/`; permissions are capability-based and backed by the Cedar policy language, with deny-always-wins across scopes; global hooks and policy presets shipped with zero client changes. [VERIFIED: read in full]
- "Which Kiro app should I pick?" https://kiro.dev/blog/which-kiro-app-should-i-pick/ : framing "front doors to one engine". [VERIFIED: first half read]
- "Introducing Kiro Crew" (Aug 4, 2026) https://kiro.dev/blog/introducing-kiro-crew/ : began as an Amazon-internal side project called MeshClaw; open source. [VERIFIED: read first half]
- "Introducing workflows" (Sep 30, 2026) https://kiro.dev/blog/introducing-workflows/ : the model defines which agents work and in what order; the runtime executes the graph; each step has fresh context. [VERIFIED]
- "Introducing memory in Kiro IDE and CLI" (Oct 20, 2026) https://kiro.dev/blog/memory-in-ide-cli/ : memories are local to the machine, shared between IDE and CLI, scope global or per repo, and **off by default at launch**. [VERIFIED]
- "Introducing Approve for me" (Nov 10, 2026) https://kiro.dev/blog/introducing-approve-for-me/ : a model reviews actions not covered by your rules. The post reports that in a one-week CLI sample, Kiro asked before 15.8 percent of tool calls and users approved 97.1 percent of those, and 13.4 percent of sessions began with trust-all-tools. [VERIFIED: read]
- "Local sandboxing" (Oct 14, 2026) https://kiro.dev/blog/local-sandboxing/ : OS-level limits on commands the agent runs; the file-read tool being denied for `~/.aws` and `~/.ssh` did not stop a shell script from reading them, which is the motivation. [VERIFIED: read]
- "Kiro CLI 3" https://kiro.dev/blog/cli-3/ : V3 brings the shared harness; `kiro-cli --v3`; `kiro-cli --cloud` starts a cloud session. [VERIFIED]

### Engineering-quality posts (evidence of how Kiro is built and tested)
- "Kiro proves properties of its own harness in Lean" (Nov 2, 2026), "How Kiro fixes itself", "Lessons learned from one million evaluations" (Nov 17, 2026), "Keeping a software factory stable at 1,000 PRs a week" (Oct 26, 2026), "Building a software factory around human attention" (Nov 25, 2026), "How Kiro Auto uses model cascading" (Nov 6, 2026). Titles and dates [VERIFIED]; content not read in depth. Useful as "how Kiro eats its own cooking" material.

---

## 5. Things that changed over time and trip up learners

| Topic | 2025 form | 2026 form | Evidence |
|---|---|---|---|
| Hook file | `.kiro/hooks/name.kiro.hook`, JSON with `when.type` (`fileEdited`, `fileCreate`, `userTriggered`...), `then.type` `askAgent`, `patterns` | `.kiro/hooks/name.json` with `"version":"v1"`, `hooks[]`, `trigger` in PascalCase, `action.type` `command` or `agent` | [VERIFIED] blog Jul 16 2025; a real 2025 hackathon hook file (see file 20); current docs https://kiro.dev/docs/hooks.md ("introduced in IDE 1.0 and CLI V3") |
| Hook trigger names | fileEdited / fileCreate / fileDelete / userTriggered | Docs headings use friendly names ("File Save", "Prompt Submit"); the JSON values are PascalCase such as `PostFileSave`, `UserPromptSubmit`, `Stop`. The shallow digest's `FileSave`/`PromptSubmit` spellings are wrong. | [VERIFIED] docs example JSON at https://kiro.dev/docs/hooks.md shows `PostFileSave` and `Stop`; the hooks file in this folder (07-hooks.md) lists the full set. |
| Prompt Submit hook blocking | n/a | Docs for CLI say a non-zero exit does not block the prompt (use PreToolUse to block). GitHub issue #11050 reports the IDE also does not block even though an older doc passage said it would. | [UNCERTAIN] https://kiro.dev/docs/hooks/types.md ; https://github.com/kirodotdev/Kiro/issues/11050 |
| Power layout | `POWER.md` + `mcp.json` + steering | Agent Plugins layout (`plugin.json`, `skills/`, optional `mcp.json`); `POWER.md` still loads | [VERIFIED] Aug 7 2026 blog; https://github.com/kirodotdev/powers has a "power-builder" power that creates or migrates powers |
| CLI | v1.x `kiro-cli`, Classic UI | V3 harness/TUI default since 3.0.0 (Nov 3, 2026). Classic and desktop app retired. | [VERIFIED] changelog |
| Autonomy/permissions | "trust all tools" or approve each action; `trustedCommands` etc. | capability-based permissions; Approve for me; local sandbox | [VERIFIED] blog one-agent, approve-for-me |
| Specs | requirements-first only (2025) | + design-first, bugfix, quick plan, requirements analysis, parallel tasks; specs in CLI (`/spec new`) and Web | [VERIFIED] changelog and blogs |
| Memory | none | optional, default Off at launch | [VERIFIED] |
| Pricing | credit + "vibe/spec" requests (Aug 2025) | credits only, tiers Free/Pro/Pro+/Pro Max/Power; free trial +500 credits (Oct 27, 2026) | [VERIFIED] changelog and blog; exact current numbers belong to the pricing/billing file |

---

## 6. Hands-on exercises (operable, read-only and safe)

1. **Read the feed, not the page.** Fetch https://kiro.dev/changelog/feed.rss in a browser or with curl. Find the newest IDE entry and note its version. Confirm that `kiro --version` or Help > About in your IDE matches or is older. Expected: an IDE version of the form `1.5.x`. (No installation needed; reading is safe.)
2. **Date-test a tutorial.** Pick any hook tutorial (for example the Jul 2025 blog above). Compare its JSON with the schema at https://kiro.dev/docs/hooks.md. Write down every field name that changed. Expected: `when/then` and `.kiro.hook` are replaced by `trigger`, `action`, `hooks[]`, `.json`.
3. **Find a feature's origin.** For one feature (for example "Powers"), find its first changelog entry (Dec 6, 2025, IDE 0.7) and its latest related entry (Aug 7, 2026, Agent Plugins). State what changed in between.

---

## 7. Source list for this file
- https://kiro.dev/changelog (and /page/2 to /page/22), https://kiro.dev/changelog/ide , https://kiro.dev/changelog/cli
- https://kiro.dev/blog (pages 1 to 3) and the individual posts linked above
- https://kiro.dev/docs/hooks.md , https://kiro.dev/docs/hooks/types.md
- https://github.com/kirodotdev/Kiro/issues/11050
