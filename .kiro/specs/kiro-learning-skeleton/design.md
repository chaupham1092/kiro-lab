# Design Document: Kiro Lab (kiro-learning-skeleton)

## Overview

Kiro Lab teaches first-time Kiro users by having them do each thing in a real Kiro window and then checking the result locally. The project is a **skeleton** (a small Node.js command-line engine called `lab`, plus formats and templates) and **two applications** that are only content packs on top of it: **Academy** (a linear course) and **Casebook** (a set of broken projects to diagnose). Nothing in the engine knows about Kiro lessons; everything Kiro-specific lives in a pack folder, which is the single extension seam.

The learner never works in the repository root. `lab start <unit>` builds a throwaway **lab workspace** at `<app>/.lab/workspace/` (gitignored), and the learner opens that folder in Kiro IDE. The unit's text is rendered into `LESSON.md` inside it. The learner reads the explanation, studies a worked example, does the exercise with Kiro, runs `lab check` in a terminal, and finally runs `lab clean`. Because Kiro reads `.kiro/steering`, `.kiro/hooks`, `.kiro/agents` and the like from the opened folder, almost every feature can be practiced in its **project form** and vanishes with the folder.

The differentiating idea is the **Persistence Model**. Every unit and exercise carries a scope tag (P project, G global/user, A account/cloud). A banner at the top of every lesson lists what it can write and how to undo it. The Lab ships a read-only `peek`, a `snap`/`diff`/`restore` trio that shows exactly what an exercise changed in Kiro's home folder, an opt-in sandbox profile (`KIRO_HOME` plus IDE data folders pointed at a throwaway folder), and an automated test per unit that proves the undo works. This teaches configuration scopes (knowledge-base level L10) while protecting the learner's real setup.

The first build step after approval delivers one sample lesson, `02-steering-house-rules`, and only the engine slice it needs. Section "Sample lesson specification" is precise enough to build from without further decisions.

## Open Points: Decisions and Recommendations

Each open point from the brief is decided here with reasons. The owner approves or overrides.

| Open point | Recommendation | Why, and what was rejected |
|---|---|---|
| Interactivity route | **Primary: Route A**, clone, `lab start`, open the generated folder in Kiro IDE. **Secondary: Route B**, the same folder in Kiro CLI. **Fallback: read-along**, every unit readable on GitHub with expected outcomes, plus a hand-checkable checklist. | Route A is verified feasible: a cloned `.kiro/` loads after trust [VERIFIED-bundle], and the Free plan works in the IDE and CLI [DOCS]. Rejected: Codespaces and Kiro for VS Code in a Codespace (U1, U2 unknown), Web and Mobile (paid plan, no agent switching, no `permissions.yaml`), Dev Containers (needs Docker; the official guide already needs Docker and AWS), GitHub Actions grading (U12 unknown, forks run without secrets, adds a server-like dependency). |
| Two applications | **Academy** (linear course for first-timers) and **Casebook** (non-linear "haunted project" cases for diagnosing misbehaving Kiro setups). | They differ in unit type, order, audience, starting point (empty folder versus broken project) and skill (build versus diagnose), but share engine, formats and checks. Rejected: two courses on different topics (dilutes the Kiro focus), a CLI app plus a web app (doubles stack, little to learn from). |
| Target learner | First-time Kiro user who can install an app, sign in in a browser, edit text and paste a command; no coding or Git needed; installs Node.js 18+ once. | Matches "basic comfort with computers, not expert programmers". Node is the one non-Kiro prerequisite and `lab doctor` checks it; the checklist fallback covers learners who skip it. |
| Sample lesson | **`02-steering-house-rules`** (steering, level L4). | See "Why this lesson is the sample". |
| Repo and folder names | Repo `kiro-lab`; folders `skeleton/`, `apps/academy/` ("Haunted Academy"), `apps/casebook/` ("The Exorcist's Casebook"); command `lab`; guide ghost "Pip". Repo root equals the current workspace root so `.kiro/` is already at the root. | Short, discoverable, matches the strategy file's layout. The rules are ambiguous about whether apps may sit under `apps/`; the README states both paths, and the owner can ask the organizer (open question already in the strategy file). |
| Delivery of exercise checking | **Local Node CLI (`lab check`)**, deterministic, no server. Two kinds of check: `verified` (state the Lab can see) and `attested` (evidence the learner pastes). | Everything else is weaker: a model-based check is non-deterministic and costs credits; Actions needs a fork setup; a browser checker is Chromium-only and extra scope (backlog). |
| Tutor custom agent | **Yes, small and optional.** `tutor.md` ships in the lab workspace (project scope), read-only tools, hints not answers. | It teaches custom agents by example and costs little. No check depends on it. Its steering inheritance is UNCERTAIN (X1), so the sample lesson tells the learner to do the marker test in the default agent. |
| Persistence default | Project form first; global form by explanation plus `peek`; G exercises only in the sandbox profile. | The user's binding decision. |
| Sandbox profile | Opt-in, treated as [UNCERTAIN], with snapshot/diff/restore as the verified fallback. | Evaluated below. |
| Live URL | Build a GitHub Pages textbook site from the packs if time allows (Day 5), otherwise submit the repo URL plus the video as the "functioning demo". | Rules accept "a website, functioning demo, or a test build" (official rules, access clause). |
| MCP | Not in the core. Backlog stretch: a tiny local stdio server exposing `check` to the tutor, used in a planned L8 lesson. | MCP-in-repo means a trust prompt and a process the learner runs; the checker already works from a terminal. Judges' breadth credit is covered by other features. |
| License | MIT. | Open-source license required and shown in the About box. |

## Technology Stack (locked on approval)

- Runtime: Node.js 18 or later, ES modules (`.mjs`), **zero runtime dependencies**. Local machine has Node 22.15.0 [VERIFIED-run].
- Tests: `node --test` (built in). Property tests are seeded loops (a small LCG, at least 100 cases each, the seed printed on failure) with no dependency. There is no `npm install` step. No global packages.
- Content: Markdown (`lesson.md`), JSON (`pack.json`, `lesson.json`). No YAML parser is shipped; the one YAML subset the Lab reads is the front matter of learner steering files (see `frontmatter.mjs`).
- Kiro surfaces: IDE 1.5.x (primary, verified locally at 1.5.49), CLI V3 (documented only, not installed here).
- Hosting: GitHub repo; optional GitHub Pages for the read-along site.

## Architecture

```
/ (repo root = workspace root)
  LICENSE  README.md  KIRO_USAGE.md  package.json  .gitignore  .gitattributes
  .kiro/
    specs/        kiro-learning-skeleton/ (this)  lab-engine/  academy-pack/  casebook-pack/  persistence-tools/
    steering/     (existing 4 hackathon files stay)  tech.md  structure.md  persistence.md  lesson-authoring.md
    hooks/        lint-unit.json  guard-global-kiro.json
    agents/       lesson-author.md  lesson-reviewer.md
    prompts/      new-unit.md  review-unit.md
    reference/    kiro-knowledge/  kiroween-2026/  build-log.md
  skeleton/
    bin/lab.mjs
    src/          cli.mjs ui.mjs pack.mjs schema.mjs frontmatter.mjs fsguard.mjs render.mjs
                  checks.mjs lint.mjs kirohome.mjs snapshot.mjs sandbox.mjs scaffold.mjs testpack.mjs
    hooks/        lint-unit.mjs  guard-global-kiro.mjs        (scripts called by .kiro/hooks/*.json)
    template/     pack/ (new-pack scaffold)   workspace-base/ (copied into every lab workspace)
    docs/         EXTENDING.md  FORMATS.md  PERSISTENCE.md
    test/         *.test.mjs  (unit and property tests)
  apps/
    academy/      README.md  package.json  pack.json  lessons/<id>/{lesson.md,lesson.json,starter/,solution/}
    casebook/     README.md  package.json  pack.json  cases/<id>/{lesson.md,lesson.json,starter/,solution/}
  .lab/ is created inside each app folder at run time (gitignored): workspace/ snapshots/ sandbox/ progress.json
```

Each app is separately runnable from its own folder: `cd apps/academy` then `npm run lab -- start 02-steering-house-rules` (the `lab` script is `node ../../skeleton/bin/lab.mjs`). An app folder depends on `../../skeleton` only. Each has its own README, its own `.lab/`, and its own progress.

