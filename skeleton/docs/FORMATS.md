# File formats and exit codes

All files are UTF-8 without a byte-order mark, with LF line endings. Labels in brackets follow the knowledge base: `[DOCS]` documented by Kiro, `[VERIFIED-bundle]` read in the installed IDE's code, `[UNCERTAIN]` not confirmed.

## pack.json

| Field | Meaning |
|---|---|
| `format` | Must be `1`. |
| `name` | Lowercase words, digits and hyphens. |
| `title` | Shown to the learner. |
| `knowledgeBase` | Path from the pack folder to the knowledge-base folder that lessons cite. |
| `unitsDir` | Folder that holds the units, usually `lessons`. |
| `navigation` | A label for the app (the Academy uses `linear`). The engine does not read it. |
| `unitTypes.lesson` | The exact section titles, in order, that every lesson must have. Lint enforces it. |
| `voice` | Lines the guide says: `start`, `pass`, `fail`, `clean`. |
| `units` | List of `{ "id": "02-name", "status": "built" \| "planned" }`. A planned unit needs no folder and cannot be started. |

## lesson.json

| Field | Meaning |
|---|---|
| `format`, `id`, `type`, `title`, `level`, `minutes`, `surfaces` | Identity and display. `id` looks like `02-name`. |
| `scope` | `P`, `G` or `A` for the whole unit (see `PERSISTENCE.md`). |
| `exercises` | List of `{ id, title, scope }`. Exercise scope is `P`, `G`, `A`, `G-read` or `G-sandbox`. |
| `requiresSandbox` | `true` when the unit changes global Kiro files. A `G-sandbox` exercise needs it; `lab start` then needs `KIRO_HOME` inside `.lab/sandbox/`. |
| `mkdirs` | Folders created inside the workspace at start. |
| `kb` | Knowledge-base references: `{ file, section, label, claim }`. The label is `DOCS`, `VERIFIED`, `VERIFIED-bundle` or `VERIFIED-run`. A fact that is `UNCERTAIN` is never listed here. |
| `uncertainDeps` | Ids of unconfirmed facts the lesson works around. Each id appears in `lesson.md` as `(X1)` style text, and the reverse. |
| `ledger` | What Kiro may write outside the project: `{ id, kind, what, where, undo, verifiedBy }`. `verifiedBy` is a check id, or `"manual"` (only the learner can undo it; lint prints a notice). |
| `checks` | The checks, below. |

A unit folder holds `lesson.json`, `lesson.md`, `starter/` (what the learner begins with) and `solution/` (the finished result the tests use).

## Check types

Every check has `id` (unique in the unit), `kind` (`verified`: the Lab sees it; `attested`: evidence the learner supplies), `type`, `say` (plain-language checklist line), optional `hint`, and optional `required` (default true). A check never writes anything and returns the same result for the same input.

| Type | Fields | Passes when |
|---|---|---|
| `file-exists` | `path` | The file exists in the workspace. |
| `file-absent` | `path` | Nothing exists at the path. |
| `file-matches` | `path`, `pattern`, `flags`, `negate` | The regular expression is found in the file (or not found, with `negate`). `pattern` is at most 200 characters. |
| `front-matter` | `path`, `equals`, `startsAtByteZero` | The `---` block starts at the first byte and holds the listed values. |
| `global-absent` | `dir`, `pattern` | No file under that folder of the Kiro home has a matching name or content. |
| `snapshot-clean` | `classes` | The Kiro home has no added, changed or removed config or trust files since `lab snap`. Skipped when there is no snapshot. |
| `json-valid` | `path` | The file parses as JSON. |
| `json-equals` | `path`, `pointer`, `value` | The value at the RFC 6901 pointer (`""` is the whole file, `~1` is `/`, `~0` is `~`) deep-equals `value`. |
| `hook-schema` | `path` | The file is a v1 hook file: `version` is `"v1"`, `hooks` has at least one entry, each with a non-empty `name`, a `trigger` from the list below, an `action.type` of `command` or `agent`, and a `timeout` that is a non-negative integer when present. |
| `tasks-format` | `path` | The file is a spec task list: checkbox lines `- [ ]`, `- [x]`, `- [-]` or `- [~]` (lowercase `x` only), no `## Task N` headings, and a `## Task Dependency Graph` section with a json block whose `waves` list is not empty. |

Hook triggers accepted by `hook-schema` (the IDE's code enum [VERIFIED-bundle]): `SessionStart`, `SessionEnd`, `Stop`, `SubagentStop`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PreTaskExec`, `PostTaskExec`, `PreCompact`, `PostCompact`, `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `Manual`. The IDE's own schema only checks that `trigger` is non-empty text, so a misspelled trigger passes there; this check is stricter on purpose. The task-list rules come from the IDE's validator [VERIFIED-bundle]; older IDE versions may not require the graph [UNCERTAIN].

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success. |
| 1 | A check or a lint rule failed. |
| 2 | Usage error: unknown command or flag, bad unit id, a target folder that is not empty, a sandbox folder the Kiro home rule rejects. |
| 3 | Environment problem: Node too old, no `pack.json`, disk error. |
| 4 | A safety guard refused the action: a path outside the allowed folder, a delete without the marker file, or `lab start` for a unit that needs the sandbox. |

## Commands

`doctor`, `list`, `start <unit> [--reset]`, `check [--clean] [--json]`, `clean`, `peek`, `snap`, `diff`, `restore`, `sandbox [--teardown]`, `lint [unit]`, `test-pack`, `new-pack <folder> [--kb <path>]`. Add `--pack <folder>` to run against a pack from another folder.
