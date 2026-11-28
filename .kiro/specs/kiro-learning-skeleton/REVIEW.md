# Review sheet: Kiro Lab, Day 1 (engine slice and sample lesson `02-steering-house-rules`)

Built on branch `build/engine`. Nothing under `~/.kiro` was touched, nothing was pushed, and the repository is still private.

## Run it (two commands, no Kiro needed)

```
cd apps/academy
npm run lab -- test-pack      # start, fail the starter, apply the solution, pass, clean, fake Kiro home unchanged
```

Whole test suite from the repository root: `npm test`. The step-by-step mechanism demo and the real 25-minute exercise are in `apps/academy/README.md`.

## What was built

| Area | Location |
|---|---|
| Engine (Node ESM, zero dependencies) | `skeleton/bin/lab.mjs`, `skeleton/src/{fsguard,frontmatter,kirohome,snapshot,schema,checks,render,lint,pack,ui,testpack,cli}.mjs` |
| Workspace template (tutor agent, guard hook config) | `skeleton/template/workspace-base/.kiro/{agents/tutor.md,hooks/lab-guard.json}` |
| Guard hook, one source | `skeleton/hooks/guard-global-kiro.mjs`, copied into each lab workspace by `lab start` as `.kiro/hooks/lab-guard.mjs` |
| Academy app and sample lesson | `apps/academy/{pack.json,package.json,README.md,lessons/02-steering-house-rules/}` |
| Tests | `skeleton/test/*.test.mjs` and `helpers.mjs` |
| Repo files | `package.json`, `.gitattributes`, `LICENSE` (MIT) |

Spec corrections C1 to C6 were applied first (own commit): glob test script for Node 22, no `fast-check`, s11 skips only without a snapshot, `restore --apply --only <path>`, `gw-trust` needs a snapshot, repository rule in tasks.md.

## Results

- `npm test`: 40 tests, 40 pass, 0 fail. The output names Property 1 to Property 10. Property tests are seeded loops (small LCG, seed and case index added to a failing message), no dependency.
- In `apps/academy`: `npm run lab -- lint` exit 0, `npm run lab -- test-pack` exit 0.
- End-to-end run against a fake `KIRO_HOME` (start, check fails with exit 1, solution overlay, check passes with exit 0, clean, `check --clean` exit 0): passed. The temp folder was deleted.
- `git check-ignore -v .kiro` prints nothing.

## Hook smoke test (task 3.3)

Kiro IDE 1.5.49, Windows, session shell PowerShell 5.1, 2026-11-27. A temporary workspace hook (v1 format, trigger `PostFileSave`, matcher on one file name, a `node -e` command appending to a marker file in the temp folder) fired about six seconds after the agent's file-write tool created a matching file. The hook and trigger file were deleted afterwards. Recorded in `build-log.md` and `facts-to-recheck.md` as [VERIFIED-run] for that scope only.

Not tested: saves typed by a person in the editor, edits of existing files, the other trigger names, which shell runs hook commands on Windows, and `PreToolUse` blocking with exit 2. The lab guard hook therefore stays labelled unconfirmed; no check depends on it.

## Decisions for the owner

1. Workspace location (R3): the lab workspace stays at `apps/academy/.lab/workspace`. Whether a parent `.kiro` leaks into a nested workspace is undocumented. Recommend keep; move to the temp folder if the real exercise shows leakage.
2. Repository name and live URL: not set. Remote `origin` is private.
3. Sandbox verdict: the sandbox command is Day 2 work. Its behaviour (PM1 to PM6) stays unverified until run.
4. Run the real exercise (README, "Do the real lesson in Kiro") once in your own Kiro? It is the only way to verify the Kiro-side claims. It writes a trust record and chat history under `~/.kiro`. Recommend yes, with `lab snap` before and `lab diff` after.
5. `lab snap` stays optional (less friction). Without a snapshot, s11 skips and the `gw-trust` ledger entry is undone by hand, and `check --clean` says so.

## Verified versus assumed

Verified by running (fake Kiro home, temp folders): checker pass and about 14 failing variants, `clean`, snapshot, diff and one-path restore, lint, hook JSON and agent schema, guard exit codes (real home, `~/.kiro`, `%USERPROFILE%`, `$HOME/.kiro`, project paths, sandbox `KIRO_HOME`, empty and invalid input), `test-pack`, the `PostFileSave` smoke test above.

Not verified (needs Kiro, the CLI or a real `~/.kiro`): trust prompt, whether steering is loaded, the markers in model replies, the `/` list, `tutor.md` acceptance by Kiro, parent `.kiro` leakage, CLI steps, macOS and Linux, Node 18 and 20.

## UNCERTAIN items the lesson relies on

Shown in the lesson as caveats, never as fact: X2, X13 and agents-perms-9 (listed under `uncertainDeps` in `lesson.json`). The tutor agent text says it is not settled whether a custom agent receives steering files (X1).

## Findings for later

- Steering files `kiroween-2026-hackathon.md` and `skeleton-crew-strategy.md` still carry stale "not yet chosen" or `app-one`/`app-two` wording in places; `kiro-writeup-playbook.md` states X1 as fact. All four are `inclusion: always`. They were left unedited by rule.
- Knowledge-base issues 1 to 7 are in `design.md` under "Knowledge-base Issues Found". Three more found while building: file 11 has no layout for `workspace-roots/<hash>/`; file 10's Markdown agent example omits `welcomeMessage`; file 06 says a leading blank line or BOM "can break" front matter, which the docs do not confirm.
- Node 22 rejects `node --test <directory>`. The test script uses a glob.
