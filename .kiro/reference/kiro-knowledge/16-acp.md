# 16. ACP (Agent Client Protocol)

Research basis: kiro.dev Markdown twins fetched 2026-11-27 (`/docs/acp.md`, `/docs/cli/acp.md`, `/docs/cli/v3/acp-migration.md`, `/docs/cli/agent-harness.md`, `/docs/reference/cli-commands.md`) plus the protocol site https://agentclientprotocol.com (cited by Kiro, not re-read). Labels: [DOCS], [VERIFIED], [UNCERTAIN].
Local check: `kiro-cli` is not installed here ([VERIFIED]), so `kiro-cli acp` was not started. The protocol was not exercised; everything is [DOCS]. No editor config was modified.

## 1. Plain-language explanation
ACP is an open standard (like LSP for language servers) that lets an editor or app talk to an AI coding agent over JSON-RPC. "Editor" is the client, the agent is Kiro. Because Kiro speaks ACP, JetBrains IDEs, Zed and other ACP editors can use the Kiro agent without a custom plugin. Kiro's own apps (IDE, CLI, Web, Mobile) are also ACP clients of the same harness. [DOCS: acp, cli/acp]

ACP and MCP are different. ACP connects a **client to the agent** (how you control it). MCP connects the **agent to tools and data** (what it can use). [DOCS: acp]

## 2. Precise mechanics

### 2.1 How Kiro exposes it
```
kiro-cli acp
kiro-cli acp --agent-engine=v3
kiro-cli acp --agent-engine v3 --auth-method client
kiro-cli acp --login
```
- `kiro-cli acp` is a **hidden** subcommand (not in `kiro-cli --help`). The client spawns it and talks over stdin/stdout. Messages are JSON-RPC 2.0; on V3, newline-delimited (one JSON object per line). [DOCS: reference/cli-commands, v3/acp-migration]
- Flags [DOCS: reference/cli-commands]:

| Flag | Meaning |
|---|---|
| `--agent-engine <v3|v2|v1>` | Harness; overrides setting `acp.agentEngine` |
| `--auth-method cli|client` (alias `--authMethod`) | Who answers token requests: CLI login (default) or the client via `_kiro/auth/getAccessToken` (V3 only) |
| `--login` | Run Kiro sign-in in the terminal, then exit without starting the server |
| `--agent`, `--model`, `--effort`, `--trust-all-tools`/`-a`, `--trust-tools` | **V2 only**; rejected with `--agent-engine v3` |

- Harness choice: with neither the flag nor `acp.agentEngine`, 3.0.0+ starts V3 unless a V2-only flag is present, Kiro recognises a client that still needs V2, or the machine cannot run V3. `chat.agentEngine` is **not** consulted. Save a default: `kiro-cli settings acp.agentEngine v3` (CLI 2.36+). CLI 3.2.0+ ignores an invalid saved value and warns on stderr. [DOCS: agent-harness, cli/acp]
- V3 defaults for new sessions (3.5.0+): `chat.defaultAgent` and `chat.defaultModel` are applied on `session/new`; a client-chosen `_meta.kiro.modeId`/`modelId` wins; unavailable defaults produce stderr warnings; Kiro waits up to 10 seconds for the model change. [DOCS]
- 3.6+: when running on V3, eligible V2 agent configs are auto-upgraded before start; disable with `chat.enableAutoAgentUpgrade false`. [DOCS]
- Sign-in: 2.37+: if signed out, `initialize` offers one auth method and every other request returns authentication-required. A client declaring terminal auth (`clientCapabilities.auth.terminal: true`, or `_meta["terminal-auth"]: true`, or ACP v2 `capabilities.auth.terminal`) is offered "Log in to Kiro"; otherwise the user is told to run `kiro-cli login`. Reconnect afterwards. [DOCS: cli/acp]
- Logs: `KIRO_LOG_LEVEL=debug kiro-cli acp`, `KIRO_CHAT_LOG_FILE=<path>`; default `kiro-chat.log` under the Kiro log dir. [DOCS]

