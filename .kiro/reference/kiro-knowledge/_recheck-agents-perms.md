
## agents-perms (files 10, 11, 12) — researched 2026-11-27

### [UNCERTAIN] items (17)
1. [10] `file://` path base in `resources`: IDE what's-new says workspace-root-relative; config reference says prompt URIs are relative to the agent file's directory. Test in IDE.
2. [10] Inline `hooks` in agent files: what's-new says IDE ignores agents that contain `hooks`; the config reference does not say so. Use standalone `.kiro/hooks/*.json` for cross-surface hooks.
3. [10] Whether custom agents inherit default steering/skills/AGENTS.md in the IDE (CLI docs say yes unless `chat.disableInheritingDefaultResources`). Conflicts with steering file skeleton-crew/playbook rule "custom agents need resources to load steering".
4. [10] Custom-agents troubleshooting page is stale (`.json` only, `allowedTools`, `/agent list`, `/agent schema`); which slash commands exist in V3 unconfirmed (kiro-cli not installed).
5. [10] `tools` entry `web_fetch` (IDE what's-new) vs category tag `web` (reference).
6. [10] Validation sub-agent: gradual rollout, per-account availability.
7. [10] Crew agent `tools` vocabulary (`fs_read`, `grep`) vs V3 selectors; relationship not documented.
8. [11] Approve for me availability (needs trust classifier; "where Kiro offers it").
9. [11] Exact IDE workspace-trust prompt (pages describe effects, not IDE UI).
10. [11] IDE default of `kiroAgent.agentIgnoreFiles`; page says to add `.kiroignore`.
11. [11] What happens to workspace-scope permissions when the folder is moved/renamed (path hash).
12. [12] Whether Mobile can run workflows (only Web is listed).
13. [12] Workflows option may be absent per account (staged rollout).
14. [12] Exact current list of bundled recipes (not enumerable offline; none found in local IDE 1.5.49 files).
15. [12] Model names in the `feature-pipeline` description (`claude-fable-5`, `gpt-5.6-sol`, "Opus 5") not confirmed against any model list.
16. [12] github.com/kirodotdev not searched for recipe/agent examples within time budget.
17. [10] Exercise D error wording when an orchestrator spawns an agent not in `tools` (not run).

### Where the shallow digest (kiro-docs-digest.md) was wrong or incomplete
- Line 48: says `.md` agents support only name/description/model/tools/permissions and `.json` "adds" resources/prompt/mcpServers. Docs: both formats support identical fields (JSON uses `prompt`, Markdown uses the body).
- Line 29 (and playbook): "Custom agents do NOT auto-load steering". CLI docs: custom agents inherit default steering, skills and AGENTS.md unless `chat.disableInheritingDefaultResources` is true. IDE behaviour unstated.
- Line 50: permissions "deny overrides ask overrides allow" omits the fourth effect `evaluate` (Approve for me) and that there is NO scope precedence (most restrictive wins), plus Kiro-scope hard denies/asks, workspace trust and `.kiroignore` write-deny.
- Line 9: says optional OS sandbox but gives no detail: off by default, IDE 1.3+/CLI 2.31+, `sandbox.json` keys `enabled`/`networkAccess`/`mcpSandboxing`, project can only tighten global.
- Line 49: workflows are summarised in one line; missing: opt-in setting keys (`kiroAgent.workflows.enabled`, `chat.enableWorkflows`), recipe locations/suffixes, node types, limits (50 steps, depth 8), bundled `wf-*` agents, three bundled recipes, CLI/IDE controls. Also name collision with Crew Workflows (Python) and the IDE "Start with a workflow" agent chooser.
- Line 8: "workspace trust in ~/.kiro/workspace-roots/" is incomplete: workspace trust also gates loading of the repo's agents, steering, MCP config, skills and workflows; the CLI trust screen is 2.33+.
- Digest never mentions: `permissions.yaml` paths, presets, enterprise `managed-settings.json`, `excludedTools`, `includePowers`, `welcomeMessage`, `/upgrade-agent`, sub-agent permission rule (parent policy intersects).
- Markdown-twin gotcha: the `.md` twin of workflows/authoring drops `{{...}}` in inline code/tables. Anyone scripting extraction should use the HTML page.
- Local env gotcha: PowerShell 5.1 `Set-Content -Encoding utf8` writes a BOM that breaks `JSON.parse` in the documented `command` watch example.
