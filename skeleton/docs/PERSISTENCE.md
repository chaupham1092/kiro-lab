# Persistence: what the Lab can leave behind, and how to undo it

Kiro Lab teaches Kiro without making anything permanent. This page says what is true, what is assumed, and what the Lab cannot do. Labels follow the knowledge base: `[DOCS]` documented by Kiro, `[VERIFIED-bundle]` read in the installed IDE's code, `[VERIFIED-run]` observed by running something, `[UNCERTAIN]` not confirmed.

In this page, `<kiro home>` means Kiro's global folder: the `.kiro` folder inside your user (home) folder, or the folder named by the `KIRO_HOME` environment variable when Kiro accepts it.

## The rules

- Lesson work happens in `<pack>/.lab/workspace`, a throwaway folder. `lab clean` deletes it, and only when the marker file `.lab-workspace` is inside it.
- The Lab never writes to your real `<kiro home>`. It reads it only for `lab peek`, `lab snap`, `lab diff` and the `global-absent` and `snapshot-clean` checks, and only names, sizes and hashes.
- Every write goes through `skeleton/src/fsguard.mjs`. Paths with `..`, absolute paths, colons and symbolic links are refused (exit 4).
- Kiro itself may write outside the project while you use it. Each unit lists those writes in its ledger at the top of `LESSON.md`, with how to undo each one.

## Scope tags

| Tag | Meaning | Lives where | Removed by |
|---|---|---|---|
| P | Project only | `.kiro/` and files inside the lab workspace | `lab clean` |
| G | Writes global or user state | `<kiro home>/...` or the IDE user-data folder | ledger undo, `lab restore`, sandbox teardown |
| A | Account or cloud state | your Kiro account, Configuration Sync, Web sessions | account settings (explained only, no exercise) |
| G-read | A read-only look at global files | nothing is written | nothing to undo |
| G-sandbox | A global exercise run inside the sandbox | `.lab/sandbox/` | `lab sandbox --teardown` |

## Feature table

The project form is taught by doing. The global form is taught by explanation plus `lab peek`. Global exercises are possible only in the sandbox.

| Feature | Project form | Global form |
|---|---|---|
| Steering | `.kiro/steering/*.md` | `<kiro home>/steering/*.md`, applies to every workspace [DOCS] |
| Hooks | `.kiro/hooks/*.json` | `<kiro home>/hooks/` is documented for CLI V3; whether the IDE reads it is [UNCERTAIN] |
| Custom agents | `.kiro/agents/*.md` | `<kiro home>/agents/`; `/agent create` defaults to global [DOCS] |
| Skills, saved prompts | `.kiro/skills/`, `.kiro/prompts/` | `<kiro home>/skills/`, `<kiro home>/prompts/` [DOCS] |
| Specs | `.kiro/specs/<name>/` | none |
| MCP servers | `.kiro/settings/mcp.json` | `<kiro home>/settings/mcp.json` [DOCS] |
| Permission rules | agent-file `permissions` field | "Always allow" writes a rule: all workspaces goes to `<kiro home>/settings/permissions.yaml`, this workspace goes to `<kiro home>/workspace-roots/<hash>/permissions.yaml`; "this session" does not persist [DOCS] |
| Workspace trust | none (a repo cannot trust itself) | `<kiro home>/workspace-roots/<hash>/` [DOCS] |
| Powers | author a folder in the project | install writes to `<kiro home>/powers/` [DOCS] |
| Chat sessions, history | n/a | `<kiro home>/sessions` and IDE state [DOCS] |

## peek, snap, diff, restore

| Command | What it does |
|---|---|
| `lab peek <steering\|hooks\|agents\|settings\|all>` | Lists file names and counts under `<kiro home>`. Never prints contents. |
| `lab snap` | Records a SHA-256 hash, size and class for each config and trust file. Hashes only: file contents are not saved, so secrets in `mcp.json` are never copied. |
| `lab diff [--snapshot <id>]` | Prints files added, changed and removed since the snapshot. |
| `lab restore` | Dry run. Lists paths added since the snapshot and prints the exact command to remove one. |
| `lab restore --apply --only <path>` | Deletes that one added path, and nothing else. It refuses paths that are not in the diff, links, and anything outside the allowlist. |

Classes of paths under `<kiro home>`: `config` (`settings`, `steering`, `hooks`, `agents`, `skills`, `prompts`, `workflows`, `powers`), `trust` (`workspace-roots`), `memory` (`memories`) and `state` (everything else, such as sessions and logs). Only config and trust are hashed. Memory and state are never restored.

Limit: `lab restore` can delete a file that was added. It cannot bring back a file that was changed or removed, because the Lab keeps hashes, not copies. For those the diff tells you which path to fix by hand.

Run `lab snap` before a lesson and `lab diff` after it to see that your real `<kiro home>` did not change. `lab test-pack` runs every built unit against a fake Kiro home and fails if the fake home changes.

## The sandbox (opt-in, unverified)

`lab sandbox` creates three empty folders under `<pack>/.lab/sandbox/`: `kiro-home`, `ide-user` and `ide-ext`, plus a marker file. It then prints one command for PowerShell and one for POSIX shells that start Kiro with `KIRO_HOME` and the two IDE data folders pointed there. The Lab does not start Kiro. `lab sandbox --teardown` removes the folder, and only when the marker is present.

A unit that changes global Kiro files sets `requiresSandbox`. `lab start` refuses it (exit 4) unless `KIRO_HOME` already points inside `.lab/sandbox/`.

What is known:

- The IDE agent extension reads `KIRO_HOME`, rejects relative, root and home-or-parent values, and uses the folder as its config directory [VERIFIED-bundle]. The Lab applies the same acceptance rule [VERIFIED-run].
- The IDE shell code mentions `--user-data-dir` and `--extensions-dir` [VERIFIED-bundle].
- CLI V3 keeps global config, sign-ins and sessions in `KIRO_HOME` [DOCS].

What is not known. All of this stays [UNCERTAIN] until someone runs it:

- PM1: where the IDE shell stores the sign-in token, and whether it follows `KIRO_HOME`. Expect a separate sign-in inside the sandbox.
- PM2: whether workspace trust and memories move with `KIRO_HOME` in the IDE.
- PM3: whether the IDE still writes some file under your real `<kiro home>` despite the three overrides.
- PM4: whether the `kiro` command forwards these flags, and whether a second Kiro instance can run beside your main one.
- PM5: whether an IDE started from a terminal inherits `KIRO_HOME`.
- PM6: whether a new sandbox starts as a completely fresh IDE (settings, themes and extensions reset). That is the goal, and a cost to you.

Because of this, treat the sandbox as an experiment. Run `lab snap` first and `lab diff` afterwards.

Fallback order if the sandbox does not behave:

1. `lab snap`, `lab diff` and `lab restore` on the real folder, limited to config and trust.
2. The manual undo steps in the unit's ledger.
3. The list of things the Lab cannot remove: chat sessions, memory, your sign-in, and the installed IDE.

## The guard hook

`skeleton/hooks/guard-global-kiro.mjs` is a `PreToolUse` command hook that exits 2 when a tool call names the real Kiro home. It is best effort, and a safety net only. Whether Kiro runs it on your machine is not guaranteed: see the hook smoke-test note in `.kiro/reference/build-log.md`. Do not rely on it alone.
