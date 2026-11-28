# Kiro knowledge base: index and guide

Consolidated 2026-11-27 (all files researched that day; the consolidation pass covered files 01 to 23, `interactivity-capabilities.md`, `_llms-index.md` and every `_recheck-*.md`).

Purpose: factual reference on how Kiro works, from first install to deep configuration, for the Kiroween 2026 project (Skeleton Crew) that teaches a first-time Kiro user. It contains no curriculum format, skeleton design or app ideas. Those are out of scope.

## Product versions captured (2026-11-27)

| Product | Version seen | How known |
|---|---|---|
| Kiro IDE | 1.5.11 headline (Nov 20, 2026), patches to **1.5.49** (Nov 25) | changelog; local install reports 1.5.49 [VERIFIED] |
| Kiro CLI (V3 harness) | **3.6.0** (Nov 23), patches 3.6.1 and 3.6.2 (Nov 25) | changelog; CLI not installed locally, so CLI behavior is [DOCS] |
| Kiro for VS Code extension | 1.5.0 (Nov 19), needs VS Code 1.145+ | changelog [DOCS] |
| Kiro Crew | stable **0.13.1** (Nov 22), rc 0.14.0-rc.5; local desktop 0.12.2 | GitHub API [VERIFIED] |
| kiro-agent extension (inside IDE) | 1.1.1191 (agent core 0.66.123-hotfix.2) | local package.json [VERIFIED] |
| Agent Plugins spec | v1.0.0 | agent-plugins.org [DOCS] |
| Docs source | kiro.dev Markdown twins (`https://kiro.dev/docs/<page>.md`) and `llms.txt` | fetched 2026-11-27 |

Everything moves fast (IDE had 49 patches in the 1.5 line within a week). Treat version-specific statements as dated.

## How to trust it (labels)

- **[DOCS]**: stated on an official kiro.dev page (or official README). URL is given in the file's Sources section.
- **[VERIFIED]**: the researcher checked it directly. Method is named next to it. Variants: **[VERIFIED-bundle]** (read from the installed IDE 1.5.49 shipped code, read-only), **[VERIFIED-run]** (executed in a scratch folder).
- **[UNCERTAIN]**: docs conflict, are vague, or depend on version/account. Each one carries an ID and is collected in `facts-to-recheck.md`. Do not teach these as fact before retesting.
- Nothing was signed in, installed (CLI, Crew) or changed in `~/.kiro` during research. Most behavior claims are therefore [DOCS], not observed. Exercises in the topic files were mostly **not run**; say so if you reuse them.
- Known tooling defect: the `.md` twins of some kiro.dev pages drop JSON code blocks and `${VAR}`/`{{...}}` text. Read the HTML page for exact config examples.

## Reading order

1. `01` what Kiro is, surfaces. 2. `02` install, sign-in, first run. 3. `03` chat, modes, permission modes, checkpoints. 4. `04` context, models, credits. 5. `05` specs. 6. `06` steering. 7. `07` hooks. 8. `08` MCP. 9. `09` powers and skills. 10. `10` custom agents and subagents. 11. `11` permissions, sandbox, kiroignore. 12. `21` config scopes and precedence. 13. `13` memory. 14. `12` workflows. 15. `14` cloud, Web, Mobile. 16. `15` CLI. 17. `16` ACP. 18. `17` then `17a` to `17e` Crew. 19. `22` troubleshooting. 20. `23` extensions and enterprise. Background: `18`, `19`, `20`, `interactivity-capabilities.md`. Navigation aids: `concept-map.md` (prerequisite order and glossary), `facts-to-recheck.md` (open questions), `_llms-index.md` (doc page catalogue).

## File index

