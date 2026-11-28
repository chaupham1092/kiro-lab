# 09 - Powers and Agent Skills

Researched 2026-11-27. Labels: [DOCS], [VERIFIED] (method given), [UNCERTAIN] (also logged in `_recheck-mcp-powers.md`).
Docs "Page updated": powers Nov 12 2026, powers/installation Nov 18 2026, powers/create Oct 8 2026, skills Nov 18 2026, crew skills Sep 25 2026. Versions named: Kiro IDE 1.0.437 (cloud-synced Powers listed), 1.4.26 (manifest metadata, CLI-installed powers appear in IDE), 1.4.178 (large skills load in full), 1.4.236 (GitLab import); Kiro CLI V3 for powers.
Agent Plugins specification: v1.0.0 (https://agent-plugins.org). Agent Skills standard: https://agentskills.io (spec at https://agentskills.io/specification).

---

## Part A - Powers

### A1. Plain-language explanation
A **power** is an installable package that gives Kiro both *tools* (an MCP server) and *know-how* (instructions) for one technology, for example Stripe, Supabase, Figma or Neon. Instead of loading every MCP tool all the time, Kiro looks at what you are talking about and loads only the matching power. Say "payment" and a payments power switches on; move to databases and it switches off while the database power switches on. [DOCS] https://kiro.dev/docs/powers
Origin: launched in a Kiro blog post (https://kiro.dev/blog/introducing-powers/) as an IDE feature built on a `POWER.md` file; it now follows an open packaging standard. [DOCS]

### A2. Surface availability  [DOCS] https://kiro.dev/docs/powers
| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Install and use powers | yes | V3 only | yes | yes |
| Create powers | yes | V3 only | no | no |
- "v3" in the CLI column means Kiro CLI V3 sessions (local). Installing/uninstalling is not supported in cloud sessions. [DOCS] powers/installation
- Web: manage under **Agent Config > Powers & MCP** (https://app.kiro.dev/settings/powers/catalog): **Install from catalog** or **Upload folder**; enabled powers load when the sandbox starts. OAuth powers show **Authorize** / **Disconnect**. You can also upload a local `powers/` folder via Configuration Sync. [DOCS] web/sandbox/mcp
- Cloud-synced Powers (managed in Kiro Web) show in the IDE Installed list from IDE 1.0.437, with a cloud indicator; bundled MCP config stays attached to the power. [DOCS]
- Crew has its own "skills" concept (section B9), not Powers.

### A3. What is inside a power (two formats)

**Current: Agent Plugins format (recommended for new powers)** [DOCS] https://kiro.dev/docs/powers/create
```
my-power/
  plugin.json        # required manifest
  mcp.json           # optional MCP server config
  skills/            # optional Agent Skills
    setup/
      SKILL.md
      scripts/       # optional
      references/    # optional
```
`plugin.json` required fields per the Kiro page: `$schema`, `name`, `version`, `description`, `author` (object, `name` minimum; `email`, `url` optional), `keywords` (array of activation words). Optional: `homepage`, `repository`, `license`.
Minimal example (from the page):
```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "supabase",
  "version": "1.0.0",
  "description": "Build fullstack applications with Supabase's Postgres database, authentication, storage, and real-time subscriptions",
  "author": { "name": "Supabase" },
  "keywords": ["database", "postgres", "auth", "storage", "realtime", "backend", "supabase", "rls"]
}
```
Name rules: Kiro page says "kebab-case, no spaces". The Kiro Power Builder reference says: 1-64 chars, `a-z 0-9 - .`, no `--` or `..`, start and end alphanumeric. The spec marks only `$schema` and `name` as required; Kiro's page requires more. [UNCERTAIN how strictly Kiro enforces `version`, `description`, `author`, `keywords`; supply all of them.] Changing `name` after install may require uninstall/reinstall. [DOCS] Unknown top-level fields are reported and ignored (Power Builder reference, spec v1.0.0). [DOCS: https://github.com/kirodotdev/powers/tree/main/power-builder/skills/agent-plugins-reference]

`mcp.json` inside a power (plugin form) [DOCS]:
```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "supabase-local": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase"],
      "env": { "SUPABASE_URL": "${SUPABASE_URL}", "SUPABASE_ANON_KEY": "${SUPABASE_ANON_KEY}" }
    }
  }
}
```
Per the spec reference: stdio needs `type`, `command` (single executable token), optional `args`, `env`, `cwd` (must start `./`, `${PLUGIN_ROOT}` or `${PLUGIN_DATA}`); env keys cannot be `PLUGIN_ROOT`/`PLUGIN_DATA`. A `streamable-http` server needs `type`, `url` (HTTPS for non-loopback) and optional headers. **[UNCERTAIN]** The kirodotdev/powers `datadog/mcp.json` uses `"type": "http"` and neon's omits `type`; the spec reference says `"streamable-http"`. Examples in the repo are legacy-format powers, so I treat `streamable-http` as authoritative for plugin format but did not test it.
Kiro namespaces server names on install: `supabase-local` becomes `power-supabase-supabase-local` (pattern `power-<power>-<server>`). [DOCS]

**Legacy: `POWER.md` format** (still works) [DOCS: installation page says both are supported; the blog and kirodotdev/powers repo show the layout]
```
my-power/
  POWER.md        # YAML frontmatter + onboarding manual body
  mcp.json        # MCP servers (no $schema/type required)
  steering/       # extra workflow steering files, loaded on demand
```
Real frontmatter, verified by fetching https://raw.githubusercontent.com/kirodotdev/powers/main/neon/POWER.md on 2026-11-27 [VERIFIED by fetch]:
```yaml
---
name: "neon"
displayName: "Build a database with Neon"
description: "Serverless Postgres with database branching, autoscaling, and scale-to-zero - ..."
keywords: ["neon", "postgres", "database", "serverless", "branching", "sql", "postgresql"]
author: "Neon"
---
```
Its `mcp.json` (fetched [VERIFIED]):
```json
{ "mcpServers": { "Neon": { "url": "https://mcp.neon.tech/mcp", "disabled": false, "disabledTools": ["compare_database_schema"] } } }
```
Conversion map from the Power Builder migrate skill [DOCS, repo file]: `name`->`name`, `description`->`description`, `keywords`->`keywords`, `author`(string)->`author.name`; `displayName` has no equivalent; POWER.md body and each independent `steering/*.md` become `skills/<name>/SKILL.md`; add `$schema`, `version`, `license`.
Where MCP config ends up: plugin format = managed internally by Kiro, not added to `~/.kiro/settings/mcp.json`; legacy = registered in `~/.kiro/settings/mcp.json` under a Powers section. [DOCS]
Manifest precedence for display: Kiro reads `plugin.json` when present, otherwise POWER.md frontmatter; declared description/author/repository/keywords replace catalog values (IDE 1.4.26+). [DOCS]

### A4. Activation  [DOCS]
- Kiro reads the task description, evaluates installed powers against it, and loads only relevant ones. Keywords in `plugin.json` (or POWER.md frontmatter) are the trigger vocabulary.
- After install you can press **Try power** to run the power's onboarding.
- Activation mechanism detail (exact string match versus model judgement over keywords/description) is not specified. [UNCERTAIN] Write keywords the way a developer would talk ("database", "payment") and also write a clear description.
- Permission side: `power` is a permission capability; in an untrusted workspace Kiro asks before every power activation, content read, or tool call. Writes to the `powers` directories of `.kiro` and `~/.kiro` always ask; an installed power's MCP config file (`~/.kiro/powers/installed/<name>/mcp.json`) is always denied for agent writes. [DOCS] https://kiro.dev/docs/permissions
- Custom agents: `includePowers` auto-includes IDE-installed powers (a field listed in the custom-agents configuration reference). [DOCS, brief mention; exact semantics UNCERTAIN]
- Hook matcher `@powers` targets power tools (digest line; I did not re-verify on the hooks pages).

### A5. Installing  [DOCS] https://kiro.dev/docs/powers/installation
IDE:
1. Browse https://kiro.dev/powers, choose a power, click **Add to Kiro** (opens the IDE to confirm), or
2. IDE Powers panel (icon: Ghosty with a lightning bolt) > **Available Powers** (search icon filters by display name) > pick one > **+ Install** > **Try power**.
3. Custom: Powers panel > **Add Custom Power** > **Import power from a repository URL** (GitHub, and GitLab from IDE 1.4.236; before that "Import power from GitHub") or **Import power from a folder**. A URL that names no branch uses `main`. Self-hosted GitLab hosts must be added to setting `kiroAgent.powers.trustedGitLabHosts`. A repo can hold many powers, each in its own directory with `plugin.json` or `POWER.md` at its root.
4. Update: Powers panel > the power > **Check for updates** > **Install updates**. Uninstall: **Uninstall** on the power.
CLI V3:
```text
/powers                       # list installed
/powers install <name|path>   # catalog exact name or local directory
/powers uninstall <name>
```
and without chat: `kiro-cli powers install <name|path>` / `kiro-cli powers uninstall <name>`. Powers installed by the CLI appear in the IDE Installed list (IDE 1.4.26+). Installed powers activate by keyword in the CLI too. [DOCS] reference/slash-commands, powers/installation
Security: a power can add skills, scripts and MCP servers; tool calls follow normal permission settings; a local MCP server runs with your user's access. Only install from sources you trust. [DOCS]

### A6. Creating and sharing  [DOCS] https://kiro.dev/docs/powers/create
1. Make the folder (A3). 2. Powers panel > Add Custom Power > Import power from a folder. 3. Test by using a keyword in chat. 4. Share: push to a **public** GitHub repo (the power at the root or in a folder; many per repo); others use Add Custom Power > repository URL.
Example shapes from the page: manifest + mcp.json only; skills-only (no MCP); full (plugin.json + mcp.json + skills with scripts/references).
Tooling: the **Power Builder** power (https://github.com/kirodotdev/powers/tree/main/power-builder, a plugin-format power with skills `create-plugin`, `migrate-plugin`, `agent-plugins-reference`) creates new powers or converts POWER.md ones. [VERIFIED by listing the repo via the GitHub API]
Listing in the public directory: the directory page has a "Kirobuilders: built a power? Share it" call to action; the submission process is not documented in the pages I read. [UNCERTAIN]

### A7. Directory and the official repo
- https://kiro.dev/powers [VERIFIED by fetch 2026-11-27]: a large catalog (dozens of cards). Examples seen: Elasticsearch, Grafana Cloud, BrowserStack, n8n, Box, AWS Core, AWS Data Analytics, Atlassian Rovo, Amplitude, Cloudinary, Qodo, AI-DLC Workflow V1, Kiro Support. Launch partners listed in docs: Datadog, Dynatrace, Figma, Neon, Netlify, Postman, Supabase, Stripe, Strands SDK, AWS Aurora.
- https://github.com/kirodotdev/powers [VERIFIED by fetching README and API listing]: "a subset" of powers; others are hosted by their authors. README lists about 35 powers (arm-soc-migration, aws-agentcore, aws-amplify, aws-mcp, checkout, cloud-architect, databricks, datadog, dynatrace, kiro-support, localstack, neon, postman, power-builder, saas-builder, strands, terraform, zapier, ...). Each is a folder with POWER.md (legacy) or plugin.json (power-builder). Neon and Datadog folders each contain `POWER.md`, `mcp.json`, `steering/`.
- Some powers have no MCP ("Knowledge Base Power"), e.g. `aws-step-functions`, `power-builder`, `databricks`.
Tools available in this environment from installed powers (context7, exa, supabase, figma, etc.) are visible as `power::<name>::...` resources in the Kiro tool catalogue; that is environment-specific.

### A8. Powers vs skills vs steering  [DOCS] https://kiro.dev/docs/powers , https://kiro.dev/docs/skills
| | Steering | Skill | Power |
|---|---|---|---|
| Is | Kiro-specific context (project rules) | Portable instruction package (open standard) | Plugin: MCP tools + skills + knowledge |
| Loads | always / auto / fileMatch / manual | name+description at startup, body when matched | when keywords match the conversation |
| Contains scripts | no | yes (`scripts/`) | yes, via skills |
| Use for | project standards and conventions | reusable workflows to share/import | integrations needing tools and guidance |
Docs tip: for MCP integrations, powers are usually a better fit than a bare skill or raw MCP.

### A9. Limits, gotchas, misconceptions (Powers)
- A power is not a magic model upgrade: it adds context and tools; the agent still needs permission to call tools.
- Misconception: "Powers need `mcp.json` in my workspace". Plugin-format powers keep MCP config internal; legacy ones write to the user-level file.
- Changing `name` after publish breaks upgrades.
- Private repos need user access; only public GitHub/GitLab URLs are importable ("public" is required in the docs for the URL import).
- Keywords too generic (for example "data") may activate the power unexpectedly [reasoned, not documented: label UNCERTAIN].
- Powers exist on Web/Mobile but cannot be created there.

### A10. Exercises (Powers)
**P1 - Browse and read.** Open https://kiro.dev/powers and the repo https://github.com/kirodotdev/powers. Find a power with no MCP server ("Knowledge Base Power") and one with. Expected: the learner can name one of each (for example `aws-step-functions` vs `neon`). Checker: ask for the folder contents of `neon` (expect `POWER.md`, `mcp.json`, `steering/`).
**P2 - Write a skills-only power (no MCP, safe).** In a scratch folder:
```
hello-power/plugin.json
hello-power/skills/greet/SKILL.md
```
`plugin.json`: `{"$schema":"https://agent-plugins.org/schemas/1.0.0/plugin.schema.json","name":"hello-power","version":"1.0.0","description":"Greets in pirate speak","author":{"name":"You"},"keywords":["greeting","pirate"]}`; SKILL.md frontmatter `name: greet` and a description. Then (only in a Kiro profile you are willing to modify) Powers panel > Add Custom Power > Import power from a folder. Expected: `hello-power` appears under Installed; saying "give me a pirate greeting" loads it. Automated checker (offline): parse `plugin.json` (valid JSON, `$schema` equals the string above, name matches `^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$` without `--`/`..`), and confirm every `skills/*/SKILL.md` has frontmatter `name` equal to its folder. I verified the analogous SKILL check script on a `hello` skill folder (printed `OK`).
**P3 - Convert legacy to plugin.** Take the Neon `POWER.md` frontmatter (fetch the raw URL) and produce the `plugin.json` using the mapping in A3. Expected: `author` becomes `{"name":"Neon"}`, `displayName` is dropped, `version` added. Checker: diff the fields.
**P4 - Predict activation.** Given three powers' keyword lists and five prompts, learners predict which power activates and justify. There is no documented API to test this; treat as discussion.

---

## Part B - Agent Skills

### B1. Plain-language explanation
A **skill** is a folder with a `SKILL.md` file: a short YAML header (name and description) plus instructions, optionally with scripts and reference files. Kiro reads only the name and description at start-up, and loads the full instructions when your request matches the description, or when you type `/skill-name`. It follows the open Agent Skills standard, so skills written for other compatible tools work in Kiro and vice versa. [DOCS] https://kiro.dev/docs/skills

### B2. Surface availability  [DOCS] (table verified in the page's `.md` twin)
| Capability | IDE | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|
| Skill activation | yes | yes | yes | yes |
| Workspace skills (`.kiro/skills/`) | yes | yes | yes | yes |
| Global skills (`~/.kiro/skills/`) | yes | yes | no | no |
| Upload local skills to cloud configuration | opt-in | opt-in | yes | no |
Web: project skills from `.kiro/skills/` of the repo; personal skills under **Agent Config > Skills**.

### B3. Progressive disclosure  [DOCS]
1. **Discovery:** at startup only `name` and `description` are loaded.
2. **Activation:** when the request matches the description (or you invoke the slash command) the full SKILL.md loads.
3. **Execution:** scripts and `references/` files load only as the instructions direct.
IDE 1.4.178+: a skill of 30,000 characters or more loads in full when there is room, not as a shortened preview; instructions already in the conversation are not added again.

### B4. Locations and scope  [DOCS]
| Location | Scope | Use |
|---|---|---|
| `.kiro/skills/<skill-name>/SKILL.md` | workspace | project/team workflows; commit to git |
| `~/.kiro/skills/<skill-name>/SKILL.md` | global | personal, all projects |
Same name: workspace overrides global.
Custom agents: the skills page says custom agents do NOT load skills by default; add to the agent JSON: `"resources": ["skill://.kiro/skills/*/SKILL.md", "skill://~/.kiro/skills/*/SKILL.md"]` (`skill://` supports paths, globs, `~`). The custom-agents reference says custom agents inherit default resources (steering, skills, `AGENTS.md`) unless the CLI setting `chat.disableInheritingDefaultResources` is true. **[UNCERTAIN] These two statements conflict** (possibly version dependent: the reference calls out a change in how resources work). Explicit `skill://` is safe under both readings.
Untrusted workspace: workspace skills are not loaded until you trust the folder; writes to `.kiro/skills` ask while untrusted. [DOCS] permissions
Crew keeps its own skills dir `~/.kiro/crew/skills/` (B9), different from `~/.kiro/skills/`.

### B5. SKILL.md format  [DOCS]
```markdown
---
name: pr-review
description: Review pull requests for code quality, security issues, and test coverage. Use when reviewing PRs or preparing code for review.
---
## Review checklist
...instructions...
```
| Field | Required | Rule |
|---|---|---|
| `name` | yes | must match the folder name; lowercase letters, numbers, hyphens; max 64 chars |
| `description` | yes | when to use the skill; max 1024 chars; Kiro matches requests against it |
| `license` | no | name or bundled file |
| `compatibility` | no | environment needs (max 500 chars per the Power Builder reference) |
| `metadata` | no | key-values such as author, version |
(`allowed-tools` appears in the Power Builder reference as experimental; not in Kiro's page: [UNCERTAIN] whether Kiro honours it.)
Optional subfolders: `scripts/` (executable code), `references/` (docs), `assets/` (templates). Reference with relative paths in the body. Keep SKILL.md focused (Power Builder suggests 400-800 lines, directory under 2 MB).
Best practices from the page: precise descriptions with trigger phrases ("Use when ..."), scripts for deterministic work, workspace scope for team procedures, version-control workspace skills.
Troubleshooting table: not activating -> sharpen description; slash command not found -> folder name must match and SKILL.md must have valid frontmatter; custom agent missing skills -> add `skill://` resources.

### B6. Invoking, arguments, importing  [DOCS]
- Automatic: your request matches the description.
- Slash command: type `/` in chat input; a skill `pr-review` is `/pr-review`. Text after the name is passed as extra context (`/explain-file src/api/client.ts`). `$ARGUMENTS` and `${N}` placeholder substitution into the body is CLI-only for now.
- CLI: `/context show` lists what the session has; skills also appear in `/` completion. In V3, `/config skills` reviews configured skills. [DOCS] reference/slash-commands
- IDE: Kiro panel > **Agent Steering & Skills** section > **+** > **Import a skill**: from a repository URL (GitHub; GitLab from IDE 1.4.236; URL must point to a subdirectory or SKILL.md, not the repo root; unnamed branch means `main`) or from a folder. Imported skills are copied into your skills directory.

### B7. Skills vs steering vs powers
See table in A8. Short form: steering = always-on or file-triggered project rules (Kiro-specific); skill = portable, on-demand, may carry scripts; power = skills plus MCP tools, activated by keywords.

### B8. Limits, gotchas, misconceptions (Skills)
- `name` must equal the folder name, else not found.
- Vague description means it rarely activates, or the wrong skill activates.
- Skills are not enforced rules: the model chooses to follow them (steering `inclusion: always` is stronger context, but also not a hard guarantee).
- Misconception: "Skills run code by themselves." The agent reads instructions and may run the bundled scripts through its normal tools and permissions.
- Skills and steering can overlap; docs recommend steering for project conventions, skills for reusable workflows.
- Skill discovery in an agent with a restricted `resources` list may hide the default skills (B4).

### B9. Crew skills (different system)  [DOCS] https://kiro.dev/docs/crew/capabilities/skills
Kiro Crew keeps markdown skills in `~/.kiro/crew/skills/<name>/SKILL.md` with extra frontmatter (`triggers`, `always`). Modes: always-on (full text injected), on-demand (default; ranked index + `skill_search`), triggered (needs `skills.max_triggered` > 0; default 0). Import from a public GitHub repo via Settings > Skills > Discover (pinned to a commit; formats like `acme/widgets@v2:skills/reviewer`). Do not mix with the Kiro IDE/CLI `.kiro/skills` rules above.

### B10. Exercises (Skills)
**S1 - Create and invoke a skill.** In a scratch workspace create `.kiro/skills/hello/SKILL.md`:
```markdown
---
name: hello
description: Greets the user in pirate speak. Use when the user says hello or asks for a greeting.
---
Reply with a one-sentence greeting in pirate speak, then stop.
```
Open the folder in Kiro, trust it, type `/hello` (or "say hello"). Expected: `/hello` appears in the slash menu; reply is a pirate greeting. Verification: the chat shows the skill being loaded (IDE activity) and the answer; a checker script validates the file (below).
**S2 - Validate offline.** Checker I wrote and ran [VERIFIED, Node 22.15.0]: reads `<dir>/SKILL.md`, requires frontmatter, `name` matching `^[a-z0-9-]{1,64}$` and equal to folder name, `description` present and at most 1024 chars; prints `OK` or `FAIL: ...`. On the `hello` folder it printed `OK`. (On a folder without SKILL.md it throws ENOENT; a robust checker should handle that.)
**S3 - Break it on purpose.** Rename the folder to `Hello` or change `name` to `Hello`. Expected: the validator reports `bad name` / `name != folder`, and Kiro's slash command does not appear [the Kiro behaviour is [DOCS] via the troubleshooting table, not tested].
**S4 - Description engineering.** Replace the description with `Helps with greetings`. Test the same prompts; compare how reliably it activates versus the precise "Use when ..." version. No documented metric; learner records outcomes.
**S5 - Scope override.** Put a `hello` skill in `~/.kiro/skills/` and another in `.kiro/skills/`: workspace wins [DOCS]. (Do not write to the global directory during automated runs; this one is manual and optional.)

## Source URLs
https://kiro.dev/docs/powers , /powers/installation , /powers/create , /skills , /crew/capabilities/skills , /web/sandbox/mcp , /reference/slash-commands , /reference/cli-commands , /custom-agents/configuration-reference , /permissions (all under https://kiro.dev/docs/). Directory: https://kiro.dev/powers . Blog: https://kiro.dev/blog/introducing-powers/ . Repo: https://github.com/kirodotdev/powers (README, neon/, datadog/, power-builder/ files read via raw.githubusercontent.com and the GitHub API). Standards: https://agent-plugins.org , https://agentskills.io .
