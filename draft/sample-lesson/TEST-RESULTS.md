# TEST-RESULTS: sample lesson `02-steering-house-rules`

Run date: 2026-11-27. Machine: Windows, Windows PowerShell 5.1, Node.js 22.15.0. Nothing here needed a network, an install, or a Kiro window.

## How the tests were run

1. The sample was copied to a scratch folder `%TEMP%\kiro-lab-design-sample\draft\sample-lesson`, next to three read-only copies of the knowledge-base files it cites (`06-steering.md`, `11-permissions-sandbox-kiroignore.md`, `21-config-scopes-and-precedence.md`) so the lint could resolve `pack.json`'s relative `knowledgeBase` path.
2. A **fake Kiro home** was created at `%TEMP%\kiro-lab-design-sample\kiro-home` and every command ran with `KIRO_HOME` pointing at it. The real `~/.kiro` was never read, listed, or written, and nothing under `~/.kiro` was edited.
3. The commands in section 2 ran there, then `node --test test/lab.test.mjs` ran there (section 1).
4. The scratch folder and the fake home were deleted afterwards (the final check is at the end of this file).

The tests also run from the delivered folder: `node --test test/lab.test.mjs`. They build their own scratch copies under the OS temp folder and delete them, so they leave no `.lab` folder in the delivered pack. Last run in the delivered folder: 34 of 34 passed.

## 1. Automated tests: 34 of 34 passed (`# tests 34, # pass 34, # fail 0`)

```text
ok 1 - front matter: byte-zero rule, BOM, CRLF, quotes, arrays, empty block
ok 2 - front matter: round trip and prefix property (400 random cases)
ok 3 - resolveInside rejects escapes, absolute paths, drive letters, UNC, NUL, links
ok 4 - resolveInside property: any random path either throws or stays inside (1500 cases)
ok 5 - KIRO_HOME acceptance rule
ok 6 - starter workspace: required checks fail, s10 passes, s11 skips (design table)
ok 7 - solution overlay: s1 to s10 pass, s11 skips, progress recorded, counts split
ok 8 - failing cases: front matter not at byte 0 (blank line, BOM, spaces) fails s2 and names the cause
ok 9 - failing cases: wrong inclusion, missing marker, missing file, no front matter
ok 10 - failing cases: evidence missing or wrong; s9 is advice only
ok 11 - failing case: a global steering file mentioning CRYPT- fails s10 (by name and by content), prints names only
ok 12 - s10 passes when Kiro home folder does not exist
ok 13 - check path traversal and oversize files fail safely
ok 14 - property: runChecks is deterministic and leaves workspace and fake home unchanged (60 random workspaces)
ok 15 - clean: removes only the workspace, keeps progress, is idempotent, and the fake Kiro home is unchanged
ok 16 - safeRemove refuses: no marker, outside allowed root, root itself, symbolic link
ok 17 - start: refuses a second start, a planned unit and an unknown unit; --reset restarts
ok 18 - workspace contents: lesson, marker, banner first, checklist after Your turn, tutor and guard shipped
ok 19 - snapshot/diff/restore: reports added/changed/removed, restore undoes one added path, state paths ignored
ok 20 - CLI end to end (scratch copy): snap, start, check fails, solve, check passes, trust residue seen by diff and undone by restore, clean, check --clean
ok 21 - CLI: usage and environment errors have exit codes 2 and 3 and say what, why, next
ok 22 - property: read-only commands leave the fake Kiro home hash-identical
ok 23 - peek prints names and counts only, never contents
ok 24 - test-pack proves start, solve and undo against a fake home
ok 25 - lint accepts the sample lesson with no errors and no overlap warning
ok 26 - lint rejects format violations
ok 27 - lint rejects provenance text in the lesson and warns on 25-word copies from the knowledge base
ok 28 - property: provenance lint is case-insensitive and position-independent (300 cases)
ok 29 - no learner-visible or tool output file contains provenance text (whole pack)
ok 30 - sections() ignores ## inside fenced blocks
ok 31 - lab-guard.json follows the verified hook schema (version v1, trigger in documented list, command action)
ok 32 - tutor agent: Markdown with front matter at byte 0, read-only tools, documented fields only
ok 33 - steering files shipped in solution/ pass the lesson front-matter rules and use LF only
ok 34 - lab-guard.mjs: blocks a tool input naming the real Kiro home, allows others and bad input
```