| File | One-line description |
|---|---|
| `README.md` | This index, trust labels, versions, coverage table. |
| `concept-map.md` | Prerequisite graph of concepts by level, learning outcomes, glossary of Kiro terms. |
| `facts-to-recheck.md` | Merged [UNCERTAIN] items, contradictions between files, errors in the shallow digest. |
| `01-what-is-kiro-and-surfaces.md` | What Kiro is, the unified agent harness, every surface, availability matrix. |
| `02-install-auth-first-run.md` | Install per surface, authentication, first-project guide, Learn by Playing. |
| `03-chat-modes-permissions-checkpoints.md` | Chat, vibe vs spec in 2026, permission modes (Supervised, Autopilot, Approve for me), checkpoints, revert, fork. |
| `04-context-compaction-models-credits.md` | Context providers, compaction, models, Auto, reasoning effort, plans, credits, billing. |
| `05-specs.md` | Specs: files, feature/bugfix/quick spec, EARS templates, tasks format, PBT, Plan mode. |
| `06-steering.md` | Steering files, scopes, inclusion modes, file references, AGENTS.md, limits. |
| `07-hooks.md` | Hooks: JSON schema, triggers, matchers, actions, exit codes, structured decisions, Crew hooks. |
| `08-mcp.md` | MCP config, scopes, remote and OAuth, Tool Search, security, authoring a server. |
| `09-powers-and-skills.md` | Powers (incl. Agent Plugins format) and Agent Skills (SKILL.md). |
| `10-custom-agents-and-subagents.md` | Custom agent files and fields, built-in agents, sub-agents. |
| `11-permissions-sandbox-kiroignore.md` | Permission rules, workspace trust, command sandbox, `.kiroignore`. |
| `12-workflows.md` | Workflows: declarative recipes for multi-step background runs. |
| `13-memory.md` | Memory feature in IDE and CLI. |
| `14-cloud-sessions-web-mobile.md` | Cloud sessions, Kiro Web, Kiro Mobile, Configuration Sync. |
| `15-cli.md` | Kiro CLI: V3 TUI, slash commands, headless, sessions, flags, config. |
| `16-acp.md` | Agent Client Protocol: running Kiro inside other editors. |
| `17-kiro-crew.md` | Crew index and ten first facts. |
| `17a-crew-install-run-system.md` | Crew install, versions, data home, 24/7, LTS. |
| `17b-crew-chat-bots-capabilities.md` | Crew chat, bots, agents, skills, steering, hooks, MCP, prompts. |
| `17c-crew-features.md` | Crew subagents, cron, Task Runner, workflows, memory, knowledge, snapshot, backends, deploy. |
| `17d-crew-interfaces-cli-config-security.md` | Crew channels, `kirocrew` CLI, configuration, security, troubleshooting. |
| `17e-crew-apps-and-bonus-prize.md` | Crew apps (App Kit), manifest, publishing, Best Kiro Crew App bonus. |
| `18-blog-changelog-timeline.md` | Dated timeline of releases and blog posts, things that changed over time. |
| `19-kirodotdev-github-org.md` | The kirodotdev GitHub org repos and known open issues. |
| `20-community-projects-usage-patterns.md` | Kiroween 2025/2026 projects and observed Kiro usage patterns. |
| `21-config-scopes-and-precedence.md` | Global, project, agent, cloud scopes; master table of paths and precedence; `/config`. |
| `22-troubleshooting-diagnostics.md` | Logs, diagnostic commands, common fixes, known GitHub issues. |
| `23-enterprise-extensions-overview.md` | Kiro for VS Code, extension registry, enterprise administration (overview). |
| `interactivity-capabilities.md` | Inventory of what Kiro and GitHub can do to make a repo interactive/checkable, with limits. |
| `_llms-index.md` | Catalogue of 306 kiro.dev doc pages with Markdown twin paths. |
| `_recheck-agents-perms.md` | Source recheck list for files 10, 11, 12. |
| `_recheck-chat-context.md` | Source recheck list for files 03, 04. |
| `_recheck-cloud-cli.md` | Source recheck list for files 13 to 16. |
| `_recheck-community.md` | Source recheck list for files 18, 19, 20. |
| `_recheck-config-trouble.md` | Source recheck list for files 21, 22, 23. |
| `_recheck-crew.md` | Source recheck list for files 17 to 17e. |
| `_recheck-interactivity.md` | Source recheck list for `interactivity-capabilities.md`. |
| `_recheck-mcp-powers.md` | Source recheck list for files 08, 09. |
| `_recheck-overview-install.md` | Source recheck list for files 01, 02. |
| `_recheck-specs.md` | Source recheck list for file 05. |
| `_recheck-steering-hooks.md` | Source recheck list for files 06, 07. |

