# Review sheet: Kiro Lab sample lesson (`02-steering-house-rules`)
Built in `draft/sample-lesson/`. No spec, steering or knowledge-base file edited; nothing installed; `~/.kiro` not touched; no git repo.

## Try it (under 10 minutes, no Kiro needed)
In `draft/sample-lesson` (Node 18+), run the Path A commands in its `README.md` (start, checker fails, add solution, checker passes, clean up). Then read `lessons/02-steering-house-rules/lesson.md`. Real exercise (25 min, needs Kiro IDE): README Path B.

## Decisions (recommendation; rejected and why)
- Order: textbook, practice, then checks; `lab lint` enforces it. Rejected: quiz first (breaks the binding rule).
- Engine: two source files, only the slice the design lists. Rejected: full module split now (more files, no added behavior).
- `restore`: dry run by default; `--apply --only <path>` deletes one added path. Rejected: bulk restore (risk to real Kiro home).
- Path checks also reject any `:` (Windows alternate data streams). Rejected: design list only.
- Attested checks kept, labelled "evidence you supplied". Rejected: presenting replies as proof.
- X1, X2, X13, agents-perms-9 shown as caveats, never as fact. Rejected: teaching them.
- Tutor agent and guard hook ship project-scoped, labelled unconfirmed; no check depends on them. Rejected: dropping them.
- Lesson ends with the list of permanent actions ("Always allow" etc.) and where each is saved. Rejected: deferring to a later lesson.
- Property tests use seeded loops, not `fast-check` (no installs). Rejected: skipping them.

## Open questions (your call)
1. Run Path B once in your own Kiro? Only way to verify Kiro-side claims; writes a trust record and chat history under `~/.kiro` (undo in lesson). Recommend yes, with `lab snap` before and `lab diff` after.
2. Keep lab workspace at `.lab/workspace` in the repo? Parent `.kiro` leakage is undocumented (R3). Recommend keep; move to `%TEMP%` if Path B shows leakage.
3. Make `lab snap` required? Recommend optional (less friction); check s11 is skipped without it.

## Verified vs not
Verified (34/34 tests, scratch run with fake Kiro home, see `TEST-RESULTS.md`): checker pass and about 14 failing variants, `clean`, snapshot/diff/restore, lint, hook JSON and agent schema, guard exit codes.
Not verified (needs Kiro, CLI or real `~/.kiro`): trust prompt, steering loading, markers, `/` list, hook firing, `tutor.md` acceptance, parent leakage, CLI steps, macOS/Linux, Node 18/20.

## Steering corrections (list only)
`kiroween-2026-hackathon.md` and `skeleton-crew-strategy.md` last lines and layout block still say "not yet chosen" / `app-one`, `app-two`; `kiro-writeup-playbook.md` line 25 states X1 as fact; all four are `inclusion: always` (consider `manual` for the first two).

## Knowledge-base errors
Seven listed in design.md "Knowledge-base Issues Found". Mine: (8) file 11 gives no layout for `workspace-roots/<hash>/`; (9) file 10 Markdown agent example omits `welcomeMessage`; (10) file 06 says leading blank line or BOM "can break" front matter, not confirmed by docs.

## Spec corrections to apply (spec not edited)
Node 22 `node --test test/` fails (use a file or glob); s11 skips only without a snapshot; `restore` uses `--only <path>` not a prompt (requirement 6); `gw-trust` `verifiedBy: s11` needs a snapshot.
