---
inclusion: always
---

# Kiro feature usage playbook (what judges score under "Technological Implementation")

The Devpost form requires a write-up on how Kiro was used. Judges look for breadth across Kiro features, a thoughtful AI-development strategy, experimentation, and honest comparison. Plan usage deliberately and keep evidence in the repo. Details on every feature: `.kiro/reference/kiro-docs-digest.md`.

## Coverage checklist (aim to genuinely use every row that fits the project)
| Feature | Evidence to leave in the repo | Question the write-up must answer |
|---|---|---|
| Surfaces: IDE, CLI, Web, Crew | Notes in build log of which surface did what | How did they differ, if you tried more than one? |
| Custom agents / subagents | `.kiro/agents/*.md` | Which agents, in which Kiro app, how did they change the build? |
| Hooks | `.kiro/hooks/*.json` | Which workflows did hooks automate and how did that help? |
| Spec-driven development | `.kiro/specs/<feature>/{requirements,design,tasks}.md` | How was the spec structured, how did it beat vibe coding? |
| Steering | `.kiro/steering/*.md` | Which steering strategy made the biggest difference? |
| MCP | `.kiro/settings/mcp.json` | What did MCP enable that was hard or impossible otherwise? |
| Property-based testing | PBT tests tied to spec properties | Did PBT catch bugs unit tests missed? On which requirements? |
| Powers | installed powers, noted in build log | Which powers brought best practices or third-party tooling? |

## Strategy notes
- Use **spec-driven** development for the core features (several small specs, not one giant one). Use Requirements-First unless a stack/NFR is fixed. Run **Analyze Requirements** on complex specs. Use a Bugfix spec at least once for a real bug (shows "unchanged behavior" preservation).
- Enable **PBT** for logic-heavy requirements (scoring, economy, parsing, state machines, validators). Keep a real counter-example story if one occurs.
- Write **hooks that earn their keep**: for example lint or test on save, doc sync when a spec changes, a guard that blocks writing secrets or touching `.gitignore` in a way that would hide `.kiro`.
- Use **steering** for product vision, tech stack, structure, UI/theme rules, and testing conventions. Use `fileMatch` steering for domain files and `manual` for rare procedures. Whether custom agents inherit workspace steering without a `resources` entry is unconfirmed (docs conflict, item X1 in `kiro-knowledge/facts-to-recheck.md`), so add `"resources": ["file://.kiro/steering/**/*.md"]` to be safe and test it with a marker word.
- Use **MCP / Powers** where they truly help: docs lookup (Context7 power), browser verification (Chrome DevTools or Playwright MCP), research (Exa power), backend (Supabase power), deploy (Netlify power), design (Figma power), assets (image tools). Installed in this environment: see the tool catalogue of the session.
- Consider **Kiro Crew** if the project can be a Crew app (separate public GitHub repo, built in the window) to also target the **Best Kiro Crew App** bonus.
- Keep **experimentation visible**: what was tried, what failed, what changed. Judges reward curiosity.

## Write-up skeleton (fill from `.kiro/reference/build-log.md`)
1. One-paragraph summary: what was built, in which category.
2. Surfaces used and why (IDE vs CLI vs Web vs Crew).
3. Specs: structure, example requirement (EARS), what the design added, task execution, versus vibe coding.
4. Steering: files, strategy, the single change that helped most.
5. Hooks: each hook, trigger, benefit.
6. Custom agents and subagents.
7. MCP and Powers: what each enabled.
8. PBT: properties, what it caught.
9. Lessons, surprises, what Kiro did that you did not expect.
