# 12. Workflows (declarative recipes that run multi-step agent plans in the background)

Research date: 2026-11-27. Pages read in full via Markdown twins, plus the HTML version of `workflows/authoring` (needed because the Markdown twin loses `{{...}}` text inside inline code and tables; see Gotchas). Local IDE: 1.5.49 [VERIFIED from package.json]. `kiro-cli` not installed, so the CLI commands were not run and no workflow was launched (launching requires enabling a setting; the parent rule forbids changing Kiro settings). What I could verify offline: the recipe JSON parses, and the `command`-watch example script behaves as documented (section 9).

Label key: [DOCS], [VERIFIED], [UNCERTAIN].

IMPORTANT NAME COLLISIONS (beginner trap):
1. "Workflow" in the IDE start screen (Spec / Quick Spec / Bug Fix / Plan) is just the built-in agent chooser (file 10). Not this feature.
2. **Kiro Crew Workflows** are authored Python scripts (section 11). Not this feature.
3. This file covers **declarative Workflows**: JSON/YAML "recipes" in the shared agent harness. [DOCS: workflows.md info box]

---

## 1. Plain-language explanation

Some jobs are too big for one chat: write requirements, design, get the design reviewed, code it, have two independent reviewers check it, validate. A workflow is a written plan for such a job: a tree of **steps**, each performed by a named agent in its **own fresh session**. A step cannot see another step's conversation; results travel only through explicit **handoffs** (captured text output, or files declared as artifacts). The plan can include **loops** (repeat until a check passes or a cap is hit), **parallel branches** (independent reviewers) and **watches** (wait for a pull request or any script-checkable event without spending model turns).

It runs in the background. You keep chatting in the parent chat; each step's session stays open so you can pause, resume, steer or ask follow-ups. Kiro can generate the plan from your plain-English request (you approve it first in V3), or you can save a reusable file called a **recipe**. A workflow uses more tokens than one chat, which is the trade for structure and independent review. [DOCS: workflows.md]

---

## 2. Surface availability

| | IDE | CLI | Web | Mobile |
|---|---|---|---|---|
| Support | yes | yes | yes (cloud sessions) | not listed on the workflow pages; Mobile sessions behave like Web for agents [UNCERTAIN] |
| Start | ask in parent chat, or `/workflow-run` to pick a saved recipe | `/workflow run` | ask in a cloud session | |
| Inspect | **Workflows** above the parent chat; select a step to open a **Workflow step** tab; run tab via **Open run** (IDE 1.4.86+) | `/workflow` history and full-screen monitor | **Workflows**, **Summary**, **Files**, **Artifacts** | |
| Controls | Pause, Resume, Stop, Add loops | Pause, Resume, Stop, Retry | Pause, Resume, Stop, Retry (terminal runs with retryable failed nodes) | |

Workflows are opt-in everywhere. A recipe file is identical across clients. [DOCS: workflows.md, manage.md]

---

## 3. Turning workflows on [DOCS: workflows.md]

| Client | Steps | Setting key |
|---|---|---|
| IDE | **Workspace Configuration** -> **Workflows** -> enable; start a NEW chat session | `kiroAgent.workflows.enabled` (global switch; off = no new workflows, existing runs/recipes remain) |
| CLI | `/settings` -> **Features** -> enable **Workflows**; EXIT AND RESTART Kiro CLI (commands are fixed when the process starts); test with `/workflow run` | `chat.enableWorkflows` (`kiro-cli settings chat.enableWorkflows true`) |
| Web | Settings -> **Workflows** -> **Enable workflows**; **Upload workflow** for one recipe; whole `.kiro/workflows/` folder via Configuration Sync | |

IDE 1.4.26+ adds a per-chat **Use workflows** control: "Only when asked" (initial default), "Only for large tasks", "As much as possible". CLI 2.34+ has the same under `/settings features` ("Workflow use"). It changes how readily Kiro starts a workflow on its own, not what is permitted. In CLI 2.33.1+ enabling Workflows no longer makes Kiro start one by itself; only on explicit request. [UNCERTAIN] If the **Workflows** option is absent, docs say it is not available for your account yet (staged rollout).

