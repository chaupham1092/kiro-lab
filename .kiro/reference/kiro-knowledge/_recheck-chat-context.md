# Recheck list: chat-context agent (files 03 and 04)

Date: 2026-11-27. Each item is tagged [UNCERTAIN] in the topic files (14 tags in 03, 16 in 04, 30 total; items that share one root cause are grouped below).
Per-item action: re-read the named page or test in the IDE before the curriculum states it as fact.

## A. Docs conflicts or vague statements
1. Export format of an IDE chat: ide/chat.md says Markdown (.md), ide/chat/chat-export.md and whats-new-v1.md say a zip with session.json and messages.jsonl. Right-click the tab and test. (03, section 3)
2. CLI `Ctrl+S`: queue-steering.md says it toggles steer/queue; reference/slash-commands.md says it fuzzy-searches commands and context files. (03, section 3)
3. Manual compaction in the IDE: compaction.md says none; whats-new-v1/compaction.md says `/compact` works in chat input; ide/chat/slash-commands.md says `/compact` is not in the IDE menu. Type `/compact` in the IDE chat to settle. (04, section 2.3)
4. Compaction creates a new session (cli/chat/context.md) or continues in the same session (compaction.md). (04, section 2.3)
5. IDE 1.x automatic compaction threshold is not stated (IDE 0.x said 80%; CLI V3 default is 80). (04, section 2.2)
6. What "80%" counts on two-tier context models. (04, section 2.3)
7. Whether compaction itself costs credits: not stated anywhere. (04, section 2.4)
8. Default permission mode on a fresh IDE install: privacy-and-security.md calls Autopilot the default; autopilot.md recommends Supervised for new users and gives no default. Check Settings > Agent > Agent Autonomy on a clean profile. (03, section 4.1)
9. IDE workspace trust prompt wording and flow: only the CLI flow is documented in permissions.md. (03, section 4.2)
10. `/checkpoint` in CLI V3: checkpoints.md labels it "Experimental (v2)"; reference/settings.md says `chat.enableCheckpoint` is "classic only". (03, section 6.2)
11. Crew availability of permission modes, checkpoints and fork: Crew pages were out of scope. (03, section 1.3)
12. "Smart intent detection" is described as automatic with no guarantee. (03, section 1)
13. Order of use between trial credits and add-on credits is not stated. (04, section 4.4)
14. Meaning of "keep the $20 discount" for pre-Nov-1 upgraders (pricing FAQ). (04, section 4.3)
15. How hackathon grant credits are ordered against plan, trial and add-on credits. Also the grant itself is only in the workspace rules file; re-check on Devpost. (04, section 4.7)
16. Context-provider details: open-file inclusion depth, `#codebase` and `#docs` semantics, any per-provider limits are undocumented. (04, section 1.2 and 1.6)
17. Free-plan listing of Auto: models.md table ticks Free for Auto; the pricing page summary names only open-weight models and Sonnet 4.5. (04, section 3.2)
18. IDE settings key for default effort; none found. (04, section 3.4)
19. Location and wording of the IDE context usage meter: docs say it exists in all surfaces but not where. (04, exercise 4.4)

## B. Not executed by me (documented, not verified)
20. Exercises 3.2, 3.4, 3.5 (UI marker location), 3.6, 4.1, 4.2, 4.5, 4.7, 4.8: written from docs; the CLI is not installed on this machine and I made no UI interaction in the IDE.
21. Shallow digest phrase "Vibe chat can be promoted: say 'Generate spec'": no page I read contains this; vibe-to-spec path is the "Build with spec" button or switching agents.
22. kirodotdev GitHub repos and kiro.dev blog were not read for these topics.

## C. Places the shallow digest (`kiro-docs-digest.md`) was wrong or incomplete
- Section 2 "Vibe chat can be promoted": the Vibe/Spec picker was removed in IDE 1.0; sessions start in the Default agent and workflows are chosen as built-in agents (Spec, Plan, Bug Fix, Quick Spec). (File 03, section 2)
- Section 8 model list presents Fable 6x as available; Fable 5.1/5.2 and GPT 6.2 Astra are Enterprise-only. (File 04, section 3.2)
- Section 8 plan list omits prices ($0/$20/$40/$100/$200 per month), add-on rate ($0.04/credit, $5 to $100 packs, 5 packs max, 12-month expiry), first-upgrade free month and 500 trial credits (from Nov 1, 2026), second-level proration, 80% usage notification, and team credit pooling ($20 per seat, 500 credits per seat). (File 04, section 4)
- Section 8 "Checkpoints and rewind undo agent changes": CLI `/rewind` forks the conversation and does not undo files; IDE has three distinct tools: Revert (last turn), Restore checkpoint (files plus context), Fork conversation (IDE 1.4.215+, files untouched). (File 03, section 6)
- Section 8 "Compaction summarizes old history automatically": omitted manual `/compact` (CLI), thresholds, and the doc conflicts above. (File 04, section 2)
- Section 8 omitted permission modes: Supervised, Accept file changes (formerly Autopilot), Approve for me (IDE 1.4.154, Nov 10, 2026), their relation to `permissions.yaml`, and the fact that workspace permission rules live outside the repo at `~/.kiro/workspace-roots/<hash>/permissions.yaml`. (File 03, section 4)
- Section 8 reasoning effort: omitted the five levels (`low`, `medium`, `high`, `xhigh`, `max`; GPT-5.6 also `none`), per-surface mechanics and precedence. (File 04, section 3.4)
- Digest Section 1 turn-loop line matches how-kiro-works.md; no correction needed there.