```mermaid
flowchart LR
  A[learner: lab start unit] --> B[pack.mjs loads pack.json and lesson.json]
  B --> C[schema.mjs validates]
  C --> D[render.mjs writes LESSON.md with scope banner]
  D --> E[fsguard copies starter and workspace-base into .lab/workspace]
  E --> F[learner opens folder in Kiro and does the exercise]
  F --> G[lab check: checks.mjs reads workspace and read-only Kiro home]
  G --> H[progress.json]
  H --> I[lab clean, lab check --clean]
```

The seam: **a pack is a folder containing `pack.json`**. The engine finds it in the current folder or via `--pack`. To add a pack, add a folder; no file under `skeleton/` changes. The engine's only closed list is the check types (adding a type is a deliberate core edit, documented in EXTENDING.md).

## Components and Interfaces

### Command-line contract (`skeleton/bin/lab.mjs`)

Run from a pack folder. Exit codes: 0 success; 1 expected failure (a check or lint failed); 2 usage or input validation error; 3 environment problem (Node too old, no `pack.json`); 4 refused by a safety guard.

| Command | Does | Writes |
|---|---|---|
| `lab doctor` | Node version, pack found, `.lab` writable, Kiro home resolved (names only), snapshot present | nothing |
| `lab list` | Units, status (`built` or `planned`), passed marks | nothing |
| `lab start <unit> [--reset]` | Build the lab workspace for the unit | `.lab/workspace/**`, `.lab/state.json` |
| `lab check [--clean] [--json]` | Evaluate the active unit's checks | `.lab/progress.json` on full pass |
| `lab clean` | Delete the lab workspace (marker guarded) | deletes `.lab/workspace` |
| `lab peek <steering\|hooks\|agents\|settings\|all>` | Names and counts under Kiro home, read only | nothing |
| `lab snap [--with-backup]` | Hash config and trust classes of Kiro home | `.lab/snapshots/<id>/` |
| `lab diff [--snapshot <id>]` | Added, removed, changed paths by class | nothing |
| `lab restore [--apply] --only <path>` | Dry run by default; with `--apply` undo exactly one allowlisted path | Kiro home, one path, only with `--apply` |
| `lab sandbox [--teardown]` | Prepare or remove the sandbox folders and print launch commands | `.lab/sandbox/**` |
| `lab lint [unit]` | Format, section order, scopes, ledger, KB refs, provenance | nothing |
| `lab test-pack` | Start, solve, check, clean each unit against a fake Kiro home | temp folder, then deleted |
| `lab new-pack <dir>` | Scaffold a new pack | the new folder |
| `lab build-site` (Day 5, optional) | Render units to static HTML | `docs-site/` |

### Modules (each is small and independently testable)

- `fsguard.mjs`: `resolveInside(root, rel)` (throws on `..`, absolute paths, drive letters, NUL, and any component that is a symbolic link), `safeRemove(dir, markerName)` (deletes only if the marker exists and `dir` is inside the allowed root). It is the single place that deletes or copies trees.
- `kirohome.mjs`: `resolveKiroHome(env, home)` implements the Kiro rule (relative, root, and ancestor-of-home values are ignored; otherwise the absolute `KIRO_HOME`; else `~/.kiro`). It exposes **read functions only** (`list`, `readHashable`, `classify`). It has no write API, so nothing outside `snapshot.restore` can modify Kiro home by construction.
- `frontmatter.mjs`: parses the first-bytes `---` block of learner files: scalar `key: value`, quoted strings, inline arrays `[a, b]`. Returns `{ok, startsAtByteZero, bom, data, body}`.
- `schema.mjs`: hand-written validators for `pack.json`, `lesson.json`, check objects, with precise error messages (path to field, expected, found).
- `checks.mjs`: the closed set of check types and `runChecks(ctx)`. A check is a pure function of `(params, workspaceFs, kiroHomeReader)` returning `{status: pass|fail|skip, saw: string[]}`.
- `render.mjs`: builds `LESSON.md` from `lesson.md` plus a scope banner plus the checklist expansion at the placeholder `{{checks}}`.
- `lint.mjs`: section order per unit type, scope tags, ledger rules, KB refs and labels, UNCERTAIN consistency, provenance patterns, 25-word overlap warning, check type validity.
- `snapshot.mjs`: `take`, `diff`, `restore` (see Persistence Model).
- `sandbox.mjs`, `scaffold.mjs`, `testpack.mjs`, `ui.mjs` (Pip lines, colors, `NO_COLOR`), `cli.mjs` (argument parsing, dispatch, exit codes).

### Workspace base template (`skeleton/template/workspace-base/`)

Copied into every lab workspace by `lab start`:
- `.kiro/agents/tutor.md` (see Tutor).
- `.kiro/hooks/lab-guard.json` and `lab-guard.mjs`: a `PreToolUse` guard that blocks agent writes into the real Kiro home (see Persistence Model). Best effort; no check depends on it.
- `.lab-workspace` marker (JSON with pack, unit, creation time).
- `LESSON.md` (rendered).

## Data Models

### `pack.json`

```json
{
  "format": 1,
  "name": "academy",
  "title": "Haunted Academy",
  "knowledgeBase": "../../.kiro/reference/kiro-knowledge",
  "unitsDir": "lessons",
  "navigation": "linear",
  "unitTypes": {
    "lesson": ["Why this matters", "The idea", "Worked example", "Your turn",
               "Check yourself", "Clean up", "Where this touches your Kiro settings", "Sources"]
  },
  "voice": { "start": "...", "pass": "...", "fail": "...", "clean": "..." },
  "units": [
    { "id": "00-first-run-and-footprint", "status": "planned" },
    { "id": "02-steering-house-rules", "status": "built" }
  ]
}
```
Validation: `format` is `1`; `name` matches `^[a-z0-9-]+$`; `knowledgeBase` is a relative path that exists; `unitsDir` is a folder name without separators; `navigation` is `linear` or `free`; each unit id matches `^\d{2}-[a-z0-9-]+$`; `status` is `built` or `planned`; every `built` unit has a folder with the four required parts.

### `lesson.json` (one per unit)

```json
{
  "format": 1,
  "id": "02-steering-house-rules",
  "type": "lesson",
  "title": "Give Kiro a house rule (steering)",
  "level": "L4",
  "scope": "P",
  "exercises": [ { "id": "ex1", "title": "Write two steering files", "scope": "P" },
                 { "id": "ex2", "title": "Look at the global form", "scope": "G-read" } ],
  "surfaces": ["ide", "cli"],
  "minutes": 25,
  "requiresSandbox": false,
  "mkdirs": [".kiro/steering", "evidence"],
  "kb": [ { "file": "06-steering.md", "section": "4.1", "label": "DOCS", "claim": "always loads in every interaction" } ],
  "uncertainDeps": [ { "id": "X2", "where": "facts-to-recheck.md section 1" } ],
  "ledger": [ { "id": "gw-trust", "kind": "incidental", "what": "workspace trust record",
                "where": "<kiro home>/workspace-roots/<hash>/", "undo": "lab diff, then lab restore --apply --only <path>",
                "verifiedBy": "s11" } ],
  "checks": [ { "id": "s1", "kind": "verified", "type": "file-exists", "required": true,
                "path": ".kiro/steering/crypt-always.md",
                "say": "A steering file named crypt-always.md exists in .kiro/steering",
                "hint": "Create it inside the lab workspace, not in your home folder." } ]
}
```
Scope values: `P`, `G`, `A` for units; exercises also allow `G-read` (read-only look at global files) and `G-sandbox` (needs the sandbox). Check fields: `id` unique within the unit; `kind` is `verified` or `attested`; `type` is in the closed set; `required` defaults to true; `say` is plain language (used in the hand checklist); `hint` is shown on failure.

### Check types (closed set, v1)

| Type | Params | Kind | Reads |
|---|---|---|---|
| `file-exists` | `path` | verified | workspace |
| `file-absent` | `path` | verified | workspace |
| `file-matches` | `path`, `pattern`, `flags?`, `negate?` | verified or attested (when path is under `evidence/`) | workspace |
| `front-matter` | `path`, `equals` (map), `startsAtByteZero` (default true) | verified | workspace |
| `json-valid` | `path` | verified | workspace |
| `json-equals` | `path`, `pointer`, `value` | verified | workspace |
| `hook-schema` | `path` | verified | workspace; rules from [VERIFIED-bundle] (`version` is `"v1"`, at least one hook, trigger in the documented list, action `command` or `agent`) |
| `tasks-format` | `path` | verified | workspace; rules from [VERIFIED-bundle] and a validator run in KB 05 (checkbox lines, lowercase `x`, `## Task Dependency Graph` JSON with `waves`) |
| `global-absent` | `dir` (relative to Kiro home), `pattern` | verified | Kiro home, read only; prints names and counts only |
| `snapshot-clean` | `classes` | verified | latest snapshot versus Kiro home; `skip` when no snapshot exists |