---

## 4. Recipe files: location, naming, precedence [DOCS: workflows/authoring.md]

- Project: `.kiro/workflows/*.workflow.json`, `*.workflow.yaml`, or `*.workflow.yml`.
- User: `~/.kiro/workflows/` (same suffixes).
- Other sources: recipes synchronised for your account, and recipes bundled with Kiro.
- Name precedence: project > user > synchronised > bundled. An invalid higher-priority recipe does NOT hide a valid lower-priority one.
- If JSON and YAML files share a stem, JSON wins and the other is reported as a conflict.
- Project recipes are NOT loaded until the workspace is trusted (file 11).
- Web accepts the same three suffixes.
- Bundled recipes named in the docs: `investigate` (read-only investigation), `feature-pipeline` (staged feature delivery), `publish-pr` (open PR and handle review feedback). The docs say bundled inventory can vary by client version and account. [UNCERTAIN: exact current list; I could not enumerate them offline. I searched the local IDE install for `*.workflow.*` and `feature-pipeline*` files and found none, so they ship elsewhere (likely server-side or inside the bundled JS).]

---

## 5. Recipe schema

### 5.1 Root fields
| Field | Required | Description |
|---|:---:|---|
| `name` | yes | Stable recipe name |
| `description` | no | Shown in selectors |
| `inputs` | no | Map of input name to a free-form type hint (`prompt`, `file`, `string`...); default `{}`. Hints guide the launch UI; Kiro does NOT enforce them. |
| `modelId` | no | Default model for steps; `auto`/omitted inherits the parent session |
| `effortLevel` | no | Default reasoning effort |
| `steps` | yes | Array of nodes; top-level nodes run in order (an implicit sequence) |

### 5.2 Node types
| `type` | Purpose | Required fields |
|---|---|---|
| `step` | Run one named agent in its own session | `id`, `agent`, `prompt` |
| `sequence` | Run children in order | `id`, `steps` |
| `repeat` | Run children until a condition matches or a cap is reached | `id`, `steps`, `maxIterations`, `onMaxIterations` |
| `parallel` | Run independent branches and join | `id`, `branches`, `joinPolicy` |
| `watch` | Poll an external system without model turns while idle | `id`, `handler`, `config` |

Hard limits: every node `id` unique in the recipe; max **50** `step` nodes (static; repeat iterations do not use extra slots); max nesting depth **8**. [DOCS]

### 5.3 `step` optional fields
| Field | Behaviour |
|---|---|
| `artifacts` | Map logical names to files the step produces (relative paths resolve from the primary workspace root) |
| `captureOutput` | Capture the final assistant message for later templates; default `true` |
| `completion` | A stop-condition object; keeps the step interactive until it matches |
| `modelId` | Override model |
| `effortLevel` | Override effort |

Model/effort resolution order per step: step override, workflow default, parent session setting captured at run creation, the agent's default. An unsupported effort value is reconciled to the model's default; an unknown `modelId` passes validation with only a warning and then FAILS at the first model call with no fallback. [DOCS]

### 5.4 Step signals: `send_message`
The step agent ends/steers its step by calling the `send_message` tool. Kiro injects this protocol automatically.
| `severity` | Recorded signal | Effect |
|---|---|---|
| `success` | `success` | step completes, output captured, run advances |
| `warning` | `need_input` | step and run pause for user input; stays paused after each turn until `success` or `error` |
| `error` | `error` | step fails; failure propagates up |
| `info` | none | progress note only |
A turn that ends with no `send_message` and no unmet `completion` condition completes the step. Only the step agent can signal; sub-agents it spawns cannot. [DOCS]

