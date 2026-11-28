# Recheck list: MCP, Powers, Skills (files 08 and 09)

Date: 2026-11-27. Each [UNCERTAIN] item in 08-mcp.md and 09-powers-and-skills.md, then the shallow-digest corrections.

## [UNCERTAIN] items (15)
1. Remote HTTP/SSE MCP on Kiro Web: overview table and Web sandbox page say supported; `mcp/usage` says "not supported in Web". Test in a Web session. (08 s2)
2. IDE settings toggle: docs say "Enable the MCP support setting" without naming it. (08 s4)
3. Full flag list of `kiro-cli mcp add`: only part captured. Run `kiro-cli mcp add --help`. (08 s4)
4. Whether CLI also enforces the approved-env-var list (`Mcp Approved Env Vars`) for `${VAR}` expansion; docs describe it for the IDE. The registry page example uses `$VAR` without braces. (08 s5)
5. `autoApprove` entry form: docs examples use prefixed names (`mcp_aws_docs_search_documentation`); other places use bare tool names or `@server/tool`. Exercise 3 asks the learner to find out. (08 s5)
6. OAuth `clientSecret`: docs say "CLI only" in one place; the Figma example carries no IDE caveat. (08 s6)
7. Whether `kiro-cli mcp add` / `/mcp add` can write `.kiro/settings/mcp.json` although agent writes there are "always denied" by permissions. Likely exempt (user action) but not stated. (08 s9)
8. Working directory of a stdio MCP server started from `mcp.json` (relative `args` paths). Use absolute paths. (08 s11a)
9. Plugin-format `plugin.json`: which fields Kiro enforces (Kiro page lists `version`, `description`, `author`, `keywords` as required; spec marks only `$schema` and `name`). (09 A3)
10. `mcp.json` server `type` value for remote servers in powers: `streamable-http` (spec reference) vs `http` (datadog legacy example) vs omitted (neon). (09 A3)
11. Power activation mechanism: exact keyword match or model judgement; not documented. (09 A4)
12. Semantics of the custom-agent field `includePowers` (seen only in a field list). (09 A4)
13. Process to get a power listed in kiro.dev/powers (only a "Kirobuilders: share it" call to action seen). (09 A6)
14. Do custom agents load skills by default? Skills page: no, add `skill://` resources. Custom-agents reference: they inherit default steering, skills, AGENTS.md unless `chat.disableInheritingDefaultResources`. Conflict or version difference. (09 B4)
15. `allowed-tools` frontmatter in SKILL.md: listed as experimental by the Power Builder reference, not in Kiro's skills page. (09 B5)
(Also labelled UNCERTAIN in text: generic keywords causing accidental activation, which is my reasoning not a docs claim.)

## Docs-site defect found (not a Kiro behaviour)
The `.md` twins on kiro.dev drop JSON/`${}` lines (empty code blocks, `${VAR}` shown as `$`). Any extractor reading `https://kiro.dev/docs/*.md` will miss config examples. Use the HTML page. Affects at least mcp, mcp/configuration, mcp/examples-adjacent pages and the learn-by-playing MCP module.

## Where the shallow digest (`kiro-docs-digest.md`) was wrong or incomplete
- Section 6: says workspace overrides user. Docs give three layers: Agent config > Workspace > Global, same-name entries replace whole (no field merge).
- Section 6: omits `autoApprove` (incl. `"*"`), `disabledTools`, `disabled`, tool-name validation, env-var approval, install links (`https://kiro.dev/launch/mcp/add?...`), Tool Search (IDE 1.3+, CLI 2.31+ V3 default), prompts/resources via `#`, elicitation, org sign-in, registry/governance, `mcpSandboxing`, and that stdio servers run outside the sandbox by default.
- Section 6: "OAuth for remote servers in IDE/CLI" is right but on Web/Mobile OAuth works only through Powers.
- Section 7: Skills locations and mechanics missing: `.kiro/skills/` (workspace), `~/.kiro/skills/` (global), SKILL.md frontmatter rules, `/skill-name` invocation, `skill://` resources for custom agents. Powers are not Web-only-IDE: Install = IDE yes, CLI V3, Web yes, Mobile yes; Create = IDE, CLI V3 only.
- Section 7: "install from catalog, GitHub or a local dir" now also includes GitLab (IDE 1.4.236) and `/powers install` / `kiro-cli powers install` in CLI V3.
- Digest silent on how plugin-format and legacy powers register MCP servers differently.
- Hook matcher `@powers` in digest line 35 was not rechecked by me.

## Housekeeping
Scratch folders `%TEMP%\kiro-research-mcp` and `%TEMP%\kiro-lab-mcp-powers` were deleted at the end. No global npm/pip installs; the `npm install` of `@modelcontextprotocol/sdk` and `zod` was local to the scratch folder.
