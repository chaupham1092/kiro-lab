# Recheck list: steering and hooks (2026-11-27, Kiro IDE 1.5.49, CLI V3 up to 3.6)

## A. [UNCERTAIN] items (13)
1. Custom agents and steering: steering.md says steering is NOT auto-included for custom agents (add `resources`); custom-agents/configuration-reference.md says custom agents inherit default steering, skills, AGENTS.md unless `chat.disableInheritingDefaultResources` is true (CLI setting, default false). Could be per-surface or version. Test live in IDE and CLI.
2. `fileMatch`: docs do not define "working with a file" (open tab, file read, file edited?).
3. `auto` mode: docs call `name` and `description` required; the IDE 1.5.49 schema marks them optional. Behaviour of an auto file without them is unknown.
4. `specOnly` flag on steering-like documents exists in the IDE bundle but is undocumented.
5. AGENTS.md vs `.kiro/steering` precedence on conflict is not documented; AGENTS.md on Crew not stated.
6. Foundation names (`product.md` etc.): not searched for name-specific handling in the bundle.
7. Misspelled `trigger` passes the bundle's schema (only non-empty string). Whether Kiro warns or silently ignores is untested.
8. UserPromptSubmit matcher: whats-new-v1/hooks.md says it matches prompt text; hooks/types.md gives no matcher for it.
9. Exit-2 blocking set: whats-new-v1/hooks.md lists PreToolUse, UserPromptSubmit, PreTaskExec; types.md adds PreCompact and PermissionRequest; CLI cannot block UserPromptSubmit. Bundle (IDE) blocks on exactly those five.
10. PreToolUse malformed output: docs say "not a decision, exit code alone applies"; bundle returns a `deny` ("Hook returned invalid structured tool output.") when `hookSpecificOutput` is non-object/invalid.
11. Timeouts/caching: standalone `timeout` (seconds, default 60, `0` = none) vs legacy `timeout_ms` (30,000 ms) and `cache_ttl_seconds` still shown on actions, management, best-practices, troubleshooting pages without saying they are CLI-2.x-profile only.
12. `confirm.options[].continueReason` exists in the bundle but not in public docs.
13. Which shell the IDE uses for command hooks on Windows is undocumented (only `powershell` verified present; `pwsh` absent on this machine).

## B. Shallow digest (kiro-docs-digest.md) wrong or incomplete
- Section 5 trigger names are wrong for JSON: digest lists `PromptSubmit`, `FileCreate`, `FileSave`, `FileDelete`, `PreTaskExecution`, `PostTaskExecution`. Correct: `UserPromptSubmit`, `PostFileCreate`, `PostFileSave`, `PostFileDelete`, `PreTaskExec`, `PostTaskExec`. (Verified in the IDE bundle enum.) Also add `PermissionRequest` availability: IDE 1.4.236+, CLI 3.4.0+.
- Digest schema omits the `confirm` block (Stop command hooks) and says `timeout?` without unit/default (seconds, default 60, 0 = none).
- Digest says "hooks: partial triggers" on Web: correct detail is 5 triggers (UserPromptSubmit, Stop, SessionStart, PreToolUse, PostToolUse); Mobile none.
- Digest says exit 2 blocks PreToolUse only; it also blocks PreTaskExec, PreCompact, PermissionRequest (deny), IDE UserPromptSubmit. Structured decisions (`hookSpecificOutput.permissionDecision` / `updatedInput`, PermissionRequest `decision.behavior`) are missing.
- Digest steering section lacks: inclusion mode `auto` front matter, `fileMatchPattern` array form, file references (`#[[file:...]]`, line ranges, `#[[folder:...]]`), `/` slash commands for manual/auto, `chat.disableInheritingDefaultResources`, resource limits (32 files, 100,000 chars, 50,000/file, 1 MiB).
- Digest says global hooks `~/.kiro/hooks/` (CLI V3): fine, but IDE support for global hooks is not stated in docs.
- Digest says "hooks in agents: ok"; missing: the IDE ignores agent profiles that contain a `hooks` field.

## C. Tooling gotcha for later research
`kiro.dev/docs/*.md` twins strip JSON code blocks (and `$`-expressions) in several hook examples, leaving empty fences. Recover them from the HTML page (fetch tool) or the installed IDE bundle.