### 5.5 Templates `{{...}}` [DOCS: authoring.md; forms confirmed from the HTML page]
Allowed in step prompts, artifact paths, stop-condition file paths, and string values in watch `config`.
| Form | Value |
|---|---|
| `{{previous.output}}` | Captured output of the most recent completed sibling in the same container |
| `{{step-id.output}}` | Captured output of an earlier step or watch |
| `{{steps.step-id.output}}` | Legacy alias for `{{step-id.output}}` |
| `{{artifacts.name}}` | Path registered under `name` by an earlier step |
| `{{input-name}}` | Launch input declared in `inputs` |
Rules: do not use `{{previous.output}}` in the first node of a container or inside a `parallel` branch; do not read from later siblings or other branches; in a `repeat`, outputs are replaced each iteration (consumers see the latest). An unknown bare `{{name}}` stays literal text with a validation WARNING (not an error): declare every input and supply it at launch. There are no implicit variables. Captured outputs interpolated into prompts are wrapped in tamper-resistant delimiters; do not splice them into file paths inside prompts (use inputs or artifacts). A `command` watch's `command` string must not contain templates.

### 5.6 `repeat`
Always runs at least once; the stop condition is checked after each iteration. `maxIterations` must be positive. `onMaxIterations`:
| Value | Result |
|---|---|
| `abort` | abort the repeat and the run |
| `continue` | complete the repeat, go to next sibling |
| `pause` | pause for a human decision |
Use `stopCondition` (object) OR `stopWhen` (string), never both. No condition at all = runs to the cap.
`stopWhen` forms in docs: `"wait-for-pr.terminal"` and `"{{aggregate.output}} contains VERDICT: APPROVED"`.

### 5.7 Stop conditions (`stopCondition` on a repeat, or `completion` on a step)
Several fields in one object: any single match stops/completes.
| Field | Matches when |
|---|---|
| `containsText` | latest captured output contains the text |
| `completionSignal` | latest step signal is `success`, `need_input` or `error` |
| `fileCheck` | JSON file value at `jsonPath` deep-equals `value` |
`fileCheck`: `{ "path": "...", "jsonPath": "$.complete" or "complete", "value": true }`. Dotted key path only; `$.` or leading `$` names the root. In CLI 2.33+, `[`/`]`, `*`, `..`, or a second `$` segment fail validation (earlier versions silently never matched). `$.` prefixed paths never matched before 2.33. Missing/unreadable file, invalid JSON, missing key or mismatch = no match, loop continues. If `value` is an array it means any-of; wrap a literal array in another array (`[["ready","reviewed"]]`). A path outside every allowed workspace root fails the node. Relative paths resolve from the primary workspace root.

