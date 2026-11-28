# 22. Troubleshooting and diagnostics

Research date: 2026-11-27. Agent: config-trouble. Versions: IDE 1.5.49 installed here [VERIFIED `kiro --version`]; CLI 3.6.x per docs (CLI not installed, so no CLI command was run); Crew per file 17.
Labels: [DOCS] stated on a kiro.dev page (URL given). [VERIFIED] checked by me (method given). [UNCERTAIN] docs conflict, vague or version dependent; IDs C# are copied to `_recheck-config-trouble.md`.
Primary pages (all fetched 2026-11-27 as Markdown twins): https://kiro.dev/docs/ide/troubleshooting.md, /cli/troubleshooting.md, /hooks/troubleshooting.md, /custom-agents/troubleshooting.md, /crew/troubleshooting.md, /reference/exit-codes.md, /reference/settings.md. Known-issue material comes from file 19 (GitHub API snapshot of https://github.com/kirodotdev/Kiro, 2026-11-27).

## 1. Plain-language explanation

When Kiro misbehaves, work in this order: (1) check the easy cause (is the workspace trusted, is the file in the right folder, is the JSON valid); (2) look at the right log for the part that failed (chat agent, MCP server, hooks, powers); (3) run the built-in diagnostic command or export a log bundle; (4) search or file an issue. Each surface has its own log and its own diagnostic command, so first decide which surface the problem is on. Logs can contain your code, paths, account IDs and conversation text, so read them before sharing.

## 2. Where logs live

