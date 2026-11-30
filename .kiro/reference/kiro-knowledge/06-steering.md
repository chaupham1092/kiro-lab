# 06 - Steering (persistent project context)

Research date: 2026-11-27. Installed IDE used for local verification: **Kiro IDE 1.5.49** (from `Kiro.exe` / `resources\app\package.json`). Docs pages carry "Page updated: November 15, 2026" (hooks) and are current as fetched. CLI changelog shows V3 up to **3.6**.

Labels: **[DOCS]** stated by kiro.dev docs. **[VERIFIED]** checked by me (method given). **[UNCERTAIN]** docs conflict, vague, or version dependent (also listed in `_recheck-steering-hooks.md`).

Verification methods used in this file:
- **[VERIFIED-bundle]**: read directly from the installed IDE's shipped code, `resources\app\extensions\kiro.kiro-agent\dist\extension.js` (Kiro IDE 1.5.49). This shows what the IDE actually parses. It was read only, nothing run or changed.
- I did not open a scratch folder as a Kiro workspace (it could disturb the user's session), so no live "does the model obey it" test was made. Sample files for each mode were written under `%TEMP%\kiro-lab-steering-hooks` and are described in the exercises. The scratch folder was deleted at the end.

---

## 1. Plain-language explanation

A **steering file** is a Markdown file that holds standing instructions for Kiro: "we use pnpm", "tests live next to source", "the product is for X". You write it once. Kiro reads it on every chat so you do not retype it. Think of it as the project's house rules that the agent always (or sometimes) has open on its desk.

Source: https://kiro.dev/docs/steering.md [DOCS]

## 2. Scopes and locations [DOCS]

| Scope | Path | Applies to |
|---|---|---|
| Workspace | `<project>/.kiro/steering/*.md` | only that project |
| Global | `~/.kiro/steering/*.md` | every workspace of that user |
| Team (a use of global) | files placed into `~/.kiro/steering` via MDM, Group Policy, or download from a central repo | all users who receive the files |
| AGENTS.md | workspace root, `~/.kiro/steering/`, and subfolders | see section 6 |

- On conflict between global and workspace, **workspace wins** [DOCS].
- Web: "global" means your local `~/.kiro/steering`, which the cloud sandbox cannot read. Upload via Configuration Sync (Agent Config > Cloud Config) [DOCS].
- Crew: steering also lives in `.kiro/steering/*.md`; Crew additionally supports "Additional steering" directories per session folder (max 16, absolute or `~` paths; network/sensitive paths refused) [DOCS] https://kiro.dev/docs/crew/capabilities/steering.md. Crew's dashboard lists each file's inclusion mode.
- Folder-name constants in the IDE: `steering`, `AGENTS.md`, `skills`, `SKILL.md`, `specs`, `agents`, `hooks`, `powers` under `.kiro` [VERIFIED-bundle].

## 3. Foundation files [DOCS]

Three "foundation" files describe the project baseline and are included in every interaction by default:

| File | Purpose |
|---|---|
| `product.md` | purpose, target users, key features, business goals (the "why") |
| `tech.md` | frameworks, libraries, tools, technical constraints |
| `structure.md` | file organisation, naming, import patterns, architecture decisions |

Create them:
- **IDE**: Kiro panel > **Steering** section > **Generate Steering Docs**, or **+** > **Foundation steering files**. Kiro writes three files into `.kiro/steering/`.
- **CLI**: create `.kiro/steering/` (or `~/.kiro/steering/`) and add the files yourself; there is no generate button in the CLI (capability table: "Generate foundation files via UI": IDE only).
- **Web**: add files to `.kiro/steering/` in the repo; the agent picks them up in later sessions.

"Foundation" is a convention of names, not a special syntax. A file named `product.md` with no front matter behaves like any other file with the default mode (`always`). The docs describe the three names but do not say they are special syntax. The default-always logic for files without front matter is [VERIFIED-bundle] (section 4). I did not search the bundle for name-specific handling of `product.md`/`tech.md`/`structure.md`. [UNCERTAIN]

## 4. Inclusion modes and exact front matter

Front matter is YAML between `---` lines. It must be the **very first content**: no blank line or text before it [DOCS].

Accepted fields [VERIFIED-bundle]: the IDE validates front matter with a schema equivalent to:

```
inclusion:        "always" | "fileMatch" | "manual" | "auto"   (optional, nullable)
fileMatchPattern: string | string[]                           (optional, nullable)
name:             string                                      (optional)
description:      string                                      (optional)
```

The IDE's check for "always included" is: `inclusion === "always"` **or inclusion missing** [VERIFIED-bundle]. So no front matter = always. Only `manual` and `auto` files are turned into slash commands [VERIFIED-bundle: function returns true for `manual` or `auto`].

### 4.1 always (default)
```yaml
---
inclusion: always
---
```
Loaded into every interaction. Use for stack, conventions, security rules. [DOCS]

### 4.2 fileMatch
```yaml
---
inclusion: fileMatch
fileMatchPattern: "components/**/*.tsx"
---
```
Array form:
```yaml
---
inclusion: fileMatch
fileMatchPattern: ["**/*.ts", "**/*.tsx", "**/tsconfig.*.json"]
---
```
Loaded only when Kiro works with a file that matches the glob. Example patterns from docs: `"*.tsx"`, `"app/api/**/*"`, `"**/*.test.*"`, `"src/components/**/*"`, `"*.md"`. [DOCS]
Both string and array are accepted by the IDE schema [VERIFIED-bundle].
"Works with a file" is not defined precisely (open file? file the agent reads/edits?). [UNCERTAIN]

### 4.3 manual
```yaml
---
inclusion: manual
---
```
Not loaded unless you ask. In chat type `#steering-file-name` (filename without `.md`) or type `/` and pick it from the slash-command list. [DOCS]

### 4.4 auto
```yaml
---
inclusion: auto
name: api-design
description: REST API design patterns and conventions. Use when creating or modifying API endpoints.
---
```
`name` and `description` are **required** for this mode per docs [DOCS]. The description is matched against your request, like a Skill. Also appears as a slash command (`/api-design`). Note: the IDE schema marks both fields optional, so the "required" rule is a documentation rule, not schema-enforced in the IDE [VERIFIED-bundle] [UNCERTAIN whether an auto file without them silently never matches].

### 4.5 Mode summary

| Mode | When loaded | Slash command | Surface support |
|---|---|---|---|
| `always` (or no front matter) | every interaction | no | IDE, CLI, Web, Mobile |
| `fileMatch` | when a matching file is in play | no | IDE, CLI V3 (not V1/V2 CLI), Web, Mobile |
| `manual` | when you type `#name` or `/name` | yes | same |
| `auto` | when request matches `description`, or `/name` | yes | same |

CLI: V3 supports all four modes. In CLI V1/V2 only `always` loads automatically; `fileMatch` and `manual` files are excluded from automatic loading [DOCS]. Web capability table says inclusion modes supported on Web and Mobile (✓) [DOCS].

There is also a spec-only flag internally (`specOnly`) on steering-like documents so some commands are only available in spec sessions [VERIFIED-bundle]; I found no user-facing doc for it. [UNCERTAIN: not documented, do not teach].

## 5. File references [DOCS]

Inside a steering file, link live workspace files so the content stays current:

```markdown
#[[file:<relative_file_name>]]
#[[file:<relative_file_name>:<line>]]
#[[file:<relative_file_name>:<start>-<end>]]
#[[folder:<relative_folder_name>]]
```
- Whole-file references work on all surfaces. Single line, line range, and one-level folder listing: IDE and CLI V3 only.
- Relative paths resolve from: workspace root (workspace steering), `~/.kiro/steering/` (global steering), the containing folder (an `AGENTS.md`).
- References follow the session's file-read permissions and ignore rules. An unresolved reference leaves a visible marker rather than silently dropping.
- The IDE system prompt itself tells the model that steering and spec files support `#[[file:<relative_file_name>]]` [VERIFIED-bundle].

## 6. AGENTS.md [DOCS]

- Supports the open https://agents.md standard.
- No inclusion modes: always included.
- Picked up from: workspace root, `~/.kiro/steering/`, and **subdirectories** ("next to the code it describes", e.g. `services/api/AGENTS.md`).
- The IDE's own spec-planning prompt states "The repo's AGENTS.md and the steering files are already in your context" [VERIFIED-bundle].
- Surfaces: IDE, CLI, Web, Mobile.
- Not documented: precedence between AGENTS.md and `.kiro/steering` on conflicting text. [UNCERTAIN]

## 7. Steering and custom agents (the "resources" gotcha)

Docs (steering page): steering files are **not** automatically included when you use a custom agent. Add them in the agent's `resources`:

```json
{ "resources": ["file://.kiro/steering/**/*.md"] }
```
Source: https://kiro.dev/docs/steering.md , https://kiro.dev/docs/custom-agents/creating.md (example agent includes `file://.kiro/steering/**/*.md`) [DOCS].

**Conflict**: the CLI configuration reference says custom agents inherit *default resources (steering files, skills, and AGENTS.md)* alongside their own, and gives a setting to disable it:

```
kiro-cli settings chat.disableInheritingDefaultResources true
kiro-cli settings --workspace chat.disableInheritingDefaultResources true
```
Default `false` (inherit). Built-in agents always inherit. [DOCS: https://kiro.dev/docs/custom-agents/configuration-reference.md]

So the two pages disagree (or the behaviour is per surface/version). Safe teaching advice: always list steering in `resources` for custom agents and check with `/context show` (CLI). [UNCERTAIN]

Related limits for `file://` resources (apply to steering loaded this way): at most **32 files** and **100,000 characters** total; one file max **50,000** characters (truncated with a marker) and files over **1 MiB** skipped (IDE 1.4.86+, CLI 3.1.0+) [DOCS]. A sub-agent that declares its own `file://` resources replaces the parent's; one that declares none inherits the parent's [DOCS].

Agent files live in `.kiro/agents/` (workspace) or `~/.kiro/agents/` (global); Markdown (YAML front matter + body prompt) or JSON [DOCS: custom-agents/creating.md]. In a Markdown agent, `resources:` is a YAML list [DOCS].

## 8. How steering is loaded and what it costs

- Steering is read from disk; new files are available "immediately" in the IDE and CLI chats; Web/Crew pick up changes in the next session [DOCS].
- Always-on steering costs tokens on every request. CLI `/context show` lists which steering files matched and the % of context each uses. Context files are limited to 75% of the model's window; files over the limit are dropped [DOCS: https://kiro.dev/docs/cli/chat/context.md].
- Example from that page: `/context show` printing `.kiro/steering/**/*.md` matched files and "Context files total: 0.5% of context window".
- You cannot remove agent-defined context with `/context remove`; edit the agent's `resources` instead [DOCS].
- Steering is also mentioned in the IDE's system prompt: the model is told steering files live in `.kiro/steering/*.md`, that it can edit them when you ask [VERIFIED-bundle].
- How always-on files reach the model (added 2026-11-30, IDE 1.5.49 `extension.js`, read only) [VERIFIED-bundle]: the serializer `serializeSteeringDocuments` writes a heading `## Included Rules` followed by the note "[System-injected rules - apply these constraints to your work, but continue answering the user's request. Do not acknowledge or summarize these rules in your response.]" (plus "Workspace-level rules take precedence over global-level rules when conflicts exist." when a workspace file is present), then one `### <name> [Workspace|Global]` block per file with the content inside `<user-rule id=<name>>` fences. Per execution, `PopulateSteeringNode` collects matching documents (always plus fileMatch for the files in context) and emits a "steering" action on the first turn of a session. `refreshAlwaysIncludedSteering` re-sends the always files in a `<steering-reminder>` human message when the count of assistant messages is a non-zero multiple of 10, keeping documents in order until a 10,000-character budget is used, and skipping the refresh if it would pass 90% of the model's input window. A `#name` reference uses the same "Included Rules (<name>)" wrapper with "You MUST adhere to these instructions exactly as written".
- Consequence worth teaching as a hypothesis, not a fact [UNCERTAIN]: the "do not acknowledge" note may make a model drop a rule whose only effect is a visible marker line. Observed 2026-11-30 (orchestrator, IDE 1.5.49): the first reply in a new session did not end with CRYPT-ALWAYS although the file was in place. See `facts-to-recheck.md`.

## 9. Steering vs. other ways to steer [DOCS]

- **In-session steering**: just tell Kiro in chat ("follow the UserService pattern"). Temporary.
- **Skills** (https://kiro.dev/docs/skills.md): on-demand packages; `auto` steering "works similarly to skills".
- **Web**: PR review comments teach the agent (only the task creator's feedback counts).
- **CLI queue steering**: a different feature (typing messages while the agent works): https://kiro.dev/docs/cli/chat/queue-steering.md. Not the same as steering files. [DOCS] (beginner trap: same word).

## 10. Surface availability [DOCS]

| Capability | IDE | CLI | Web | Mobile | Crew |
|---|:-:|:-:|:-:|:-:|:-:|
| Workspace steering | ✓ | ✓ | ✓ | ✓ | ✓ |
| Global steering | ✓ | ✓ | local `~/.kiro` unreadable; upload via sync | - | (dashboard + additional dirs) |
| Generate foundation files via UI | ✓ | - | - | - | - |
| Inclusion modes | ✓ | V3 full, V1/V2 partial | ✓ | ✓ | shown and settable in dashboard |
| AGENTS.md | ✓ | ✓ | ✓ | ✓ | [UNCERTAIN: not stated on Crew page] |

## 11. Interactions with other features

- **Custom agents**: need `resources` (section 7).
- **Specs**: spec work reads steering; a conditional (`fileMatch`) steering file that matches files a task touches gets read by the planner [VERIFIED-bundle prompt text].
- **Hooks**: a `SessionStart` hook can inject extra context, but steering is the normal way. A *manual* steering file replaces the old IDE "manual hook": docs recommend it for on-demand workflows, run as `/<filename>` [DOCS: hooks/types.md].
- **Powers/MCP**: Powers can ship steering guides (visible in the tool catalogue as "steering::..."), separate from workspace steering [observed in this session's catalogue; not a doc claim].
- **Permissions / ignore**: file references obey read permissions and ignore rules [DOCS].
- **Git**: steering lives in the repo, so commit it. **Never** list `.kiro` in `.gitignore` for this hackathon (workspace rule).

## 12. Limits and gotchas

1. Front matter must be the first bytes of the file. A leading blank line or BOM-like char can break it. [DOCS]
2. `fileMatchPattern` is a glob, not a regex. [DOCS examples]
3. Always-on files cost context every turn; too many make the model slower and can push out history.
4. `auto` needs a good `description`; vague text means it rarely fires.
5. Never put secrets in steering: the files are part of the codebase [DOCS].
6. CLI V1/V2 ignores `fileMatch`/`manual` files (not auto-loaded).
7. Custom agent + steering: see section 7.
8. Reference paths are relative to the *file's* scope root, not your cwd.

## 13. Common beginner misconceptions

| Misconception | Reality |
|---|---|
| "Steering is the same as the chat prompt." | It is persistent files, loaded automatically (or on demand). |
| "`product.md` etc. are required." | They are a recommended convention. Any name works. |
| "Every steering file is always loaded." | Only `always`/no-front-matter. Others are conditional. |
| "My custom agent sees my steering." | Docs say add `resources`; confirm with `/context show`. |
| "Steering enforces rules." | It is guidance to the model. Use hooks (exit 2) or permissions for enforcement. |
| "AGENTS.md can have `inclusion:`." | No; it is always included. |
| "CLI 'steering' = steering files." | `queue-steering` is a separate CLI feature. |

## 14. Hands-on exercises

Use a throwaway folder (not your real project).

**Exercise 1: foundation files and always-mode.**
1. IDE: open an empty folder; Steering panel > Generate Steering Docs (or write three files by hand).
2. Expected: `.kiro/steering/product.md`, `tech.md`, `structure.md` exist.
3. Add a line to `tech.md`: "Always answer in the form: SPOOKY-OK <task>" (marker phrase).
4. Ask in chat any coding question.
Check: the reply contains the marker. Automated check: the three files exist and `tech.md` contains the marker; (reply check is manual because it is model output).

**Exercise 2: the four inclusion modes.**
Create `.kiro/steering/` with these files (exact front matter at line 1):
- `always.md`: `inclusion: always`, body "ALWAYS-MARK".
- `ts.md`: `inclusion: fileMatch`, `fileMatchPattern: ["**/*.ts"]`, body "TS-MARK".
- `runbook.md`: `inclusion: manual`, body "MANUAL-MARK".
- `api.md`: `inclusion: auto`, `name: api-design`, `description: REST API conventions. Use when editing endpoints.`, body "AUTO-MARK".
Then: (a) ask "which marker words are in your instructions?" with no file open; (b) open/ask about a `.ts` file and repeat; (c) type `#runbook` and repeat; (d) type `/` and look at the list.
Expected: (a) ALWAYS-MARK only (auto may appear if the request matches). (b) adds TS-MARK. (c) adds MANUAL-MARK. (d) `runbook` and `api-design` are in the slash list, `always`/`ts` are not.
Verify: slash-menu contents (observable); in CLI `/context show` lists matched files. Model output is probabilistic; treat (a)-(c) as observable but not byte-exact.

**Exercise 3: file reference.**
Create `docs/rules.md` with three lines. In a steering file write `#[[file:docs/rules.md:2-3]]`. Ask Kiro to restate the rules; edit `docs/rules.md`; ask again. Expected: the new text appears (live link). Then rename the file: expected a visible unresolved-reference marker. Verify by reading the response and the steering content shown.

**Exercise 4: custom agent without and with resources (CLI or IDE).**
Create `.kiro/agents/plain.md` with front matter `name: plain`, `tools: ["read"]` and a one-line body; create `with-steer.md` identical plus `resources:` list `- file://.kiro/steering/**/*.md`. Switch to each agent (IDE agent picker; CLI `/agent swap`) and run `/context show` (CLI) or ask for the marker word.
Expected: `with-steer` always shows the steering marker. `plain` may or may not (documentation conflicts, section 7). Record what you observe on your version. This is a deliberate experiment on an [UNCERTAIN] item.

---

## Sources
- https://kiro.dev/docs/steering.md (all sections)
- https://kiro.dev/docs/crew/capabilities/steering.md
- https://kiro.dev/docs/custom-agents/creating.md and /configuration-reference.md (resources, limits, inheritance setting)
- https://kiro.dev/docs/ide/whats-new-v1/agent-config.md (resources schemes, `hooks` agent field)
- https://kiro.dev/docs/cli/chat/context.md (context window, `/context show`)
- https://kiro.dev/docs/hooks/types.md (manual steering replaces manual hooks)
- Installed Kiro IDE 1.5.49 bundle (front-matter schema, default always logic, slash-command rule)
