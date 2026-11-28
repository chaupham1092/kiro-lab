# 08 - MCP (Model Context Protocol) in Kiro

Researched 2026-11-27. Labels: [DOCS] = stated in kiro.dev docs, [VERIFIED] = I ran it (method given), [UNCERTAIN] = conflicting, vague or version dependent (also logged in `_recheck-mcp-powers.md`).
Versions named in the docs pages read: Kiro IDE 1.3 (Tool Search), 1.4.178, 1.4.215, 1.4.236 (OAuth/GitLab/org sign-in); Kiro CLI 2.31, 2.34, 3.2.0, 3.4.0, 3.5.0, 3.6.1. Docs "Page updated" stamps: mcp/security Oct 13 2026, mcp/share Oct 21 2026, mcp/registry Oct 30 2026, mcp/examples Aug 4 2026. Crew mcp-tools page: Nov 18 2026.

**Reading tip [VERIFIED]:** the `.md` twins of kiro.dev docs pages (`https://kiro.dev/docs/mcp/configuration.md`) silently drop JSON lines that contain `{` or `${...}` (code blocks come out as `}` `}` with empty bodies, and `${VAR}` renders as `$`). I fetched the HTML pages (`https://kiro.dev/docs/mcp/configuration/`) to get the real JSON. Anyone scripting against the `.md` twins must know this.

---

## 1. Plain-language explanation

An LLM agent can only read and write what its built-in tools allow. MCP is an open protocol (modelcontextprotocol.io) that lets an agent plug in extra tools, prompts and data from separate programs called **MCP servers**. A server can be a local program Kiro starts on your machine (a "stdio" server) or a web endpoint Kiro connects to (a "remote" HTTP/SSE server). Once connected, the server's tools show up next to Kiro's own tools. Kiro asks your permission before using one (unless you whitelisted it). [DOCS]
Examples listed in Kiro docs: AWS Documentation server (search/read AWS docs), GitHub server, Context7, Chrome DevTools, Playwright, Filesystem, Git, Memory.
Source: https://kiro.dev/docs/mcp , https://kiro.dev/docs/mcp/examples , https://kiro.dev/mcp

Mental model for a beginner: **MCP server = a USB device for the agent. `mcp.json` = the list of devices to plug in.**

## 2. Surface availability  [DOCS]

Table from https://kiro.dev/docs/mcp (verbatim structure):

| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Local (stdio) MCP servers | yes | yes | yes | yes |
| Remote (HTTP/SSE) MCP servers | yes | yes | yes | yes |
| OAuth sign-in for remote MCP servers | yes | yes | Powers only | Powers only |
| MCP config file (JSON) | yes | yes | yes | yes |
| Server-provided prompts and resources | yes | yes | yes | no (no `#` menu) |

