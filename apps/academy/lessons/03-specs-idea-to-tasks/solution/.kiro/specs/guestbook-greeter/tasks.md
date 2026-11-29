# Implementation Plan: guestbook-greeter

## Overview

A single script that greets a visitor by name.

## Tasks

- [x] 1. Create the greeter script
  - Create greet.mjs that reads the first argument
  - _Requirements: 1.1, 1.2_

- [ ] 2. Handle a missing name
  - [ ] 2.1 Print a usage line and exit with code 1
    - _Requirements: 1.3_
  - [ ]* 2.2 Write a test for the missing-name case
    - _Requirements: 1.3_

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