| Surface | Location and how to get it | Source | Label |
|---|---|---|---|
| IDE main logs | Windows `%APPDATA%\Kiro\logs\` (default `C:\Users\<name>\AppData\Roaming\Kiro\logs\`); macOS `~/Library/Application Support/Kiro/logs/`; Linux `$XDG_CONFIG_HOME/Kiro/logs/` (default `~/.config/Kiro/logs/`) | https://kiro.dev/docs/ide/troubleshooting.md | [DOCS] |
| IDE log layout on this machine | One timestamped folder per IDE launch (10 present). Inside: `main.log`, `mcpGateway.log`, `terminal.log`, `window1\renderer.log`, `window1\exthost\kiro.kiroAgent\Kiro Logs.log`, `Kiro - MCP Logs.log`, `Kiro - Powers.log`, `Kiro - Session Migration.log`, `KiroLLMLogs.log`, `q-client.log` | listing of `%APPDATA%\Kiro\logs\20261126T221335` (names and sizes only) | [VERIFIED] |
| IDE output panel channels | `Kiro Logs`, `KiroLLMLogs`, `Kiro - MCP Logs`, `Kiro - Powers` | docs name "Kiro - MCP Logs"; the extension bundle creates `Kiro - MCP Logs` and `Kiro - Powers` output channels (string search in `dist\extension.js`) | [DOCS] for MCP; [VERIFIED] for both |
| Agent harness log (IDE, V3 harness) | `~/.kiro/logs/<yyyymmddThhmmssmmm>-<pid>/` containing `kiro.log` (JSON lines), `mcp.log`, `powers.log`. First log line on this machine: "File logging initialized at C:\Users\<name>\.kiro\logs\2026...". Not described on any docs page I read | read first lines of one `kiro.log` | [VERIFIED] exists; purpose and retention [UNCERTAIN C4] |
| CLI chat log | Windows `%TEMP%\kiro-log\logs\kiro-chat.log`; macOS `$TMPDIR/kiro-log/kiro-chat.log`; Linux `$XDG_RUNTIME_DIR/kiro-log/kiro-chat.log`. Override the file with `KIRO_CHAT_LOG_FILE` | file 02 and file 15 (cite CLI docs); `%TEMP%\kiro-log` does not exist here because the CLI is not installed [VERIFIED] | [DOCS] |
| CLI log level | `KIRO_LOG_LEVEL=error|warn|info|debug|trace`; `KIRO_LOG_NO_COLOR=1` removes color; `-v` and `-vv` add verbosity (exit-codes page best practices) | https://kiro.dev/docs/reference/exit-codes.md ; https://kiro.dev/docs/reference/settings.md ; file 16 | [DOCS] |
| ACP | `KIRO_LOG_LEVEL=debug kiro-cli acp` and `KIRO_CHAT_LOG_FILE=<path>` | file 16 | [DOCS] |
| Crew | `kirocrew logs -f` (live tail), `kirocrew -v doctor` (`-vv` for debug), support bundle with `kirocrew doctor --bundle` (redacted zip under `~/.kiro/crew/diagnostics/`); dashboard "Report a Problem" | https://kiro.dev/docs/crew/troubleshooting.md | [DOCS] |
| Web and Mobile | No log path documented. Cloud sessions run in a managed sandbox | https://kiro.dev/docs/cloud-sessions.md | [UNCERTAIN C10] |

Sensitive data warning [DOCS: IDE troubleshooting]: log files may contain file paths, code snippets, command outputs, account IDs and resource names.

## 3. Diagnostic commands

| Surface | Command | What it does | Source | Label |
|---|---|---|---|---|
| IDE | Command Palette: **Developer: Export Logs...** then tick **Kiro Logs** and **KiroLLMLogs** | saves a log export (works when signed in) | https://kiro.dev/docs/ide/troubleshooting.md | [DOCS] |
| IDE | **Kiro: Create Debug Log Zip** (needs an open workspace) | debug log archive | same | [DOCS]; command id `kiroAgent.createDebugLogZip`, title "Create Debug Log Zip" exists [VERIFIED in `package.nls.json`] |
| IDE | `kiroAgent.debug.captureLog` ("Capture logs"), `captureLLMLog` ("Capture LLM logs"), `kiroAgent.mcp.showLogs` ("Show MCP Logs"), `kiroAgent.enableShellIntegration` ("Enable Shell Integration") | extra debug commands present in the extension manifest | `package.json` and `package.nls.json` of the installed agent extension | [VERIFIED] present; behaviour of capture commands not documented [UNCERTAIN C11] |
| IDE | **Help > Toggle Developer Tools > Console** (macOS sign-in problems) | browser console | IDE troubleshooting | [DOCS] |
| IDE (Windows) | `C:\path\to\app.exe --enable-logging` from an admin Command Prompt | runs with logging to debug sign-in redirects | IDE troubleshooting | [DOCS] |
| IDE | **Kiro: Check for Updates**, **Kiro: Enable Shell Integration** | fix "shell integration unavailable" | IDE troubleshooting | [DOCS] |
| CLI | `kiro-cli diagnostic` | prints version, OS and environment (plain output is TOML) | https://kiro.dev/docs/reference/cli-commands.md ; file 15 | [DOCS] |
| CLI | `kiro-cli issue` | opens the GitHub bug report form | same | [DOCS] |
| CLI | `kiro-cli version --changelog` | shows version and changelog | file 15 | [DOCS] |
| CLI | `kiro-cli settings list [--all] [--format json]`, `kiro-cli settings open` | inspect or fix a settings file; it names the source file of a default coming from `KIRO_DEFAULT_SETTINGS` | https://kiro.dev/docs/reference/settings.md | [DOCS] |
| CLI | `/config`, `/config <category>` (V3) | show active steering, agents, MCP, skills, powers, hooks with Source | https://kiro.dev/docs/configuration.md | [DOCS] |
| CLI | `/agent list`, `/agent schema`, `/agent swap <name>`, `/tools` | check which agent version loaded, validate JSON structure, check tools | https://kiro.dev/docs/custom-agents/troubleshooting.md | [DOCS] |
| CLI | `/upgrade-agent diagnostics` | review agent upgrade warnings for CLI 2.x agents | file 10 ; https://kiro.dev/docs/cli/v3/upgrade-agent.md | [DOCS] |
| CLI | `kiro-cli chat --require-mcp-startup --no-interactive ...` | fail fast (exit code 3) if a configured MCP server does not start; otherwise MCP failures are only warnings | https://kiro.dev/docs/reference/exit-codes.md | [DOCS] |
| Crew | `kirocrew doctor`, `kirocrew doctor --bundle`, `kirocrew logs -f` | subsystem status, redacted support bundle, live gateway log | https://kiro.dev/docs/crew/troubleshooting.md | [DOCS] |

CLI exit codes [DOCS: https://kiro.dev/docs/reference/exit-codes.md]: `0` success; `1` general failure (auth error, bad args, failed operation); `3` an MCP server required by `--require-mcp-startup` did not start (in a non-interactive V3 run this includes no status within 30 seconds); `4` the agent named by a non-interactive run (or, from CLI 3.5.0, the requested `--mode`) is unavailable on the selected engine. Exit 4 applies even with `--trust-all-tools`, and the default agent may already have done work before the run stops. From CLI 3.6.2, an unavailable `chat.defaultAgent` prints a warning and continues unless `--mode` is also passed. Hook scripts have their own codes: `0` ok, `2` blocks the tool (PreToolUse only; stderr goes to the model), other non-zero shows stderr as a warning. [DOCS, same page]

## 4. Common problems and fixes (from the docs)

Entries are grouped by area. Each fix is [DOCS] from the cited page unless marked.

### 4.1 Install and platform [https://kiro.dev/docs/ide/troubleshooting.md]
- macOS "Kiro is damaged and can't be opened": allow in System Settings > Privacy & Security, move `Kiro.app` to Applications, restart, or remove the quarantine attribute with `sudo xattr -d com.apple.quarantine /Applications/Kiro.app`. The page calls it a false positive.
- Windows "Updates are disabled because you are running the user-scope installation of Kiro as Administrator": uncheck "Run this program as an administrator" in the shortcut's Compatibility tab.
- Windows "unable to run scripts": in PowerShell 7+ set `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` (check with `Get-ExecutionPolicy`).
- Windows OneDrive Desktop path issue: create a directory junction from the Desktop path to the OneDrive Desktop (`mklink /J`) and restart.
- Linux Ubuntu 24.04 or later: Kiro will not start and prints a `chrome-sandbox` / SUID sandbox error because AppArmor blocks user namespaces. Starting with Kiro 1.4.0 the `.deb` package installs an AppArmor profile; for the `.tar.gz`, move it to a root-owned folder such as `/opt/kiro`, set `chrome-sandbox` mode 4755 and add an AppArmor profile. The page advises against `sysctl kernel.apparmor_restrict_unprivileged_userns=0` because it weakens protection machine-wide.

### 4.2 Network and sign-in [IDE troubleshooting]
- "No profiles available" after sign-in, or logs showing `Failed to retrieve profiles` with an empty error: likely TLS inspection or firewall. Test with `curl -v https://runtime.us-east-1.kiro.dev` and `curl -v https://management.us-east-1.kiro.dev`; a TLS handshake (even with an HTTP error) means the network path works. Allowlist: https://kiro.dev/docs/privacy-and-security/firewalls.md.
- Browser not opening during sign-in: Windows, run the app with `--enable-logging` from an admin prompt; macOS, Developer Tools console, look for a missing `ioreg` on PATH (normally `/usr/sbin/ioreg`).
- IAM Identity Center "There was an error signing you in": subscription must be active; profiles are supported in US East (N. Virginia) and Europe (Frankfurt); default session lifetime is 8 hours.
- Proxy: honors `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`; IDE also has a proxy setting; browser sign-in bypasses them (file 02). [DOCS]
- CLI auth: a stored login wins over `KIRO_API_KEY` (file 15). [DOCS]