### Checker: failing and passing cases (tests 6 to 13)

| Case | Workspace state | Result |
|---|---|---|
| Starter (nothing done) | as `lab start` builds it | s1 to s9 FAIL, s10 PASS, s11 SKIP (matches the design table); exit 1; no progress file written |
| Solution | `solution/` laid over the workspace | s1 to s10 PASS, s11 SKIP; 7 of 7 verified, 3 of 3 attested; exit 0; progress file written |
| Blank line before `---` | solution plus a leading newline | s2 FAIL, message "something sits before the first ---" |
| Byte-order mark before `---` | solution plus U+FEFF | s2 FAIL, message names the byte-order mark |
| Spaces before `---` | solution plus two spaces | s2 FAIL |
| Wrong mode | `crypt-manual.md` with `inclusion: always` | s5 FAIL, message `inclusion is "always"` |
| No marker in file | `crypt-always.md` without CRYPT-ALWAYS | s3 FAIL |
| File missing | `crypt-manual.md` deleted | s4, s5, s6 FAIL |
| No front matter | plain text file | s2 FAIL |
| Evidence missing | `manual-reply.txt` deleted | s8 FAIL, overall exit 1 |
| Plain reply has both markers | `always-reply.txt` with CRYPT-MANUAL | s9 FAIL, overall still PASS (advice only) |
| Global file with CRYPT- in content | fake home `steering/g.md` | s10 FAIL; output names the file and counts, never prints its text |
| Global file with CRYPT- in name | fake home `steering/CRYPT-note.md` | s10 FAIL |
| Kiro home folder absent | `KIRO_HOME` points to a missing folder | s10 PASS ("folder not found") |
| Path `../outside.txt` in a check | | FAIL "path not allowed" |
| File over 1 MB | | FAIL "larger than" |

### Undo (tests 15, 16, 20, 24)

- `lab clean` removes only `.lab/workspace`; `progress.json` and a sibling file in `.lab/` stay; a second `lab clean` prints "already clean"; the fake Kiro home hashes the same before and after.
- `safeRemove` refuses a folder with no marker, a folder outside the allowed root, the root itself, and a link.
- `lab restore` is a dry run by default; `--apply` needs `--only <path>`; it refuses a path that is not in the diff (exit 4) and `..` (exit 4); after the one allowed delete the fake home hashes equal to its starting state.
- `lab test-pack` (start, fail the starter, apply the solution, pass, clean, compare fake-home hash) reports `ok 02-steering-house-rules`.

## 2. Command transcript (scratch copy, fake Kiro home)

Scenario: snapshot, start, check with nothing done (fails), apply the solution, check (passes), simulate Kiro writing a trust record into the fake home, diff, dry-run restore, restore one path, clean, check --clean.

