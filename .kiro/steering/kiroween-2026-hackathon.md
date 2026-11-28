---
inclusion: always
---

# Kiroween 2026 hackathon: what this workspace is for

This workspace is an entry for **Kiroween 2026** (https://kiroween.devpost.com/), Kiro's Halloween hackathon, administered by Devpost and sponsored by AWS. Everything built here must serve a winning submission. Raw captures of the official pages are in `.kiro/reference/kiroween-2026/` (rules, resources, FAQ, updates, judge advice). The live pages win if they disagree. Today's date when this was written: 2026-11-27.

## Hard facts
- **Submission deadline: Fri Dec 4, 2026, 2:00 PM PT (5:00 PM ET).** No extensions, no edits after. Save drafts early.
- Kiro credit requests close **Tue Dec 1, 12:00 PM PT**. Grant is 4,000 credits, one time, ID-verified. Codes must be redeemed by Dec 4. Redeemed credits expire Dec 31, 2026.
- Submission period: Oct 30 to Dec 4, 2026. Only projects **created in this window** qualify. Pre-existing code must be disclosed. Standard frameworks, libraries and starter templates are fine.
- Judging Dec 16, 2026 to Jan 29, 2027. Winners around Feb 3, 2027.
- Team up to 3. One Representative submits. Adults only. Excluded: Argentina, Belarus, Brazil, Cuba, Iran, Italy, North Korea, Philippines, Russia, Syria, UAE, Quebec, Crimea, DNR, LNR. Australia and Indonesia were added later.
- One category per project. A project can win one Overall OR one Category prize, plus any number of Bonus prizes.

## Categories (pick exactly one)
1. **Resurrection**: revive dead or obsolete technology with modern ideas.
2. **Frankenstein**: stitch seemingly incompatible technologies into one unexpectedly powerful app.
3. **Skeleton Crew**: a lean, flexible code template plus **two distinct applications built from it, in two separate folders of the repo**.
4. **Costume Contest**: any app, but a haunting, polished, unforgettable UI whose spooky design serves the function.

## Prizes ($100,000+)
Overall: 1st $30,000, 2nd $20,000, 3rd $10,000. Category winners $5,000 each. Bonus: Best Startup $10,000; Ghost of Kiroween Past $2,000 (registered for 2025); Best Kiro Crew App $1,000; Best Student Project per category $1,500 + 1-year Pro Max; Best Demo $1,000; Bonus Blog Prize (100 winners, 2,000 credits); Social Blitz (5 winners, 3-month Pro+).

## Judging: five equal criteria, 10 points each
Stage 1 is pass/fail (fits theme, genuinely uses Kiro). Stage 2 scores:
1. **Potential Impact**: real problem, real audience, useful, intuitive, accessible.
2. **Technological Implementation**: how thoroughly and skillfully Kiro is used, thoughtful AI development strategy, variety of Kiro tools used impactfully, experimentation.
3. **Design**: complete, coherent, polished product, not a proof of concept.
4. **Innovation/Idea**: novel, unusual technologies or datasets combined in a unique way.
5. **Presentation**: demo video shows end-to-end working, clear pitch (problem, who, why), memorable.
Ties are re-scored from scratch. "Insufficient use of Kiro" disqualifies.

## Non-negotiable submission requirements
- Public **GitHub** repo (not GitLab/Bitbucket) with all source, assets and run instructions, and a detectable **open-source LICENSE** shown in the repo About box.
- **`/.kiro` at the repo root, committed.** Never put `.kiro` (or subfolders) in `.gitignore`. Disqualification risk.
- A working app URL (judges get free access until judging ends; add test credentials in the private Devpost field if needed).
- Text description of features and functionality, Kiro features named explicitly, Kiro in "Built With".
- Demo video under 3 minutes, public on YouTube, shows the project working on its target device, no copyrighted music or third-party trademarks.
- A **write-up of how Kiro was used** (see `kiro-writeup-playbook.md`).
- Everything in English (or with translation). No secrets in the repo.

## Working rules that follow from this
1. **Make Kiro usage visible and deep.** Maintain real artifacts in `.kiro/`: multiple specs (`.kiro/specs/<feature>/` with requirements, design, tasks), steering files, hooks, custom agents, MCP config, and powers actually used. Do not fabricate usage. Judges read the repo.
2. **Log as we build.** Append notable Kiro moments (a spec that saved time, a hook that caught something, a PBT counter-example, an MCP/power that unlocked something, a surprise) to `.kiro/reference/build-log.md` while they happen. The write-up and video draw from it.
3. **Build in a repo with a clean git history** started on or after Oct 30, 2026. Commit often. Never commit keys; use `.env` listed in `.gitignore` (but never `.kiro`).
4. **Scope for a playable, polished, demo-able slice before Dec 4.** A complete small product beats an ambitious broken one. Reserve the last day for video, write-up, README, license and submission.
5. **UI must pass the "scare me, then make it easy" test** (Kiro UX judge). Spooky theme with clear affordances and a little mischief (guiding ghost, funny error text).
6. **Credit budgeting.** Use Auto or cheaper models for routine edits, stronger models for design and hard bugs. See `.kiro/reference/kiro-docs-digest.md` section 8.
7. When unsure about a Kiro feature, read the doc page (`https://kiro.dev/docs/<page>.md`, index at `https://kiro.dev/llms.txt`) instead of guessing.

## Project status
Category: **Skeleton Crew** (see `skeleton-crew-strategy.md`). Approved 2026-11-27: **Kiro Lab**, a skeleton for "learn Kiro by doing" lesson packs, with two apps, **Academy** (linear course for first-time users) and **Casebook** (broken-setup diagnosis cases). Guide ghost "Pip". Stack: Node 18+ CLI (`lab`), Markdown + JSON packs, no server. License MIT. Source of truth: spec `.kiro/specs/kiro-learning-skeleton/` (requirements, design, tasks). Repo URL, deployed URL and bonus prizes: not set yet.
