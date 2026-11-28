# Requirements Document

## Introduction

This spec covers the second half of the Kiro Lab engine: four more check types, the opt-in sandbox command, the pack scaffold, and the finished lint rules. It extends the parent spec `kiro-learning-skeleton` (tasks 7.1 to 7.4) and changes no behavior of the existing commands.

## Glossary

- **Lab**: the `lab` command line tool in `skeleton/`.
- **Pack**: a folder with `pack.json` and its units (`apps/academy`, `apps/casebook`).
- **Sandbox**: the throwaway folders under `<pack>/.lab/sandbox/` used as a disposable Kiro home and IDE data folders.
- **Check**: one read-only test of a lesson workspace, defined in `lesson.json`.

## Requirements

### Requirement 1: More check types

**User Story:** As a pack author, I want checks for JSON files, hook files and task lists, so that lessons on hooks and specs can be verified without a new engine release.

#### Acceptance Criteria

1. THE Lab SHALL accept the check types `json-valid`, `json-equals`, `hook-schema` and `tasks-format` in addition to the existing six.
2. WHEN a `json-equals` check runs, THE Lab SHALL compare the value at the RFC 6901 `pointer` with `value` by deep equality.
3. WHEN a `hook-schema` check runs, THE Lab SHALL fail unless the file has `version` "v1", at least one hook, a non-empty `name`, a documented `trigger`, an `action.type` of `command` or `agent`, and a non-negative integer `timeout` when present.
4. WHEN a `tasks-format` check runs, THE Lab SHALL fail on a `## Task N` heading, a malformed checkbox, or a missing `## Task Dependency Graph` JSON block with a non-empty `waves` list.
5. WHILE any check runs, THE Lab SHALL write nothing and return the same result for the same input.

### Requirement 2: Opt-in sandbox

**User Story:** As a learner, I want a disposable Kiro home, so that global-scope exercises leave my real setup alone.

#### Acceptance Criteria

1. WHEN the learner runs `lab sandbox`, THE Lab SHALL create `.lab/sandbox/kiro-home`, `ide-user`, `ide-ext` and a marker file, and print launch commands for PowerShell and POSIX shells.
2. IF the planned `KIRO_HOME` fails the Kiro home acceptance rule, THEN THE Lab SHALL exit 2 and name the rule.
3. WHEN the learner runs `lab sandbox --teardown`, THE Lab SHALL remove the sandbox only when the marker file exists.
4. THE Lab SHALL never start Kiro, and every sandbox text SHALL say the sandbox behavior is unverified.
5. IF a unit sets `requiresSandbox` and `KIRO_HOME` is not inside `.lab/sandbox/`, THEN `lab start` SHALL exit 4 and point to `lab sandbox`.

### Requirement 3: Pack scaffold

**User Story:** As a builder, I want to generate a new pack, so that a third app is a copy plus content.

#### Acceptance Criteria

1. WHEN the learner runs `lab new-pack <dir>`, THE Lab SHALL copy the pack template into `<dir>` and set the pack name from the folder name.
2. IF `<dir>` exists and is not empty, THEN THE Lab SHALL exit 2 and write nothing.
3. THE scaffolded pack SHALL pass `lab lint` and `lab test-pack` unchanged.

### Requirement 4: Finished lint

**User Story:** As a pack author, I want lint to enforce the pack rules, so that mistakes show up before a learner meets them.

#### Acceptance Criteria

1. THE Lab SHALL not require folders for planned units and SHALL require `lesson.md`, `lesson.json`, `starter/` and `solution/` for built units.
2. IF an exercise has scope `G-sandbox` and the unit does not set `requiresSandbox`, THEN lint SHALL report an error.
3. WHEN a ledger entry has `verifiedBy` "manual", lint SHALL print a notice.
4. WHEN a unit shares a run of 25 or more words with a knowledge-base file, lint SHALL print a warning.