- Web/Mobile: remote servers use a URL plus optional headers (for example an `Authorization` header from a secret); the `oauth` block in `mcp.json` is not used. For OAuth services install their Power and press **Authorize**. [DOCS]
- Web loads `.kiro/settings/mcp.json` from your repo, or configure under **Agent Config > Powers & MCP** (https://app.kiro.dev/settings/powers), or upload personal `~/.kiro/settings/mcp.json` to cloud configuration. [DOCS] https://kiro.dev/docs/web/sandbox/mcp
- **[UNCERTAIN] conflict:** the `usage` page says "Remote HTTP/SSE MCP servers are not supported in Web. Only local stdio servers configured in the sandbox are available." The overview table and the Web sandbox page say Web supports remote HTTP/SSE. The Web sandbox page also says MCP settings are unavailable in the "Connections access only" network mode. Treat the usage-page line as stale until verified in a Web session.
- Crew (Kiro Crew 0.13.0+): **Customize > MCP Servers** (earlier: Agent Capabilities > Integrations (MCP)); always-on built-in servers `kirocrew-core` and `kirocrew-cron`; **Discover & Sync** scans MCP config files; **Probe All** checks handshakes; per-tool **Always allow** toggle. [DOCS] https://kiro.dev/docs/crew/capabilities/mcp-tools
- Tool Search (on-demand tool loading) is IDE and CLI only; not Web/Mobile. [DOCS]
- Enterprise: admins can turn MCP off or restrict to a registry (IAM Identity Center / API-key users only; Builder ID and social auth are not subject). Client-enforced, so can be circumvented by someone with local admin. [DOCS] https://kiro.dev/docs/enterprise/governance/mcp , https://kiro.dev/docs/mcp/registry

## 3. Where configuration lives (scopes and precedence)

| Level | Path | Applies to |
|---|---|---|
| Workspace | `.kiro/settings/mcp.json` | current project, can be committed (never commit secrets) |
| User (global) | `~/.kiro/settings/mcp.json` (Windows: `C:\Users\<you>\.kiro\settings\mcp.json`) | all workspaces; IDE and CLI read the same file |
| Agent | `mcpServers` field in a custom agent JSON | that agent only |

[DOCS] https://kiro.dev/docs/mcp/configuration

Precedence when the same server name appears more than once (highest first): **Agent config > Workspace mcp.json > Global mcp.json**. Same name: whole entry from the highest layer wins (no per-field merge); different names: all are loaded (additive). Setting `disabled: true` in a higher layer prevents the server launching. [DOCS]
Note the page's first sentence says "merged with workspace settings taking precedence", and the hierarchy section adds the agent layer. The shallow digest (`kiro-docs-digest.md` section 6) omitted the agent layer. 

Custom agent: `"includeMcpJson": true` adds all servers from user + workspace mcp.json to the agent's own `mcpServers`; `false` limits to the agent's list. [DOCS] https://kiro.dev/docs/mcp/configuration , https://kiro.dev/docs/custom-agents/configuration-reference
In agent `tools` arrays: `@server` = all tools of a server, `@server/tool` = one tool, `@mcp` = all MCP tools. `toolAliases` can rename collisions. [DOCS] custom-agents/configuration-reference
`KIRO_HOME` env var (CLI) overrides the global Kiro directory used for MCP config. [DOCS] https://kiro.dev/docs/reference/cli-commands

Hot reload: saving `mcp.json` or agent files reconciles running servers without restarting the session. Only changed servers restart; key/env reordering is not a change; servers added via `/mcp add` mid-session are preserved. Takes effect at the next idle boundary (between turns). [DOCS]

Workspace trust: in an **untrusted** workspace Kiro does not load workspace custom agents, steering, MCP config or skills, and asks before every MCP tool call even if `autoApprove` lists it. CLI 2.33+ shows "Trust this workspace?" the first time you start in a folder (interactive V3). [DOCS] https://kiro.dev/docs/permissions , https://kiro.dev/docs/mcp/usage

## 4. Opening and editing the config

IDE [DOCS]:
- Command palette (`Ctrl+Shift+P` / `Cmd+Shift+P`): **Kiro: Open workspace MCP config (JSON)** or **Kiro: Open user MCP config (JSON)**.
- Or Kiro panel > **Open MCP Config** icon. The ghost tab lists "MCP Servers" with a "+" (learn-by-playing guide module 07).
- Save the file and servers reconnect automatically. Check the MCP servers tab in the Kiro panel for status.
- Settings (`Ctrl+,`): search "MCP". The docs say "Enable the MCP support setting" but do not name the setting key. [UNCERTAIN]
- Logs: Kiro panel > **Output** tab > dropdown **"Kiro - MCP Logs"**.

CLI [DOCS] https://kiro.dev/docs/reference/cli-commands :
```bash
kiro-cli mcp add --name "fetch" --scope global --command "uvx" --args "mcp-server-fetch"
kiro-cli mcp add --name my-server --command "node server.js" --scope workspace
kiro-cli mcp add --name <server> --url https://mcp.example.com/mcp --oauth-mode enterprise --scope global
kiro-cli mcp add --name <server> --url https://mcp.example.com/mcp --oauth-client-id <client-id>
kiro-cli mcp remove --name my-server --scope workspace
kiro-cli mcp list [workspace|global]
kiro-cli mcp import --file config.json workspace
kiro-cli mcp status --name my-server
kiro-cli mcp idp setup --issuer <URL> --client-id <ID> [--name <NAME>] [--authorization-endpoint <URL>] [--token-endpoint <URL>] [--force]
kiro-cli mcp idp show | remove
```
Give either `--command` (stdio) or `--url` (HTTP), not both. `--agent <AGENT>` writes into an agent's config instead of an mcp.json. `--require-mcp-startup` makes a headless run exit with code 3 if any MCP server fails to start. The full flag table for `add` is longer than what I captured (only `--oauth-mode`, `--agent` rows and the examples were verified in text). [UNCERTAIN: complete flag list; run `kiro-cli mcp add --help`.]
Slash commands in a CLI session [DOCS] https://kiro.dev/docs/reference/slash-commands : `/mcp` (panel of servers and registry status), `/mcp auth <server>` (key `^A`), `/mcp cancel-auth <server>` (`^X`), `/mcp logout <server>` (`^R`), `/tools` (tools and token usage per origin), `/logdump --mcp` (include MCP logs in a bundle), `/config` (review agents, MCP servers, Powers, steering, skills, hooks of the session).
CLI settings [DOCS] https://kiro.dev/docs/reference/settings : `mcp.initTimeout` (ms, default 5000), `mcp.noInteractiveTimeout` (ms, default 30000), `mcp.loadedBefore`; per-server `timeout` (ms) in the server entry, `timeoutMs` accepted in V2, and in V3 from CLI 3.4.0 (if both set, `timeout` wins).

Install links (kiro:// and https) [DOCS] https://kiro.dev/docs/mcp : opening a link shows a confirmation dialog listing the command, args and the *names* (not values) of env vars/headers. Nothing is written until you confirm.

## 5. The `mcp.json` format

Quoted structure from https://kiro.dev/docs/mcp/configuration (HTML page; shortened):
```json
{
  "mcpServers": {
    "local-server-name": {
      "command": "command-to-run-server",
      "args": ["arg1", "arg2"],
      "env": { "ENV_VAR1": "hard-coded-variable", "ENV_VAR2": "${EXPANDED_VARIABLE}" },
      "disabled": false,
      "autoApprove": ["tool_name1", "tool_name2"],
      "disabledTools": ["tool_name3"]
    },
    "remote-server-name": {
      "url": "https://endpoint.to.connect.to",
      "headers": { "HEADER1": "value1" },
      "disabled": false,
      "autoApprove": ["tool_name1"],
      "disabledTools": ["tool_name3"]
    }
  }
}
```

Local (stdio) fields [DOCS]:

| Field | Type | Required | Meaning |
|---|---|---|---|
| `command` | string | yes | executable to start the server |
| `args` | array | no | arguments |
| `env` | object | no | env vars for the server process |
| `disabled` | boolean | no | default false |
| `autoApprove` | array | no | tool names to run without prompting; `"*"` approves all tools |
| `disabledTools` | array | no | tool names hidden from the agent |

Remote fields [DOCS]: `url` (required; HTTPS, or HTTP only for localhost), `headers`, `env`, `oauth` (object), `oauthScopes` (array), `disabled`, `autoApprove`, `disabledTools`. CLI also accepts `timeout`.
Registry-managed entry: `{"type": "registry", "env": {...}, "timeout": 60000}` merges your values over registry defaults (CLI V3 requires this exact declaration form). [DOCS] mcp/registry

Environment variables: write `${NAME}`. In the IDE only variables on an approved list expand; unapproved ones raise a security popup and can be managed in settings under "Mcp Approved Env Vars". [DOCS] Whether the CLI applies the same approval list is not stated. [UNCERTAIN] The registry page example uses `"$GITHUB_TOKEN"` (no braces); the main config page uses `${...}`. Use braces.

Naming rules for tools (else excluded with "The following tools have been excluded due to validation errors"): name <= 64 chars including server prefix; must match `^[a-zA-Z][a-zA-Z0-9_]*$`; description non-empty. Descriptions over 10,000 characters give a warning. [DOCS] https://kiro.dev/docs/mcp
**[UNCERTAIN]** The docs show `autoApprove` entries like `mcp_aws_docs_search_documentation` (server prefix + tool), while agent configs address tools as `@server/tool` and Install-link examples use bare names. Which form `autoApprove` matches (bare tool name vs prefixed) is not stated precisely. Check the name shown in the approval prompt/MCP panel, and test one call before relying on it.

Stdio on Windows (CLI V2): commands resolving to `.exe/.com/.bat/.cmd` on PATH get arguments unchanged; other commands launch via `cmd.exe`; an argument containing a line break fails a `.bat/.cmd` launch. [DOCS]

## 6. Remote servers and OAuth  [DOCS]

All from https://kiro.dev/docs/mcp/configuration.
- Kiro runs the browser OAuth flow itself when a remote server needs it. Most servers use **Dynamic Client Registration (DCR)**: add only `url`, Kiro opens the authorization page.
- Servers without DCR (Figma, Slack, GitHub examples) need your own app: set `oauth.clientId` (+ `clientSecret` for confidential clients such as Figma) and register `redirectUri`. Docs note "clientId and clientSecret both set (CLI only)". [UNCERTAIN whether the IDE supports `clientSecret`; the Figma example has no IDE caveat.]
- `oauth` fields: `clientId`, `clientSecret`, `redirectUri`, `clientMetadataUrl` (HTTPS URL of a Client ID Metadata Document), `oauthScopes`, `mode` (`browser` default, `enterprise`, `auto`; IDE 1.4.236+, CLI V3 3.5.0+). Never set both `clientMetadataUrl` and `clientId` (clientId wins).
- `redirectUri` must be `http` with host `127.0.0.1` or `localhost`; formats: full URL, `host:port`, `:port`, or omitted (random port). Default callback path is `/oauth/callback`, or `/kiro-mcp/oauth/callback` in IDE 1.4.215+ and CLI 3.5.0 / 3.6.0 (back to `/oauth/callback` in CLI 3.6.1+). Hosted metadata document: `https://kiro.dev/oauth/client-metadata.json`.
- Scopes: top-level `oauthScopes` or `oauth.oauthScopes`. Which wins depends on client and version (V2 CLI: nested; V3 CLI 3.4.0+ and IDE 1.4.215+: top-level). Default requested scopes if none: `openid, email, profile, offline_access`. If scope errors occur, use `"oauthScopes": []`.
- Token expired and no refresh token: Kiro re-runs browser auth automatically; the IDE MCP panel shows a warning and a **Re-authenticate** button.
- Organization sign-in: a top-level `identityProvider` block (`issuer`, `clientId`, optional `name`, `authorizationEndpoint`, `tokenEndpoint`) in the **user-level** file only; servers choose `oauth.mode`. Ignored in workspace files and in Kiro CLI V2 sessions.
- Troubleshooting: "OAuth issuer mismatch" - compare `authorization_servers[0]` from `/.well-known/oauth-protected-resource` to `issuer` in RFC 8414 metadata character-for-character (a trailing slash matters).

## 7. Using MCP tools  [DOCS] https://kiro.dev/docs/mcp/usage

- Just ask in the domain of the server ("Search AWS documentation for S3 bucket versioning"); Kiro picks the tool.
- IDE explicit form: `#[aws-docs] search_documentation Tell me about AWS Lambda` (server + tool).
- Approval: each tool call prompts Approve/Deny until you add the tool to `autoApprove`. In an untrusted workspace every call prompts regardless.
- IDE MCP panel (Kiro icon in activity bar > MCP servers tab): connection status, per-tool Enable/Disable, right-click a server for Reconnect, Disable, Disable All Tools, Enable All Tools, Show MCP Logs.
- `disabledTools` in JSON permanently hides tools (block delete/force-push, reduce clutter, enforce team policy).
- **Prompts and resource templates:** type `#` in chat, entries with an MCP icon are server-provided prompts or resource templates. Prompts with arguments show an inline form. User-initiated only. Not on Mobile.
- **Elicitation:** a server can pause a tool and ask you for input (inline form: text, number, checkbox, select) or send you to a URL (**Open** button). You can submit, decline or dismiss. CLI supports it in local V3 sessions from 2.34.
- Permission rules can target MCP: `capability: mcp`, `match: ["my-server/*"]`, `effect: allow` (permissions.yaml, see https://kiro.dev/docs/permissions).

## 8. Tool Search (on-demand tool loading)  [DOCS] https://kiro.dev/docs/mcp/tool-search

Problem: preloading every MCP tool definition eats context. Tool Search indexes tool names/descriptions, gives the model a compact list, loads a tool's full schema only when needed, then calls it through normal permission and hook checks.
- IDE 1.3+ uses it automatically. CLI 2.31+ local V3 sessions use it by default. No effect if no MCP servers configured.
- V2 sessions: opt-in, `kiro-cli settings toolSearch.enabled true`; thresholds `toolSearch.minPct` (default 5) and `toolSearch.minTokens` (default 50000); set both `0` to always activate.
- Observe: IDE/V3 activity shows `tool_load` before `tool_call`; V2 `/tools` shows lower token use.
- V3: saved thresholds are only applied when `toolSearch.enabled` is also saved (CLI 2.31.1+).

## 9. Security  [DOCS] https://kiro.dev/docs/mcp/security

- A stdio server is code on your machine with your user's file, env and network access, and its own actions need no per-action approval. Kiro does not vet third-party servers.
- Optional: `mcpSandboxing: true` in the local command sandbox config runs stdio servers inside the OS sandbox; does not affect remote servers.
- Use `${ENV}` references, fine-grained tokens, rotate keys; do not commit `mcp.json` with credentials; `chmod 600` the files on Unix.
- Auto-approve only read-only, trusted, frequently used tools. Use `disabledTools` for dangerous operations.
- Incident steps: disable server, revoke tokens, check connected service for unauthorized activity, report to maintainer.
- Writes to `.kiro/settings/` and `~/.kiro/settings/` are always denied to the agent's write tools (so the agent cannot rewrite its own MCP/permission config); see https://kiro.dev/docs/permissions. [DOCS] This means the agent cannot edit `mcp.json` itself under default rules; a human edits it. [UNCERTAIN] whether `kiro-cli mcp add` or `/mcp add` are exempt (they are user commands, not agent writes).
- Web: stdio servers run inside the cloud sandbox with the agent's access and outside its tool sandbox; tokens for Power OAuth are encrypted at rest and not exposed to the sandbox. [DOCS]

## 10. Directory and sharing

- Directory: https://kiro.dev/mcp  [VERIFIED by fetch 2026-11-27]. Lists curated servers with Local/Remote tag and prerequisites. Seen: Docling, BNB Chain, Apify, PingCAP (TiDB), CrowdStrike, Terraform, Postman, GitHub (Remote), Pinecone, Chrome DevTools, Playwright, Sequential Thinking, Context7, Filesystem, GCP, Git, Memory, AWS Documentation, Azure, MongoDB, Web Search (Brave). Several entries say "Also consider the power that adds expert context". Builders can submit a server.
- Install link schema [DOCS] https://kiro.dev/docs/mcp/share : `https://kiro.dev/launch/mcp/add?name=<server-name>&config=<url-encoded-config>`; `config` is URL-encoded JSON of one server entry. Badge image: `https://kiro.dev/images/add-to-kiro.svg`.
  [VERIFIED] I built a link in Node with `encodeURIComponent(JSON.stringify(config))` and decoded it back with `new URL(link).searchParams.get("config")`: round-trip equal (`true`). Example output: `https://kiro.dev/launch/mcp/add?name=mini-mcp&config=%7B%22command%22%3A%22node%22%2C%22args%22%3A%5B%22mini-mcp.js%22%5D%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D`. I did not open it in Kiro (that would change user config).
- Other sources named in docs: official MCP Registry, the modelcontextprotocol GitHub org, npm/PyPI searches for `mcp-server`.

## 11. How to author a minimal MCP server

The MCP stdio transport is newline-delimited JSON-RPC 2.0 on stdin/stdout. A server must answer `initialize`, `tools/list` and `tools/call`; ignore notifications (no `id`). Never print logs to stdout (stderr is for logs). Protocol version used in the test: `2025-06-18` (the docs link that spec revision). [DOCS for spec link; protocol behavior VERIFIED below]

### 11a. Zero-dependency Node server  [VERIFIED]
Tested 2026-11-27 with Node v22.15.0 in `%TEMP%\kiro-lab-mcp-powers` (since deleted), by piping four JSON-RPC lines into it.

`mini-mcp.js`
```js
// zero-dependency MCP server over stdio (newline-delimited JSON-RPC 2.0)
const readline = require("node:readline");
const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const tools = [{
  name: "add",
  description: "Add two numbers and return the sum.",
  inputSchema: { type: "object", properties: { a: { type: "number" }, b: { type: "number" } }, required: ["a", "b"] },
}];
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  const req = JSON.parse(line);
  if (req.id === undefined) return; // notifications need no reply
  const reply = (result) => send({ jsonrpc: "2.0", id: req.id, result });
  if (req.method === "initialize") {
    reply({ protocolVersion: req.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "mini-mcp", version: "1.0.0" } });
  } else if (req.method === "tools/list") {
    reply({ tools });
  } else if (req.method === "tools/call" && req.params.name === "add") {
    const { a, b } = req.params.arguments;
    reply({ content: [{ type: "text", text: String(a + b) }] });
  } else {
    send({ jsonrpc: "2.0", id: req.id, error: { code: -32601, message: "Method not found" } });
  }
});
```
Smoke test (PowerShell) and observed output:
```powershell
$lines=@('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"t","version":"0"}}}','{"jsonrpc":"2.0","method":"notifications/initialized"}','{"jsonrpc":"2.0","id":2,"method":"tools/list"}','{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"add","arguments":{"a":2,"b":40}}}')
$lines | node mini-mcp.js
```
Observed (3 reply lines, none for the notification):
```
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-06-18","capabilities":{"tools":{}},"serverInfo":{"name":"mini-mcp","version":"1.0.0"}}}
{"jsonrpc":"2.0","id":2,"result":{"tools":[{"name":"add","description":"Add two numbers and return the sum.","inputSchema":{...}}]}}
{"jsonrpc":"2.0","id":3,"result":{"content":[{"type":"text","text":"42"}]}}
```
Limit: this hand-rolled server is a teaching device (no pagination, no input validation, no `ping`). Real servers should use an SDK.
I did not test it inside Kiro (would require changing a Kiro mcp.json; the user rule forbids it). Config to use it [DOCS format, untested in Kiro]:
```json
{ "mcpServers": { "mini-mcp": { "command": "node", "args": ["mini-mcp.js"], "autoApprove": [] } } }
```
Use an absolute path in `args` if the workspace root is not the server's folder. [UNCERTAIN: docs do not state the server's working directory; assume the workspace root and prefer absolute paths.]

### 11b. Official TypeScript SDK version  [VERIFIED]
Tested with `@modelcontextprotocol/sdk` 1.32.2 and `zod` 4.6.7, installed locally (`npm install`) in the scratch folder, then exercised by an SDK `Client` over stdio: `listTools()` returned `[ 'add' ]`, `callTool` returned `{"content":[{"type":"text","text":"42"}]}`.
```js
// sdk-server.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
const server = new McpServer({ name: "mini-mcp-sdk", version: "1.0.0" });
server.registerTool("add",
  { description: "Add two numbers and return the sum.", inputSchema: { a: z.number(), b: z.number() } },
  async ({ a, b }) => ({ content: [{ type: "text", text: String(a + b) }] }));
await server.connect(new StdioServerTransport());
```
Config: `{"mcpServers":{"mini-mcp-sdk":{"command":"node","args":["sdk-server.mjs"]}}}` (the project needs the `node_modules` from `npm install @modelcontextprotocol/sdk zod`). The Kiro docs' own "Resources for custom server development" list Python and Node template links with empty URLs ([DOCS] mcp/usage and mcp/examples), so the official modelcontextprotocol.io pages are the real source. Python SDK path (FastMCP / `mcp` package) was not tested; Python 3.13.1 is available but I did not install packages.

## 12. Interactions with other Kiro features
- **Steering:** the learn-by-playing module adds `.kiro/steering/behavior.md` telling Kiro to call MCP tools (memory `create_entities`, `sequentialthinking`). Steering can instruct tool use; MCP provides the tools. [DOCS] https://kiro.dev/docs/guides/learn-by-playing/07-extending-kiro-with-mcp
- **Hooks:** tool-use hook matchers accept `@mcp`, `@<server>`, `@<server>/<tool>`; Tool Search calls still pass hook checks. [DOCS] custom-agents reference and tool-search
- **Powers:** a Power bundles an MCP config + skills and loads on keyword (see file 09). Plugin-format powers' servers are managed internally and are not written to `~/.kiro/settings/mcp.json`; legacy POWER.md powers register under a Powers section of it. [DOCS]
- **Custom agents:** `mcpServers`, `includeMcpJson`, `tools` selectors, `permissions` capability `mcp`.
- **Permissions:** MCP calls are evaluated by the permission system (deny > ask > allow per digest; trust-aware).
- **Crew:** same MCP servers, own panel; calls go through the same approval pipeline (auto in Autopilot).

## 13. Limits and gotchas
- Tool name regex and 64-char limit (server prefix counts) can silently exclude tools.
- `autoApprove` does not override an untrusted workspace; every call still asks.
- Web: MCP unavailable in "Connections access only" network mode; remote support conflicting in docs (see section 2).
- Windows: `npx`/`uvx` must be on PATH; V2 launches non-exe commands through `cmd.exe`.
- Registry mode hides any server not in the registry, including your own; entries must be `{"type":"registry"}` in CLI V3.
- The agent cannot edit `.kiro/settings/mcp.json` with its write tools by default.
- `.md` twins of the docs drop JSON lines (section top).

## 14. Common beginner misconceptions
1. "MCP servers run inside Kiro's sandbox." No: by default they run outside it with your user's rights (opt in via `mcpSandboxing`).
2. "Adding a server = Kiro will use it silently." No: each tool call asks, unless in `autoApprove`.
3. "Workspace mcp.json is private." It is a normal repo file; secrets belong in env vars.
4. "More MCP servers = better." Each adds tool definitions to context; Tool Search and Powers exist to limit this.
5. "Powers are different from MCP." A power usually wraps an MCP server plus guidance.
6. "I must restart Kiro after editing mcp.json." No: save triggers reconnect/hot-reload.

## 15. Exercises

**Ex 1 - Build and smoke-test a server (no Kiro changes).**
Create the file from 11a in a scratch folder (not your home `.kiro`). Run the smoke test. Expected: three JSON lines; the third contains `"text":"42"`.
Automated check: a script spawns `node mini-mcp.js`, writes the four lines, reads stdout, asserts exactly 3 lines, `result.tools[0].name === "add"` and `result.content[0].text === "42"`.

**Ex 2 - Connect it to Kiro in a throwaway workspace.**
In a scratch project (not this repo) create `.kiro/settings/mcp.json` with the config in 11a (absolute path in `args`). Open the folder in Kiro IDE, trust the workspace. Expected: MCP servers tab shows `mini-mcp` connected with 1 tool `add`; asking "Use the add tool to add 2 and 40" shows an approval prompt, then answer 42. Expected check: the Output > "Kiro - MCP Logs" channel shows the connection; the approval prompt names the tool.
Learner verification: screenshot of the MCP tab; checker can parse `mcp.json` (valid JSON, `mcpServers.mini-mcp.command === "node"`).

**Ex 3 - Auto-approve and disable.**
Add `"autoApprove": ["add"]`, save (no restart). Expected: next call runs without a prompt in a trusted workspace. Then replace with `"disabledTools": ["add"]`. Expected: the tool disappears from the server's tool list and Kiro cannot call it. Note which `autoApprove` name form worked (bare `add` vs prefixed) and report it; this resolves an [UNCERTAIN] item.

**Ex 4 - Share it.**
Generate an install link with the snippet in section 10 (`encodeURIComponent(JSON.stringify(config))`). Expected: URL starts `https://kiro.dev/launch/mcp/add?name=mini-mcp&config=%7B`; decoding the `config` parameter returns the original JSON. Checker: decode and deep-compare. Do not click it in a real profile unless you want it added.

## 16. Source URLs
https://kiro.dev/docs/mcp , /mcp/configuration , /mcp/usage , /mcp/tool-search , /mcp/examples , /mcp/security , /mcp/registry , /mcp/share , /web/sandbox/mcp , /crew/capabilities/mcp-tools , /enterprise/governance/mcp , /guides/learn-by-playing/07-extending-kiro-with-mcp , /reference/cli-commands , /reference/slash-commands , /reference/settings , /custom-agents/configuration-reference , /permissions (all under https://kiro.dev/docs/). Directory: https://kiro.dev/mcp . Powers blog: https://kiro.dev/blog/introducing-powers/ . Protocol: https://modelcontextprotocol.io/specification/2025-06-18 (linked from the docs; not read in full by me).
