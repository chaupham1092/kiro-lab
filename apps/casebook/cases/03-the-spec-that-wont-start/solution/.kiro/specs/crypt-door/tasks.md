# Implementation Plan: Crypt Door

## Overview

A small door that greets each visitor of the crypt by name. The plan below has three steps.

## Tasks

- [ ] 1. Write the greeting list
  - Create a file greetings.md with one greeting per line
  - _Requirements: 1.1_

- [ ] 2. Build the door lookup
  - [ ] 2.1 Add the lookup function
    - Return the greeting for a visitor name
    - Fall back to "Hello, stranger" for an empty name
    - _Requirements: 1.1, 1.2_

  - [ ] 2.2 Add tests for the lookup
    - Cover a known name, an unknown name and an empty name
    - _Requirements: 1.2_

- [ ] 3. Checkpoint
  - Make sure every test passes, and ask questions if anything is unclear

## Notes

- Tasks marked with an asterisk are optional.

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
