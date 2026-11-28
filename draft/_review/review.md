# Independent review: Kiro Lab spec and sample lesson

Verdict: APPROVED. No blockers.

## Evidence
- Spec: `requirements.md` has 15 requirements and 15 Acceptance Criteria blocks. `design.md` and `tasks.md` exist and agree. `design.md` covers the seam, two apps, interactivity route and fallback, verified-vs-assumed checking, L0 to L13 curriculum, lesson template, persistence model, judged-feature table, risks, six-day plan and the under-3:00 demo outline. It records MIT and a `git check-ignore` test for `.kiro`.
- Sample lesson: sections run Why, Idea, Worked example, Your turn, Check, Clean up. Teaching comes before checks and questions. It has guided practice, a checker and undo steps. No AI-provenance text is visible.
- UNCERTAIN items (X1, X2, X13, agents-perms-9) appear as caveats, not facts.
- `TEST-RESULTS.md`: 34 of 34 pass, plus about 14 failing-checker cases. I did not re-run it.
- Lesson commands read `~/.kiro` only through `snap`, `peek` and `diff`. `restore` removes one path only with `--apply --only`.
- `draft/REVIEW.md` is 34 lines and has all required sections. The earlier length finding is resolved.
- No steering or knowledge-base file was modified after the spec work began (steering last changed 3:13 PM, spec started 4:57 PM). No `kiro-lab*` folders remain in `%TEMP%`.

## Non-blocking
- Corrections listed in `REVIEW.md` (Node 22 `node --test test/`, s11 skip rule, `restore --only`, `gw-trust` verifiedBy) are not yet applied to the design, tasks and requirement 6.
- The design names `fast-check`. The sample uses seeded loops.
- Steering corrections are listed but need user approval.
- Kiro-side behavior (trust prompt, markers, hooks, tutor agent) is not run.
- The "1.5.49 shipped code" citation cannot be checked by learners.