## Coverage table (required topic to file)

| Required topic | Primary file(s) | Depth |
|---|---|---|
| What Kiro is and surfaces | `01`, `23` (VS Code ext), `14`, `15`, `17` | full |
| Install / auth / first run | `02`, `15` (CLI install), `14` (Web/Mobile) | full; all [DOCS] (nothing installed during research) |
| Chat, vibe vs spec | `03` s1 to s2, `05` | full |
| Permission modes, autopilot | `03` s4, `11` | full |
| Checkpoints, revert, fork | `03` s6, `15` (`/rewind`) | full |
| Context and compaction | `04` s1 to s2 | full; several [UNCERTAIN] (thresholds, IDE manual compact) |
| Models, Auto, effort | `04` s3 | full |
| Credits and billing | `04` s4, `02` s3 | full |
| Specs, EARS, bugfix, tasks, PBT | `05` | full |
| Steering incl. AGENTS.md | `06`, `21` | full |
| Hooks | `07`, `22` | full |
| MCP | `08` | full |
| Powers and Agent Skills | `09` | full |
| Custom agents and subagents | `10` | full |
| Permissions, sandbox, kiroignore | `11` | full |
| Workflows | `12` | full (opt-in feature; staged rollout) |
| Memory | `13` | adequate; storage format undocumented |
| Cloud, Web, Mobile | `14`, `01` s5 | full |
| CLI | `15`, `02`, `22` | full from docs; none run |
| ACP | `16` | adequate; none run |
| Kiro Crew and apps | `17`, `17a` to `17e` | full |
| Config scopes and precedence | `21` | full; several scope conflicts [UNCERTAIN] |
| Troubleshooting | `22`, `22` s5 known issues, plus per-topic "Limits and gotchas" | adequate |
| Extras | enterprise `23`, history `18`, org `19`, community `20`, interactivity `interactivity-capabilities.md` | overview |

Gap check result: no required topic is missing. Thin spots: Memory storage details, ACP editor list, IDE-side behaviors that the docs do not state (see `facts-to-recheck.md`). No new numbered file was added.

## Cross-cutting warnings

- Most unresolved questions concern **surface or version differences** (IDE vs CLI vs Crew vs Web). Always name the surface when teaching a behavior.
- "Skeleton Crew" (hackathon category) and "Kiro Crew" (product) are different things.
- Hook file format: current `.kiro/hooks/*.json` (IDE 1.0+); 2025 tutorials use `.kiro.hook`, which may not run (see `facts-to-recheck.md`).

## Spot-check results
Final review on 2026-11-27. 17 claims in 11 topic files were re-fetched from the live kiro.dev Markdown twins and compared. Result: 12 CONFIRMED, 1 CORRECTED, 4 UNVERIFIABLE (now labelled [UNCERTAIN] and listed as SC-1 to SC-4 in `facts-to-recheck.md`). The `.md` twin of the CLI install page and several CLI reference pages are only redirect stubs, and the HTML pages are client-rendered, so only the `.md` twins could be compared.

