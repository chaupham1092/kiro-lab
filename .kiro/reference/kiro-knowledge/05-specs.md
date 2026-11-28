# 05 - Specs, EARS, tasks, property-based testing

Research date: 2026-11-27. Kiro IDE inspected: **1.5.49** (installed build, extension `kiro.kiro-agent` 1.1.1191). Changelog top entries seen: IDE 1.5.49 (Nov 25 2026), CLI 3.6.2 (Nov 25 2026).
Labels: [DOCS] = stated on a kiro.dev docs page. [VERIFIED] = I observed it (method given). [UNCERTAIN] = docs conflict, vague, version dependent, or not testable without changing user settings.
Source note: besides the docs, I read the IDE's own bundled code (`...\Kiro\resources\app\extensions\kiro.kiro-agent\dist\extension.js`, read-only). It contains the exact prompts and the format validator Kiro uses for spec files. Items from that are tagged [VERIFIED: bundle 1.5.49]. They show what this IDE version does and can change between versions.

---

## 1. What a spec is (plain language)

A spec is a small folder of markdown files that turns a vague feature idea into three reviewed documents: what to build (requirements), how to build it (design), and a checklist (tasks). You approve each document before the next is written, then Kiro works through the checklist. The folder is committed to git, so it also serves as a record of intent. [DOCS: https://kiro.dev/docs/specs.md , https://kiro.dev/docs/guides/learn-by-playing/05-using-specs-for-complex-work.md]

A spec is different from:
- **Vibe chat**: free conversation, nothing saved in `.kiro/specs/`. [DOCS quick-spec FAQ]
- **Plan mode**: a conversational plan that lives only in the chat, read-only. [DOCS plan.md]
- **Steering**: standing rules, not a per-feature plan (see the steering topic file).

## 2. Layout and exact file names

```
.kiro/specs/<spec-name>/
  .config.kiro        (hidden JSON, created by Kiro with the first document)
  requirements.md     (feature specs)   OR   bugfix.md (bugfix specs)
  design.md
  tasks.md
```
- Folder name = spec/feature name (kebab-case in all docs examples: `user-authentication`, `product-catalog`). [DOCS best-practices]
- Many specs per repo are expected, one per feature. [DOCS best-practices]
- The IDE recognises a spec file by the path regex `\.kiro[/\\]specs[/\\]([^/\\]+)[/\\](requirements|design|tasks|bugfix)\.md$`. So a spec is exactly one folder level under `specs/`. [VERIFIED: bundle 1.5.49]
- Multi-root workspaces: specs from every root's `.kiro` folder show in one unified list; a new spec goes to the root Kiro judges appropriate. [DOCS https://kiro.dev/docs/ide/editor/multi-root-workspaces.md]
- Docs treat committing specs as the intent: "you should commit these specification files to the repo". [DOCS learn-by-playing 05]

### 2.1 `.config.kiro`
Not mentioned on any docs page I read. [DOCS: absent]. From the bundle [VERIFIED: bundle 1.5.49]:
- JSON object written by the agent alongside the first spec document. Exact template in the prompt: `{"specId": "<uuid>", "workflowType": "<type>", "specType": "<type>"}`.
- `specType` values (enum): `feature`, `bugfix`, `quick-spec`.
- `workflowType` values (enum): `requirements-first`, `design-first`, `fast-task`, `verify-first`.
- The IDE watches `.kiro/specs/**/.config.kiro` and sets context keys `kiro.spec.workflowType` and `kiro.spec.specType` for the active file.
- Analyze Requirements reads `specType`; a missing file is allowed, a non-feature type stops with an error, a non-object JSON is "corrupt".
- Updating an existing spec file: the agent reads `.config.kiro` to pick the right workflow; refinement must not recreate it.
- I created one by hand in the sample spec; the bundled validator ignores it (it validates only the four .md files). Hand-writing it is not needed; let Kiro create it. [UNCERTAIN] whether `workflowType` is honoured if you hand-write the file.

## 3. Starting a spec (per surface)

| Surface | Spec support | How to start | Source |
|---|---|---|---|
| IDE | Feature, Bugfix, Quick Spec, parallel run, Analyze Requirements, PBT | Kiro pane > `+` under **Specs**; or choose **Spec** in chat; or "Let's build" screen workflow options **Spec / Quick Spec / Bug Fix**; mid-session click the agent name in the chat input bottom bar and pick an agent; "Build with spec" button in chat input | DOCS specs.md, quick-spec.md, built-in.md |
| CLI | Feature, Bugfix, Quick Spec, parallel, Analyze Requirements. No PBT row ticked | `/spec new <name>`, `/spec run <name>`, `/spec <name>` (resume), `/spec analyze_requirements [name]` | DOCS specs.md, analyze-requirements.md, built-in.md |
| Web (app.kiro.dev) | Feature, Bugfix, Quick Spec, parallel. No Analyze, no PBT | Pick repos, choose **Spec** in chat input; agent opens a PR | DOCS specs.md |
| Mobile (iOS) | Feature, Bugfix, Quick, parallel. Spec view shows requirements/design/tasks; to read `bugfix.md` use Web or ask the agent | cloud sessions | DOCS specs.md |
| Crew | No `.kiro/specs` workflow. Crew has a separate **Task Runner** that takes any markdown spec | `kirocrew run TASK.md` | DOCS crew task-runner.md |

Capability table copied in meaning from https://kiro.dev/docs/specs.md (rows: Feature Specs, Bugfix Specs, Quick Spec, Parallel task execution all four surfaces; Analyze Requirements IDE+CLI; Correctness/PBT IDE only). [DOCS]

First-prompt flow in the IDE [DOCS specs.md + VERIFIED: bundle]: Kiro first asks Feature or Bug (the bundle prompt forbids creating any files before this question, and recommends one based on words like "fix/bug/crash" vs "add/new/build"). For Feature it then asks the workflow (Requirements, or Technical Design) and for Design-First the detail level. Option titles in the bundle: "Build a Feature", "Fix a Bug", "Quick Spec"; workflow titles "Requirements", "Technical Design", and a third "Verify First" that appears only when a flag is on (see 9).

Vibe to spec: after a vibe chat say `Generate spec`; Kiro asks to start a spec session and uses the vibe context. [DOCS best-practices]
Default workflow: docs say you "can set a default workflow in your Kiro settings to skip the selection step" but give no setting name. [UNCERTAIN] I searched the extension `package.json` and found no obvious key.

## 4. Feature specs: Requirements-First vs Design-First

| | Requirements-First | Design-First |
|---|---|---|
| Order | requirements.md > design.md > tasks.md | design.md > requirements.md > tasks.md |
| Use when | you know the behaviour, architecture flexible, greenfield, product-led | fixed architecture or stack, strict NFRs (latency, throughput, compliance), porting designs, feasibility checks |
| Extra choice | none | **High Level Design** (architecture diagram, components, NFRs) or **Low Level Design** (pseudocode, interfaces, data structures) |
| Guarantee | desired behaviour is specified | technical feasibility |

[DOCS https://kiro.dev/docs/specs/feature-specs.md , .../requirements-first.md , .../tech-design-first.md]

Rules and gotchas:
- The workflow is chosen at creation and cannot be switched; to change, make a new spec and copy content over. Using both workflows on the same project in different specs is fine. [DOCS best-practices]
- Each phase has an approval gate: you edit or ask for changes, then continue. Typing something like "LGTM" moves on. [DOCS learn-by-playing 05; best-practices flow diagrams]
- Design-First accepts uploaded diagrams (PNG/JPG, whiteboard photos) in the first prompt. [DOCS tech-design-first.md]
- In Design-First the design.md gets a Correctness Properties section first with no requirement links; after requirements are approved Kiro runs a "Correctness Properties Update" step that maps each property to `**Validates: Requirements X.Y**` and does not ask for approval of that mechanical step. [VERIFIED: bundle 1.5.49]
- Design-First design detail: "High-Level Design" gives diagrams and interfaces; "Low-Level Design" is called "Code-First" in the bundle prompt, with a pseudocode or real-language choice (if the design is pseudocode Kiro must ask which language the tasks should target). [VERIFIED: bundle 1.5.49]
- Design doc opens in preview by default for diagrams; click Edit to change. [DOCS tech-design-first.md]
- Import existing material: put a file in the repo and say `#foo-prfaq.md Generate a spec from it`; or use an MCP server for Jira/Confluence-type tools. [DOCS best-practices]

## 5. Quick Spec

Session mode that generates `requirements.md`, `design.md`, `tasks.md` in one pass with no approval gates. Kiro asks clarifying questions first (scope, constraints, edge cases); you answer, then land on the task list. Same artifacts and format as a normal spec, so you can keep refining, Sync Files, or `#spec` it later. No explicit switch to a standard Feature Spec. Recommended for well-understood features; use Analyze Requirements afterwards if requirements matter. [DOCS https://kiro.dev/docs/specs/quick-spec.md , analyze-requirements.md]
Internals [VERIFIED: bundle 1.5.49]: Quick Spec runs through a `fast-task-workflow` subagent in phases clarify > requirements (silent) > design > tasks; the prompt says do not auto-execute tasks. There is a "skipClarification" variant. [UNCERTAIN] how/when skipClarification is triggered.
Note: `workflowType: "fast-task"` in `.config.kiro` and `specType: "quick-spec"` are the stored forms.

## 6. Bugfix specs

Purpose: root cause, fix design, and explicit protection of existing behaviour. Use for critical code paths, repeat-regression bugs, unclear root cause, compliance/documentation needs. For typos and one-liners a plain chat fix is fine. Cannot be converted to a Feature spec; make a separate Feature spec for new functionality found during analysis. [DOCS https://kiro.dev/docs/specs/bugfix-specs.md , best-practices]

Files: `bugfix.md` (instead of requirements.md), `design.md`, `tasks.md`.
`bugfix.md` structure [DOCS bugfix-specs.md; exact headings VERIFIED: bundle template and validator]:

```markdown
# Bugfix Requirements Document

## Introduction
[...]

## Bug Analysis

### Current Behavior (Defect)
1.1 WHEN [condition] THEN the system [incorrect behavior]

### Expected Behavior (Correct)
2.1 WHEN [condition] THEN the system SHALL [correct behavior]

### Unchanged Behavior (Regression Prevention)
3.1 WHEN [condition] THEN the system SHALL CONTINUE TO [existing behavior]
```
- Clauses are numbered `X.Y`; section 1 = defect, 2 = expected, 3 = unchanged. Each defect clause should have a matching expected clause. [VERIFIED: bundle prompt]
- bugfix.md must contain only those sections; the validator warns on design-only headings (Technical Context, Implementation Details, Architecture, Components and Interfaces, Data Models). [VERIFIED: bundle validator]
- Note the Current Behavior clause has no SHALL (it describes a defect), unlike EARS. Expected uses `SHALL`, unchanged uses `SHALL CONTINUE TO`.

Design phase (design.md) for bugfix [DOCS + VERIFIED: bundle validator]: required sections Overview, Bug Details, Expected Behavior, Hypothesized Root Cause, Fix Implementation; recommended Glossary, Correctness Properties, Testing Strategy. The bundle prompt derives pseudocode `isBugCondition(X)` and "fix checking" and "preservation checking" properties.

Tasks for bugfix [VERIFIED: bundle prompt, ordering "CRITICAL"]:
1. Standalone task: bug-condition exploration test, titled `**Property 1: Bug Condition** - <title>`, written as a property-based test, run on UNFIXED code, expected to FAIL; document counterexamples.
2. Standalone task: preservation property tests, `**Property 2: Preservation** - <title>`, "observation-first": run unfixed code on non-buggy inputs, record outputs, write PBTs asserting them, they must PASS before the fix.
3. Implementation parent task with sub-tasks: apply fix, verify exploration test passes (`**Property 1: Expected Behavior**`), preservation still passes.
4. Checkpoint.
Task annotations used: `_Bug_Condition: ..._`, `_Expected_Behavior: ..._`, `_Preservation: ..._`, `_Requirements: 2.1, 3.1_`.
- Docs say bugfix tasks have PBTs, while the correctness page says PBT is IDE-only. [UNCERTAIN] what a CLI/Web bugfix spec does about those tests (likely writes them as ordinary code tests).
- Starting: IDE "Bug Fix" workflow option or agent picker; CLI `/spec new <name>` then "Fix a Bug", then `/spec run`; Web choose Spec then Bug. [DOCS]
- Analyze Requirements does not apply to bugfix specs (IDE >= 1.4.215 reports a clear error). [DOCS analyze-requirements.md]

## 7. Plan mode (not a spec)

Read-only planner: asks structured questions (answer like `1=a, 2=b`, free text, or skip), explores the codebase (read, code intelligence, grep/glob, web search), writes a plan with tasks, then hands off to execution once you approve. Cannot write files, run commands, or use MCP tools. Output lives in the conversation, not `.kiro/specs/`. Good for ~15 to 60 minutes of work. Availability: IDE and CLI only; not Web, not Mobile. [DOCS https://kiro.dev/docs/specs/plan.md]
- IDE: "Let's build" > **Plan**, or agent picker. CLI: `Shift+Tab` or `/plan [prompt]`, prompt shows `[plan]`. [DOCS plan.md, built-in.md]
- CLI auto-handoff needs the V3 harness; in classic mode it prompts to confirm. If the plan did not transfer, make sure you approved it. [DOCS plan.md]
- Plan vs Spec table (output, speed, artifacts) is in plan.md. [DOCS]

## 8. Analyze Requirements

Deep cross-requirement analysis to find logical inconsistencies, ambiguities ("fast", "large files"), conflicting constraints, unstated assumptions, and missing edge cases, before design. Takes minutes. Questions stream into chat, each listing involved requirements, a plain explanation, selectable fixes, a custom answer, or dismiss. Kiro edits `requirements.md` as you resolve. Re-runnable after manual edits. [DOCS https://kiro.dev/docs/specs/analyze-requirements.md]
- IDE: option in chat and in the **Continue** dropdown next to **Proceed to Design**, after requirements are generated.
- CLI: `/spec analyze_requirements` (searchable picker of specs that have a `requirements.md`) or `/spec analyze_requirements my-feature`.
- Web and Mobile: not available.
- Only feature specs (or specs with no recorded type). In IDE >= 1.4.215 other types end with an error that says it only applies to feature specs. [DOCS] and the same string is in the 1.5.49 bundle [VERIFIED: bundle].
- Bundle prompt says the agent must not run analyze_requirements on its own initiative; it is user-triggered. [VERIFIED: bundle]

## 9. EARS notation: exact templates

EARS = Easy Approach to Requirements Syntax.

Public docs show only one pattern, written without a comma [DOCS feature-specs.md]:
```
WHEN [condition/event]
THE SYSTEM SHALL [expected behavior]
```
The IDE's generation prompt (1.5.49) is stricter and defines **six** patterns, "Every requirement MUST follow exactly one" [VERIFIED: bundle 1.5.49]:

| Pattern | Template |
|---|---|
| Ubiquitous | `THE <system> SHALL <response>` |
| Event-driven | `WHEN <trigger>, THE <system> SHALL <response>` |
| State-driven | `WHILE <condition>, THE <system> SHALL <response>` |
| Unwanted event | `IF <condition>, THEN THE <system> SHALL <response>` |
| Optional feature | `WHERE <option>, THE <system> SHALL <response>` |
| Complex | `[WHERE] [WHILE] [WHEN/IF] THE <system> SHALL <response>`, clause order WHERE > WHILE > WHEN/IF > THE > SHALL |

Rules in the same prompt: system names must be defined in the Glossary; define technical terms before use; INCOSE-style quality rules (active voice, no vague terms like "quickly" or "user-friendly", no pronouns such as "it", measurable conditions, no negative statements like "shall not crash", no escape clauses like "where possible"). Parsers need an explicit round-trip requirement (parse > print > parse). [VERIFIED: bundle]
Docs example uses "THE SYSTEM"; the IDE normally writes a named system such as "THE Greeter". Both are accepted by the validator because it does not check EARS wording at all (see 10.1). [VERIFIED: ran validator on a sample with all five clause types, no findings]

## 10. File formats (exact)

### 10.1 requirements.md
Template from the bundle [VERIFIED: bundle 1.5.49]:
```markdown
# Requirements Document

## Introduction
[Summary]

## Glossary
- **System/Term**: [Definition]

## Requirements

### Requirement 1

**User Story:** As a [role], I want [feature], so that [benefit]

#### Acceptance Criteria
1. WHEN [event], THE [System_Name] SHALL [response]
2. WHILE [state], THE [System_Name] SHALL [response]
3. IF [undesired event], THEN THE [System_Name] SHALL [response]
4. WHERE [optional feature], THE [System_Name] SHALL [response]
```
Validator rules (error = E, warning = W) [VERIFIED: bundle + run]: `# Requirements Document` title (E); `## Introduction` (E); `## Glossary` (W); `## Requirements` (E); each `### Requirement N: Title` must match `^### Requirement \d+:` when a heading begins with `### Requirement` (E, note the colon; the template above omits the title but validator wants `N:` only when you write a title... the bundle template `### Requirement 1` without colon would itself be flagged as malformed, [UNCERTAIN] so prefer `### Requirement 1: Title`); `**User Story:**` (W); `#### Acceptance Criteria` (E). Acceptance criteria are numbered `1.`, `2.`; other docs refer to "Requirement X.Y" meaning requirement X, criterion Y.

### 10.2 design.md
Default (feature) required sections: `## Overview`, `## Architecture`, `## Components and Interfaces`, `## Data Models` (all E); recommended `## Correctness Properties`, `## Error Handling`, `## Testing Strategy` (W). Mermaid diagrams allowed. Property headings: `Property N: Title` or `### Property N: Title`; each property needs a line matching `**Validates: Requirements X.Y**` (W if missing). Property statements start with "For all" / "For any". [VERIFIED: bundle]
Docs describe design.md contents loosely: Architecture, Data Flow, Interfaces, Data Models, Error Handling, Unit Testing Strategy. [DOCS feature-specs.md]
Low-level (pseudocode) design template in the bundle: Overview, Main Algorithm/Workflow (sequence diagram), Core Interfaces/Types, Key Functions with Formal Specifications (preconditions, postconditions, loop invariants), Algorithmic Pseudocode, Example Usage. [VERIFIED: bundle]

### 10.3 tasks.md
Template from the bundle [VERIFIED: bundle 1.5.49]:
```markdown
# Implementation Plan: [Feature Name]

## Overview
[...]

## Tasks

- [ ] 1. Set up project structure and core interfaces
  - Create directory structure
  - _Requirements: X.Y_

- [ ] 2. Implement core functionality
  - [ ] 2.1 Implement [Component A]
    - _Requirements: X.Y, X.Z_

  - [ ]* 2.2 Write property test for [Component A]
    - **Property N: [Property Title]**
    - **Validates: Requirements X.Y**

- [ ] 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes
- Tasks marked with `*` are optional and can be skipped for faster MVP

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3"] }
  ]
}
```
```
Syntax rules:
- Task = checkbox list item, top level `- [ ] N. Title`, sub-tasks indented `- [ ] N.M Title`. `## Task N` or `### Task N` headings are an error: "Tasks must use checkbox format". [VERIFIED: ran bundled validator; it flagged exactly this]
- Status markers (from the parser `jDp`): `[ ]` not started, `[x]` completed (lowercase x only; `[X]` gives "Malformed checkbox"), `[-]` in progress, `[~]` queued. [VERIFIED: bundle]
- Optional tasks: `- [ ]* 2.2 ...` (asterisk right after the bracket) or text prefix `(?)` / `(optional)`. The note says optional tasks "can be skipped for faster MVP". [VERIFIED: bundle]. PBT and unit-test sub-tasks are typically the optional ones; docs say "PBTs are optional by default". [DOCS correctness.md]
- Traceability lines: `_Requirements: 1.2, 1.3_` under each task. [VERIFIED: bundle]
- `## Task Dependency Graph` with a fenced ```json block containing `{"waves":[{"id":N,"tasks":["<task numbers>"]}]}` is an **error if missing** for non-bugfix specs in this IDE version, and a non-empty `waves` array is required. Task IDs are the numbers as written (`"2.1"`). Bugfix specs do not require it (`tasks/bugfix-unexpected-dag` rule exists). [VERIFIED: bundle 1.5.49 + ran validator: sample with graph = no findings; bad sample = "Missing required section: ## Task Dependency Graph."]. The public docs only say Kiro builds a dependency graph; they do not document this JSON. [UNCERTAIN] older IDE versions may not require it.
- Other validator rules: title must start `# Implementation Plan` (E); `## Overview`, `## Tasks`, `## Notes` recommended (W).
- The IDE shows a floating **Review** button on spec docs, CodeLens/"Start task" above each task, and status updates live in the editor. [DOCS specs.md, learn-by-playing 05, markdown-review.md; CodeLens from changelog "per-task CodeLens"]

Sample I built and checked: `%TEMP%\kiro-lab-specs\.kiro\specs\greeter\` (deleted after research). Running the IDE's own validator over it returned no findings; deliberately broken copies returned the errors above. [VERIFIED]

## 11. Executing tasks

IDE [DOCS specs.md, best-practices]:
- Click **Start task** (link/CodeLens) on a task, or run several; status updates to in-progress then complete in tasks.md.
- **Run all Tasks** button. Kiro builds a dependency graph and groups independent tasks into **waves**: Wave 1 = tasks with no dependencies (run concurrently), Wave 2 = tasks whose dependencies finished in Wave 1, and so on. "Waves execute sequentially; tasks within a wave execute concurrently." No configuration. Run all only runs incomplete tasks marked required (optional `*` tasks are skipped). Command id for it: `kiro.spec.runAllTasks`. [DOCS; command id VERIFIED in extension package.json]
- Tell Kiro to implement a task by name: `#spec:user-authentication implement task 2.3`.
CLI: `/spec run <name>` opens a full-screen task execution view, choose scope (all or some), watch progress, interrupt any time; or `/spec <name>` to step through interactively. At each phase checkpoint press `Ctrl+X` to review the document and stage line comments; answering the checkpoint sends all as one revision. Review keys: arrows/`j k` move, `Enter`/`e` comment, `Del` delete comment, `n N` sections, `] [` comments, `g G` top/bottom, `m` mouse, `?` help, `Esc`/`q` back. [DOCS https://kiro.dev/docs/cli/terminal-ui.md#spec-review]
Web: ask the agent to do all tasks or named ones ("implement tasks 1 and 2"); it opens a PR/MR. Multiple repos allowed in one spec session. Only pick repos you trust. [DOCS specs.md]
Crew: Task Runner is separate. It takes any markdown file, decomposes it with an LLM, runs each step in a fresh session, tests, reviews the git diff, commits per step, retries up to 3 times, up to 3 concurrent runs. `kirocrew run TASK.md [--fresh|--timeout N|--no-test]`. It does not read `.kiro/specs/*/tasks.md` specially. [DOCS https://kiro.dev/docs/crew/features/task-runner.md] [UNCERTAIN] whether Crew can ingest a Kiro `tasks.md` in any special way; docs say "Any markdown file".

Tips from docs: task lists often put tests last; steering can change that (the guide suggests a `.kiro/steering/specs.md` saying write tests first). "Task completed" in the list still needs your review. [DOCS learn-by-playing 05]

## 12. Keeping a spec in sync (iteration)

[DOCS best-practices, requirements-first.md, tech-design-first.md]
- Requirements-First: edit `requirements.md` (or ask in a spec chat), ask Kiro to update `design.md`, then open `tasks.md` and click **Sync Files** to add tasks for the new requirements.
- Design-First: update `design.md`, ask Kiro to validate and regenerate requirements, then **Sync Files**.
- **Sync Files** on tasks.md also marks tasks complete when the code already implements them. Alternative: in a spec chat ask "Check which tasks are already complete".
- Markdown Review: comment on exact passages of a spec doc, then send all comments at once to the chat session you most recently focused. Entry points: **Review Markdown** in the Specs view, or the floating **Review** button. [DOCS https://kiro.dev/docs/ide/editor/markdown-review.md]
- `#spec` context provider: type `#spec` + Enter and pick a spec; all three files are included. Also `#spec:<name>`. [DOCS best-practices]
- Updating a file via the agent: the bundle maps target file > phase (requirements.md > "requirements", etc.) and reads `.config.kiro` to choose the right subagent. [VERIFIED: bundle]
- Sharing across repos: submodules or symlinks; central specs repo. [DOCS best-practices]
- Web: Download button saves a spec artifact `.md` to continue in the IDE. [DOCS specs.md]
- Agent Focus Mode (experimental): chat first, then "attach a spec"; specs/diffs appear in the right panel. [DOCS https://kiro.dev/docs/ide/experimental/focus-mode.md]

## 13. Correctness and property-based testing (PBT)

[DOCS https://kiro.dev/docs/specs/correctness.md] Availability: **IDE only** (CLI, Web, Mobile show a dash).
- PBT: state a rule that must always hold; the tool generates many random inputs to break it; failures are **shrunk** to the smallest failing input. Evidence, not proof. Weak or wrong properties pass while behaviour is wrong; not every requirement maps to a property (external services, non-determinism may need mocks or example tests).
- Workflow: Requirements > extract properties (design phase) > add to tasks > run tests > show failures > fix (implementation, test, or requirement). Hovering a property shows the linked requirement and task. PBT tasks are optional by default. A failure can be sent to chat.
- Example property from docs: "For any user and any car, WHEN the user adds the car to favorites, THE System SHALL display it in their list."

What the IDE's prompt does for properties [VERIFIED: bundle 1.5.49]:
1. **Prework**: for each acceptance criterion, record "Thoughts" and "Testable: yes - property / yes - example / edge-case / no". 
2. **Property Reflection**: remove redundant properties and merge overlapping ones.
3. Write `## Correctness Properties` with `### Property N: Title`, a statement starting "For all"/"For any", and `**Validates: Requirements X.Y, X.Z**`.
4. Testing Strategy: dual approach (unit tests for examples/edge cases, property tests for universal rules). "Minimum 100 iterations per property test." Each property test tagged `**Feature: {feature_name}, Property {number}: {property_text}**`.
5. design.md names a "Property Test Library" (fast-check, hypothesis, QuickCheck as examples). Library choice depends on the project language.
6. Parsers: always add a pretty-printer requirement and a round-trip property (parse > print > parse). 
7. Bugfix: exploration test (expected to fail on unfixed code) plus preservation tests (see 6).
- Whether PBT beat unit tests in practice is project specific. I did not run any PBT (no model call allowed to be spent, and it needs a project to generate tests in). [UNCERTAIN] no empirical result here.

## 14. Verify First and other undocumented workflow values

The 1.5.49 bundle also defines a **Verify First** workflow ("Formally verify requirements for consistency and completeness before generating tasks"): a loop "Clarify > Execute > Refine" that builds an SMT model (`model.smt2`), translates assertions to EARS in requirements.md, writes `verification.md`, and generates design.md with properties from verified invariants, then tasks.md. It is offered only when a flag is true in the prompt builder. [VERIFIED: bundle text; UNCERTAIN: whether it is user visible, rolled out, or experimental; not in docs.] Do not teach it as a normal feature.

## 15. Interactions with other features

- **Steering**: spec agents read workspace steering; steering can reorder tasks (tests first). Custom agents need `resources` to load steering (see steering/agents topics). [DOCS learn-by-playing 05; user playbook]
- **Hooks**: spec file writes can trigger file hooks; PreToolUse matchers include a `spec` category tag. File hooks react only to agent changes, not manual edits (digest, check hooks topic file). [DOCS hooks; see 06-hooks if present]
- **MCP**: import requirements from Jira/Confluence-like MCP servers; design tools via MCP. [DOCS best-practices]
- **Subagents**: Quick Spec phases and the spec workflow run through subagents internally (`fast-task-workflow`, `spec-task-execution-agent`). [VERIFIED: bundle prompt names]
- **Built-in agents**: Spec, Quick Spec, Bug Fix, Plan are built-in primary agents. [DOCS https://kiro.dev/docs/custom-agents/built-in.md]
- **Crew**: separate Task Runner (section 11).

## 16. Limits and gotchas

- Workflow type is fixed per spec (cannot switch Requirements-First to Design-First). [DOCS]
- Spec phases are gated; Quick Spec has no gates. [DOCS]
- Analyze Requirements: feature specs only; IDE + CLI only; slow (minutes). [DOCS]
- PBT only in IDE; optional by default. [DOCS]
- A bugfix spec cannot become a feature spec. [UNCERTAIN: not found on specs.md or specs/bugfix-specs.md at 2026-11-27 spot-check; see facts-to-recheck.md SC-1]
- Parallel run executes only incomplete required tasks; optional tasks need explicit running. [DOCS best-practices]
- `[x]` must be lowercase; headings instead of checkboxes break the task UI. [VERIFIED: validator]
- A missing `## Task Dependency Graph` is flagged as an error in 1.5.49. [VERIFIED: validator]
- On Web, "task" means an agent job (states Queued, In progress, Needs attention, Completed, Cancelled; max 10 concurrent) and has nothing to do with `tasks.md`. [DOCS https://kiro.dev/docs/web/using-the-agent/creating-tasks.md]
- Mobile cannot show `bugfix.md`. [DOCS specs.md]
- Web specs: agent follows instructions in repo code, so only select trusted repos. [DOCS]
- Plan mode CLI handoff needs V3 harness. [DOCS plan.md]

## 17. Common beginner misconceptions

1. "A spec is the same as Plan mode." No: Plan mode leaves no files; specs persist in `.kiro/specs/`.
2. "Kiro writes all three docs at once." Only Quick Spec does; normal specs stop for approval after each document.
3. "Completed task = done." Docs say still review and test.
4. "Specs are only for the IDE." Feature, Bugfix, Quick, parallel run work on CLI/Web/Mobile; Analyze is IDE+CLI; PBT IDE only.
5. "I can change the workflow later." No.
6. "Optional tasks (`*`) run with Run all." They do not.
7. "Editing requirements.md automatically updates design and tasks." You must ask for the design update and use Sync Files for tasks.
8. "Web tasks = tasks.md tasks." Different concept.
9. "EARS only means WHEN...SHALL." The IDE uses six templates.
10. "`.kiro` can be gitignored." Specs are meant to be committed (and the hackathon requires `.kiro` committed).

## 18. Hands-on exercises

### Exercise A: Read a spec the way Kiro does (no model credits)
1. Make a folder and copy this skeleton: `.kiro/specs/greeter/` with `.config.kiro`, `requirements.md`, `design.md`, `tasks.md` as in sections 2.1 and 10 (a ready sample was built during this research and then deleted; recreate from the section 10 templates).
2. Open the folder in Kiro IDE.
Expected: the **Kiro** pane lists `greeter` under **Specs**; clicking it opens the three documents; a Review button appears on requirements/design; `tasks.md` shows per-task actions and a checked first task.
Check: spec appears in Specs list; `kiro.spec.*` commands available in Command Palette. [UNCERTAIN: I did not open the IDE UI during research to avoid adding recent-workspace state; this expected outcome is from docs and bundle, not observed.] Automated check: run a script that asserts the four file names exist and that tasks.md has lines matching `^- \[( |x|-|~)\]\*? \d+\.` and a ```json block with a `waves` array.

### Exercise B: Requirements-First feature spec end to end
1. Chat: Spec > Feature > Requirements-First, prompt "Build a function greet(name) that returns Hello, <name>!, falls back to stranger on empty input".
2. Review requirements; reply to adjust one criterion; approve. Approve design. Open tasks.md.
Expected: `.kiro/specs/<name>/` gains `.config.kiro` (`specType: feature`, `workflowType: requirements-first`), `requirements.md` with `### Requirement N` + `#### Acceptance Criteria`, `design.md` with `## Correctness Properties`, `tasks.md` with a `## Task Dependency Graph` json block.
Check: files exist; `.config.kiro` parses as JSON with those values; each property line has `**Validates: Requirements X.Y**`.

### Exercise C: Sync after a requirement change
1. Add acceptance criterion 6 to requirements.md by hand (for example "WHEN name exceeds 50 characters, THE Greeter SHALL truncate it").
2. Ask in a spec chat: "Update design.md to match".
3. Open tasks.md, click **Sync Files**.
Expected: design.md mentions the new rule; tasks.md gains a task whose `_Requirements:` references the new criterion; already finished tasks remain `[x]`.
Check: diff in git shows new task lines; `git diff --stat` touches requirements.md, design.md, tasks.md only inside the spec folder.

### Exercise D: Bugfix spec with preservation
1. Create a function with a known bug (division by zero on quantity 0). Start Bug Fix workflow and describe it, adding "positive quantities must not change".
Expected: `bugfix.md` has the three headings (`Current Behavior (Defect)`, `Expected Behavior (Correct)`, `Unchanged Behavior (Regression Prevention)`) with clauses `1.x`, `2.x`, `3.x ... SHALL CONTINUE TO`; `tasks.md` begins with the Property 1 Bug Condition test (should fail on unfixed code) and Property 2 Preservation tests.
Check: grep for `SHALL CONTINUE TO` in bugfix.md; run the exploration test before fixing and see it fail; after the fix all pass.

(Optional exercise E, CLI): `/spec new demo`, choose Quick Spec, then `/spec run demo`; verify the full-screen task view and that tasks.md checkboxes change.

## 19. Sources

- https://kiro.dev/docs/specs.md , /specs/feature-specs.md , /specs/feature-specs/requirements-first.md , /specs/feature-specs/tech-design-first.md , /specs/bugfix-specs.md , /specs/quick-spec.md , /specs/plan.md , /specs/analyze-requirements.md , /specs/correctness.md , /specs/best-practices.md (all read in full 2026-11-27)
- https://kiro.dev/docs/custom-agents/built-in.md , /cli/terminal-ui.md (Spec review), /getting-started/first-project.md , /ide/editor/markdown-review.md , /ide/editor/multi-root-workspaces.md , /ide/experimental/focus-mode.md
- https://kiro.dev/docs/guides/learn-by-playing/05-using-specs-for-complex-work.md
- https://kiro.dev/docs/crew/features/task-runner.md , https://kiro.dev/docs/web/using-the-agent/creating-tasks.md
- https://kiro.dev/changelog (only partial entries visible; no spec-specific entries retrievable)
- Local: Kiro IDE 1.5.49 `extension.js` (prompts, validator, `.config.kiro` reader), read-only.
- Not done: GitHub kirodotdev repos and blog were not reviewed for specs (time). [UNCERTAIN] they may contain example specs or extra detail.