### 4.3 Terminal and shell integration [IDE troubleshooting]
- "shell integration unavailable": run **Kiro: Check for Updates**, then **Kiro: Enable Shell Integration**, then restart. Manual lines exist for zsh, bash, fish and PowerShell (`. "$(kiro --locate-shell-integration-path pwsh)"` guarded by `$env:TERM_PROGRAM -eq "kiro"`).
- Stuck on "Working..." or unreadable terminal output: usually a shell theme or prompt framework (bash-it, Oh My Posh, Powerlevel10k). For Powerlevel10k add `typeset -g POWERLEVEL9K_TERM_SHELL_INTEGRATION=true`, or skip the customisation when `$TERM_PROGRAM` is `kiro`.
- Fish needs the integration script to also accept `kiro` as `TERM_PROGRAM` (edit the bundled script).

### 4.4 MCP [IDE troubleshooting; https://kiro.dev/docs/mcp.md#troubleshooting; custom-agents troubleshooting]
- Check the MCP servers tab status, validate the JSON, check the command and args, install prerequisites (for the AWS documentation server Python 3.10+ and `uv`), and read Output > "Kiro - MCP Logs".
- GitHub MCP server: verify the token and its scopes (`repo`, `user`), and look for rate limits in the logs.
- Custom agent tools missing: use `@server_name/tool_name` form in `tools` and `allowedTools`; `/tools` shows what is visible; an empty `tools` array or a typo gives an empty list.
- Extra beginner traps from file 08 [DOCS]: the `.md` twins of MCP docs drop JSON lines; in an untrusted workspace every MCP call prompts even when listed in `autoApprove`; the agent cannot edit `mcp.json` with its write tools.
- Exit code 3 when `--require-mcp-startup` fails.

