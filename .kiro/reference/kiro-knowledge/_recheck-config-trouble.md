# Recheck list: config scopes, troubleshooting, enterprise/extensions (2026-11-27, IDE 1.5.49, CLI docs to 3.6.x)
Files: 21-config-scopes-and-precedence.md, 22-troubleshooting-diagnostics.md, 23-enterprise-extensions-overview.md. Agent: config-trouble.

## A. [UNCERTAIN] items (15)
C1. Steering conflict rule. https://kiro.dev/docs/configuration.md "Resolving conflicts" says steering from all scopes is merged (not overridden). https://kiro.dev/docs/steering.md (via file 06) says workspace wins on conflict. Same-name file handling is undocumented. Test: put `scope-test.md` with different codewords in `~/.kiro/steering` and `.kiro/steering` (global write is manual only) and ask the codeword.
C2. Do custom agents inherit default steering, skills and AGENTS.md? Steering and skills pages say no (add `resources`); the CLI configuration reference says yes unless `chat.disableInheritingDefaultResources`. Also logged in `_recheck-steering-hooks.md` item 1 and file 09/10. The string `disableInheritingDefaultResources` is absent from the IDE 1.5.49 bundle [VERIFIED: string search], so the setting may be CLI only.
C3. Global hooks folder `~/.kiro/hooks/`: configuration.md lists it as global scope generally; hooks page (file 07) says CLI V3. Whether the IDE loads it is unknown. The folder exists on this machine.
C4. `~/.kiro/logs/<timestamp>-<pid>/{kiro.log,mcp.log,powers.log}` exists on disk [VERIFIED] but no docs page describes it, who writes it, or retention.
C5. Custom agent file formats: custom-agents troubleshooting says the file needs a `.json` extension; the custom-agents pages (file 10) also describe `.md` agents with front matter.
C6. Cloud config in local sessions: configuration.md says new local CLI sessions load cloud steering, agents, skills, powers, hooks; cloud-sessions page describes IDE 1.0.437+ showing cloud items read-only. Same-name local vs cloud resolution is undocumented.
C7. Skills: configuration.md lists skills as "all scopes merged"; the skills page says same name, workspace overrides global. Probably consistent (merge by name) but not stated.
C8. CLI workspace settings: reference/settings.md says `--workspace` stores a project value but does not name the file; file 04 says `.kiro/settings/cli.json` for `chat.modelDefaults`.
C9. IDE (VS Code-style) editor settings precedence and file locations are not documented by Kiro. `%APPDATA%\Kiro\User\settings.json` exists [VERIFIED]; workspace override presumed from VS Code, not tested.
C10. Logs or diagnostics for Web and Mobile sessions: none documented.
C11a. Commands `kiroAgent.debug.captureLog` and `captureLLMLog` ("Capture logs", "Capture LLM logs") exist in the manifest [VERIFIED] but are undocumented.
C11b. Only one Kiro extension (Kiro for VS Code) is documented; requirement "VS Code 1.145 or later" taken from the setup page, not tested; the extension was not installed.
C11c. Extension registry page: only the Windows section was read by me in detail; its sample policy cites version 0.11.133, so the page may predate current behaviour. macOS and Linux sections not read.
C11d. Enterprise Management is a preview with Region limits (us-east-1, eu-central-1); everything in file 23 is docs only, no console access.
C12. All GitHub issue statuses in file 22 section 5 (from file 19 snapshot of 2026-11-27) may have changed, and the underlying behaviours were not retested.

## B. Errors in the shallow digest (`kiro-docs-digest.md`) or earlier files, corrected in my files
1. Digest line 40 (MCP): "workspace overrides user" omits the agent layer. Correct: Agent > Project > Global, whole-entry replacement by server name [DOCS: configuration.md, mcp/configuration.md].
2. Digest line 25 (steering): "Workspace wins on conflict" is stated as fact, but configuration.md says all scopes are merged. Both are docs claims; see C1.
3. Digest line 33 (hooks): global hooks listed as "CLI V3" only; configuration.md lists `~/.kiro/hooks/` as a global scope without that limit. See C3.
4. Digest line 8 lists three scopes plus trust but not the agent scope or the enterprise `managed-settings.json` layer; configuration.md defines Global, Project and Agent scopes, with cloud as a fourth source.
5. Digest line 48: "Local beats global" for agents is right, plus a warning is shown on conflict [DOCS].
6. Workspace rule `kiro-writeup-playbook` and digest say custom agents need `resources` for steering. Still disputed (C2); safe advice is to add `resources`.
7. File 01 section on scopes omits the official "Configuration scopes" page (https://kiro.dev/docs/configuration.md), which is the primary source and also defines `/config` (V3). Not an error, a gap.

## C. Count
[UNCERTAIN] items logged: 15 (C1 to C10, C11a to C11d, C12).
