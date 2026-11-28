# 04 Context providers, compaction, models and effort, credits and billing

Research date: 2026-11-27. Primary sources: kiro.dev Markdown twins (listed per section). Versions: IDE latest 1.5.11 (patches to 1.5.49; installed here 1.5.49 [VERIFIED: `product.json`]); CLI 3.6.0 (patches 3.6.2) [DOCS: https://kiro.dev/changelog/ide, /cli].
Label legend: [DOCS] stated on a kiro.dev page. [VERIFIED] I confirmed it myself (method named). [UNCERTAIN] docs conflict, are vague, or version dependent.
Companion: `03-chat-modes-permissions-checkpoints.md`.

---

## 1. Context: what the agent sees

### 1.1 Plain language
The model only knows what is in its context window: your messages, the conversation so far, steering files, tool results and anything you attach. Kiro adds some automatically (open files and their structure in the IDE; working directory and OS in the CLI) and you add the rest with `#` (IDE) or `@` / `/context` (CLI). The window has a size limit; when it fills, Kiro compacts (Section 2).

### 1.2 IDE context providers (type `#` in chat)
[DOCS: https://kiro.dev/docs/ide/chat.md, "Context providers"; table reproduced as a list, examples shortened]
| Provider | Meaning |
|---|---|
| `#codebase` | Kiro finds relevant files across the project |
| `#file` (type `#auth.ts`) | A specific file |
| `#folder` (e.g. `#components/`) | A folder and its contents |
| `#git diff` | Current Git changes |
| `#terminal` | Recent output and history of the **currently active** terminal |
| `#problems` | Problems in the current file |
| `#url` (e.g. `#url:https://docs.example.com/api`) | A web page |
| `#code` (e.g. `#code:const sum = ...`) | A pasted snippet |
| `#repository` | A map of the repository structure |
| `#current` | The active editor file |
| `#steering` (e.g. `#steering:coding-standards.md`) | A steering file |
| `#docs` (e.g. `#docs:api-reference.md`) | Documentation files |
| `#spec` (e.g. `#spec:user-authentication`) | All files of a spec (requirements, design, tasks) |
| `#mcp` (e.g. `#mcp:aws-docs`) | MCP tools, prompts and resource templates from a connected server |
Providers combine in one message, e.g. `#codebase #auth.ts explain ...` [DOCS]. Terminal specifics: `#terminal` always means the active/visible terminal [DOCS: https://kiro.dev/docs/ide/chat/terminal.md].
Gaps: the page gives no size limits per provider and no precise semantics for `#codebase` (search method) or `#docs`. [UNCERTAIN: undocumented limits.] The shallow digest listed `#file`, `#folder`, `#spec`, `#steering` only partially; the full list above has 14 entries.

Slash menu (IDE `/`): lists steering files with `inclusion: manual` or `auto`, agents (file name becomes command), skills, and predefined `/architecture-selection`, `/quick-spec`, `/bug-fix` (Spec sessions only), plus built-in sub-agents `/context-gatherer` and `/general-task-execution`; `/workflow-run` (IDE 1.3+) starts a saved recipe [DOCS: https://kiro.dev/docs/ide/chat/slash-commands.md]. IDE built-ins load instructions or personas; CLI built-ins control the session. `/clear`, `/model`, `/compact` are CLI commands and are not in the IDE menu [DOCS, same page].

### 1.3 What is loaded without you asking
- Steering: `.kiro/steering/*.md` (workspace) and `~/.kiro/steering/` (global). Inclusion modes in front matter: `always` (default), `fileMatch` with `fileMatchPattern`, `manual` (use `#name` or `/name`), `auto` (with `name` and `description`) [DOCS: https://kiro.dev/docs/steering.md]. Details belong to the steering file in this folder.
- Custom agents do **not** auto-load steering; add `resources` entries such as `"file://.kiro/steering/**/*.md"` [DOCS: steering.md "Steering with custom agents"].
- `.kiroignore`: gitignore-style patterns keep files out of agent reads and search results. IDE: add `.kiroignore` to the **Agent Ignore Files** setting (`kiroAgent.agentIgnoreFiles`). CLI V3 honors workspace `.kiroignore` and `~/.kiro/settings/kiroignore`. Not on Web or Mobile [DOCS: https://kiro.dev/docs/kiroignore.md].
- Untrusted workspaces: custom agents, steering, MCP config and skills from the repo are not loaded until you trust the workspace [DOCS: https://kiro.dev/docs/permissions.md#workspace-trust]. Beginner consequence: if a cloned repo's steering seems ignored, trust is the first thing to check.

### 1.4 CLI context tools
[DOCS: https://kiro.dev/docs/cli/chat/context.md, https://kiro.dev/docs/cli/chat/file-references.md, https://kiro.dev/docs/reference/slash-commands.md#context]
- `/context show`: rule configuration, matched files, per-file token share, and a usage bar split into Context files, Tools, Kiro responses, Your prompts.
- `/context add "src/**/*.ts"`, `/context remove <path>`, `/context clear`: **session-only** changes. Agent-defined resources cannot be removed this way; edit the agent's `resources` field (`file://`, `skill://`, or knowledge base objects).
- Context files are capped at **75% of the model's context window**; files over that are dropped.
- `@path` inline references: `@src/index.ts` (file), `@src/` (directory tree, 3 levels, 10 items per level), `@"path with spaces.txt"`, Tab completion. Text files up to 250 KB (truncated beyond). No globs, no line ranges, no `~`. A name matching a saved prompt resolves as the prompt first; force a file with `@./name`.
- Knowledge bases (`/knowledge add ...`; `chat.enableKnowledge`) search large content on demand without using the window until searched. Note V3 enables knowledge by default [DOCS: reference/settings.md line "V3 enables knowledge and code intelligence by default"].
- Approach comparison table in the doc: Agent resources and session context cost tokens on every request; skills and knowledge bases only when used/searched.
- CLI Git-aware fuzzy finder for `/context add` shows `M`, `A`, `?` status markers [DOCS: https://kiro.dev/docs/cli/chat/git-aware-selection.md].
- Image attachments: https://kiro.dev/docs/cli/chat/images.md (not read here).

### 1.5 Surfaces
| Feature | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| `#` context providers | yes | no (uses `@`, `/context`) | not documented | not documented |
| `@` file references | not documented | yes | not documented | no |
| Context usage meter | yes | yes | yes | yes |
[DOCS: compaction.md capability table for the meter; others from the pages above]. Web and Mobile attachments: Mobile supports **Attach image** [DOCS: mobile/sessions.md].

### 1.6 Gotchas and misconceptions
1. "Open files are always included in full." The page says open files are "analyzed, including dependencies and structure"; it does not promise full content. [UNCERTAIN.]
2. "Adding more context is free." In the CLI, agent resources and session context cost tokens every request [DOCS].
3. "`/context add` is permanent." It is session-only [DOCS].
4. "`#terminal` reads any terminal." Only the active one [DOCS].
5. "Steering files load into custom agents automatically." They do not [DOCS].
6. Context sensitive files: `.kiroignore` is the supported way to keep files out; the file itself cannot be edited by the agent (permissions hardcoded deny) [DOCS: permissions.md].

### 1.7 Exercises
Exercise 4.1: `#` providers change the answer
1. In a scratch folder containing `a.txt` ("alpha") and `b.txt` ("beta"), open chat. Prompt: `#a.txt what word is in this file? Answer with one word.`
2. Expected: `alpha`. Then `#b.txt` version: `beta`.
3. Then prompt without any provider: `What word is in b.txt? One word.` Kiro may read the file with its tools; the point is that `#` forces it into context first.
Check: answers match file contents. Automatable by checking the final answer text. [UNCERTAIN: expected-output relies on model compliance; I did not run it.]

Exercise 4.2 (CLI): context budget
1. `kiro-cli` in a scratch folder, `/context show`, note the percentage; `/context add "*.txt"`, `/context show` again.
2. Expected: matched files and a larger "Context files" percentage; start a new session (`/chat new`) and `/context show`: the session rule is gone [DOCS].
Check: percentage rises after add and the rule disappears after `/chat new`. Requires the CLI, which is not installed on this machine, so this is a documented-not-verified exercise.

Exercise 4.3: `#spec` pins a spec
1. In a project with `.kiro/specs/demo/requirements.md`, prompt `#spec:demo list the requirement ids`.
2. Expected: the answer cites requirement ids from the file.
Check: ids match the file. Safe to automate with a fixed fixture.

---

## 2. Compaction

### 2.1 Plain language
When a long conversation nears the model's limit, Kiro replaces the older part with a structured summary and keeps your most recent messages word for word, so the session continues without you doing anything.

### 2.2 Mechanics
[DOCS: https://kiro.dev/docs/compaction.md (full), https://kiro.dev/docs/ide/whats-new-v1/compaction.md, https://kiro.dev/docs/cli/chat/context.md, https://kiro.dev/docs/cli/chat/settings.md#compaction]
- Trigger: automatic as the context nears the limit. IDE 0.x documented 80% [DOCS: ide/0x-reference.md]. CLI V3 default `compaction.autoCompactionThreshold` = **80** (percent; 0 to 100, two decimals; CLI 3.3.0+). The IDE's threshold is not configurable in the docs I read. [UNCERTAIN: the IDE 1.x threshold value is not stated.]
- Summary content: goals, decisions, files modified, task status (done/in-progress/pending), next steps, stated constraints. Likely summarized away: tool call details, intermediate reasoning, earlier code snippets, resolved error details, exploratory talk.
- Recent messages stay verbatim. CLI settings: `compaction.excludeMessages` (default 2 message pairs) and `compaction.excludeContextWindowPercent` (default 2); the larger value wins.
- IDE 1.4.178+: Kiro tells the agent which loaded skills/steering the summary dropped and reloads those you asked for; a skill or steering file of 30,000+ characters loads in full when room allows.
- Hooks: `PreCompact` (can refuse) and `PostCompact` (receives the summary) in V3 sessions of CLI 3.1.0+ [DOCS: compaction.md; hook spellings in the hooks file of this folder].
- Persistence (IDE 1.0): the summary is saved as a session checkpoint in internal session storage; on reload only the summary is read, so restarts are fast [DOCS: whats-new-v1/compaction.md].
- One way: the pre-compaction history is not recoverable in the session. Export first if you need it (IDE Export Chat; CLI `/chat save`) [DOCS].
- Surface availability [DOCS]: automatic compaction on IDE, CLI, Web, Mobile; manual `/compact` in the CLI only per compaction.md. In V3 (CLI 3.6+), `/compact <up to 4,000 chars of instructions>` guides that one summary; V2 ignores the text. CLI settings: `chat.disableAutoCompaction`, **Compaction** screen in `/settings` (3.3.0+).

### 2.3 Conflicts
1. **Manual compaction in the IDE.** compaction.md says "Compaction is automatic in the IDE. There is no manual trigger", while whats-new-v1/compaction.md says "Use `/compact` in the chat input", and the IDE slash-command page says `/compact` does not appear in the IDE menu. [UNCERTAIN: two against one; treat IDE manual compaction as not available unless you see it. Not tested in the IDE.]
2. **New session or same session.** compaction.md: the session "continues". cli/chat/context.md: "Compaction will create a new session. You can resume the original via `/chat resume`." [UNCERTAIN: possibly describes the older V2 behaviour; IDE 0.x also created a new session.]
3. Nothing documents what token count "80%" refers to on models with two-tier context pricing. [UNCERTAIN.]

### 2.4 Gotchas
- Detail loss: restate any constraint that seems forgotten [DOCS tip].
- CLI `/compact` percentages update only after the next prompt [DOCS: context.md].
- Compaction costs model calls. [UNCERTAIN: no page states whether a compaction is billed; the session-recap page says each recap is "one billed model call", which suggests summaries use credits, but nothing states it for compaction.]

### 2.5 Exercises
Exercise 4.4: Observe the context meter
1. In Kiro IDE chat, send three prompts that each ask for a long answer (e.g. `Write a 40-line poem about ghosts`).
2. Expected: the context usage meter in the chat panel rises with each turn. [DOCS: meter exists on all surfaces; its exact UI position was not found in docs and I did not see it; `Settings`-free.]
Check: learner screenshots the meter; not automatable.

Exercise 4.5 (CLI): guided compaction
1. In a CLI V3 session (3.6+), after a few turns: `/compact Keep the filenames and my rule that all output is lowercase.`, then send `What rule did I give you?`
2. Expected: the rule is restated. Check: answer contains the rule. Not run here; CLI absent.

---

## 3. Models, Auto and reasoning effort

### 3.1 Plain language
A model is the AI brain doing the work. **Auto** is Kiro's router: it picks a model for each request and costs 1.0x (the baseline for credit math). You can instead pin a specific model; each has a **credit multiplier** relative to Auto. Reasoning effort controls how long the model thinks; more effort uses more tokens and so more credits.

### 3.2 Catalogue (as of Nov 27, 2026)
[DOCS: https://kiro.dev/docs/models.md, https://kiro.dev/docs/models/available-models.md]
| Model | Context | Credit multiplier | Plans | Region profile / status |
|---|---|---|---|---|
| Auto | n/a | 1.0x | Free, Pro, Pro+, Pro Max, Power | US, EU; Active |
| Claude Opus 5.5 | 1M | 2.0x | paid plans | Active |
| Claude Opus 5, 4.8, 4.7, 4.6 | 1M | 2.2x | paid | Active |
| Claude Opus 4.5 | 200K | 2.2x | paid | Active |
| Claude Sonnet 5.5, 5, 4.6 | 1M | 1.3x | paid | Active |
| Claude Sonnet 4.5 | 200K | 1.3x | all incl. Free | Active |
| Claude Sonnet 4.0 | 200K | 1.3x | all incl. Free | **EOL Oct 14, 2026** (table lists EOL) |
| Claude Haiku 5.5 | 1M | 0.06x up to 100K tokens, 0.3x above | paid | Active |
| Claude Haiku 4.5 | 200K | 0.4x | paid | Active |
| GPT-5.6 Sol / Terra / Luna | 1M | 4.4x / 2.2x / 0.6x up to 272K tokens; double above (8.8x / 4.4x / 1.2x) | paid, US and EU | Active |
| Grok 4.7 | 500K | 2.7x up to 200K tokens, 5.4x above | paid | Experimental |
| Kimi K3 | 1M | 2.4x | paid, US | Active; a "Kiro Excluded Model" |
| DeepSeek 3.2 | 128K | 0.25x | all | Experimental |
| MiniMax M2.5 | 200K | 0.25x | all | Active |
| MiniMax M2.1 | 200K | 0.15x | all | Experimental |
| GLM-5 | 200K | 0.5x | all | Active |
| Qwen3 Coder Next | 256K | 0.05x | all | Experimental |
| Claude Fable 5.1 / 5.2 | 1M | 6x | **Kiro Enterprise only** (admin enables) | 5.1 Active, 5.2 Experimental |
| GPT 6.2 Astra | 1M | 7.2x (14.4x over 272K) | **Enterprise Preview only** | Experimental |
Correction to the shallow digest: it presented Fable 6x as a general option. It is Enterprise-only and not visible on individual plans [DOCS: models.md footnotes]. GPT-5.6 Luna 0.6x, Haiku 5.5 0.06x, Sonnet 5.5 1.3x, Opus 5.5 2.0x in the digest are correct.
Model guidance table from the docs: Auto for general work; GPT-5.6 Sol for hardest multi-step work; Terra routine; Luna high-frequency; Opus 5.5 for demanding long tasks; Sonnet 5.5 fast scoped coding; Haiku 5.5 speed/credit saving; MiniMax M2.5 cheap strong coding; Qwen3 Coder Next cheapest long sessions.

Auto details [DOCS: available-models.md "Auto"]: Free-tier users get "Claude Sonnet-class quality or better"; paid tiers "Claude Opus-class quality or better"; Auto never routes to Experimental models; on an EU profile it can route to Global models, so processing may happen outside the EU. Free-tier users and individual subscribers follow the US profile column [DOCS: models.md].

Credit math [DOCS: models.md]: multiplier is relative to Auto. A task costing 10 credits on Auto costs 20 on Opus 5.5 and 0.6 on Haiku 5.5 (up to 100K) [VERIFIED: arithmetic reproduced in PowerShell: 10 x 0.06 = 0.6, 10 x 2.0 = 20]. Equal multipliers do not mean equal cost: tokenizers and thinking depth differ [DOCS].

Fallback [DOCS: models.md "Model fallback notices"]: if a model is unavailable or refuses, Kiro can move that turn to a fallback model; set in CLI with `/model fallback`, on Web at app.kiro.dev/settings/model; the transcript names the model that answered. Without a fallback, an unavailable model ends the turn with an error. Kiro does not auto-switch away from an EOL model.

Free plan caveat: Free plan lists Auto, Sonnet 4.5, Sonnet 4.0 (EOL) and several open-weight models. kiro.dev/pricing says the Free tier has "Open-weight models and Claude Sonnet 4.5" [DOCS: https://kiro.dev/pricing]. The quick-comparison table also ticks Free for Auto. [UNCERTAIN: Auto is listed as Free in the table but the pricing page summary does not mention it; the table plus the Auto section ("Free tier users get Sonnet-class quality") agree it is available.]

### 3.3 How to switch (by surface)
[DOCS: models.md "How to switch models"]
- IDE: model dropdown/button in the chat input; selection applies to subsequent messages. Filter models box exists in the Model panel [DOCS: models/effort.md].
- CLI: `/model` (picker), `/model <id>`, `/model set-current-as-default` (saves to `~/.kiro/settings/cli.json`), `/model fallback`, `/model edit`; `kiro-cli settings chat.defaultModel <id>`.
- Web: model dropdown in the composer. Autonomous mode picks the model for you.
- Crew: model picker in chat input; default under **Settings → Chat → Models**; `kirocrew restart` if a new model is missing.
- Mobile: model picker when starting a session; Auto picks.
- Model selection applies to the chat experience only [DOCS: models.md Info box].

### 3.4 Reasoning effort
[DOCS: https://kiro.dev/docs/models/effort.md, full]
- Levels: `low`, `medium`, `high`, `xhigh`, `max`; GPT-5.6 also accepts `none`. Only levels the current model supports are shown; some models show no picker. GPT-5.6 defaults to `high`.
- IDE: click the model button, **Effort** slider below the model list; applies to this conversation from your next message; a `Default: <level>` action resets. You can set it before the first message in a local session. Effort controls appear only for local sessions (not Agent Focus new-session drafts or cloud sessions).
- CLI: `/model` → **Effort** (persists per model), `/effort <level>` (session only unless `/effort set-current-as-default`), `kiro-cli chat --effort high` (session only in V3). **Thinking** (extended reasoning on/off) is separate from the display of reasoning blocks (`/settings output-details`).
- Web: reasoning selector beside the model selector; session only. Mobile: not available.
- Persistent per-model defaults in `~/.kiro/settings/cli.json` or workspace `.kiro/settings/cli.json` under `chat.modelDefaults`, e.g.
```json
{ "chat.modelDefaults": { "claude-opus-4.8": { "output_config": { "effort": "max" } } } }
```
- Precedence: session override > workspace `cli.json` > user `cli.json` > model built-in default.
- Cost link: higher effort uses more tokens, so more credits at the same multiplier [DOCS].
- Not found: IDE exact settings key for default effort. [UNCERTAIN.]

### 3.5 Gotchas and misconceptions
1. "Auto is the cheapest." Auto is the 1.0x baseline; Haiku, Qwen and several open-weight models are cheaper multipliers, but Auto balances quality.
2. "Pick the highest-multiplier model for best results." Docs recommend starting with Auto and escalating on hard problems.
3. "Fable is available to me." Only to Enterprise orgs with governance enabled.
4. Context window labels like 1M are per model; compaction thresholds depend on it. Sonnet 4.5 and Opus 4.5 are 200K [DOCS].
5. Multipliers can change; check the live table. Dates near the hackathon show new models added Nov 10, 23 and 25, 2026 [DOCS: available-models.md "Launch dates"].
6. Data note: Fable traffic is retained up to 30 days for abuse detection [DOCS]. Kimi K3 and any experimental/preview/beta model are "Kiro Excluded Models" without AWS output indemnity [DOCS].

### 3.6 Exercises
Exercise 4.6: Cost multiplier arithmetic (offline)
1. From the table, compute the credits for a task that costs 7 credits on Auto if run on Sonnet 5.5, Opus 5.5 and Haiku 5.5 (≤100K tokens).
2. Expected: 9.1, 14.0, 0.42.
Check: numeric answers (automatable). Verified by my own calculation (7 x 1.3, 7 x 2.0, 7 x 0.06).

Exercise 4.7: Switch model and effort in the IDE
1. Open the model button in the chat input, choose a model that shows an **Effort** slider (e.g. Claude Sonnet 5.5), move to `low`, hover the model button.
2. Expected: the tooltip shows the current model and effort level; the button shows only the model name [DOCS].
Check: screenshot with tooltip. Not automatable. Not run by me.

Exercise 4.8 (CLI): effort precedence
1. `kiro-cli chat --effort low`, then `/effort high`. Ask which applies.
2. Expected: `high` applies (session override, most recent); neither is saved as a default in V3 [DOCS]. Not run; CLI absent.

---

## 4. Credits, plans, pricing and billing

### 4.1 Plain language
Kiro charges in **credits**: a unit of work for a prompt. Simple prompts can cost less than 1 credit; a spec task usually costs more than 1. The least a task can cost is 0.01 credits [DOCS: https://kiro.dev/docs/billing/related-questions.md]. Credits are consumed fractionally per request and you pay per request, not per token [DOCS].

### 4.2 Plans (as documented Nov 27, 2026)
[DOCS: https://kiro.dev/docs/billing.md, https://kiro.dev/pricing]. Prices read from the pricing page HTML [VERIFIED: fetched https://kiro.dev/pricing and extracted text on 2026-11-27].
| Plan | Price | Monthly credits | Add-on credits |
|---|---|---|---|
| Kiro Free | $0 | 50 | not available |
| Kiro Pro | $20 per user per month | 1,000 | $0.04 each |
| Kiro Pro+ | $40 | 2,000 | $0.04 each |
| Kiro Pro Max | $100 | 5,000 | $0.04 each |
| Kiro Power | $200 | 10,000 | $0.04 each |
Teams: credit pooling at $20 per seat per month, each seat adds 500 credits to a shared pool, minimum 2 seats, $0.04 per extra credit [DOCS: pricing page]. GovCloud is about 20% higher and has no Free tier. Prices exclude taxes. Subscriptions process on the 1st of each calendar month (UTC month) [DOCS: related-questions.md].
Note: https://kiro.dev/docs/billing.md itself gives credits but not dollar prices ("See the pricing page"); dollar prices come from the pricing page and billing.md's worked example (Pro $20, Pro+ $40) [DOCS].

### 4.3 Free trial and proration (effective Nov 1, 2026)
[DOCS: billing.md]
- First upgrade from Free: rest of that month on Pro is free, plus **500 trial credits** on any paid plan. Trial credits are used after plan credits, expire 12 months after receipt, and survive month reset. First bill arrives on the 1st of next month. If you upgrade straight to a bigger plan, you pay only the difference from the prorated Pro price. The trial applies only once.
- Plan fee and plan credits are prorated to the second: (seconds remaining / seconds in month) x monthly value.
- Worked example (30-day month, upgrade 00:00 UTC day 15, 16 days left = 0.5333 of the month): Pro fee $10.67 (pay $0), 533 plan credits + 500 trial = 1,033; Pro+ $21.33 (pay $10.67), 1,067 + 500; Pro Max $53.33 (pay $42.67), 2,667 + 500; Power $106.67 (pay $96.00), 5,333 + 500. [VERIFIED: I recomputed all four rows with PowerShell and they match the docs table; the Pro Max and Power fees imply $100 and $200 monthly prices, consistent with the pricing page.]
- Upgrades are effective immediately; downgrades or cancellation take effect next billing cycle (you pay the full current month). Unused add-on credits carry over. Returning to Free keeps unused trial credits, spendable only on Free-tier models [DOCS: billing.md, downgrading.md, cancelling.md].
- Users who upgraded before Nov 1, 2026 "keep the $20 discount and your unused credits" [DOCS: pricing page FAQ; the meaning of "$20 discount" is not explained. [UNCERTAIN]].

### 4.4 Add-on credits
[DOCS: https://kiro.dev/docs/billing/add-on-credits.md]
- Paid plans only; $0.04 per credit, billed immediately via Stripe; purchase at https://app.kiro.dev/account/usage → **Buy add-on credits**.
- Minimum $5 (125 credits), maximum $100 per pack, up to 5 packs at a time. Expire 12 months after purchase; earliest-expiring pack used first; plan credits are spent first, then (by the FAQ) trial credits, then add-ons. [UNCERTAIN: the FAQ says trial credits are used "after your plan credits"; the order between trial credits and add-on credits is not stated on either page.]
- When all credits are gone, usage pauses until reset or purchase. Plan credits do not roll over; add-on credits do.

### 4.5 What spends credits
Any prompt in chat (vibe or spec), spec refinement, task execution and agent hook execution consume credits; workflows use the same credit model [DOCS: pricing FAQ]. A single action can count as more than one credit if it uses very large context [DOCS: related-questions.md]. CLI session recap generation is a billed model call [DOCS: cli/chat/settings.md]. Usage view updates at least every 5 minutes [DOCS: pricing FAQ].

### 4.6 Where to see usage
- IDE: profile icon → **Manage Plan**; or gear → **Account & Billing** → **Manage Subscription**. The usage dashboard shows limit, used, remaining; add-on credits are merged into the total [DOCS: billing/managing.md, subscription-portal.md, add-on-credits.md].
- CLI: `/usage` (3.1.0+ also shows credits used in the current session); portal URL https://app.kiro.dev/account/usage.
- Notifications at 80% of monthly credits; disable via Command Palette → Settings → **Notifications: Billing** [DOCS: billing/proactive-usage-notifications.md].
- Subscriptions work in IDE, CLI, Web, mobile apps, Crew, ACP editors and CI automation; use through third-party harnesses outside Kiro's interfaces is not permitted [DOCS: pricing FAQ, related-questions.md].
- Paid-plan billing addresses: a long country list is published (Philippines, Brazil, Italy, UAE etc. appear); this is about billing, not hackathon eligibility [DOCS: related-questions.md].

### 4.7 Hackathon grant (workspace rule, not on kiro.dev docs)
The workspace rules say a one-time 4,000-credit grant is available through Kiroween (request by Dec 1, 12:00 PM PT; redeem by Dec 4; expires Dec 31, 2026). I did not re-verify this against the Devpost page in this step; it comes from the workspace rules file `kiroween-2026-hackathon` [UNCERTAIN: not re-checked here]. How grant credits are ordered against plan, trial and add-on credits is not documented [UNCERTAIN].

### 4.8 Corrections to the shallow digest (`kiro-docs-digest.md`)
1. Plan numbers (Free 50, Pro 1,000, Pro+ 2,000, Pro Max 5,000, Power 10,000) are correct but it omitted prices ($0, $20, $40, $100, $200), the $0.04 add-on rate, the new-from-Nov-1 free trial and 500 trial credits, proration, and the team credit-pooling price.
2. It listed Fable 6x among selectable models; Fable and GPT 6.2 Astra are Enterprise-only.
3. It said "Reasoning effort is adjustable. Checkpoints and rewind undo agent changes." More precisely, effort has five levels and IDE/CLI/Web support; `/rewind` does **not** undo files, and the IDE adds a separate Fork conversation action since 1.4.215.
4. It described "Compaction summarizes old history automatically"; omitted thresholds (CLI 80%), `/compact`, and the doc conflicts above.
5. It said "Vibe chat can be promoted: say 'Generate spec'." The Vibe/Spec picker was removed in IDE 1.0; I found no page with that exact phrase. [UNCERTAIN]
6. It said Claude "Haiku 5.5 0.06x" without noting the 0.3x tier above 100K tokens, and GPT-5.6 Luna 0.6x without the double rate above 272K.

### 4.9 Misconceptions
1. "Credits roll over." Plan credits do not; add-on and trial credits do (12 months).
2. "More expensive plan = better models." Model access differs only at Free versus paid in the table; credit amount is the difference between paid tiers.
3. "A prompt is one credit." Credits vary by model, effort, context size and task.
4. "Downgrade is immediate." It takes effect next cycle; upgrade is immediate.
5. "Free tier can buy add-ons." It cannot.

### 4.10 Exercises
Exercise 4.9: Proration calculation (offline, automatable)
1. Given a 31-day month (2,678,400 seconds) and an upgrade with 10 days exactly remaining, compute fee and credits for Pro+.
2. Expected: fraction = 864,000 / 2,678,400 = 0.32258; fee $12.90, credits 645 (2,000 x 0.32258 = 645.16). [VERIFIED: my arithmetic; docs formula, billing.md.]
Check: numbers (accept rounding to the second decimal and whole credits).

Exercise 4.10: Find your own usage
1. In Kiro IDE click the profile icon, **Manage Plan** (opens the browser portal) or use the gear → Account & Billing; read plan limit, used, remaining.
2. Expected: a usage dashboard with your plan name and credit counts, refreshed at most every 5 minutes. Do not purchase anything.
Check: learner reports the three numbers; not automatable. Not performed by me (requires sign-in state and I made no account changes).

Exercise 4.11: Estimate the credit price of a plan choice
1. A learner expects about 1,400 credits per month. Using the tables, pick the cheapest option between Pro + add-ons and Pro+.
2. Expected: Pro + 400 add-on credits = $20 + 400 x $0.04 = $36, versus Pro+ at $40; Pro with add-ons is cheaper by $4 at exactly 1,400 credits. [VERIFIED: arithmetic.] Break-even where add-on spend equals the $20 gap is 500 add-on credits (1,500 total) [DOCS logic from related-questions.md].
Check: numeric answer.

---

## 5. Source URLs per section
- Context: https://kiro.dev/docs/ide/chat.md, https://kiro.dev/docs/ide/chat/slash-commands.md, https://kiro.dev/docs/ide/chat/terminal.md, https://kiro.dev/docs/cli/chat/context.md, https://kiro.dev/docs/cli/chat/file-references.md, https://kiro.dev/docs/cli/chat/git-aware-selection.md, https://kiro.dev/docs/steering.md, https://kiro.dev/docs/kiroignore.md, https://kiro.dev/docs/permissions.md, https://kiro.dev/docs/reference/slash-commands.md, https://kiro.dev/docs/reference/settings.md
- Compaction: https://kiro.dev/docs/compaction.md, https://kiro.dev/docs/ide/whats-new-v1/compaction.md, https://kiro.dev/docs/ide/0x-reference.md, https://kiro.dev/docs/cli/chat/settings.md, https://kiro.dev/changelog/cli
- Models and effort: https://kiro.dev/docs/models.md, https://kiro.dev/docs/models/available-models.md, https://kiro.dev/docs/models/effort.md, https://kiro.dev/docs/reference/slash-commands.md, https://kiro.dev/pricing
- Billing: https://kiro.dev/docs/billing.md, https://kiro.dev/docs/billing/add-on-credits.md, https://kiro.dev/docs/billing/related-questions.md, https://kiro.dev/docs/billing/upgrading.md, https://kiro.dev/docs/billing/downgrading.md, https://kiro.dev/docs/billing/cancelling.md, https://kiro.dev/docs/billing/managing.md, https://kiro.dev/docs/billing/subscription-portal.md, https://kiro.dev/docs/billing/proactive-usage-notifications.md, https://kiro.dev/pricing
- Not read in this step: https://kiro.dev/docs/enterprise/credit-pooling.md (downloaded, only its pricing-page summary used), https://kiro.dev/docs/models/govcloud.md, kiro.dev blog posts, kirodotdev GitHub repos.