### 5.8 `parallel` and `joinPolicy`
| Policy | Behaviour (from the docs' figure) |
|---|---|
| `all` | one branch failing is reported immediately and cancels the other branches |
| `allSettled` | waits for every branch, then reports with all results kept (use for independent reviews) |
| `any` | first good result is enough; a still-running branch can rescue a failure |
A paused branch never cancels siblings. Interactive steps (`completion`) cannot be inside `parallel`. Branches start concurrently, but the docs say not to assume wall-clock gains; the value is context isolation plus join semantics.

### 5.9 `watch`
Polls through a handler. Outcomes: `idle` (keep waiting), `new-activity` (finish this watch entry; JSON payload becomes `{{watch-id.output}}`), `terminal-state` (finish and latch `watch-id.terminal` for `stopWhen`). `idleTimeoutSec` sits ON the node (not in `config`): after that many idle seconds the watch ends terminal with output `{"outcome":"idle-timeout","idleTimeoutSec":<n>}`. Unset = waits forever. Built-in handlers:

`github-pr` config: `prRef` (workspace JSON file with top-level `url`) or `url` (one required); `pollIntervalSec` (default 60, min 30); `includeOwnActivity` (default false); `ignoreAuthors`; `commandTimeoutSec`. Wakes on new comments, reviews, inline comments, failed CI checks, and (CLI 2.33+) merge conflicts. Payload keys always present: `url, state, newComments, newReviews, inlineComments, excluded*, inlineCommentsFetch, backlog, headSha, mergeable, mergeStateStatus, newFailedChecks, passingCheckCount, pendingCheckCount`; 10 wake-relevant items per poll budget; at-least-once delivery. Requires an authenticated `gh`.

`command` config: `command` (required, one static command line, run in the session's default shell: PowerShell on Windows, `$SHELL` elsewhere), `pollIntervalSec` (default 60, min 10), `commandTimeoutSec` (optional), plus any of your own keys passed as data. No `args` key. Stdin per poll: `{cursor, config, workspacePath, additionalDirectories}`. Stdout: exactly one JSON object `{outcome, cursor (required, may be null), payload?, targetId?}`, exit 0. Exit code 2 = invalid input (fails node); 126/127 fail the node; any other non-zero = idle poll. On Windows PowerShell the reserved exit codes may not survive, so end a watch through a `terminal-state` result. Spawns go through the launching session's permission policy and sandbox.

---

## 6. Bundled workflow-capable agents [DOCS: authoring.md]
Available to steps only while workflows are enabled; they do not appear in the `/agent` picker.
| Agent | Role |
|---|---|
| `wf-planner` | read-only investigation and planning; writes reports/plans |
| `wf-coder` | implements, runs tests, commits |
| `wf-design` | writes technical designs |
| `wf-design-reviewer` | reviews a design against requirements |
| `wf-review-aggregator` | merges review reports |
| `wf-pr-submitter` | opens/reuses a PR and records its URL |
| `wf-pr-responder` | responds to PR feedback (merges base on conflict; never rebases/force-pushes; does not merge the PR) |
| `wf-auto-researcher` | one measured experiment per iteration |
| `wf-workflow-creator` | drafts a recipe from a task (used by the orchestrator) |
| `semantic_reviewer` | behavioural code review; also a general sub-agent |
The `agent` value must resolve to a workflow-capable agent: these, or your own agents in `.kiro/agents/`. Built-in sub-agents (context gathering, validation, introspect) are not valid. The standalone validator cannot catch an unknown custom agent name; that fails at run creation. A step's tools come from its agent definition (`tools`, `excludedTools`); `wf-planner`, `wf-coder`, `wf-design` can use installed Powers; `wf-design` can use MCP servers. [DOCS]

---

## 7. How runs execute [DOCS: workflows.md, manage.md]

- The model defines the plan, the Kiro runtime executes it. Each step runs in its own session; progress is checkpointed at node boundaries, so a reconnect or pause does not replay finished work.
- A running workflow can have its REMAINING top-level plan replaced between step boundaries (agents use `update_workflow`); completed and executing work is immutable; the revised tree must pass validation or it is rejected. Step agents at the root (or in one root container) can update their step and replace the plan; the parent session can replace the plan; sub-agents cannot.
- Background delegation: `run_workflow(agent://<name>)` lets the main agent run a single custom agent in the background. In IDE with workflows on, custom-agent delegation can be launched as a background run.
- Statuses: `running`, `paused` (three flavours: needs input, at a boundary, iteration cap), `completed`, `failed`, `aborted`; nodes also `pending`/`skipped`.
- Pause is cooperative (takes effect at the next node boundary). Stop interrupts and marks the run `aborted`; file edits are NOT undone.
- Resume of a repeat paused at its cap does not add iterations (re-pauses at once). Grant more: IDE **Add loops**; Web **Run N more** (1 to 1,000) or **Stop looping and continue**; CLI 3.2.0+ **Run 1 more iteration** or **Mark loop complete and continue** (not offered after 1,000 iterations). `/workflow resume` points to the monitor in 3.2.0+.
- Retry (CLI, Web): resets failed/aborted nodes to `pending`, keeps completed siblings, clears their session/output/artifacts; does not undo files. IDE has no Retry; start a new run.
- Needs input: reply in the paused step's own session (IDE **Message this step's agent** in the Workflow step tab; CLI monitor select step, press `s`; Web **Answer this step**), or tell the main agent to pass your answer on. A plain parent-chat message without that instruction is just a chat. Send text; an attachment-only message is not routed.
- Recovery: an interrupted step continues in its existing session. Connection failures retry for up to 24 hours (first 5 minutes about once a minute, later about 2-minute waits with jitter). A run still reporting `running` does not accept Resume.
- IDE review card: when Kiro creates a workflow from your prompt or an agent adds/replaces steps, the IDE shows a permission card (**Allow** / **Deny**, optionally **Always allow/deny**, or type feedback in chat). CLI 2.33+ shows a plan approval with a step tree (Tab to enter it, Enter to expand); 2.34+ lets you type changes to revise the plan. With `/tools trust-all` on, plan approval uses one-time Allow and saves no rule.
- Run list shows "Needs you" first; IDE 1.4.178+ adds **Created by**, **Go to active**, a **Follow** switch; IDE 1.4.215+ shows reported credits per step and run (not a billing statement).
- Multiple runs: recipes do NOT isolate git branches, worktrees or output paths; give concurrent runs distinct `run_dir`/artifact paths and separate worktrees.
- CLI commands: `/workflow` (history), `/workflow list`, `/workflow run <recipe> [--input value]`, `/workflow status <id>`, `/workflow pause|resume|cancel <id>`, `/workflow retry <id> [nodeId]`. Monitor keys: `p` pause, `r` resume/retry, `s` respond, `Ctrl+X` twice to stop, arrows, Esc.

---

## 8. Validation [DOCS]
Ask Kiro to run the tool `validate_workflow` on the file (it does not launch). It reports schema errors, bad enums, duplicate IDs, more than 50 steps or 8 levels, malformed `stopWhen`, unsupported `jsonPath` tokens, bad happens-before template references, provably out-of-workspace paths, and built-in sub-agents used as step agents. It cannot check unknown custom agent names or watch-handler availability/config; those fail when the run is created. A passing result does not guarantee the run can start.

---

## 9. Minimal recipe and what I verified

`.kiro/workflows/plan-and-implement.workflow.json` (from the docs):
```json
{
  "name": "plan-and-implement",
  "description": "Plan a change, then implement it",
  "inputs": { "task": "prompt" },
  "steps": [
    { "type": "step", "id": "plan", "agent": "wf-planner",
      "prompt": "Create an implementation plan for: {{task}}. Do not edit files." },
    { "type": "step", "id": "implement", "agent": "wf-coder",
      "prompt": "Implement this plan, then run relevant tests:\n\n{{previous.output}}" }
  ]
}
```
Run (CLI): `/workflow run plan-and-implement --task "Describe the change"`; omit an input and a form opens. IDE: ask the parent chat to run the saved recipe and describe the task.

YAML shape (docs):
```yaml
name: investigate-question
inputs: { brief: prompt, report_path: file }
steps:
  - type: step
    id: investigate
    agent: wf-planner
    artifacts: { report: "{{report_path}}" }
    prompt: >
      READ-ONLY investigation; do not edit code or commit.
      Investigate {{brief}} and write findings to {{report_path}}.
```

Verified offline [VERIFIED]:
1. I wrote the plan-and-implement recipe in `%TEMP%\kiro-lab-agents-perms\proj\.kiro\workflows\` and parsed it as JSON: steps `plan,implement`; ids unique; 2 step nodes (limit 50). This proves JSON validity only, not Kiro acceptance.
2. I ran the docs' `watch-review.mjs` (Node v22.15.0) with a mock snapshot. Poll 1 (cursor null, revision 1, OPEN) printed `{"outcome":"new-activity","cursor":{"revision":1},"payload":"{\"state\":\"OPEN\",\"summary\":\"Please add a test.\"}"}`. Poll 2 (cursor revision 1, unchanged) printed `{"outcome":"idle","cursor":{"revision":1}}`. After editing the snapshot to revision 2 / MERGED, poll 3 printed `{"outcome":"terminal-state","cursor":{"revision":2},"payload":"{\"state\":\"MERGED\",\"summary\":\"Done.\"}"}`. Matches the docs. Gotcha found: on Windows PowerShell 5.1, writing the snapshot with `Set-Content -Encoding utf8` adds a BOM; `JSON.parse` then failed and the script exited 2 with "Invalid input or unreadable review file" (so in a real watch on Windows that would fail the node). Writing the file without BOM fixed it. [VERIFIED; relevant if a lesson uses `command` watches on Windows]

---

## 10. Patterns from the docs (https://kiro.dev/docs/workflows/patterns.md)
| Pattern | Shape | Evidence |
|---|---|---|
| Investigate and explain | one `wf-planner` step, report artifact, main-agent summary | cited report |
| Deliver a feature | setup, requirements (`wf-design`), `design-loop` (repeat max 3, `fileCheck` verdict `APPROVED`, abort), plan, `code-loop` (implement, parallel two reviewers, aggregate, `APPROVED`), `validate-gate` | approved reviews + validation PASS |
| Troubleshoot until verified | `repeat` max 10, `onMaxIterations: pause`, `fileCheck` `verified: true` | machine-readable result |
| Publish and respond | `wf-pr-submitter`, then `repeat` (max 200, pause, `stopWhen: wait.terminal`) holding `github-pr` watch + `wf-pr-responder` | green, approved PR; merge stays with you |
| Experiment with orchestration | same task under different model/effort/step graphs; record quality, time, usage | declared evaluator |
Bundled `feature-pipeline` per the docs: launches from "Opus 5 at High", design and review agents at Extra high, two code reviewers on different models (`claude-fable-5`, `gpt-5.6-sol`), `setup` step at Low. [UNCERTAIN] These model names come only from the docs page; I could not confirm they exist in any model list. Do not copy them into a lesson without checking `/model`.

---

## 11. Crew workflows (different feature) [DOCS: https://kiro.dev/docs/crew/features/workflows.md]
Authored **Python scripts** that orchestrate agents (fan-out, pipeline, judge-and-verify). The agent usually writes the script for you. A global versioned library: manage under Agent Capabilities > Workflows, invoke with `/workflow <name>`; the built-in **conductor** decomposes large goals; `session_send` delivers a message into another session; monitor loops (`monitor_start`, `monitor_watch` for PR watches on GitHub/GitLab/Azure DevOps/Bitbucket Cloud, `monitor_stop`, `monitor_inspect`); a bundled Workflows app enabled by `kirocrew app enable workflows`. Not tested (installing Crew is forbidden by the research rules).

---

## 12. Security and trust [DOCS]
- A workflow does not make an agent read-only. The agent's `tools`/`excludedTools` choose visible tools; every step still goes through the launching session's permission rules plus the agent's own; strictest wins; the agent's `allow` never exceeds the launching session.
- Remote actions (push, comment) use your own repo credentials and branch protection. The bundled PR pattern hands you a green, approved PR and never merges.
- Untrusted workspace: `.kiro/workflows/` files are not loaded; home, cloud and bundled recipes still are.
- Narrow a workflow: scoped agents, finite `maxIterations` on every repeat, `idleTimeoutSec` on watches. Stop = Stop button, `/workflow cancel`, or `Ctrl+X` twice in the CLI monitor. Disabling the setting stops new launches. Writing into `.kiro/workflows/` always prompts (file 11).

---

## 13. Limits and gotchas
1. 50 step nodes, depth 8, unique IDs; repeats must have a finite cap.
2. `inputs` types are hints only; undeclared `{{x}}` stays literal and only warns. The Markdown docs twin hides `{{...}}` in inline code and tables (rendered as `}`); read the HTML page or this file for the real forms.
3. `fileCheck` JSON paths: dotted keys only; arrays/wildcards unsupported (CLI 2.33+ errors; earlier silently loops to the cap).
4. Unknown `modelId` = fails mid-run.
5. Resume does not grant loop iterations.
6. Cancel does not roll back edits.
7. No worktree/branch isolation. IDE tells the workflow to use the branch checked out at start.
8. Parallel is for isolation, not speed.
9. Interactive (`completion`) steps cannot be in `parallel`.
10. CLI commands change only after restart following enablement.
11. Windows `command` watches: reserved exit codes may not survive PowerShell; BOM in JSON files breaks `JSON.parse` (verified).
12. Delivery is at least once: responders must tolerate repeats.
13. Workflows cost more tokens; for small tasks stay in chat.

## 14. Common beginner misconceptions
- "A workflow is the Spec feature." No (see collisions above). Spec makes requirements/design/tasks documents for you to review; workflows orchestrate multiple agent sessions.
- "Steps share one conversation." Each has fresh context; only handoffs carry over.
- "Sub-agents are workflow nodes." They are not.
- "Parallel makes it faster." Not guaranteed.
- "A repeat stops when the model says it is done." Only a declared stop condition (or the cap) stops it; prose claims do not.
- "Hitting the cap means success." It aborts, continues or pauses per `onMaxIterations`.
- "Bundled recipes are the same everywhere." They vary by client version/account.

## 15. Hands-on exercises

**Exercise A: validate and read a recipe (no run).**
Copy the plan-and-implement JSON into a scratch project's `.kiro/workflows/`. Enable workflows (IDE: Workspace Configuration -> Workflows; start a new chat). Prompt: "Run `validate_workflow` on `.kiro/workflows/plan-and-implement.workflow.json`. Report every error and warning, and do not launch the Workflow."
Expected: validation passes; if you remove `"inputs"` the `{{task}}` reference should produce a warning for an undeclared bare input.
Checker: the chat output lists errors/warnings; offline checker: JSON parse, unique ids, `steps.length <= 50`, every `{{name}}` that is not `previous.`/`artifacts.`/`<id>.output` appears in `inputs`.

**Exercise B: loop with a machine-checkable stop.**
Recipe with a `repeat` (`maxIterations: 3`, `onMaxIterations: pause`, `stopCondition.fileCheck` on `status.json` / `$.complete` / `true`) containing one `wf-coder` step that writes `{"complete": true}` on the second pass (prompt it to do so). Launch.
Expected: the run stops after iteration 2 without hitting the cap; setting `$.complete` never true makes it pause at iteration 3.
Checker: run status `completed` vs `paused` · iteration cap; `status.json` content. [DOCS; not run]

**Exercise C: pause, steer, retry (CLI).**
Launch any recipe, press `p` in the monitor, observe that status becomes `paused` only at the next node boundary; press `r` to resume; then force a failure (bad agent name is rejected at creation, so instead use `send_message` severity `error` in a step prompt) and use `/workflow retry <id> <nodeId>`.
Expected: completed siblings are kept; the failed node resets to `pending`.
Checker: `/workflow status <id>` output. [DOCS; not run]

**Exercise D: mock `command` watch (offline, no network).**
Reproduce the docs' `watch-review.mjs` and `mock-review.json`; feed it a stdin object with `cursor:null`, then the returned cursor, then bump the revision.
Expected: `new-activity`, `idle`, then `new-activity` (or `terminal-state` when `state` is not `OPEN`).
Checker: compare printed JSON; I did exactly this with Node 22 (section 9). On Windows write the JSON without BOM.

---

## 16. Sources
- https://kiro.dev/docs/workflows.md
- https://kiro.dev/docs/workflows/authoring.md (and the HTML page https://kiro.dev/docs/workflows/authoring/ for template text)
- https://kiro.dev/docs/workflows/patterns.md
- https://kiro.dev/docs/workflows/manage.md
- https://kiro.dev/docs/custom-agents/subagents.md (sub-agents vs workflows)
- https://kiro.dev/docs/permissions.md#workspace-trust (trust, approval)
- https://kiro.dev/docs/reference/settings.md (`chat.enableWorkflows`)
- https://kiro.dev/docs/crew/features/workflows.md (Crew, different feature)
Cross-check: the 50-step / depth-8 limits and `parallel` policy names appear in authoring.md and manage.md. Statement that workflow steps obey the launching session's permissions appears in workflows.md, authoring.md and permissions.md. The GitHub `kirodotdev` org was not searched for workflow recipes in the time available; [UNCERTAIN] whether example recipes exist there.