### 4.5 Custom agents [https://kiro.dev/docs/custom-agents/troubleshooting.md]
- Agent absent from `/agent list`: wrong folder (`~/.kiro/agents/` or `.kiro/agents/`), wrong filename or extension (that page says a `.json` extension), unreadable file, invalid JSON, or an untrusted workspace (file 10). Whether Markdown agents (`.md` with front matter) are accepted is described on other pages for the IDE (file 10) but this troubleshooting page mentions only `.json`. [UNCERTAIN C5]
- Wrong version loading: a project agent with the same name shadows a global one and a warning is shown; use `/agent list`, then rename or remove one.
- Unexpected permission prompts: list a tool in both `tools` and `allowedTools`; check typos between the two arrays; use full server-prefixed names for MCP tools; check `toolAliases`.
- Missing context: check `resources` paths and globs, and that hook commands run and finish within their timeout.
- Systematic test (the page's list): validate JSON, `/agent schema`, `/agent list`, `/agent swap <name>`, test each tool, verify resources and hooks, then try real workflows.
- Exit 4 for an unavailable agent in headless runs (section 3). A V2-format agent is "unavailable" on V3 until upgraded with `kiro-cli agent upgrade <directory>` (file 10).

### 4.6 Hooks [https://kiro.dev/docs/hooks/troubleshooting.md]
- Not triggering: file patterns do not match, hook disabled (eye icon in the Agent Hooks panel, IDE), wrong event type or tool name; for CLI check the definition, `hook_event_name`, `matcher`, script permissions and path relative to the working directory.
- Slow or unexpected: narrow patterns and matchers, simplify prompts, keep shell commands quick, check the timeout (docs show default 60 seconds in one place and `timeout_ms` default 30,000 ms in another; see file 07 and recheck item 11 there), consider `cache_ttl_seconds`.
- Shell command errors: run the command manually, check env vars and tools, read stderr, read the Kiro output panel for hook execution logs. Exit code 2 on PreToolUse blocks; other non-zero codes only warn.
- JSON `.md` twin caveat: do not trust the Markdown twin for hook JSON payloads (file 07).
- Reported bug: a non-zero Prompt Submit command hook did not block the prompt (issue #11050); CLI V3 docs say Prompt Submit hooks cannot block and PreToolUse should be used (file 19). [UNCERTAIN C12]

### 4.7 CLI after an upgrade (https://kiro.dev/docs/cli/troubleshooting.md, a routing page that adds no steps of its own)
It sends each symptom to a page: wrong harness or "V3 is here" message (agent-harness page, "Confirm which harness is running", "Save a default harness"); Classic still selected; old glibc on Linux; script ran on V2 when V3 expected; ACP client on the wrong harness; V2 cannot open a V3 session; agent skipped (upgrade-agent diagnostics); hooks from 2.x no longer fire (hooks migration); trust settings from 2.x no longer apply (permissions migration); MCP server fails to start; a setting rejected (settings troubleshooting); a saved session missing from `/sessions`. [DOCS]

### 4.8 Settings problems (https://kiro.dev/docs/reference/settings.md#troubleshooting-settings)
Use lowercase `true` and `false`, single-quoted JSON for arrays, quotes for strings with spaces, delete a bad key with `--delete`, and fix a corrupted `~/.kiro/settings/cli.json` with `kiro-cli settings open` (verify JSON or restore a backup). [DOCS]

### 4.9 Crew (https://kiro.dev/docs/crew/troubleshooting.md; section list read in full)
Headings cover install (`kirocrew: command not found` means the install dir is not on PATH; Docker and AppImage start with agent execution disabled), agent (ACP timeout, ACP process died, agent cannot see workspace files), memory and embeddings, Slack and Discord bots, MCP (including "removed a server from Kiro global but it came back": the Crew badge preserves a copy under `~/.kiro/crew/mcp.json`; toggle it off first), dashboard 403, sessions, task runner, subagents, cron, configuration ("config change didn't take effect": `kirocrew config set` restarts the pool automatically; env var changes and hand edits need `kirocrew restart`; `config_bounds_clamped` means a value was clamped), snapshot and restore, multi-instance, voice and artifact deploy. [DOCS]

## 5. Known issues from GitHub (snapshot 2026-11-27)

Source: file 19, from the GitHub REST API on https://github.com/kirodotdev/Kiro (the issue tracker; product source is not there). Treat all as reports that were open on that date; status may have changed [UNCERTAIN C12]. Version numbers come from each issue.

| Issue | Version | Problem | Beginner impact |
|---|---|---|---|
| #12502 | CLI 3.4.0 | 32 steering files or 100,000 characters per `file://` reference; files beyond the count are skipped silently (maintainer confirmed the silent-drop as a bug) | A big steering set can quietly lose files |
| #10804 | IDE 1.0.293 | `inclusion: auto` steering reported as never activating | Prefer `always` or `fileMatch` when teaching |
| #11467 | IDE 1.1.14 | `fileMatch` steering does not cross roots in multi-root workspaces (maintainer confirmed) | Use a single-root workspace |
| #9787, #2921 | CLI V3, IDE | symlinked global steering ignored | Copy the file |
| #6401 | IDE | symlinked skills in `~/.kiro/skills/` not seen | Copy the folder |
| #11050 | IDE 1.0.337 | Prompt Submit hook exiting non-zero did not block | Use PreToolUse to block |
| #10355 | Windows | shell "Always Allow" rules saved but ignored, repeated prompts | Expect repeat prompts on Windows |
| #12451 | CLI 3.3.0 | MCP servers bundled in installed powers connect at startup though the power is not activated (maintainer: bug) | Startup cost and OAuth notices |
| #12536 | CLI 3.1.0, IDE 1.4.121 | skills inside an installed power load without their directory path (maintainer: bug) | `references/...` paths may not resolve |
| #5932 and powers repo #72 | older | installing a power from a private GitHub repo fails | Use a public repo or a local folder |
| #17, #5881 | any | WSL support is the most-reacted open request; path duplication in WSL | On Windows, work natively |
| #695, #34 | any | requests for your own API key and your own Bedrock model | Not a supported feature as far as the issues show [UNCERTAIN: check current model docs] |

How to report [DOCS: IDE troubleshooting "Getting help" and file 19]: use the issue form (`bug_report.yml`) at https://github.com/kirodotdev/Kiro/issues with OS details, Kiro version, steps tried and error messages. Security vulnerabilities go to AWS vulnerability reporting, not public issues. Discord and the FAQ at https://kiro.dev/faq are also pointed to. Crew bugs go to https://github.com/kirodotdev/KiroCrew/issues. In the CLI, `kiro-cli issue` opens the form prefilled.

Reading an issue: look for labels such as `os: windows`, `theme:...`, and feature labels (`steering`, `hooks`, `powers`, `skills`, `mcp`); a maintainer reply "bug to investigate further" means confirmed, not fixed. [VERIFIED in file 19 by reading maintainer comments]

## 6. Surface availability

| Surface | Troubleshooting tools |
|---|---|
| IDE | Output channels, Export Logs, Create Debug Log Zip, Developer Tools, shell-integration commands, agent hooks panel |
| CLI | `kiro-cli diagnostic`, `kiro-cli issue`, `/config`, `/agent list`, `/tools`, `KIRO_LOG_LEVEL`, exit codes |
| Web and Mobile | No documented log or diagnostic command [UNCERTAIN C10]; use the session's own error messages and the issue tracker |
| Crew | `kirocrew doctor`, `kirocrew logs`, dashboard Report a Problem |

## 7. Limits and gotchas
- The docs routing page for the CLI adds no steps; the real fixes live on the linked pages.
- IDE docs list `Developer: Export Logs...` as a core VS Code command; I did not find it in the Kiro extension manifest, as expected for a core command. [VERIFIED by absence in the extension's commands only]
- On Windows the IDE logs are under `%APPDATA%\Kiro\logs`, but the harness also writes under `~/.kiro/logs`. A learner sent to only one of them can miss the other. [VERIFIED both exist]
- The `.md` twins of docs pages can lose JSON; use the HTML page when a snippet looks empty (files 07, 08, 12).
- Log folders are timestamped per launch; the IDE keeps at least 10 on this machine. Retention is not documented. [UNCERTAIN C4]

## 8. Common beginner misconceptions
1. "Kiro IDE and the CLI use the same log." They do not (IDE `%APPDATA%\Kiro\logs`, CLI `%TEMP%\kiro-log\logs\kiro-chat.log`).
2. "If an MCP server fails, the run fails." In the CLI, MCP failures are warnings unless you pass `--require-mcp-startup`. [DOCS]
3. "A hook's non-zero exit always blocks the tool." Only exit code 2 on PreToolUse blocks. [DOCS]
4. "My agent file does nothing." Check trust and the folder before the content.
5. "Logs are safe to paste into an issue." They can contain code, paths and account IDs.

## 9. Hands-on exercises

**Exercise 1: find the logs of your own IDE session.**
1. Open Kiro IDE and send one chat message. 2. Open the folder `%APPDATA%\Kiro\logs` (Windows) or the path for your OS. 3. Open the newest timestamped folder and find `window1\exthost\kiro.kiroAgent\Kiro Logs.log`. 4. In the IDE open Output and choose "Kiro - MCP Logs".
Expected [VERIFIED layout on 1.5.49]: a folder per launch with those files; MCP logs also visible in the Output dropdown. Verify: the file's modified time updates after your message. Do not share it without reading it.

**Exercise 2: export a log bundle.**
1. Command Palette, **Developer: Export Logs...**, tick Kiro Logs and KiroLLMLogs. 2. Command Palette, **Kiro: Create Debug Log Zip** (with a workspace open).
Expected [DOCS]: a saved log export and a debug zip. Verify: the output files exist; open the zip and note which files it holds (do not upload it).

**Exercise 3: provoke and fix a custom agent error.**
1. In a scratch project create `.kiro/agents/broken.json` with a trailing comma. 2. Run `kiro-cli`, `/agent list`. 3. Run `/agent schema` and fix the JSON. 4. `/agent list` again.
Expected [DOCS]: the agent is missing or flagged while invalid, then appears after the fix. Not run here (CLI not installed). Verify: it shows in the list. A safe IDE variant: place the file and open the agent picker.

**Exercise 4: exit codes in a headless run (CLI).**
1. `kiro-cli chat --no-interactive --agent does-not-exist "hi"` and read `$LASTEXITCODE` (PowerShell) or `$?`. 2. Add a broken MCP server to a scratch `.kiro/settings/mcp.json` and run with `--require-mcp-startup`.
Expected [DOCS]: exit code 4 for the missing agent; exit code 3 for the failed required MCP server. Not run: CLI absent. Verify: the numeric exit code.

## 10. Sources
- https://kiro.dev/docs/ide/troubleshooting.md ; /cli/troubleshooting.md ; /hooks/troubleshooting.md ; /custom-agents/troubleshooting.md ; /crew/troubleshooting.md ; /reference/exit-codes.md ; /reference/settings.md ; /reference/cli-commands.md ; /privacy-and-security/firewalls.md ; /mcp.md
- https://github.com/kirodotdev/Kiro (issues, via file 19) ; https://github.com/kirodotdev/KiroCrew/issues
- Local read-only checks: `%APPDATA%\Kiro\logs`, `~/.kiro/logs` (names, sizes, first lines), IDE `package.json` and `package.nls.json`, string search in `dist\extension.js`
- Files 02, 07, 08, 10, 15, 16, 17, 19 of this folder