```text
> lab doctor
Node 22.15.0: ok
pack: Haunted Academy (sample slice) (academy-sample)
.lab folder writable: %TEMP%\kiro-lab-design-sample\draft\sample-lesson\.lab
Kiro home resolves to: %TEMP%\kiro-lab-design-sample\kiro-home (KIRO_HOME); only names and counts are ever read from it
snapshot taken: no (optional: run lab snap)
Reminder: open ONLY the generated lab workspace folder in Kiro, never the repository root.
(exit 0)

> lab list
00-first-run-and-footprint  planned
01-chat-review-undo  planned
02-steering-house-rules  built
03-specs-idea-to-tasks  planned
04-hooks-react-to-events  planned
05-leave-no-trace  planned
(exit 0)

> lab lint
note  02-steering-house-rules: ledger "gw-chat" is manual: the unit must say only the learner can undo it
ok    02-steering-house-rules
(exit 0)

> lab snap
snapshot 20261128T015410940Z: 2 config and trust file(s) hashed (hashes only, no contents saved)
(exit 0)

> lab start 02-steering-house-rules
Pip: Welcome to the crypt. Your lab workspace is ready.
Folder: %TEMP%\kiro-lab-design-sample\draft\sample-lesson\.lab\workspace
Next: open this folder in Kiro IDE (File, Open Folder).
If Kiro asks whether you trust the folder, choose trust: it is a throwaway folder inside this project.
Then read LESSON.md in that folder.
(exit 0)

> lab check
FAIL s1  [verified] A steering file named crypt-always.md exists in .kiro/steering
       found: file not found
       hint: Create it inside the lab workspace folder, not in your home folder.
FAIL s2  [verified] crypt-always.md starts with --- on its very first line and says inclusion: always
       found: file not found
       hint: The --- line must be the first thing in the file: no blank line or space before it.
FAIL s3  [verified] crypt-always.md contains the marker CRYPT-ALWAYS
       found: file not found
       hint: Copy the rule sentence from the worked example exactly.
FAIL s4  [verified] A steering file named crypt-manual.md exists in .kiro/steering
       found: file not found
       hint: Create it next to crypt-always.md.
FAIL s5  [verified] crypt-manual.md starts with --- on its very first line and says inclusion: manual
       found: file not found
       hint: Same rule as before: --- must be the first line. The word after inclusion: is manual.
FAIL s6  [verified] crypt-manual.md contains the marker CRYPT-MANUAL
       found: file not found
       hint: Copy the rule sentence from the worked example exactly.
FAIL s7  [attested] evidence/always-reply.txt holds a reply that ends with CRYPT-ALWAYS (evidence you pasted)
       found: file not found
       hint: Paste Kiro's whole reply to the plain question into that file. If the marker is missing, ask the question once more.
FAIL s8  [attested] evidence/manual-reply.txt holds a reply to the #crypt-manual question that contains CRYPT-MANUAL (evidence you pasted)
       found: file not found
       hint: Paste Kiro's reply to the question that starts with #crypt-manual. If the marker is missing, ask once more.
FAIL s9  [attested, advice] The plain reply does not contain CRYPT-MANUAL (the manual rule stayed asleep)
       found: file not found
       hint: If the plain reply has CRYPT-MANUAL, you may have typed #crypt-manual in that question. This one is advice only.
PASS s10 [verified] Your global Kiro steering folder has no file about CRYPT- (the lesson stayed project-only)
PASS s11 [verified, advice] No config or trust files changed in your Kiro home since your snapshot (skipped if you took none)
2 of 8 verified checks passed (the Lab saw them).
0 of 3 attested checks passed (evidence you supplied; the Lab cannot prove where it came from).
Pip: Not yet. Read the hints above, fix one thing, and run lab check again.
(exit 1)

-- learner does the exercise: solution files copied into the workspace --
> lab check
PASS s1  [verified] A steering file named crypt-always.md exists in .kiro/steering
PASS s2  [verified] crypt-always.md starts with --- on its very first line and says inclusion: always
PASS s3  [verified] crypt-always.md contains the marker CRYPT-ALWAYS
PASS s4  [verified] A steering file named crypt-manual.md exists in .kiro/steering
PASS s5  [verified] crypt-manual.md starts with --- on its very first line and says inclusion: manual
PASS s6  [verified] crypt-manual.md contains the marker CRYPT-MANUAL
PASS s7  [attested] evidence/always-reply.txt holds a reply that ends with CRYPT-ALWAYS (evidence you pasted)
PASS s8  [attested] evidence/manual-reply.txt holds a reply to the #crypt-manual question that contains CRYPT-MANUAL (evidence you pasted)
PASS s9  [attested, advice] The plain reply does not contain CRYPT-MANUAL (the manual rule stayed asleep)
PASS s10 [verified] Your global Kiro steering folder has no file about CRYPT- (the lesson stayed project-only)
PASS s11 [verified, advice] No config or trust files changed in your Kiro home since your snapshot (skipped if you took none)
8 of 8 verified checks passed (the Lab saw them).
3 of 3 attested checks passed (evidence you supplied; the Lab cannot prove where it came from).
Pip: Every required check passed. Well done.
Next: run lab clean, then lab check --clean.
(exit 0)

-- simulate Kiro writing a trust record into the FAKE Kiro home --
> lab diff
added: 1
  workspace-roots/h1/permissions.yaml
changed: 0
removed: 0
(exit 0)

> lab restore
would delete: workspace-roots/h1/permissions.yaml (added since the snapshot)
Dry run. To delete one path: lab restore --apply --only <path>
(exit 0)

> lab restore --apply --only workspace-roots/h1/permissions.yaml
deleted: workspace-roots/h1/permissions.yaml
(exit 0)

> lab diff
added: 0
changed: 0
removed: 0
(exit 0)

> lab clean
Pip: Workspace removed. Nothing is left in the crypt.
Next: run lab check --clean to confirm nothing was left behind.
(exit 0)

> lab check --clean
ok   the lab workspace is gone
ok   your progress mark is kept
ok   Workspace trust record: no leftovers found
ok   Chat history: only you can undo this. remove the conversation from Kiro's chat history yourself
(exit 0)

> lab list
00-first-run-and-footprint  planned
01-chat-review-undo  planned
02-steering-house-rules  built  passed 2026-11-28T01:54:11.292Z
03-specs-idea-to-tasks  planned
04-hooks-react-to-events  planned
05-leave-no-trace  planned
(exit 0)

> lab peek steering
Kiro home: %TEMP%\kiro-lab-design-sample\kiro-home (read only; names and counts, never contents)
steering/: 1 file(s)
  unrelated.md
(exit 0)

> lab test-pack
ok   02-steering-house-rules
(exit 0)

> node --test test/lab.test.mjs (summary lines)
# tests 34
# pass 34
# fail 0
# duration_ms 9125.6244
```

