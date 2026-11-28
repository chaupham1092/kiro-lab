# 19. The `kirodotdev` GitHub organisation

Research date: 2026-11-27. Labels: [DOCS] stated in a README or official page; [VERIFIED] I fetched it (GitHub REST API, raw files, no sign-in) and say how; [UNCERTAIN] unclear or version dependent. Counts (stars, issues) are a snapshot from 2026-11-27 and drift daily.

Org page: https://github.com/kirodotdev . The org lists seven public repositories. [VERIFIED: GitHub API `orgs/kirodotdev/repos` on 2026-11-27]

## 1. Repository overview

| Repo | Purpose | Language | License | Stars / open issues (2026-11-27) | Created / last push |
|---|---|---|---|---|---|
| https://github.com/kirodotdev/Kiro | Public **issue and feedback tracker** for Kiro. The product source is NOT here. | TypeScript (issue automation) | none shown | about 4,500 / about 1,694 | 2025-06-17 / 2026-11-23 |
| https://github.com/kirodotdev/powers | Collection of Kiro **powers** (about 31 directories). | Python | repo has per-power licenses; README says users get a non-exclusive license unless a power states otherwise | about 403 / 57 | 2025-12-02 / 2026-11-27 |
| https://github.com/kirodotdev/KiroCrew | **Kiro Crew**, the open source persistent agent workspace. | Python | Apache-2.0 | about 5,112 / 2,632 | 2026-07-16 / 2026-11-27 |
| https://github.com/kirodotdev/KiroCrewApps | Official **app catalog** for the Kiro Crew App Store (data plus schemas, no app code). | Python | Apache-2.0 | about 17 / 22 | 2026-07-16 / 2026-11-27 |
| https://github.com/kirodotdev/spirit-of-kiro | **Demo game** ("Spirit of Kiro") built with Kiro; best-practice showcase. | Vue / TypeScript (Bun) | MIT-0 | about 947 / 13 | 2025-05-03 / 2026-07-16 |
| https://github.com/kirodotdev/kiro-reviewer-action | GitHub Action stub. README is still the template text ("TODO: Fill this README out!"). | none | Apache-2.0 | about 3 / 0 | 2026-11-25 / 2026-11-25 |
| https://github.com/kirodotdev/.github | Org profile repo. Essentially empty (the README API call returned 404; the repo object has no description). | n/a | n/a | about 4 / 0 | 2025-05-06 / 2024-10-18 |

[VERIFIED: all numbers from the GitHub REST API responses I saved on 2026-11-27.] "Open issues" on GitHub includes pull requests in the `open_issues_count` field, so treat counts as approximate. The llms index lists the same seven repos, so the list agrees with `https://kiro.dev/llms.txt`.

## 2. `Kiro` (the feedback tracker)

### What it is
README says this repository is the public issue and feedback tracker; product source code is not hosted here, and it also holds the automation that triages issues. [DOCS] https://github.com/kirodotdev/Kiro (README read via API 2026-11-27)

### README essentials a learner should know
- Kiro is described as "an agentic AI development platform" that carries the same project context across IDE, CLI, Web, Mobile and Crew. [DOCS]
- A "Choose your Kiro surface" table: IDE (local editor integration, chat, specs, hooks), CLI (terminal, headless, CI/CD), Web (delegating multi-repo tasks in isolated cloud sandboxes), Mobile (monitoring, reviewing PRs), Crew (persistent open source workspace with memory, scheduling, multi-channel). [DOCS]
- Links to feature docs: Specs, Requirements Analysis, correctness with property-based testing, custom agents, steering, Agent Skills, cloud sessions (still labelled Preview in that README), hooks, powers, MCP, permissions, `.kiroignore`, checkpoints and rewind, enterprise onboarding. [DOCS]
- A "Learn by playing" guide exists at https://kiro.dev/docs/guides/learn-by-playing/ . [DOCS: link in README; I did not read it, another agent covers docs]
- Security reports go to AWS vulnerability reporting, not to public issues. [DOCS]

