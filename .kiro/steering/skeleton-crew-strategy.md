---
inclusion: always
---

# Category chosen: SKELETON CREW

Official definition: "Build a skeleton code template lean enough to be clear but flexible enough to support various use cases. Show us its versatility with two distinct applications from your foundation." Repo rule: **"Your repo must contain 2 separate repo folders for the 2 separate applications."**

## Repo layout to use (the rule is slightly ambiguous, so this layout satisfies every reading)
```
/                      LICENSE, README.md, .gitignore (NEVER lists .kiro), .env.example
.kiro/                 specs, steering, hooks, agents, settings (committed)
skeleton/              the reusable template: lean core, docs, generator or config-driven extension points
apps/academy/          application 1 "Haunted Academy", own README, runs on its own, built from the skeleton
apps/casebook/         application 2 "The Exorcist's Casebook", own README, runs on its own, built from the skeleton
```
Decided 2026-11-27 (user said not to ask the organizers): keep the two apps under `apps/`. Two separate folders satisfies the rule as written, and the 2025 grand prize winner (InteractionKit) kept its two apps under one `my_apps/` folder. The README and Devpost description must name both app folders in their first lines. Each app should be separately runnable and have its own live URL, and the submission lists both.

## What the 2025 Skeleton Crew entries and grand prize show
- **Confirmed 2025 "Best Skeleton Crew" winner: Impulse Kit** (https://devpost.com/software/impulse-kit, also won "Bonus: Most Creative"): one skeleton spec for a Go/No-Go training loop (timing, scoring, state machine, reaction logic) and three games as small override layers (new images, rules, classification). Plain HTML/CSS/JS. Lesson: a tiny, clearly specified core plus very thin per-app overrides.
- **Overall 1st Place 2025: Kiro InteractionKit** (its category on the page is not confirmed, but it is a template plus two apps). Details in `.kiro/reference/kiro-knowledge/20-community-projects-usage-patterns.md`. A clean controller-based layer over hard tech (MediaPipe CV), a setup script, two very different apps (a game and a video tool), and the Kiro pieces made part of the kit itself: 3 hooks that auto-wire new gestures, steering docs describing architecture and testing, a Context7 MCP server for live docs, and specs as the way to build new apps. The skeleton was designed so that Kiro builds the next app from it.
- **Agent Skeleton** (only won the Bonus Blog prize, NOT a category winner): configuration-driven, a new agent = one YAML file. Warning: its `KIRO_USAGE.md` presents app-level Python hooks/MCP toolsets as Kiro hooks/MCP, and its real `.kiro` folder has just one spec. Judges read the repo, so show real `.kiro` artifacts instead.
- **Extension Bro** (Chrome extension template): generator CLI (`node generate-bro.js`), design system, two real extensions on top. Author credits steering for both constraining and boosting Kiro, and hooks for preventing repeat small errors.
- **Dashtact**: full-stack dashboard skeleton.
- Pattern: a skeleton wins when the **seam is obvious** (config file, generator, plugin interface), the **two apps differ a lot** (different domain, same bones), and the **Kiro assets ship inside the skeleton** so the next user's Kiro already knows the architecture.

## Design principles for our skeleton
1. **Lean and clear**: small core, one obvious extension point, readable in minutes. Fewer files beats more features.
2. **Flexible**: a new use case is config, a plugin, or a generator run, not core edits.
3. **Proof of versatility**: two apps in different domains and with different UIs, both built from the skeleton with Kiro specs, and the video shows the second one being created quickly (this is the money shot).
4. **Kiro-native skeleton**: ship `.kiro/steering` (architecture, conventions, theme), `.kiro/hooks` (wire-in or validate new modules), a spec template (EARS requirements + design + tasks) and, if useful, a custom agent and MCP config, so that "new app from skeleton" is itself a spec-driven Kiro workflow.
5. **Theme**: spooky but usable (Costume-style polish helps the Design score even in this category). Mischievous ghost guide, funny error messages, clear affordances.
6. **Real problem, real audience**: pick a skeleton that solves a repeated pain for a defined group of builders (judges asked for projects that outlive the hackathon and help a community). Say who it is for in the first sentence of the description.

## Extra deliverables for this category
- `skeleton/README`: how to create a third app in under 10 minutes. Test this on a clean clone.
- Docs of the extension seam with a minimal example.
- A `KIRO_USAGE.md` (as Agent Skeleton did) summarizing how each Kiro feature was used; link it from the README and paste the essentials into the Devpost write-up.
- Property-based tests on the skeleton's core contract (for example config validation, plugin registration, generator output) to show PBT value.
- Demo video outline (under 3:00): 0:00 to 0:15 skeleton and both apps working; 0:15 to 1:00 the seam and Kiro steering/hooks/specs on screen; 1:00 to 2:15 build the second app from a spec live (cut waits); 2:15 to 2:50 impact, who it is for, what is next.

## Dec 4 reality check
Today was 2026-11-27, so there is about one week. Plan: Day 1 concept, specs and skeleton core. Days 2 to 3 app one. Days 3 to 4 app two (built from a spec to prove the skeleton). Day 5 polish, deploy both apps, tests. Day 6 video, write-up, blog and social posts. Day 7 buffer and submit by Dec 3 evening. Credits: request by Dec 1 noon PT if not done.

## Project status
Category: **Skeleton Crew** (chosen 2026-11-27). Design approved 2026-11-27 (all open points as recommended in `.kiro/specs/kiro-learning-skeleton/design.md`): Kiro Lab skeleton, apps Academy and Casebook. Repo URL and deployed URLs: not set yet.