Reading the transcript:
- The first `lab check` fails with a per-check "found" line and a hint, exits 1, and prints the two counts separately. Because a snapshot exists, s11 runs and passes (2 of 8 verified).
- The second `lab check` passes: 8 of 8 verified, 3 of 3 attested. The output labels attested checks as "evidence you supplied".
- The simulated trust record at `workspace-roots/h1/permissions.yaml` was found by `lab diff`, listed by the dry run, and removed by one explicit `restore --apply --only`.
- `lab check --clean` reports the manual ledger entry (chat history) in plain words.
- `npm run lab -- list` also worked from the scratch folder (the `--` passes the arguments through).

## 3. What could NOT be tested here

These need a trusted Kiro workspace, the Kiro app or the CLI, or a real account. They are labelled in the lesson text, and the lesson does not claim them as checked.

| Not tested | Why | What the lesson does about it |
|---|---|---|
| Opening the lab workspace in Kiro IDE, and the trust prompt | Needs a running Kiro window and would write a real trust record under `~/.kiro` | Describes the prompt by its effect; caveat `(agents-perms-9)` |
| That Kiro loads `crypt-always.md` and ends a reply with CRYPT-ALWAYS | Model behavior; needs Kiro and credits | Attested checks, "ask once more" hints, no claim of proof |
| That `#crypt-manual` or the `/` list includes the manual file | Needs Kiro. The rule "only manual and auto files become slash commands" is read from the IDE 1.5.49 code only | Step 7 is an observation, not a check |
| That a repository `.kiro` above the lab folder does not leak into the exercise (risk R3) | Needs Kiro; undocumented | Unique markers make a leak visible; `lab doctor` reminder |
| That Kiro invokes `lab-guard.json`, and which shell runs the command on Windows | Needs Kiro (open items U5, U8) | Only the script contract (stdin to exit code) and the file schema were tested. No check or lesson step depends on it |
| That Kiro accepts `tutor.md` (including `welcomeMessage` in Markdown front matter) and shows it in the agent picker | Needs Kiro; the field list comes from the docs | Format checked against the knowledge base only; the lesson says to run the marker test in the default agent (X1) |
| Kiro CLI (`kiro-cli`) behavior | Not installed; installing is out of scope | No CLI step in this lesson |
| `lab snap`, `diff`, `restore` against a real `~/.kiro` | Deliberately not done (no edits to `~/.kiro`) | Tested on a fake home only. The real layout of `workspace-roots/<hash>/` file names is not known, so the lesson says "a new path under `workspace-roots/`" |
| macOS and Linux, Node 18 and 20, PowerShell 7, Git Bash | Only Windows with Node 22.15.0 was available | Code uses only Node built-ins (`node:fs`, `node:path`, `node:crypto`) available in Node 18 |
| Free-plan credit use of the lesson | Not measurable without Kiro | Lesson uses two short questions plus one file-creation request |
| `fast-check` property tests | The package is not installed (no installs allowed). Randomized loops with a fixed seed stand in (400, 1500, 60, 300 cases) | Real `fast-check` tests belong to the full engine build |

## 4. Cleanup check

After the run, the scratch folder `%TEMP%\kiro-lab-design-sample` and every `%TEMP%\kiro-lab-test-*` folder created by the tests were deleted. See the last lines of the final report for the verification listing.