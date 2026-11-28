# 20. Community projects and Kiro usage patterns (Kiroween 2025 and 2026)

Research date: 2026-11-27. Labels: [DOCS] stated on an official or project page; [VERIFIED] I fetched it and say how; [UNCERTAIN] unclear, self-reported, or version dependent. Prize statements are from each project's Devpost page "Submitted to" block unless noted. This file reports what projects did and what the evidence shows. It does not propose a design for our project.

## 1. How to read this file
- 2025 results are final. The Kiroween 2025 hackathon is at https://kiroween-2025.devpost.com/ (winners were announced on or around Jan 30, 2026 per its rules page). [DOCS]
- Kiroween 2026 (this year) has no published gallery yet: https://kiroween.devpost.com/project-gallery says the managers have not published the gallery. Submissions that already exist are visible only as individual Devpost project pages. [VERIFIED: fetched on 2026-11-27]
- A project's own description of how it used Kiro is self-reported. I cross-checked against the repository (the `.kiro` folder, hooks, steering) wherever the repo is public. Differences are listed under "Failed or weak patterns".

## 2. Official Kiroween 2025 facts (for context)
- Launched Oct 31, 2025; submissions due Dec 5, 2025, 2:00 pm PT; prize pool $100,000 across 12 prizes and 66 winners; 1st prize $30,000. [VERIFIED: https://kiro.dev/blog/kiroween-2025/]
- Categories were the same four as 2026: Resurrection, Frankenstein, Skeleton Crew, Costume Contest. A Best Startup prize ($10,000) was new. [VERIFIED: same post]
- Requirements: public repo that includes the `.kiro` directory (to show specs, hooks, steering), a functional app URL, a demo video of three minutes, and a write-up of Kiro use covering vibe coding, hooks, spec-driven development, steering and MCP. [VERIFIED: same post]
- Judging criteria in 2025 were Potential Value, Implementation (how well Kiro was used), and Quality and Design. The 2026 criteria are five (see `.kiro/steering/kiroween-2026-hackathon.md`). [VERIFIED for 2025; 2026 from workspace rules]
- Participants in 2025: 4,956 per the Devpost header. 2026 header showed 19,839 participants on 2026-11-27. [VERIFIED: Devpost headers]

## 3. Case study A: Kiro InteractionKit (Overall Prize, 1st Place, 2025)

Repo: https://github.com/Harpita-P/Kiro-InteractionKit (MIT, created 2025-11-28, last push 2025-12-05, about 23 stars). Devpost: https://devpost.com/software/kiro-interactionkit , whose "Submitted to" block reads "Winner, Overall Prize: 1st Place". [VERIFIED: GitHub API plus Devpost HTML]
The Kiro showcase page also lists it first under "Popular projects from the community": https://kiro.dev/showcase/ . [VERIFIED]

### What it is
A Python template that wraps MediaPipe hand, head and face tracking behind a controller layer, plus two very different apps built on it (Math-O-Lantern, a pinch-to-slice math game; Holo-Board, an air-drawing lightboard recorder). The README states the problem: coding agents hallucinate MediaPipe functions. [VERIFIED: README and Devpost read]

### The repo's `.kiro` folder (exactly what is committed) [VERIFIED: repo tree via API]
```
.kiro/hooks/auto-integrate-face-gesture.kiro.hook
.kiro/hooks/auto-integrate-hand-gesture.kiro.hook
.kiro/hooks/auto-integrate-head-gesture.kiro.hook
.kiro/settings/mcp.json                    (Context7)
.kiro/specs/math-o-lantern-game/{requirements,design,tasks}.md
.kiro/specs/holo-board/{requirements,design,tasks}.md
.kiro/steering/product.md  tech.md  structure.md  testing.md  game-development.md
```
Top level also has `setup.sh`, `setup.bat`, `requirements.txt`, `kiro_interaction_kit/` (core library), `my_apps/` (the two apps), `tests/` (camera test demos).

### How each Kiro feature was used
| Feature | What they did | Evidence |
|---|---|---|
| Hooks (3) | Each hook watches a folder of gesture files (for example `kiro_interaction_kit/gestures/face_gestures/*.py`) and, when a file is edited, sends a long prompt to the agent: find the `is_*` function, add the import, add a field to the state class, call it in the tracker loop, add it to the test demo, and update the README. The prompt tells the agent to skip `__init__.py` and `__pycache__` and to copy patterns of existing gestures. | [VERIFIED: read the face hook file in full] Format is the 2025 `.kiro.hook` style (`when.type: fileEdited`, `then.type: askAgent`). |
| Steering | Three always-on foundation files (`product`, `tech`, `structure`), plus a testing guide with a fixed UI design system for test demos, plus `game-development.md` with `inclusion: manual` (only used when invoked). `structure.md` enforces naming (`HA1_fist.py`, `HE1_nod_up.py` and so on: one prefix per gesture type and a running number). | [VERIFIED: read the five files and front matter] |
| Steering rules worth copying as patterns | "Assets first: ask the user for all assets before implementing; never create placeholders." "Check gesture attribute names in controller files before use (`is_pinch` not `is_pinching`)." "Keep CV detection separate from game logic." "Create ONE comprehensive test file at the end." | [VERIFIED: `game-development.md`] |
| MCP | One server, Context7 (`npx -y @upstash/context7-mcp`), with `autoApprove: ["get-library-docs"]`. The Devpost says it was used to confirm MediaPipe landmark indices (eye aspect ratio, mouth aspect ratio) and Pygame patterns. | [VERIFIED: `mcp.json` read; usage claim is self-reported] |
| Specs | Two feature specs, one per app, each with requirements, design, tasks. The Math-O-Lantern requirements open with a Glossary of defined system terms ("Math-O-Lantern System", "Pumpkin", "Slice Action") then numbered requirements. | [VERIFIED: read the start of requirements.md and tasks.md] |
| Vibe coding | The skeleton itself was designed in chat first (tracking loop, gesture state transitions, controller placement), then specs built the apps. | [DOCS: Devpost text; not independently verifiable] |
| Setup script | `setup.sh` / `setup.bat` creates a virtual environment, installs MediaPipe, OpenCV, Pygame, PyAutoGUI and tests the camera. | [VERIFIED: README] |

### The workflow they designed for newcomers (from the README)
1. Clone and run setup. 2. Run the two featured apps. 3. Preview gestures with `tests/CV-Test-*.py`. 4. Delete the two apps in `my_apps/`, create a spec in Kiro (Specs panel, "+"), write a short natural-language description of the app and its gestures. 5. Kiro uses hooks, steering and MCP to design and build. 6. Run. [VERIFIED: README read]

### Patterns that worked (with evidence)
1. **The seam is a folder plus naming convention plus a hook.** Adding a gesture means dropping a file in a folder. The hook propagates it to the controller, the demo, the tests and the docs. Seventeen gestures were integrated this way according to the Devpost; the README table lists 19 entries (10 hand including cursor position, 6 head, 3 face). The numbers differ by a few; treat "17" as self-reported. [UNCERTAIN: count]
2. **Steering that states hard rules plus a project map**, with one manual-inclusion file for a rarely needed domain procedure. This keeps always-on context small. [VERIFIED]
3. **MCP used for exactly one job, docs lookup, against a hallucination problem named in the README.** [VERIFIED]
4. **Two apps that differ in kind** (a game and a video-recording tool) from the same bones. [VERIFIED]
5. **The Kiro assets ship inside the template**, so a user who opens the repo in Kiro gets the hooks, steering and MCP automatically. [VERIFIED: committed under `.kiro/`]

### Patterns that failed or are weak (with evidence)
1. **Optional test tasks were never run.** In `.kiro/specs/math-o-lantern-game/tasks.md` there are 12 checked tasks and 14 unchecked tasks, and all 14 unchecked tasks are marked optional (`- [ ]*`). The task file names 13 property tests (for example "Property 1: Question bank contains only valid operations"). `holo-board/tasks.md` has 13 checked and 22 unchecked optional tasks and 16 mentions of property tests. So the winning project shows PBT in specs but no executed PBT. [VERIFIED: regex count of the checkbox lines on the raw files, 2026-11-27] Lesson for a learner: Kiro marks tests optional by default, and "optional" means they can be skipped silently.
2. **Secret handling by instruction rather than by design.** `mcp.json` is committed with the literal placeholder `YOUR_CONTEXT7_API_KEY_HERE` in the command arguments, and the README tells users to paste their key in Kiro settings. A user who edits the committed file risks committing a key. [VERIFIED: file read] (The docs recommend env vars for secrets; see the MCP file.)
3. **Documentation drift between Devpost and repo.** Devpost says "two extra steering docs"; the repo has five steering files. Devpost says "17" gestures; the table has more. [VERIFIED: counted] Cosmetic but shows self-reports are loose.
4. **Old hook format.** The three hooks use the 2025 `.kiro.hook` schema. Current docs use `.kiro/hooks/*.json` with `version: "v1"`. Whether the IDE still reads `.kiro.hook` files is not stated in the docs I read. [UNCERTAIN] A learner copying these files should test them in the current IDE.
5. **Hardware dependency.** The apps need a webcam; judges and graders could not run them without one. [DOCS: README says a webcam is required] The repo ships GIFs to compensate.

## 4. Case study B: Agent Skeleton Framework (Skeleton Crew entry, Bonus Blog Post winner)

Repo: https://github.com/ArvindAkula/agent-skeleton (MIT, created 2025-11-22, about 1 star). Devpost: https://devpost.com/software/agent-skeleton-framework , "Submitted to Kiroween, Winner, Bonus: Blog Post". It is **not** a category winner. [VERIFIED: Devpost HTML, GitHub API]
The workspace strategy file lists it as a pattern example; the pattern is real (configuration-driven skeleton, two domain agents) but its prize was the blog bonus only.

### What the repo contains [VERIFIED: tree of 164 entries via API]
- Seam: `domains/compliance-reviewer.yaml` and `domains/travel-planner.yaml`. A YAML file defines `domain`, `personality` (tone, style, verbosity), `tools.allowed/required`, `memory`, and `evaluation.rules`. Python `core/` (planner, memory, evaluation, hooks, steering, config_loader), `tools/`, `api/`, `cli/`, `ui/web` (Next.js). [VERIFIED: read the travel YAML and README]
- `KIRO_USAGE.md` (about 30 KB) with sections on spec-driven development, vibe coding examples, steering strategy, "MCP integration", "agent hooks usage", impact and lessons. [VERIFIED: read]
- `.kiro/` contains exactly one thing: `specs/agent-skeleton/{requirements,design,tasks}.md`. There is **no** `.kiro/steering`, **no** `.kiro/hooks`, **no** `.kiro/settings/mcp.json`. [VERIFIED: repo tree]
- The "steering docs" live in `docs/steering/` (base_agent_behavior, compliance_specific, travel_specific), not in `.kiro/steering/`. The app's own `SteeringManager` loads them and prepends them to prompts. Kiro itself would not auto-load them. [VERIFIED: tree plus KIRO_USAGE code excerpt]
- Spec: 12 requirements with EARS-style acceptance criteria and a Glossary; tasks.md has 75 checkbox lines, all checked, none optional. [VERIFIED: counted]

### What was claimed vs what Kiro features were actually used
KIRO_USAGE.md calls the app's own Python `HookManager` ("before_plan", "after_tool_call", logging and metrics hooks) "agent hooks", and the app's `MCPToolset` base class "MCP integration". Those are application-level constructs. They are not Kiro agent hooks (JSON in `.kiro/hooks`) and not Model Context Protocol servers configured for Kiro. The repo shows no Kiro hook files and no Kiro MCP config. [VERIFIED: compared KIRO_USAGE.md to the repo tree] A judge who opens `.kiro/` sees only one spec.

### Patterns that worked
1. **One config file per use case** (the YAML) is a very readable seam. [VERIFIED]
2. **Spec plus Glossary plus EARS** gave stable terminology; each task cites requirement numbers (`_Requirements: 1_`). [VERIFIED: KIRO_USAGE excerpt and tasks]
3. **A KIRO_USAGE.md that mirrors the judging questions** (vibe coding, hooks, spec-driven, steering, MCP). [VERIFIED]
4. A blog post (https://dev.to/arvindakula/building-domain-specific-ai-agents-through-configuration-not-code-50nh) earned the Blog bonus. [DOCS: search result and Devpost badge]

### Patterns that failed or are weak
1. **Kiro features claimed but not present in `.kiro/`** (hooks, steering location, MCP) as above. [VERIFIED]
2. **Repo root cluttered with throwaway notes** such as `FIX_NOW.md`, `WORKING_SOLUTION.md`, `FIXED_PORT_ERROR.md`, `RESTART_API_PORT_8000.md`, `GUARDRAILS_RESTART_REQUIRED.md`, `READY_FOR_SUBMISSION.md` and many more (roughly 30 markdown files at root). That makes the "lean skeleton" hard to read. [VERIFIED: tree listing]
3. **Needs paid LLM API keys** (OpenAI or Anthropic) in `.env` to run, which limits judge access. [DOCS: README prerequisites]
4. **Very large generated documents** (for example `ARCHITECTURE.md` about 37 KB, `DEMO_SCENARIOS.md` about 24 KB) that are unlikely to be read. [VERIFIED: sizes from the tree]

## 5. Other Kiroween 2025 projects with a Devpost "Winner" label (usage detail)

I read the Devpost write-ups below. Each shows a "Winner" tag; the exact prize name was read only where stated.

| Project | Prize read | Kiro usage claimed | Notes |
|---|---|---|---|
| Impulse Kit https://devpost.com/software/impulse-kit | "Winner, Best Skeleton Crew" and "Winner, Bonus: Most Creative" [VERIFIED] | One skeleton spec for a Go/No-Go training loop (timing, scoring, state machine, reaction logic). Three games are "small override layers": new images, new rules, new good/bad classification. | The only category winner for Skeleton Crew that I confirmed. Plain HTML/CSS/JS, hosted on GitHub Pages. Its own stated challenge: finding domains simple enough for flash-card style. |
| Faxi https://devpost.com/software/faxi-16iecy | "Winner, Best Resurrection" and "Bonus: Influencer Judges' Choice" [VERIFIED] | 16+ specs in `.kiro/specs`; 4 hooks (auto-translate localization files, TypeScript error check, update FAQ/help on functionality change, update docs and specs when code changes); steering for product intent; two **custom MCP servers** (a Spec Validator MCP that checks generated code against specs and generates test scaffolds, and an Auto-Docs MCP using Playwright to screenshot the UI and refresh guides). One EARS line became the architecture's north star: WHEN a user circles an option on a fax THEN the system SHALL complete the action with no additional steps. | Best documented example of hooks that maintain docs, and of building MCP servers for Kiro itself. Self-reported counts. |
| UnitSet https://devpost.com/software/unitset | "Winner" (prize not read) | Over 21 specs (for example `canvas-state-management`, `ai-chat-streaming`, `visual-element-editor` and a v2), 15 steering docs, hooks, MCP servers, vibe sessions. | Shows one spec per feature, with versioned follow-up spec (`-v2`). |
| Seance https://devpost.com/software/seance | "Winner" (prize not read) | EARS plus INCOSE-style requirements; optional test tasks deferred; a hook that "beautifies" the README on edit; a steering rule `code-policy` that required explicit commands before the agent changed code, because the agent was "too eager". | Good example of steering used to restrain Kiro rather than push it. |
| Splice https://devpost.com/software/splice-4vc35t | "Winner, Bonus: Social Blitz Prize" [VERIFIED] | Kiro used to scaffold the integration of three tools (explorer, mock server, SDK generator); lessons about context consistency across components and Docker/Nixpacks deployment. | Little spec/hook detail in the write-up. |
| Extension Bro https://devpost.com/software/extension-bro | Submitted; no winner label read [VERIFIED] | Template plus generator (`node generate-bro.js`) plus two example extensions (Spam Detector, "Is True?" fact checker using Gemini). A separate blog post says hooks prevented small repeated errors (for example casing) and steering was used "both to constrain Kiro and to boost it", with the strategy "clearly defining requirements, such as design style, color themes". | The workspace strategy file describes it as a pattern example; it is not a confirmed winner. The steering and hook claims are in the dev.to post https://dev.to/deepak_negi_f1d64e7393000/how-i-built-my-dream-chrome-extension-template-in-36-hours-thanks-to-kiro-147a , not in the Devpost text. [VERIFIED: read both] |

The Kiro showcase https://kiro.dev/showcase/ lists InteractionKit, Faxi, Impulse Kit, Upload Drive-In, Denarii, CleanClik, Mirae Legends, NetCraft AI, Seance and others. [VERIFIED]

## 6. Kiroween 2026 entries already visible (competitive and format awareness)

Search found these 2026 Devpost pages; each page's "Submitted to" block says Kiroween 2026 [VERIFIED]. I read only the opening description.

| Entry | Idea (from page snippet) |
|---|---|
| nullspec https://devpost.com/software/nullspec | A spec-driven skeleton where two different local apps share one plan; Kiro reads the plan over MCP. |
| Skeleton Crew https://devpost.com/software/skeleton-crew-bv7a41 | A safety layer between a crew of AI agents and their tools; every tool call is a structured object with a provenance field. |
| GhostOps https://devpost.com/software/ghostops-autonomous-skeleton-multi-agent-framework | Lean multi-agent foundation using Kiro specs, hooks and steering. |
| MicroAgent https://devpost.com/software/microagent-lean-event-driven-dual-application-architecture | Under-500-line TypeScript event engine powering two different apps. |

No claim here about their quality or completeness. These show that "skeleton plus two apps" is a crowded idea in 2026, and that "config file seam" and "MCP read of a shared plan" are already being tried. [UNCERTAIN: snippets only]

## 7. Other official demo: Spirit of Kiro (not a hackathon entry)
See file 19 section 5. It commits only `product.md`, `structure.md`, `tech.md` as steering, with extensive docs for people and agents. [VERIFIED]

## 8. Cross-cutting patterns (evidence-based)

### Worked
- Specs split by feature (many small specs: UnitSet 21+, Faxi 16+) rather than one large spec. [DOCS: self-reported counts; InteractionKit and Agent Skeleton each one to two specs verified in repos]
- Hooks that keep derived artefacts in sync (docs, tests, localisation, README) after code or file changes: InteractionKit (3), Faxi (4), Seance (README). [VERIFIED for InteractionKit; others self-reported]
- Steering with a project map, naming rules and explicit "never do X" lines; one manual-inclusion file for a heavy procedure. [VERIFIED InteractionKit, Spirit of Kiro]
- MCP for docs lookup (Context7) to stop API hallucination; custom MCP servers for spec validation and doc generation (Faxi). [VERIFIED InteractionKit config; Faxi self-reported]
- Writing an EARS line that encodes the product's central promise and letting it drive architecture (Faxi). [DOCS: self-reported]
- A setup script plus a "delete the examples and write a spec" onboarding path (InteractionKit). [VERIFIED]
- Using steering to restrain an eager agent (Seance). [DOCS: self-reported]

### Failed or weak
- Optional (`*`) test tasks left unrun, even in the grand prize repo. [VERIFIED]
- Claiming "hooks" and "MCP" for things that are only application code (Agent Skeleton). [VERIFIED]
- Steering files outside `.kiro/steering` that Kiro will not auto-load (Agent Skeleton `docs/steering`). [VERIFIED by structure; behaviour that Kiro ignores them follows from the steering docs rule that Kiro reads `.kiro/steering/`; see file on steering]
- Repo clutter with temporary debugging notes (Agent Skeleton). [VERIFIED]
- Using the 2025 hook file format without a current-docs check (InteractionKit). [UNCERTAIN effect]
- A committed MCP config that expects the user to paste a secret into it (InteractionKit). [VERIFIED]
- Needing hardware or paid API keys to run (InteractionKit webcam; Agent Skeleton LLM key). [DOCS]
- Self-reported counts that do not match the repo. [VERIFIED examples above]

## 9. Directories at overview level

### https://kiro.dev/powers (Powers directory)
- A browsable catalog with filters (All, Powers, MCP servers), a category rail, publisher filters (Official, AWS, Community) and sort order. Each card has "Add to Kiro" and "Details" buttons. [VERIFIED: fetched the page 2026-11-27]
- Counts on 2026-11-27: 158 items; categories include AI & Agents (24), Backend & APIs (18), CI/CD & Automation (10), Cloud & Infrastructure (28), Data & Storage (24), Frontend & UI (4), Observability (12), Planning & Design (9), Security & Compliance (18), Testing & QA (11). Publisher counts: Official 137, AWS 32, Community 21. [VERIFIED]
- Examples of recent cards: Elastic, Grafana Cloud, BrowserStack, n8n, Orca, HERE Location, GitWarren, SurrealDB, Box. [VERIFIED]
- Submit a power: https://kiro.dev/powers/submit/ (from the powers repo CONTRIBUTING.md). [DOCS]

### https://kiro.dev/mcp (MCP directory)
- 22 MCP servers, all Official, 0 Community (AWS: 2). Categories: AI & Agents 6, Backend & APIs 2, CI/CD & Automation 3, Cloud & Infrastructure 4, Data & Storage 4, Security & Compliance 1, Testing & QA 2. Each card shows Local or Remote, requirements (for example "UV installed", "Node installed", an API key or subscription), and a disclaimer that MCP servers are third-party tools, so install only from trusted sources. Some cards point to a related power ("Also consider the power that adds expert context"). [VERIFIED: fetched 2026-11-27]
- Gotcha: the MCP directory and the Powers directory overlap in the "MCP servers" filter on the powers page. Do not assume the counts add up. [UNCERTAIN: I did not reconcile the two lists]

## 10. Hands-on exercises (read-only)
1. Open the InteractionKit hook file at https://github.com/Harpita-P/Kiro-InteractionKit/blob/main/.kiro/hooks/auto-integrate-face-gesture.kiro.hook . Identify (a) the trigger, (b) the file pattern, (c) the action. Then rewrite it by hand in the current v1 schema, using https://kiro.dev/docs/hooks.md . Expected: trigger becomes `PostFileSave` (docs example in https://kiro.dev/docs/hooks.md) with a `matcher` regex such as `kiro_interaction_kit/gestures/face_gestures/.*\.py$`, and the action becomes `{"type":"agent","prompt":"..."}`. [VERIFIED spelling against the docs example; whether the 2025 hook's `{filePath}` placeholder still works in v1 prompts is [UNCERTAIN]; see 07-hooks.md.]
2. In the Math-O-Lantern `tasks.md` count checked versus unchecked tasks. Expected: 12 checked, 14 unchecked, all unchecked optional.
3. Compare `.kiro/` of InteractionKit and Agent Skeleton. Write down which Kiro features each one actually ships as files. Expected: InteractionKit ships hooks, MCP, specs, steering; Agent Skeleton ships specs only.

## 11. Sources
- https://kiro.dev/blog/kiroween-2025/ ; https://kiroween-2025.devpost.com/ ; https://kiroween-2025.devpost.com/project-gallery?winner=true ; https://kiroween.devpost.com/project-gallery ; https://kiro.dev/showcase/
- Devpost project pages cited inline; GitHub repos and raw files for Harpita-P/Kiro-InteractionKit and ArvindAkula/agent-skeleton (fetched via GitHub API and raw.githubusercontent.com on 2026-11-27).
- https://kiro.dev/powers , https://kiro.dev/mcp