### 2.2 Editors and exact config [DOCS: cli/acp]
Use the **full path** to `kiro-cli` because IDEs often do not inherit shell PATH (find with `which kiro-cli`; commonly `~/.local/bin/kiro-cli`; on Windows installs go under the user's `.local\bin` per the installer, [UNCERTAIN: Windows path not stated on the ACP page]).

JetBrains (IntelliJ IDEA, WebStorm, PyCharm...; via AI Assistant): AI Chat tool window -> settings button -> **Add Custom Agent**, edit `~/.jetbrains/acp.json`:
```json
{
  "agent_servers": {
    "Kiro Agent": {
      "command": "/full/path/to/kiro-cli",
      "args": ["acp"]
    }
  }
}
```
The agent then appears in the AI Chat mode selector. JetBrains docs: https://www.jetbrains.com/help/ai-assistant/acp.html

Zed (`~/.config/zed/settings.json`):
```json
{
  "agent_servers": {
    "Kiro Agent": {
      "type": "custom",
      "command": "~/.local/bin/kiro-cli",
      "args": ["acp"],
      "env": {}
    }
  }
}
```
Pick "Kiro Agent" in Zed's AI panel. Zed docs: https://zed.dev/docs/ai/external-agents#custom-agents

Other editors: spawn `kiro-cli acp` and speak JSON-RPC over stdio. Which other editors are officially supported by name is not listed by Kiro. [UNCERTAIN]

### 2.3 Protocol surface [DOCS: cli/acp, v3/acp-migration]
Core methods (v2 page): `initialize`, `session/new`, `session/load`, `session/prompt`, `session/cancel`, `session/set_mode`, `session/set_model` (v2 only). V3 can additionally advertise `authenticate`, `session/list`, `session/fork`, `session/set_config_option` (`configId: "model"` or `"effortLevel"`). V3 does **not** implement `session/set_model`.
Agent capabilities advertised (v2 page): `loadSession: true`, `promptCapabilities.image: true`.
Minimal handshake example from the docs (kept short): client sends `initialize` with `protocolVersion: 1`, `clientCapabilities` (`fs.readTextFile`, `fs.writeTextFile`, `terminal`) and `clientInfo`; Kiro replies with `agentCapabilities` and `agentInfo {name: "kiro-cli"}`; client then calls `session/new` with `cwd` and `mcpServers`, then `session/prompt` with `sessionId` and a content array.
Updates arrive as `session/update` notifications. V3 `sessionUpdate` values: `user_message_chunk`, `agent_message_chunk`, `agent_thought_chunk`, `tool_call`, `tool_call_update`, `available_commands_update`, `current_mode_update`, `config_option_update`, `session_info_update` (dispatch on `_meta.kiro.kind`, e.g. `context_usage`, `turn_completion`, `turn_end`, `steering_queued`).
Rules for clients [DOCS: acp]: read capabilities from `initialize`; enable Kiro extensions only when listed in `agentCapabilities._meta.kiro.extensionMethods`; ignore unknown methods/metadata; return a JSON-RPC error for unsupported agent-to-client requests so the agent never hangs. Do not infer features from the Kiro version. ACP `protocolVersion` is 1 for both v2 and V3 servers, so it cannot tell them apart.
Key V3 behaviours: register `session/update` handler **before** `session/new`/`session/load` (live updates are not buffered); settle a turn from the `session/prompt` response, not a `TurnEnd` event; resend client-owned `mcpServers` and `cwd` on `session/load`; do not read `~/.kiro/sessions/cli/` (use `session/list`); permission requests use standard `options[]` with optional `_meta.kiro.consent`; MCP annotations are untrusted hints.
v2-only extension methods `_kiro.dev/commands/execute|options|available`, `_kiro.dev/mcp/oauth_request|server_initialized`, `_kiro.dev/compaction/status`, `_kiro.dev/clear/status`, `_session/terminate`: replaced in V3 by `_kiro/...` methods (`_kiro/mcp/status`, `_kiro/session/context`, `_kiro/session/compact`, `_kiro/account/getUsage`, `_kiro/workflow/*`, `_kiro/openExternalUrl`, `_kiro/mcp/resetServer`) when advertised. `/guide` and `/stats` are marked retired for V3 ACP clients. [DOCS]

### 2.4 Which Kiro surfaces use ACP [DOCS: acp]
IDE, CLI, Web, Mobile are first-party clients of the same harness (standard ACP plus Kiro extensions: live Steering, Specs, richer permissions, context tracking). Third-party editors get the standard capabilities they implement. A shared harness does not make the UI identical.

## 3. Surface availability
- CLI: `kiro-cli acp` is the entry point for third-party editors. [DOCS]
- IDE/Web/Mobile: use ACP internally; no user-facing setup. [DOCS]
- Crew: Kiro Crew uses ACP natively for sessions (the Crew memory page mentions "Session-based (ACP native)"); not described on the ACP pages. [DOCS: crew/features/memory] / [UNCERTAIN] for details.
- Editor clients named by Kiro: JetBrains IDEs, Zed, "other ACP-compatible editors". [DOCS]

## 4. Interactions
- Same harness means Steering, agents, hooks, permissions, Skills and MCP servers apply when available for the session. [DOCS]
- MCP: client can pass `mcpServers` on `session/new`; Kiro's own MCP config also loads. [DOCS]
- Permissions: persistent "always allow" choices write capability rules through the V3 permission flow. [DOCS]
- Auth: `--auth-method client` for clients that manage tokens; tokens must not be logged. [DOCS]
- Harness settings: `acp.agentEngine` vs `chat.agentEngine` are independent. [DOCS]

## 5. Limits and gotchas
- Full path needed in editor config; relative `kiro-cli` often fails. [DOCS]
- The CLI v2 `/docs/cli/acp` page documents v2 extension methods that V3 removed; do not build against them for V3. [DOCS]
- `kiro-cli acp --agent x` forces V2. [DOCS]
- Stdout must carry only protocol messages; do not print to stdout in wrappers. (Implied by "newline-delimited JSON-RPC over stdio"; [UNCERTAIN] as an explicit rule.)
- Remote replay marks are not guaranteed. [DOCS]
- Example `agentInfo.version: "1.5.0"` on the page is illustrative only. [UNCERTAIN]

## 6. Beginner misconceptions
1. "ACP is a Kiro feature for tools like databases." That is MCP.
2. "Zed/JetBrains run a different Kiro." They run the same agent process via `kiro-cli acp`.
3. "Editor plugin installs Kiro for me." Install and sign in to `kiro-cli` first.
4. "`--agent`/`--model` flags work with ACP V3." They are V2-only; use config options instead.

## 7. Hands-on exercises
A. Safe protocol read (no install). Read `https://kiro.dev/docs/cli/acp.md`; list the three editor setups and their config file paths. Expected: JetBrains `~/.jetbrains/acp.json`, Zed `~/.config/zed/settings.json`. Checker: string match of paths and the `agent_servers` key.
B. With `kiro-cli` installed. Run `kiro-cli --help` and confirm `acp` is not listed (the docs say it is a hidden subcommand), then run `kiro-cli settings acp.agentEngine` (read-only) and expect it to print nothing/unset or a saved `v1`, `v2` or `v3`. Checker: absence of the word `acp` among the listed subcommands.
C. Handshake by hand (optional, advanced; needs install). In a scratch folder run `kiro-cli acp --agent-engine=v3`, paste one line `{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{},"clientInfo":{"name":"lab","version":"0"}}}`. Expected: one JSON line response containing `agentCapabilities` (and `loadSession`), or an authentication-required result if signed out. Verify by parsing the line as JSON. Never paste real tokens. Not run by the researcher.
D. Editor wiring (Zed or JetBrains user). Add the snippet from section 2.2 with the full path; expected: "Kiro Agent" appears in the agent picker/mode selector. Revert the config file afterwards if it was only a test.

## 8. Sources
https://kiro.dev/docs/acp.md, https://kiro.dev/docs/cli/acp.md, https://kiro.dev/docs/cli/v3/acp-migration.md, https://kiro.dev/docs/cli/agent-harness.md#acp-clients, https://kiro.dev/docs/reference/cli-commands.md (kiro-cli acp), https://kiro.dev/docs/crew/features/memory.md (ACP native sessions mention), https://agentclientprotocol.com/get-started/introduction (linked by Kiro), https://www.jetbrains.com/help/ai-assistant/acp.html, https://zed.dev/docs/ai/external-agents#custom-agents.
