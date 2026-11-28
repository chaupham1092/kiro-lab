# Implementation Plan: Lab Engine Completion

## Overview

Finish the engine: new check types, sandbox command, pack scaffold, finished lint and two docs. Parent spec: `kiro-learning-skeleton`, tasks 7.1 to 7.4.

## Tasks

- [x] 1. Check types
  - [x] 1.1 Add `json-valid`, `json-equals`, `hook-schema`, `tasks-format` to `schema.mjs` and `checks.mjs`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  - [x] 1.2 Add pass and fail tests and extend the purity property test to the new types
    - **Property 1: Check purity for all types**
    - **Validates: Requirements 1.5**
- [x] 2. Sandbox
  - [x] 2.1 Implement `sandbox.mjs`, `lab sandbox [--teardown]` and the `requiresSandbox` gate in `lab start`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  - [x] 2.2 Test folder creation, marker-guarded teardown, printed commands, the start gate and that nothing is written outside `.lab/`
    - _Requirements: 2.1, 2.3, 2.5_
- [x] 3. Scaffold
  - [x] 3.1 Implement `scaffold.mjs`, `lab new-pack`, `skeleton/template/pack/` and `skeleton/docs/EXTENDING.md`
    - _Requirements: 3.1, 3.2_
  - [x] 3.2 Test that a scaffolded pack passes `lint` and `test-pack` in a temp folder
    - **Property 2: Scaffold passes its own gates**
    - **Validates: Requirements 3.1, 3.3**
- [x] 4. Lint and docs
  - [x] 4.1 Finish the lint rules
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 4.2 Write `skeleton/docs/PERSISTENCE.md` and `skeleton/docs/FORMATS.md`
  - [x] 4.3 Checkpoint - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "3.1", "4.1"] },
    { "id": 1, "tasks": ["1.2", "2.2", "3.2", "4.2"] },
    { "id": 2, "tasks": ["4.3"] }
  ]
}
```