| File | Claim | Source URL | Result | Note |
|---|---|---|---|---|
| 05-specs.md | A bugfix spec cannot become a feature spec | https://kiro.dev/docs/specs.md, https://kiro.dev/docs/specs/bugfix-specs.md | UNVERIFIABLE | Not stated on either page. Labelled [UNCERTAIN], SC-1. |
| 06-steering.md | On conflict, workspace steering wins over global | https://kiro.dev/docs/steering.md | CONFIRMED | "Kiro will prioritize the workspace steering instructions". |
| 06-steering.md | fileMatch example globs (`"*.tsx"`, `"app/api/**/*"`, `"**/*.test.*"`, `"src/components/**/*"`, `"*.md"`) | https://kiro.dev/docs/steering.md | CONFIRMED | All five listed on the page. |
| 07-hooks.md | JSON event names `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `UserPromptSubmit` | https://kiro.dev/docs/hooks/types.md | UNVERIFIABLE | Twin shows only friendly names (File Create, Prompt Submit); JSON strings not shown. Labelled [UNCERTAIN], SC-4. |
| 08-mcp.md | Remote `url` is HTTPS, HTTP only for localhost; `oauthScopes` is an array | https://kiro.dev/docs/mcp/configuration.md | CONFIRMED | Matches the field table. |
| 08-mcp.md | Workspace mcp.json takes precedence over global | https://kiro.dev/docs/mcp/configuration.md | CONFIRMED | "merged with workspace settings taking precedence". The finer claims (whole-entry replacement, Agent layer highest) were not stated on this page; they stay as written with their existing labels. |
| 10-custom-agents-and-subagents.md | Agent files live in `.kiro/agents/` (workspace) and `~/.kiro/agents/` (global) | https://kiro.dev/docs/custom-agents/creating.md | CONFIRMED | Both paths given. |
| 11-permissions-sandbox-kiroignore.md | On Web `permissions.yaml` does not apply; agent approves every action in an isolated sandbox | https://kiro.dev/docs/permissions.md | CONFIRMED | Matrix shows N/A for Web. |
| 13-memory.md | CLI 3.1.0+: sub-agents read the dispatching agent's memories but cannot change them | https://kiro.dev/docs/memory.md | CONFIRMED | Same text; IDE 1.4.121+ also stated. |
| 15-cli.md | Built-in agents `kiro_default`, `kiro_help`, `kiro_planner` cannot be edited | https://kiro.dev/docs/custom-agents/built-in.md | UNVERIFIABLE | Page lists Default, Spec, Quick Spec, Bug Fix, Plan, Guide, Help; no identifiers or edit rule. Labelled [UNCERTAIN], SC-2. |
| 15-cli.md | `kiro-cli integrations install kiro-command-router`, `kiro set-default cli` or `ide` | https://kiro.dev/docs/cli/setup.md, https://kiro.dev/docs/getting-started/installation.md | UNVERIFIABLE | Not on the fetched pages. Labelled [UNCERTAIN], SC-3. |
| 15-cli.md | `KIRO_SKIP_BINARY_PINNING=1` for CloudShell home-dir fill | https://kiro.dev/docs/cli/setup.md | CONFIRMED | Doc adds: use only when the binary stays at a fixed path. |
| 15-cli.md | `KIRO_RUNTIME_DIR` from CLI 2.37 | https://kiro.dev/docs/cli/setup.md | CONFIRMED | Absolute path required; relative or empty ignored. |
| 16-acp.md | CLI 3.6+: `kiro-cli acp` on V3 auto-upgrades V2 agents; disable with `chat.enableAutoAgentUpgrade false` | https://kiro.dev/docs/cli/acp.md | CONFIRMED | Exact match. |
| 04-context-compaction-models-credits.md | Least a task can cost is 0.01 credits | https://kiro.dev/docs/billing/related-questions.md | CONFIRMED | "metered to the second decimal point". |
| 04-context-compaction-models-credits.md | Opus 5.5 = 2.0x and Haiku 5.5 = 0.06x relative to Auto | https://kiro.dev/docs/models.md | CONFIRMED | Table shows 2.0x and 0.06x*. |
| 21-config-scopes-and-precedence.md | A relative or home-directory `KIRO_HOME` is ignored | https://kiro.dev/docs/configuration.md | CORRECTED | Docs also ignore a filesystem root and any ancestor of home. Fixed in file 21. |

### Structural checks
| Check | Result |
|---|---|
| Every required topic has a file | PASS. See the coverage table above; files 01 to 23, 17a to 17e exist. |
| Topic files carry source URLs | PASS. All 28 topic files (01 to 23, 17a to 17e) contain kiro.dev or other https source URLs. Crew files 17b to 17d list a base URL plus relative page paths. |
| README lists every file in the folder | PASS. Every file name in the folder appears in this README. |
| `concept-map.md`, `facts-to-recheck.md`, `interactivity-capabilities.md` exist | PASS. |
| Folder contains no app code | PASS. Only `.md` files, no subfolders. |
| Global `~/.kiro` and steering files untouched | PASS. Edits were limited to this folder. |

Remaining gaps: the four UNVERIFIABLE items above; the `.md` twins drop hook JSON examples, so hook file syntax needs a hands-on test; CLI behavior was never run locally.