The sample step implements `file-exists`, `file-absent`, `file-matches`, `front-matter`, `global-absent`, `snapshot-clean`. Day 2 adds the other four before the Casebook.

### Other files

- `.lab/state.json`: `{ "pack", "unit", "startedAt", "workspace" }`.
- `.lab/progress.json`: `{ "<unit id>": { "passedAt": ISO, "verified": n, "attested": m } }`. No file contents.
- `.lab/snapshots/<id>/manifest.json`: `{ "id", "createdAt", "kiroHome", "entries": { "<rel path>": { "sha256", "size", "class" } }, "backup": bool }`. `kiroHome` is stored as a path so a diff against a later `KIRO_HOME` change can be refused.
- `.lab-workspace` marker: `{ "lab": 1, "pack", "unit", "createdAt" }`.

## Interactivity

**Primary (Route A).** `lab start` prints three lines: the absolute folder, "open this folder in Kiro IDE (File, Open Folder)", and "if Kiro asks whether you trust the folder, choose trust: it is a throwaway folder inside this project". The learner reads `LESSON.md` in the Kiro editor, uses Kiro chat for the exercise, and runs `lab check` in a terminal (Kiro's integrated terminal or any terminal). Nothing needs the repository root opened.

**Why a separate workspace folder.** Kiro loads steering, hooks and agents from the opened folder. If the learner opened the repo root, the repo's own `.kiro/` (hackathon rules, authoring agents) would load into every exercise and break marker tests. Whether Kiro also reads `.kiro` from parent folders of the opened folder is not documented. Risk R3 below covers it; `lab doctor` prints a reminder, and the sample lesson's markers make any leakage visible.

**Secondary (Route B, CLI).** The same folder opened with `kiro-cli`. CLI V3 supports all four steering inclusion modes, and `/context show` lists what loaded [DOCS]. The kiro-cli is not installed here and installing it is out of scope of this step, so every CLI step is labelled "from the docs, not yet run" (Requirement 2.3).

**Fallback (no Kiro, no sign-in, no credits, or no Node).** Each unit is a readable Markdown file on GitHub with a complete worked example and expected outcomes (Requirement 2.4). The rendered checklist lets a learner verify by hand without Node (Requirement 2.5). A Pages site built from the same Markdown is the Day 5 option.

**Optional hook-based awareness.** A `UserPromptSubmit` hook could print the active unit into the next turn (stdout is added to context [VERIFIED-bundle]). It is stretch because Windows hook shell is unknown (U8) and the tutor can read `LESSON.md` anyway.

## Exercise Checking: Verified Versus Assumed

| Claim | How known | Strength |
|---|---|---|
| Files exist, have the stated front matter and contain the stated text | The Lab reads them | **Verified** (deterministic) |
| Front matter starts at byte 0 (no blank line, no BOM) | Lab reads bytes; rule from KB 06 section 12 [DOCS] | Verified |
| Learner kept the rule out of the global folder | `global-absent` reads Kiro home (names and counts only) | Verified for that machine and moment |
| The workspace is gone after `clean`; progress kept | Lab reads the disk | Verified |
| No config or trust residue after clean | `snapshot-clean` against the learner's own snapshot | Verified only if the learner took a snapshot; otherwise skipped, never faked |
| Kiro actually followed the rule in a reply | Learner pastes the reply into `evidence/*.txt`; Lab matches a marker | **Attested**: the Lab cannot prove the text came from Kiro or from the stated mode. Output wording says so (Requirement 3.7). Model output is probabilistic, so a failed attested check says "re-ask once", not "you are wrong". |
| Kiro loaded the file (trust, mode, version) | Not checkable | **Assumed**, explained in the lesson text with the docs label |

What stays outside the checker by design: anything inside Kiro's UI (slash list contents, permission prompt wording), model behavior, and anything on the real Kiro home that the Lab did not snapshot.

## Persistence Model

This section is the design response to the binding "Persistence Model" input. The source of truth is KB file 21 (scopes) and file 11 (permissions), plus 10, 08, 09, 13.

### Scope tags and what they mean

| Tag | Meaning | Lives where | Removed by |
|---|---|---|---|
| P | Project only | `.kiro/` inside the lab workspace; files in the workspace | `lab clean` (delete the folder) |
| G | Writes global or user state | `~/.kiro/...`, or the IDE user-data folder | Ledger undo; `lab restore`; sandbox teardown |
| A | Account or cloud state | Kiro account, Configuration Sync, Web or Mobile sessions | Account settings (explained only; no exercise) |
| G-read | A read-only look at G files | n/a | nothing to undo |
| G-sandbox | A G exercise run inside the sandbox profile | `.lab/sandbox/` | `lab sandbox --teardown` |

### Feature table (what has a project form and how each is taught)

| Feature | P form (taught by doing) | G form (taught by explanation plus `peek`) | A form | Source |
|---|---|---|---|---|
| Steering | `.kiro/steering/*.md` | `~/.kiro/steering/*.md` applies to every workspace | cloud copy via Configuration Sync | 06, 21 |
| Hooks | `.kiro/hooks/*.json` | `~/.kiro/hooks/` (CLI V3 documented; IDE reading it is UNCERTAIN C3) | Web runs 5 triggers | 07, 21 |
| Custom agents | `.kiro/agents/*.md` | `~/.kiro/agents/`; **`/agent create` defaults to global** (`--directory global`) | cloud agents | 10 |
| Skills, saved prompts | `.kiro/skills/`, `.kiro/prompts/` | `~/.kiro/skills/`, `~/.kiro/prompts/` | sync | 09, interactivity 6 |
| Specs | `.kiro/specs/<name>/` | none (project only) | spec artifacts on Web | 05, 21 |
| MCP servers | `.kiro/settings/mcp.json` (the agent cannot write it; the learner edits it) | `~/.kiro/settings/mcp.json` | sync uploads literal `env` values | 08, 21 |
| Workflows | `.kiro/workflows/` | `~/.kiro/workflows/`; also needs the user setting `kiroAgent.workflows.enabled` (user scope, default false) | Web toggle | 12, interactivity 8 |
| Permission rules | agent-file `permissions` field (travels with the repo) | **"Always allow" writes a rule**: all workspaces goes to `~/.kiro/settings/permissions.yaml`; "this workspace" goes to `~/.kiro/workspace-roots/<hash>/permissions.yaml` (project-looking, global on disk); "this session" is the non-persistent choice [DOCS] | none on Web | 03, 11 |
| Workspace trust | none (a repo cannot trust itself) | `~/.kiro/workspace-roots/<hash>/` | n/a | 11 s4 |
| Memory | none | per user, opt-in, `~/.kiro/memories` (on-disk path is stated in files 11 and 13 but file 13 and 21 call it undocumented: see KB issues) | cloud memory UNCERTAIN | 13 |
| Powers | author the folder in the project (`plugin.json`) but install is global | `~/.kiro/powers/`; install writes outside the project | catalog on Web | 09 |
| Chat sessions, history | n/a | `~/.kiro/sessions` and IDE state | cloud sessions | 11, interactivity 1.2 |
| IDE and extension data | n/a | `~/.kiro/extensions` (IDE `dataFolderName` is `.kiro` [VERIFIED-bundle]) and `%APPDATA%\Kiro` | n/a | 21 |
| Kiro CLI settings | `kiro-cli settings --workspace` | `kiro-cli settings` (default writes global) | n/a | 21 |

Default rule (Requirement 4.3): teach the P form by doing. Teach the G form by explanation, a `lab peek`, and a ledger line. Make G exercises possible only in the sandbox profile.

### What `peek`, `snap`, `diff` and `restore` do

Classes of paths under Kiro home (anything unknown is `state`, never restorable):

| Class | Paths | Restorable |
|---|---|---|
| config | `settings/*`, `steering/`, `hooks/`, `agents/`, `skills/`, `prompts/`, `workflows/`, `powers/` | yes |
| trust | `workspace-roots/` | yes |
| memory | `memories/` | no (report only) |
| state | `sessions/`, `logs/`, `cache/`, `cloud-cache/`, `extensions/`, `crew/`, `enterprise-management/`, and every unknown path | no |

`snap` stores `{path: sha256, size, class}` for config and trust only (hash only, so secrets in `mcp.json` are never copied). With `--with-backup` it also copies bytes into `.lab/snapshots/<id>/files/` so changed or removed files can be restored; that folder is gitignored and the Lab warns the learner. `diff` prints added, removed, changed, grouped by class, with sizes only. `restore` is a dry run unless `--apply`. With `--apply` it deletes added config or trust paths, restores changed or removed ones only when a backup exists, acts on exactly the one path named by `--only <path>` (a dry run lists the candidates and prints the exact `--only` command; `--apply` without `--only` exits 2), and refuses links, paths outside the allowlist and paths not present in the diff.

A prototype of the hash, diff and restore algorithm and of the `KIRO_HOME` acceptance rule ran in `%TEMP%\kiro-lab-design-persistence` against a fake Kiro home and was deleted afterwards [VERIFIED-run]. Results: added, removed and changed files were reported exactly; restore returned the tree to the snapshot; `KIRO_HOME` values were classified as `relative`, `root`, `contains-home` (the home folder itself and its parent) and `ok` (a temp folder, `~/.kiro-sandbox`). The real `~/.kiro` was never read or touched.

Why restore is dangerous and how it is contained: Kiro may be writing to the same folder (sessions, logs). Therefore (1) restore is limited to config and trust classes, (2) it never replaces the whole folder, only named paths, (3) it requires `--apply` and acts on one path per run via `--only`, (4) it runs against Kiro home only when the snapshot's recorded `kiroHome` equals the current one.

### The sandbox profile: evaluation

Idea: run Kiro with `KIRO_HOME=<abs>\.lab\sandbox\kiro-home` plus `--user-data-dir <abs>\.lab\sandbox\ide-user` and `--extensions-dir <abs>\.lab\sandbox\ide-ext`, so global writes land in disposable folders.

Verified here (read-only, no Kiro started):
- The IDE agent extension reads `process.env.KIRO_HOME`, rejects relative, root and home-or-ancestor values, and then uses that folder as `userConfigDir`, which it passes to 133 call sites including the cloud cache [VERIFIED-bundle, `extension.js`, function `lyu`].
- The IDE shell code references `--user-data-dir`, `--extensions-dir` and `VSCODE_PORTABLE` [VERIFIED-bundle, `out/cli.js` and others], and `product.json` sets `dataFolderName` to `.kiro` [VERIFIED-bundle]. In a VS Code base that name decides where per-user files such as extensions live, which fits the `extensions` folder KB 21 lists under `~/.kiro`.
- The acceptance rule for `KIRO_HOME` is reproduced and tested in a pure function [VERIFIED-run].
- Docs: CLI V3 keeps global config, sign-ins and sessions in `KIRO_HOME` [DOCS, KB 21].

Not verified (stays [UNCERTAIN] until someone runs it; ids PM1 to PM6):
- PM1: where the IDE shell stores the sign-in token, and whether it follows `KIRO_HOME`. Expect a separate sign-in inside the sandbox.
- PM2: whether `workspace-roots/` (trust, workspace permissions) and `memories/` move with `KIRO_HOME` in the IDE. The bundle threads `userConfigDir` widely, which suggests yes.
- PM3: whether the IDE writes any file of its own under the real `~/.kiro` even with the three overrides (for example an `argv.json` style file implied by `dataFolderName`). I did not launch Kiro because a launch could touch the real folder, which this task forbids.
- PM4: that `kiro.cmd` forwards the flags and that a second Kiro instance can run beside the main one.
- PM5: that an IDE started from a terminal inherits `KIRO_HOME`.
- PM6: that a clean sandbox profile starts with a fresh IDE (themes, settings, extensions all reset), which is the intended side effect and a cost for the learner.
Also documented as KB inconsistencies: file 11 lists a fixed IDE sandbox path while the CLI honors `$KIRO_HOME` (see Knowledge-base issues).

Trade-offs: separate sign-in (browser flow, same account, same credits), fresh IDE settings, extensions reinstalled from Open VSX, more setup time. Hence opt-in, and no P-scope unit needs it.

Fallback order if the sandbox does not behave: (1) snapshot, diff, restore on the real folder, limited to config and trust; (2) the ledger's manual undo steps; (3) the Reset lesson's "what the Lab cannot remove" list (sessions, memory, sign-in, installed IDE).

### Guard hook (defense in depth, best effort)

`guard-global-kiro.mjs` is a `PreToolUse` command hook whose matcher is the regex `fs_write|fs_append|str_replace|delete_file|execute_bash|execute_pwsh`. It reads the event JSON on stdin and exits 2 with a one-line reason when the serialized `tool_input` contains the real Kiro home path (`<homedir>/.kiro`, `~/.kiro`, `$HOME/.kiro`, `%USERPROFILE%\.kiro`) and the current `KIRO_HOME` is not inside `.lab/sandbox/`. It is tested as a script contract (stdin to exit code), the same way the KB's guard test was [VERIFIED-script in KB 07]. Whether Kiro invokes it, and with which shell on Windows, is U5 and U8, so it is labelled unconfirmed until the Day 1 smoke test. The agent already cannot write `~/.kiro/settings` or `workspace-roots` [DOCS], so the hook adds protection for steering, skills, prompts and memories and teaches hooks that block.

### Ledger and banner

Every unit's `ledger` lists each global write the unit can cause. `render.mjs` puts the list in the first block of `LESSON.md`:

> **Scope: P (project only).** This lesson writes files only inside this folder. Kiro itself may also write: (1) a trust record under `<kiro home>/workspace-roots/` (undo: `lab diff`, then `lab restore --apply --only <path>`; this works only when you ran `lab snap` first, otherwise you undo it by hand and `lab check --clean` says so), (2) chat history (cannot be removed by the Lab; see the Reset lesson). Run `lab snap` first if you want to see exactly what changed.

`lab check --clean` runs each ledger entry's `verifiedBy` check and prints residue.

### The Reset lesson

`05-leave-no-trace` (in scope) teaches: what `lab clean` removes, how to read `lab diff`, how to use `restore`, the sandbox and teardown, the list of things only Kiro or the learner can remove (sessions, memory, sign-in, installed apps), and a safe comparison of "Allow once" versus "Always allow, this session" versus "this workspace" (the last only inside the sandbox). It is scope G-sandbox for its optional exercise and P otherwise.

## Lesson and Case Authoring Template

A unit folder holds exactly: `lesson.md`, `lesson.json`, `starter/`, `solution/`. `lesson.md` is prose with the eight required `##` sections in order (lessons) or the case order (cases). Placeholders: `{{checks}}` expands to the checklist. Rules enforced by `lab lint`:

- Order and presence of sections (Requirement 1.1 to 1.4); a fenced code block inside Worked example or Field notes.
- At least two `<details>` reflection blocks inside Check yourself.
- Every claim a learner could act on cites a KB ref in `lesson.json`; labels allowed: DOCS, VERIFIED, VERIFIED-bundle, VERIFIED-run; UNCERTAIN only as a caveat (Requirement 8).
- No provenance text; 25-word overlap warning against the KB.
- Scope tags and ledger complete.

Authoring workflow (also the Kiro usage story): the `lesson-author` agent reads `lesson-authoring.md` steering and the named KB files and writes a unit; a `PostFileSave` hook runs `lab lint` on files the agent edits (hooks fire only for agent changes [DOCS]); the `lesson-reviewer` subagent re-reads the unit against the KB and reports any claim without support; `lab test-pack` proves the checks and the undo.

## Curriculum Outline Mapped to the 14 Levels

Status key: **S** the sample (built in the next step); **B** built in the 6-day plan; **P** planned only (listed as `planned`, not startable). Scope is the highest scope of the unit.

| Level | Unit id (app) | Scope | Status | Notes |
|---|---|---|---|---|
| L0 Orientation, L1 First run | `00-first-run-and-footprint` (Academy) | P, G-read | B | Surfaces, install, sign-in, folder, the footprint map; first `lab snap` and `lab peek all` |
| L2 Everyday chat (+ L3 idea) | `01-chat-review-undo` | P | B | Chat, modes, review diff, Revert, "Allow once"; context meter and credits as a read-only box |
| L4 Persistent knowledge | **`02-steering-house-rules`** | P | **S** | Steering `always` and `manual` |
| L5 Structured work | `03-specs-idea-to-tasks` | P | B | A tiny Kiro-written spec; read `tasks.md` format |
| L7 Automation | `04-hooks-react-to-events` | P | B | A command hook that writes a log on an agent file save |
| L10 Config architecture, L6 safety (lite) | `05-leave-no-trace` | P, G-sandbox | B | Scopes, trust, "Always allow", diff, restore, sandbox |
| L6 Safety | `06-permissions-trust-ignore` | P, G-sandbox | P | `.kiroignore`, rules, trust |
| L3 Cost and context | `07-context-models-credits` | P | P | Compaction, models, Auto, credits |
| L8 Extension | `08-mcp-tool-search`, `09-skills-and-powers` | P, G | P | Powers have only a global install form: explain, peek, sandbox |
| L9 Specialised agents | `10-custom-agents-subagents` | P | P | The shipped tutor is the worked example |
| L10 | `11-scopes-and-precedence` | P, G-read | P | Master table, `/config` |
| L11 Other surfaces | `12-cli-headless-acp`, `13-cloud-web-mobile` | P, A | P | A is explanation only |
| L12 Orchestration | `14-workflows-crew-enterprise` | P, G, A | P | Workflows need a user opt-in setting (G) |
| L13 Diagnosis | Casebook `01` to `03` (B) and `04` to `07` (P) | P | B / P | See next section |

## The Two Applications

| | Academy | Casebook |
|---|---|---|
| Question it answers | "How does Kiro work?" | "Why is my Kiro setup misbehaving?" |
| Unit type, order | `lesson`, linear, textbook then practice | `case`, free order, field notes then a broken project |
| Starting state | An almost empty folder; the learner builds | A pre-broken `.kiro/` the learner repairs |
| Learner | Day one | Day seven and later |
| Skill | Understand and do | Diagnose and fix (L13) |
| Checks used | file, front-matter, global-absent, snapshot-clean | hook-schema, front-matter byte 0, tasks-format, json |
| Voice | Pip the friendly guide | Pip as a ghost-hunter foreman |

Both apps use the same engine, the same formats, the same persistence tools and the same lint. The Casebook proves the seam: its commit adds `apps/casebook/` and touches nothing under `skeleton/src/` (Requirement 10.3). The Day 2 engine work therefore finishes all ten check types before the Casebook starts.

Casebook cases in scope (all scope P, each starts with Field notes that teach the concept first):
1. `01-the-deaf-hook`: a hook file uses a trigger name that is not in Kiro's list (for example `PromptSubmit`). Fix: use `UserPromptSubmit`. The case states the names are from the IDE code and that a misspelled name passes schema validation [VERIFIED-bundle]; it does not claim what Kiro does at runtime (UNCERTAIN, KB 07 recheck 7). Check: `hook-schema`.
2. `02-the-silent-rule`: a steering file has a blank line before `---`, so the front matter is not first [DOCS: must be first]. Fix and check with `front-matter` (start at byte 0).
3. `03-the-spec-that-wont-start`: `tasks.md` uses `## Task 1` headings and has no dependency graph [VERIFIED-run in KB 05: both flagged]. Check: `tasks-format`.
Planned: `04-the-haunted-permission` (G-sandbox), `05-the-ignored-folder` (trust), `06-the-agent-without-rules` (an experiment that records what the learner sees on the UNCERTAIN inheritance question X1), `07-the-mute-mcp-server`.

## Sample Lesson Specification

### Why this lesson is the sample

It is early (third of six built lessons), it needs real work in Kiro (the learner makes Kiro answer under two different rules and sees the difference), it is deterministic to check from files, and it shows the whole format: textbook, worked example, practice, scope banner, ledger, undo, KB-sourced claims. It also sits on the exact seam of the project (the repo's own steering and `.kiro/` are what steering is). Alternatives considered: `01-chat-review-undo` (undo is on-theme, but the result vanishes, so little is checkable), `04-hooks-react-to-events` (depends on the unconfirmed hook behavior, U5 and U8), `03-specs-idea-to-tasks` (credit-heavy, output varies per run).

### Files to build (next step)

```
skeleton/                         (engine slice)
  bin/lab.mjs
  src/cli.mjs ui.mjs pack.mjs schema.mjs frontmatter.mjs fsguard.mjs render.mjs
      checks.mjs kirohome.mjs snapshot.mjs lint.mjs(minimal) testpack.mjs(minimal)
  template/workspace-base/.kiro/agents/tutor.md
  template/workspace-base/.kiro/hooks/lab-guard.json  +  skeleton/hooks/guard-global-kiro.mjs
  test/*.test.mjs
apps/academy/
  README.md  package.json  pack.json   (units 00 to 05 listed; only 02 has status built)
  lessons/02-steering-house-rules/
    lesson.md  lesson.json
    starter/guestbook.md  starter/evidence/README.txt
    solution/.kiro/steering/crypt-always.md
    solution/.kiro/steering/crypt-manual.md
    solution/evidence/always-reply.txt
    solution/evidence/manual-reply.txt
root: package.json  .gitignore  .gitattributes  LICENSE
.kiro/specs/kiro-learning-skeleton/REVIEW.md
```

Not built in this step: other units, Casebook, sandbox, scaffold, build-site, spec/steering/agent/prompt files in `.kiro/` other than the tutor and guard template (they come in Phase B so their creation is recorded as real Kiro usage).

### `lesson.json` checks (exact)

| id | kind | type | target | expectation | Starter | Solution |
|---|---|---|---|---|---|---|
| s1 | verified | file-exists | `.kiro/steering/crypt-always.md` | exists | fail | pass |
| s2 | verified | front-matter | same | starts at byte 0, `inclusion` equals `always` | fail | pass |
| s3 | verified | file-matches | same | contains `CRYPT-ALWAYS` | fail | pass |
| s4 | verified | file-exists | `.kiro/steering/crypt-manual.md` | exists | fail | pass |
| s5 | verified | front-matter | same | starts at byte 0, `inclusion` equals `manual` | fail | pass |
| s6 | verified | file-matches | same | contains `CRYPT-MANUAL` | fail | pass |
| s7 | attested | file-matches | `evidence/always-reply.txt` | contains `CRYPT-ALWAYS` | fail | pass |
| s8 | attested | file-matches | `evidence/manual-reply.txt` | contains `CRYPT-MANUAL` | fail | pass |
| s9 | attested, `required: false` | file-matches `negate` | `evidence/always-reply.txt` | does NOT contain `CRYPT-MANUAL` | fail (file missing) | pass |
| s10 | verified | global-absent | Kiro home `steering/` | no file name or content matches `CRYPT-` (content is matched in memory, never printed) | pass | pass |
| s11 | verified, `required: false` | snapshot-clean | classes `config`, `trust` | no change since the learner's snapshot | skip when no snapshot exists; pass when a snapshot exists and nothing changed | skip when no snapshot exists; pass when a snapshot exists and nothing changed |

Expected starter result: required checks s1 to s8 fail, s9 fails (advice), s10 passes, s11 skips when no snapshot exists (passes when a snapshot exists and nothing changed). Solution result: s1 to s10 pass, s11 skips when no snapshot exists (passes when a snapshot exists and nothing changed).

### Exact content of the exercise (so the builder makes no decisions)

- `crypt-always.md`: front matter `inclusion: always`; body: a heading and the sentence "End every answer with the exact line: CRYPT-ALWAYS".
- `crypt-manual.md`: front matter `inclusion: manual`; body: a heading and "When this file is included, also end the answer with the exact line: CRYPT-MANUAL".
- `starter/guestbook.md`: a short fictional guestbook list so a question has an answer ("In one sentence, what is this folder for?").
- Prompts in "Your turn" (copy-paste): (A) create the two files: "Create two steering files in .kiro/steering: crypt-always.md and crypt-manual.md with exactly the content I give you." (the lesson includes the full content; option B is to type them by hand). (B) default-mode question: "In one sentence, what is this folder for?". (C) manual: "#crypt-manual In one sentence, what is this folder for?" (alternative: pick `crypt-manual` from the `/` list). Learner pastes each reply into `evidence/always-reply.txt` and `evidence/manual-reply.txt`.

### `lesson.md` content plan (one idea per section, plain language)

1. **Why this matters.** Kiro starts each chat knowing nothing about your project; steering is the notes it reads every time. Steering is guidance, not enforcement [DOCS 06 s13].
2. **The idea.** What a steering file is; the folder `.kiro/steering/`; project versus global scope (this lesson uses the project one; global applies to every workspace [DOCS 06 s2]); two inclusion modes, `always` and `manual`, and how to call a manual file (`#name` or `/name`) [DOCS 06 s4.3]; always files cost context on every request [DOCS 06 s8]; front matter must be the first bytes of the file [DOCS 06 s12]. `fileMatch` and `auto` are named as "later" without definitions (the exact meaning of "works with a file" is UNCERTAIN). A caveat box covers: global versus project conflict (docs differ, X2: this lesson avoids relying on it), default permission mode on a fresh IDE (X13: look at yours), trust prompt wording (`_recheck-agents-perms` item 9: described by effect, not by text).
3. **Worked example.** The two files in full and a short before and after of a chat, labelled "an illustration of what you will see".
4. **Your turn.** Steps 0 to 8: (0, optional) `lab snap`; (1) `lab start 02-steering-house-rules`; (2) open the folder, trust it, read `LESSON.md`; (3) create the two files; (4) review the diff and accept; (5) ask the default question and paste the reply; (6) ask the manual question and paste the reply; (7) notice the `/` list (observation, unchecked); (8) `lab peek steering` (read-only look at the global form; learner reads which global files also apply, and the lesson says to disregard them for the marker test unless they contain `CRYPT-`). A stuck box points to the tutor agent and says to run the marker test in the default agent (X1).
5. **Check yourself.** `{{checks}}`, then three reflection questions with hidden answers: why a manual file did not show up in the first answer; where a rule must live to apply to every project and what that costs; what steering cannot do (enforce).
6. **Clean up.** `lab clean`, then `lab check --clean`; if a snapshot exists, `lab diff` and `lab restore` for residue.
7. **Where this touches your Kiro settings.** The scope banner expanded: P; incidental G: trust record and chat history; read-only look: `peek`.
8. **Sources.** KB files (06, 11, 21) with section numbers and the docs URLs they cite: `https://kiro.dev/docs/steering.md`, `https://kiro.dev/docs/permissions.md`, `https://kiro.dev/docs/configuration.md`.

Ledger entries: `gw-trust` (incidental, trust record, verifiedBy `s11`, which needs a snapshot: only when the learner ran `lab snap` first; otherwise the entry is undone by hand and `check --clean` says so), `gw-chat` (incidental, chat history, verifiedBy `s10` is not a fit, so `verifiedBy: "manual"` with the `undo` text "delete the chat from Kiro's history UI; the Lab cannot do it"). To keep Requirement 4.6 consistent, `verifiedBy` accepts a check id or the literal `"manual"`, and `lab lint` prints a notice for `manual`.

### Engine slice and its tests (sample step)

Implements the commands `doctor`, `list`, `start`, `check`, `clean`, `peek`, `snap`, `diff`, `restore`, `lint` (sections, scopes, ledger, KB refs, provenance), `test-pack`. Tests: unit tests for each module, property tests P1 to P5 and P9 below, and `test-pack` on the sample. Hook smoke test and guard script contract test (stdin to exit code).

## Kiro Features Judges Look For: Where Each Is Demonstrated

| Feature | Evidence in repo | Built when |
|---|---|---|
| Spec-driven development | `.kiro/specs/kiro-learning-skeleton` (this), then `lab-engine`, `academy-pack`, `casebook-pack`, `persistence-tools`; Requirements-First; Analyze Requirements run on this spec before approval; a Bugfix spec when a real defect appears | Now and Phase B |
| Steering | `tech.md`, `structure.md`, `persistence.md` (always, short), `lesson-authoring.md` (fileMatch on `apps/**/lessons/**` and `apps/**/cases/**`; if `fileMatch` misfires, `#lesson-authoring` manual) | Phase B Day 1 |
| Hooks | `lint-unit.json` (PostFileSave on unit files), `guard-global-kiro.json` (PreToolUse); both v1 JSON | Day 1 |
| Custom agents and subagents | `lesson-author`, `lesson-reviewer` (subagent), `tutor` (shipped to learners) | Day 1 to 2 |
| Saved prompts | `.kiro/prompts/new-unit.md`, `review-unit.md` (IDE support per bundle; IDE docs page unconfirmed, U11) | Day 2 |
| MCP | Not shipped. Backlog stretch. The Context7 and Exa powers installed in this environment were used during research and are noted in the build log, not shipped | n/a |
| Powers | As above; learners are never asked to install one (G) | n/a |
| Property-based testing | Seeded-loop property tests (small LCG, at least 100 cases each, no dependency) for the engine's invariants, required tasks | Day 1 to 2 |
| Surfaces | IDE for the build and the learner path; CLI documented and, if the owner installs it, tested on Day 5 | Day 5 |
| Persistence Model | `PERSISTENCE.md`, `lab peek/snap/diff/restore/sandbox`, tests | Day 1 to 4 |

`KIRO_USAGE.md` (root) lists only features present as files or recorded in `.kiro/reference/build-log.md`. Build log entries are appended whenever one of these is used for real.

## Tutor Agent

`template/workspace-base/.kiro/agents/tutor.md`: Markdown agent with front matter `name: tutor`, a description written as "when to use me" (stuck learner), `tools: ["read"]` (visibility; no `write`, no `shell`), a `welcomeMessage`, and a body prompt. The prompt: read `LESSON.md` in the workspace root first; give a hint before an answer; never print `solution/` (it is not in the workspace anyway); stay on the active unit; refer to the Sources section for facts; do not describe the lesson text as written by anyone or anything. The prompt avoids `resources` paths because their base folder is UNCERTAIN (X23) and avoids relying on steering inheritance (X1). Picking it: click the agent name in the IDE chat input [DOCS]. Lives and dies with the lab workspace.

## Error Handling

All errors print: what happened, why, and the next command (Requirement 14.1). Output goes to stderr for errors and stdout for results. Debug detail appears only with `LAB_DEBUG=1` on stderr; no log file is written; contents of files under Kiro home are never logged.

| Operation | Failure | Recoverable | Caller receives | Level |
|---|---|---|---|---|
| any | Node older than 18 | no | exit 3, message with the minimum version | error |
| any | no `pack.json` in cwd and no `--pack` | yes (cd or `--pack`) | exit 3, "no pack here" | error |
| `lab start` | unknown unit id | yes | exit 2, list of valid ids | error |
| `lab start` | unit is `planned` | yes | exit 2 with a friendly "not built yet" line (Requirement 10.5) | info |
| `lab start` | workspace exists for another unit | yes | exit 2, suggests `--reset` or `lab clean` | error |
| `lab start` | `requiresSandbox` and `KIRO_HOME` not inside `.lab/sandbox/` | yes | exit 4, shows `lab sandbox` | error |
| `lab start` | copy fails (disk, permission) | partly | exit 3; partial workspace removed through `safeRemove` | error |
| `lab check` | no active unit | yes | exit 2, "run lab start first" | error |
| `lab check` | required check fails | yes | exit 1, per-check report | normal |
| `lab check` | workspace file unreadable | yes | that check fails with the OS reason; run continues | warn |
| `lab check` | Kiro home missing | yes | `global-absent` passes with "folder not found"; `snapshot-clean` skips | info |
| `lab clean` | marker missing, outside `.lab/`, or link | no | exit 4, deletes nothing | error |
| `lab clean` | workspace already gone | n/a | exit 0, "already clean" | info |
| `lab snap` | Kiro home unreadable | yes | exit 3 with the path name | error |
| `lab diff` | no snapshot | yes | exit 2, "run lab snap first" | error |
| `lab diff` | snapshot's `kiroHome` differs from current | yes | exit 2, explains and offers `--snapshot` | error |
| `lab restore` | path outside allowlist, link, class not restorable | no (per path) | exit 4 for that path, others continue | error |
| `lab restore --apply` | `--only` missing | yes | exit 2, "restore acts on one path per run"; the dry run prints the exact `--only` command | error |
| `lab restore --apply` | backup absent for changed or removed path | yes | path skipped with "needs --with-backup snapshot" | warn |
| `lab sandbox` | planned `KIRO_HOME` rejected by the Kiro rule | yes | exit 2 with the rule name | error |
| `lab lint` | any rule fails | yes | exit 1, list of findings with unit and field | error |
| `lab test-pack` | a unit fails its solve, undo or fake-home hash assertion | yes | exit 1, which assertion | error |
| `lab new-pack` | target exists and is not empty | yes | exit 2 | error |

### Input validation

| Input | Required | Type and limits | On failure |
|---|---|---|---|
| CLI command name | yes | one of the table | exit 2 with usage |
| `<unit>` | for start | `^\d{2}-[a-z0-9-]{1,60}$` and present in `pack.json` | exit 2 |
| flags | no | known flags only | unknown flag exits 2 |
| `pack.json`, `lesson.json` | yes | schema above; at most 256 KB each | exit 2 naming the field path |
| `KIRO_HOME` | no | absolute, not root, not home or an ancestor (else ignored with a notice) | fall back to `~/.kiro` |
| `--only <path>` | no | relative, no `..`, in the diff, allowlisted class | exit 4 |
| check `path`, `dir` | yes | relative, resolved with `resolveInside` | check fails with "path not allowed" |
| `pattern` | yes for matches | regular expression, compiled once, pattern length at most 200, input limited to the first 1 MB | lint error at authoring time |
| learner files | n/a | read at most 1 MB per file; larger files fail the check with a size message | check fails |

### Invariants and who enforces them

| Invariant | Owner | Why that layer |
|---|---|---|
| The Lab writes only inside `<app>/.lab/` (except `restore --apply`) | `fsguard.mjs` (all writes go through it) | One choke point is testable by property |
| Kiro home is never written, except by `restore --apply` | `kirohome.mjs` has no write API; only `snapshot.restore` imports a delete function | Absence of an API beats a flag |
| A directory is deleted only if it has the marker and is inside `.lab/` | `fsguard.safeRemove` | A bug in any command cannot bypass it |
| File contents under Kiro home are never printed | `checks.mjs` and `snapshot.mjs` return names, counts and sizes only | Privacy at the source |
| Every unit has scope tags, ledger, KB refs and no provenance text | `lint.mjs`, run by hook and by `test-pack` | Authoring-time, cheap |
| Check types are a closed set | `schema.mjs` | One list, one place |
| `.kiro` is never ignored | `.gitignore` reviewed in the submission checklist and by a test that runs `git check-ignore` when git is available | Hackathon disqualification risk |

## Correctness Properties

### Property 1: Path containment
For any relative path string `p` (including `..`, absolute paths, drive letters, UNC prefixes and NUL bytes), `resolveInside(root, p)` either throws or returns a path whose relative path from `root` does not start with `..`.
**Validates: Requirements 5.1, 5.3**

### Property 2: Clean removes only the workspace and is idempotent
For any generated file tree inside a lab workspace and any generated sibling files in `.lab/` and outside it, `lab clean` removes exactly the workspace folder, keeps `progress.json` and every outside file, and a second `lab clean` changes nothing.
**Validates: Requirements 5.2, 5.4**

### Property 3: Front matter round trip and byte-zero rule
For any map of allowed scalar and inline-array fields, serializing then parsing returns the same map; and for any prefix of whitespace or a byte-order mark placed before `---`, the parser reports `startsAtByteZero: false`.
**Validates: Requirements 3.1, 11.2**

### Property 4: Diff and restore on a fake Kiro home
For any two trees `before` and `after` of config and trust files over a fake Kiro home, `diff(before, before)` is empty, `diff(a, b)` and `diff(b, a)` swap added and removed, and `restore --apply` with a backup snapshot returns config and trust paths to `before` while leaving every other path byte-identical.
**Validates: Requirements 6.3, 6.5, 6.7**

### Property 5: Check purity and determinism
For any workspace tree and any valid check list, running `runChecks` twice gives equal reports and leaves the workspace and the fake Kiro home hash-identical.
**Validates: Requirements 3.1, 3.5**

### Property 6: Section order validator
For any permutation or deletion of the required sections of a unit type, `lint` accepts the unit if and only if the sections are exactly the required list in the required order.
**Validates: Requirements 1.1, 1.2, 1.3**

### Property 7: Kiro home acceptance rule
For any string `v`, `resolveKiroHome` uses `v` only if it is absolute, not a filesystem root, and neither equal to nor an ancestor of the user's home; otherwise it returns the default.
**Validates: Requirements 6.8, 7.1**

### Property 8: Provenance lint
For any text built from a neutral word list, lint passes; inserting any banned phrase at any position, in any letter case, makes lint fail.
**Validates: Requirements 8.3**

### Property 9: Read-only commands leave Kiro home unchanged
For any fake Kiro home tree, running `peek`, `snap`, `diff`, `check`, `lint` and `restore` without `--apply` leaves the tree hash-identical.
**Validates: Requirements 6.1, 6.9, 3.5**

### Property 10: Undo is complete for every unit
For every unit in a pack, start, then solution overlay, then `lab clean` leaves no workspace, keeps progress, and leaves a fake Kiro home hash-identical to before.
**Validates: Requirements 5.5, 5.6**

## Web Simulator (requirements 16 to 23)

The learner path is a static site that mimics Kiro. The command-line engine in `skeleton/src/` stays for builders. Both read the same unit files.

### Modules

`skeleton/web/*.mjs` is browser-safe: no Node imports, relative imports with `.mjs` extensions, so the same files run under `node --test` and in the browser. `build-site` copies the folder to `docs/sim/`.

| Module | Job |
|---|---|
| `vfs.mjs` | Virtual file tree: write, read, remove, list, tree, path normalising (no `..`, no absolute paths), a read-only fake Kiro home, snapshot and diff, JSON round trip |
| `frontmatter.mjs` | Front matter reader (moved from `skeleton/src/`, which re-exports it) |
| `validators.mjs` | Pure hook-schema, tasks-format and JSON-pointer helpers shared with `skeleton/src/checks.mjs` |
| `checks.mjs` | `runChecks(vfs, checks, ctx)`: same check types and field names as `lesson.json`, plus `home-unchanged` |
| `chat.mjs` | Scripted chat: which steering files apply (always, plus manual files named with `#name` or `/name`), prepared reply, marker lines, a "what Kiro received" note list |
| `pack.mjs` | `validateSimPack(sim)`: clear error text for a bad `sim.json` |
| `progress.mjs` | Progress and file edits in `localStorage` (injected storage, never throws) |
| `ui/*.mjs`, `sim.css` | DOM only: shell (activity bar, explorer, tabbed editor, chat, status line), Steering panel, lesson page wiring |

### `sim.json` (next to `lesson.json` and `lesson.md`)

Keys: `format` (1), `panels` (list from `explorer`, `steering`), `files` (starting project files), `home` (fake Kiro home files, read-only), `open` (tabs to open), `tasks` (`id`, `text`), `checks` (same shape as `lesson.json` checks, `hint` required), `chat` (`markers` regex, `fallback`, `rules` with `match` and `say`, optional `saveTo`). `lesson.md` keeps the section order of Requirement 1 and marks the practice window with `{{practice}}`. A separate file keeps `lint` for `lesson.json` unchanged.

### Pages

`docs/index.html`, `docs/builders.html`, `docs/<app>/index.html`, `docs/<app>/<unit>.html`, `docs/<app>/<unit>.sim.json`, `docs/sim/` (engine), `docs/style.css`. All links are relative. The builder finds apps by reading `apps/*/pack.json`.

### Honesty rules

The chat is scripted and deterministic and says so in a fixed banner. Every behaviour the knowledge base marks UNCERTAIN is shown as untested or not simulated. Real Kiro replies vary and steering is guidance, so a real reply may omit a marker.

### Properties (seeded loops)

Virtual paths never escape the root; write then read round trips; a snapshot followed by no change gives an empty diff; chat replies are deterministic and a manual marker never appears without a reference; `runChecks` is pure; saving and loading progress round trips and never throws on a failing storage.

## Testing Strategy

- **Unit tests** (`node --test "skeleton/test/*.test.mjs"`; a bare directory argument such as `node --test skeleton/test` fails on Node 22, so the script uses a glob): schema validators, front-matter parser edge cases (BOM, CRLF, empty block, quoted values), each check type, render output (banner first, checklist only after practice), classification of Kiro-home paths, the guard script's stdin contract.
- **Property tests** (seeded loops with a small LCG, at least 100 cases each, seed printed on failure, no dependency): Properties 1 to 10, each tagged with its id and the requirement it validates. Required tasks, not optional (the winning 2025 repo left optional PBT tasks unrun [KB 20]).
- **Integration tests**: `lab test-pack` on every pack, run against a fake Kiro home under the OS temp folder; a script runs the CLI end to end for the sample lesson: start, apply solution, check (exit 0), clean, check --clean.
- **What cannot be unit tested**: the Kiro UI, trust prompts, permission modes, model replies, hook firing, the sandbox profile, CLI behavior. These get manual smoke tests, recorded in `build-log.md` with the Kiro version, and are labelled in the text until confirmed.
- **Windows specifics** from the KB: PowerShell 5.1 `Set-Content -Encoding utf8` writes a BOM that breaks `JSON.parse`; scripts committed from Windows lose the executable bit and may gain CRLF. Mitigations: the Lab never needs the executable bit (always `node file.mjs`), `.gitattributes` forces LF [VERIFIED-run in interactivity 1.1], and `frontmatter` and JSON readers strip a BOM and report it.

## Risks and [UNCERTAIN] Dependencies

| # | Risk or dependency | Effect | Mitigation |
|---|---|---|---|
| R1 | Hook file format and firing: `.kiro/hooks/*.json` v1 is [VERIFIED-bundle] for schema; trigger names for `PostFileSave` and others have no live-twin confirmation (SC-4); firing and Windows shell are U5, U8 | Hooks may not run | Day 1 smoke test with a log-writing hook; if it fails, record it, keep hooks as documented files, and make no lesson or check depend on a hook. 2025 `.kiro.hook` files are not used. |
| R2 | Trust prompts and workspace trust (IDE prompt wording UNCERTAIN) | Untrusted folder loads no steering, agents or hooks, so the sample marker test fails silently | Lesson step 2 says: if Kiro asks, trust the folder, and explains what untrusted means [DOCS]; check s10 and the checklist do not depend on trust; Casebook case planned for it |
| R3 | Parent `.kiro` inheritance when the lab workspace sits inside the repo (undocumented) | Repo steering could leak into exercises | Lab workspace holds unique markers; `lab doctor` explains; if a leak is observed, move `.lab` workspace outside the repo to `%TEMP%` with a pointer file (decision deferred to the owner) |
| R4 | CLI not installed locally | CLI steps untested | Labelled "from the docs, not yet run"; the owner decides on Day 5 whether to install the CLI (global install, so the owner's call) |
| R5 | Sandbox profile unverified (PM1 to PM6) | Learner may be unable to isolate global writes | Opt-in; fallback order; unit text states what is unverified |
| R6 | `restore --apply` touches the real Kiro home | Possible data loss | Dry-run default, one path per run (`--only`), allowlist, config and trust only, tested against fake homes (Property 4, 9) |
| R7 | Model output is probabilistic | Attested checks may fail even when the learner did it right | "Re-ask once" hints; s9 is advice-level; checks never claim proof |
| R8 | Credits: Free plan is 50 credits per month [DOCS]; per-lesson spend is unmeasured | A learner could run out | Units keep to a handful of short prompts; measure on Day 5 and add numbers only then |
| R9 | Node.js not installed | No checker | `lab doctor`; hand checklist fallback; README step with the official installer |
| R10 | Knowledge-base items change (IDE had 49 patches in one week) | Lessons go stale | Each lesson records the Kiro version it was written against; Sources list the KB section |
| R11 | Time: six days | Scope overrun | Fixed scope: six lessons, three cases; planned units stay `planned`; Pages site is optional |
| R12 | The 2026 field has other "skeleton plus two apps" entries (KB 20) | Less novelty | Differentiators: Persistence Model with tested undo, real Kiro assets inside the skeleton, KB-derived content with provenance lint |

[UNCERTAIN] facts the build depends on, each handled in text: X2 (steering scope conflict: the lesson avoids relying on it), X13 (default permission mode: learner is told to look), recheck item agents-perms 9 (IDE trust prompt wording: described by effect), X1 (custom agent steering inheritance: tutor avoids it), X23 (agent `resources` base path: not used), U5 and U8 (hook gating and Windows shell: smoke test), U11 (IDE saved-prompt docs: authoring only), U9 (hand-written spec folders: Academy 03 uses a Kiro-written spec), PM1 to PM6 (sandbox). Not depended on and not taught: `fileMatch` semantics, `auto` mode behavior, Verify First, Memory storage format.

## Six-Day Plan

Dates are for 2026; the deadline is Fri Dec 4, 2:00 PM PT, so the safe submit is Thu Dec 3 evening. Credit request closes Tue Dec 1, 12:00 PM PT; request on Day 1.

| Day | Date | Work |
|---|---|---|
| 1 | Sat Nov 28 | Approve this spec (run Analyze Requirements). Build the sample slice and sample lesson, `REVIEW.md`. Hook smoke test. Create the repo scaffolding, LICENSE, `.gitignore`, `.gitattributes`. Request credits. |
| 2 | Sun Nov 29 | Finish the engine: all ten check types, lint complete, `test-pack`, `new-pack`, sandbox command, property tests P1 to P10, `.kiro` steering, hooks, agents, prompts. `PERSISTENCE.md`, `EXTENDING.md`. |
| 3 | Mon Nov 30 | Academy lessons 00, 01 and 03 (each written by the `lesson-author` agent from named KB files, then reviewed by `lesson-reviewer`, linted, test-packed). |
| 4 | Tue Dec 1 | Academy lessons 04 and 05 (the Reset lesson with the sandbox test). Casebook pack and three cases, built from the `casebook-pack` spec with no change to `skeleton/src`. |
| 5 | Wed Dec 2 | Polish Pip's voice and errors; clean-clone test of "third pack in under ten minutes"; measure credits per lesson; optional CLI test; optional `build-site` and Pages. READMEs. |
| 6 | Thu Dec 3 | Demo video, `KIRO_USAGE.md`, Devpost text, blog and social posts, secrets scan, submit by evening. Dec 4 morning is buffer only. |

Cut order if behind: Pages site, then Casebook case 3, then lesson 04, then sandbox exercise in lesson 05.

## Demo Video Outline (under 3:00)

- 0:00 to 0:15: Pip greets in the terminal, `lab start 02-steering-house-rules`, Kiro IDE opens the generated folder (working product visible immediately).
- 0:15 to 0:55: The learner asks Kiro the same question twice, once plain and once with `#crypt-manual`; the replies end with different markers; `lab check` turns green with "3 evidence checks supplied by you".
- 0:55 to 1:25: Persistence Model: the scope banner, `lab snap`, an "Always allow" click inside the sandbox profile, `lab diff` showing `settings/permissions.yaml` changed, `lab restore --apply`, `lab clean`. On-screen text: "Nothing stays stuck."
- 1:25 to 1:50: The seam: `.kiro/` tour (this spec, steering, hook, agents), `skeleton/` file list, `pack.json`.
- 1:50 to 2:30: The second app: open the `casebook-pack` spec, run its tasks (cut waits), solve case 01 (`PromptSubmit` to `UserPromptSubmit`).
- 2:30 to 2:55: Who it is for (first-time Kiro users), why it matters, what is next (planned units, Pages site).

## Knowledge-base Issues Found

1. **`KIRO_HOME` coverage is inconsistent across files.** File 21 section 2 says the IDE agent honors `KIRO_HOME` [VERIFIED-bundle] and that V3 keeps sign-ins there. File 11 line 153 lists the IDE global sandbox file as `~/.kiro/settings/sandbox.json` while the CLI uses `$KIRO_HOME`, and file 08 line 52 attributes `KIRO_HOME` to the CLI only. I verified the agent extension code only; the IDE shell's own behavior is open (PM1 to PM3).
2. **IDE shell state under `~/.kiro` is not documented in the KB.** `product.json` sets `dataFolderName` to `.kiro` [VERIFIED-bundle here], consistent with the `extensions` folder in file 21's directory listing. The KB's scope table lists no row for IDE extensions or similar shell files, which matters for any "nothing permanent" claim.
3. **Memory path contradiction.** Files 11 section 4 and interactivity 1.2 name `~/.kiro/memories/`; file 21's master table says the on-disk path is not documented (file 13 marks it UNCERTAIN). One of them should be reconciled.
4. **"This workspace" permission scope is global on disk.** File 03 line 127 lists "This workspace" next to the other scopes without saying the file lives under `~/.kiro/workspace-roots/<hash>/` (stated in file 03 line 108 and file 11 section 2). Worth a one-line note where the prompt buttons are described, because learners will read "this workspace" as project-local.
5. **`/agent create` defaults to the global folder** (file 10 line 243, `--directory global` default), but file 21's master table and file 10's creation steps lead with the workspace path. A beginner following either table could create a global agent by default. Missing from the misconceptions lists.
6. **Template mismatch already flagged, not yet resolved:** file 05 section 10.1 shows `### Requirement 1` without a colon while its validator rule requires `### Requirement N:`. This spec uses the colon form.
7. **Hook availability row is vague:** interactivity-capabilities section 3.3 says CLI V3 supports "all of the above except IDE-only wording differences", while file 07's table marks `SubagentStop` and `SessionEnd` as CLI-only and `Manual` as not creatable in the IDE. The two should be merged into one table.