### Issue process
- Issue templates: `bug_report.yml` and `feature_request.yml`. [DOCS: linked in README]
- Common labels seen on issues: `pending-maintainer-response`, `keep-open`, `os: windows|mac|linux`, `theme:...` (for example `theme:agent-quality`, `theme:ssh-wsl`), and feature areas such as `hooks`, `steering`, `skills`, `powers`, `models`, `auth`, `cli`, `ide`, `terminal`. [VERIFIED: seen in the issue list responses]
- Open issues by label on 2026-11-27: steering 76, hooks 54, powers 40, specs 39, skills 3. [VERIFIED: GitHub search API counts]
- Maintainers reply with short triage comments and mark confirmed problems "bug to investigate further". Maintainer replies exist but many issues stay open for months. [VERIFIED: read maintainer comments on #10804, #12502, #12536, #12451, #11467]

### Known gotchas that open issues describe (each is an unfixed report on 2026-11-27 unless noted)
Each item names the issue so a curriculum can re-check status before teaching it. All are [VERIFIED] as "reported and open on 2026-11-27 (title and first post read)", and all are version dependent, so treat the underlying behaviour as [UNCERTAIN] until retested.

**Steering**
- #12502 (CLI 3.4.0): a hard limit of 32 steering files or 100,000 characters per `file://` reference. Files past the count are skipped silently even when under the character limit; a maintainer confirmed the silent-drop behaviour and marked it as a bug. https://github.com/kirodotdev/Kiro/issues/12502
- #10804 (IDE 1.0.293): `inclusion: auto` steering is documented but reportedly never activates, and the agent may deny the mode exists. A maintainer said it could be two separate problems. https://github.com/kirodotdev/Kiro/issues/10804
- #11467 (IDE 1.1.14): `fileMatch` steering does not activate across roots in a multi-root workspace; matching only looks at steering from the same root as the file. A maintainer confirmed it is a real limitation. https://github.com/kirodotdev/Kiro/issues/11467
- #9787 and #2921: global steering that is a symlink is silently ignored in CLI V3, and the IDE has no symlink support for steering. https://github.com/kirodotdev/Kiro/issues/9787
- #6401: symlinked skills in `~/.kiro/skills/` are not seen by the IDE. https://github.com/kirodotdev/Kiro/issues/6401

**Hooks**
- #11050 (IDE 1.0.337): a Prompt Submit command hook that exits non-zero (the report used exit 2) does not block the prompt although an older docs passage said it would. The current docs page for hook types says CLI V3 Prompt Submit hooks cannot block; use PreToolUse to block. https://github.com/kirodotdev/Kiro/issues/11050 and https://kiro.dev/docs/hooks/types.md
- #10355 (Windows): shell "Always Allow" rules are saved but ignored, causing repeated prompts. https://github.com/kirodotdev/Kiro/issues/10355
- Requests still open: a "waiting for user" trigger (#8234, #5156), a model setting for hooks and subagents (#4180), and a way to hide hook cards in chat (#10561, #11196). [VERIFIED as open feature requests]

**Powers and MCP**
- #12451 (CLI 3.3.0): MCP servers bundled in installed powers connect at startup even if the power is never activated. Tool definitions are deferred, connections are not. Startup cost and OAuth notices follow. Maintainer marked as bug. https://github.com/kirodotdev/Kiro/issues/12451
- #12536 (CLI 3.1.0, IDE 1.4.121): skills inside an installed power load without their directory path, so `references/...` paths cannot be resolved. Workspace skills do get a "Skill directory" line. Maintainer marked as bug. https://github.com/kirodotdev/Kiro/issues/12536
- #5873 (CLI 1.26.2, old): MCP tools were not given to workspace-defined custom agents. Old version; recheck on current builds. https://github.com/kirodotdev/Kiro/issues/5873
- #5932 and powers repo #72: installing a power from a private GitHub repository fails. https://github.com/kirodotdev/Kiro/issues/5932
- #5452: MCP servers failed to load after CLI 1.25.0 (Feb 2026). Historic. https://github.com/kirodotdev/Kiro/issues/5452

**Environment and accounts**
- #17 (most-reacted, open since Jul 2025): WSL support; #5881 path duplication in WSL. https://github.com/kirodotdev/Kiro/issues/17
- #695 and #34: bring-your-own API key and bring-your-own Bedrock model requests (open feature requests). Not supported as of the issues' last state. [UNCERTAIN: check docs for current model policy]
- #2308: billing not enabled in all countries. Account and subscription assignment errors for AWS Organizations accounts (#7089, #7068, #8537) and "profileArn is required" (#7547). [VERIFIED as open]
- #12324 and #6352: persistent "rate limit" or "too many requests" errors in fresh chats; #12020 "Error sending prompt". [VERIFIED as open]

Takeaway for a learner: most pain points cluster in (1) steering inclusion modes and limits, (2) hook semantics that differ between IDE and CLI, (3) power/skill/MCP loading details, (4) Windows/WSL, and (5) accounts and billing. A teaching project should say "check the issue tracker if a documented feature does nothing".

## 3. `powers`

### What it is
A subset of available powers. The README states other powers are published independently and the complete registry is https://kiro.dev/powers . Docs: https://kiro.dev/docs/powers/ . [DOCS] https://github.com/kirodotdev/powers

### Contents (2026-11-27)
31 power folders: arm-soc-migration, aws-agentcore, aws-amplify, aws-devops-agent, aws-graviton-migration, aws-healthomics, aws-infrastructure-as-code, aws-lambda-managed-instances, aws-mcp, aws-observability, aws-sam, aws-step-functions, aws-transform, aws-transform-agent-toolkit, checkout, cloud-architect, databricks, datadog, dynatrace, kiro-support, localstack, migration-to-aws, neon, postman, power-builder, saas-builder, spark-troubleshooting-agent, stackgen, strands, terraform, zapier. [VERIFIED: README headings and the repo tree via API]

Note: powers that the 2025 launch post named (Figma, Supabase, Stripe, Netlify) are not in this repo's folder list. They are published elsewhere and appear in the kiro.dev directory. [VERIFIED by comparing the two lists; the reason is stated in the README: "subset".]

### Anatomy of a power (two generations)
1. **Original (POWER.md) form.** Example `neon/`: `POWER.md` with YAML front matter (`name`, `displayName`, `description`, `keywords`, `author`), an `mcp.json` with `mcpServers`, and a `steering/` folder. Keywords drive activation. [VERIFIED: read neon/POWER.md and neon/mcp.json from the repo]
2. **Agent Plugins form.** Example `power-builder/`: `plugin.json` (with a `$schema` link to agent-plugins.org, `name`, `version`, `description`, `author`, `keywords`, `license`, `repository`) and `skills/<skill>/SKILL.md` (three skills: agent-plugins-reference, create-plugin, migrate-plugin). Its README description says it creates powers using the Agent Plugins spec or migrates `POWER.md` powers. [VERIFIED: read plugin.json and listed the tree]
- Knowledge-only powers exist ("MCP Servers: None (Knowledge Base Power)", for example aws-lambda-managed-instances). [DOCS: README]
- Some powers need Docker (arm-mcp, terraform) or a remote OAuth/Bearer-auth MCP server (aws-devops-agent, zapier). [DOCS: README]

### How to contribute
CONTRIBUTING.md says to submit a power through https://kiro.dev/powers/submit/ and use the issue tracker for bugs. A workflow `new-power-check.yml` comments on pull requests that add a new `<dir>/POWER.md`. A manual steering file `.kiro/steering/update-readme.md` helps Kiro keep the README in sync. [VERIFIED: raw files read]

### Open issues worth knowing (powers repo)
#103 custom logo via POWER.md front matter requested; #194 request for a `dev.kiro` extension in Agent Plugins to carry Kiro-specific behaviour; #163 Datadog power "Missing server info" on connect; #72 private repo install fails. [VERIFIED as open]

## 4. `KiroCrew` and `KiroCrewApps`

### KiroCrew
- Self-description: an open source development workspace that runs locally or remotely, persistent, "self-learning" and "self-evolving", usable from a desktop app, web dashboard, CLI, and chat connections such as Slack and Discord. Multi-step tasks can run unattended, recurring jobs run on schedule, heartbeats watch systems. "Kiro Crew Apps" tailor it to a job. [DOCS: README]
- Install paths: desktop app downloads (macOS, Windows x64, Linux x86_64/aarch64) on Stable, Insider and Nightly channels, a one-line install, a Docker image, or build from source. The default agent runs on `kiro-cli`, which must be installed and signed in separately. [DOCS: README Quick start]
- Licence Apache-2.0; open issue count is very high (2,632) because many are automated CI and test-report issues (for example "Nightly GUI user test FAIL", "ci: one shared 15,000/h API pool..."). [VERIFIED: top-commented issues are bot or CI style]
- Release line is `0.x` (0.13.0 on Nov 19, 2026), so APIs and behaviour can change between versions. See file 18. [VERIFIED]
- Origin: began as an Amazon internal side project called MeshClaw (blog Aug 4, 2026). https://kiro.dev/blog/introducing-kiro-crew/ [VERIFIED]
- Hackathon relevance: the Kiroween rules offer a "Best Kiro Crew App" bonus; that needs a separate public repo (see `.kiro/steering/kiroween-2026-hackathon.md`).

### KiroCrewApps
- Data repository for the App Store catalog: `catalog/official-registry.json`, `catalog/editorial.json`, `catalog/category-order.json`, JSON schemas under `schema/`, and Python tools `validate.py`, `publish.py`, `verify_dist.py`, `format.py`. Clients install `git`-source apps by fetching the exact commit pinned in `source.ref`. Apps themselves live in their own public repositories (examples live under an account named `KiroCrewCaptain`). [DOCS: README]
- Design points: the registry carries no presentation; editorial only references apps by name; category membership is set by curators, not the app's own `app.json`, so authors cannot self-promote. [DOCS: README]
- Open issues are security-hardening RFCs and schema gaps (for example #16 patterns anchored with `$` admit a trailing newline; #30 `heroRef` is signed without validation). [VERIFIED as open]
- Apps are described elsewhere as using manifest `app.json` and dev command `kirocrew app dev` (digest); I did not verify that from this repo. [UNCERTAIN here; another agent covers Crew docs]

## 5. `spirit-of-kiro`

### What it is
An "infinite crafting workshop" game, a demo project for Kiro; the README says more than 95 percent of the code was written by prompting Kiro, and that it is meant to show best practices for Kiro and AI engineering. Stack: Vue 3, Pinia, Vite on the client; Bun WebSocket server; AWS Bedrock models, DynamoDB, Cognito, S3 plus CloudFront, MemoryDB vector store; Docker/Podman for local setup. [DOCS: README and steering `tech.md`]

### Kiro assets in the repo
`.kiro/steering/` contains only the three foundation files: `product.md`, `structure.md`, `tech.md`. There are no hooks, specs, agents or MCP config committed. [VERIFIED: repo tree via API]
- `structure.md` is a directory map with a short responsibility note per folder (client/server/item-images/docs/scripts/docker). [VERIFIED: read]
- `tech.md` lists runtime, frameworks, AWS services and the exact commands to run (`bun dev`, per-package build/test commands). [VERIFIED: read]
- `docs/` holds `architecture.md`, `guiding-principles.md`, `server-messages.md`, `client-events.md`, `appsec-overview.md`, `local-setup.md`, `remote-deploy.md`. `CHALLENGE.md` describes a branch deliberately left unfinished with a few bugs, so a learner can practise using Kiro on tasks. `ROADMAP.md` lists extension ideas. [DOCS: README]

### Why it matters for teaching
It is Kiro's own example of "steering = product, structure, tech" plus docs written for both people and agents. The unfinished-branch `CHALLENGE.md` is a ready-made pattern for guided practice. [VERIFIED: structure; the claim about pedagogic value is my reading, not an official statement]

### Known problems
Open issues: sign-up/DB seed errors (#7), podman failure (#1), the Bedrock model-access page being retired (#16), the "central image server is dead" (#12). The game depends on live AWS services, so it may not run as documented. [VERIFIED as open; actual run not attempted]

## 6. `kiro-reviewer-action` and `.github`
- `kiro-reviewer-action` was created on 2026-11-25. It contains template text only, so there is no documented behaviour. Do not teach it. [VERIFIED]
- `.github` is an org profile repo with no useful content. [VERIFIED]

## 7. Hands-on exercises (read-only, no install)
1. Open https://github.com/kirodotdev/Kiro/issues and filter `label:steering is:open`. Read #12502 and write down, in one sentence, the rule that causes files to be skipped silently. Expected: the 32-file per reference limit, separate from the 100,000-character total.
2. Open https://github.com/kirodotdev/powers/tree/main/neon and https://github.com/kirodotdev/powers/tree/main/power-builder side by side. List which files each has, and which is the older style. Expected: `neon` has `POWER.md` and `mcp.json`; `power-builder` has `plugin.json` and `skills/`.
3. Open https://github.com/kirodotdev/spirit-of-kiro/tree/main/.kiro/steering . Confirm that there are exactly three files, then read `structure.md` and decide which part an agent most needs.

## 8. Sources
GitHub REST API (unauthenticated) responses for `orgs/kirodotdev`, `repos/kirodotdev/*`, `git/trees`, `readme`, issue lists and issue search, fetched 2026-11-27; raw files on raw.githubusercontent.com for powers and spirit-of-kiro.
