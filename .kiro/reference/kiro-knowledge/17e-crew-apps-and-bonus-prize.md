# 17e. Kiro Crew apps (App Kit), publishing, and the "Best Kiro Crew App" bonus prize

Sources (read in full 2026-11-27): https://kiro.dev/docs/crew/apps.md, /apps/build-first-app.md, /apps/manifest.md, /apps/sdk.md, /apps/publishing.md, /apps/aws-control.md; GitHub https://github.com/kirodotdev/KiroCrew, https://github.com/kirodotdev/KiroCrewApps (README, CONTRIBUTING, catalog), https://github.com/KiroCrewCaptain/kirocrew-app-template; hackathon rules from the local copy `.kiro/reference/kiroween-2026/official-rules.md` AND the live pages https://kiroween.devpost.com/ and https://kiroween.devpost.com/rules (read through Playwright because plain HTTP returned 403).
Labels: [DOCS] [VERIFIED] [UNCERTAIN].

## 1. Plain language
A **Crew app** is a package (a folder or git repo with an `app.json` at its root) that adds things to Kiro Crew: agents, skills (SKILL.md), MCP servers, cron jobs, dashboard UI pages, side-panel tabs, Command Bar rows, backends. A Skill-only app can be a single file. Users install apps from the in-product **App Store** (Apps -> Discover). The whole extension system is called the **App Kit**. [DOCS apps.md]
A Crew app is NOT a Kiro IDE extension, NOT a Kiro Power and NOT a hackathon "application" in the generic sense. Crew apps live in their own git repos ("federated app model"). [DOCS]

## 2. How a Crew app is structured (exact)
From build-first-app.md [DOCS]:
```
my-dashboard/
  app.json                 manifest (required)
  agents/sample-agent.json agent definition
  skills/sample-skill/SKILL.md
  ui/ (package.json, vite.config.ts, src/App.tsx, .gitignore)   only if the app has UI
  README.md
```
Minimal manifest (required fields only): `name` (kebab-case, regex `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`), `version` (semver X.Y.Z), `displayName`, `description`. Recommended: `author`, `license`, `minKiroCrewVersion`, `tags`, `jobFamilies`. [DOCS manifest.md]
Example from the docs:
```json
{ "name": "oncall-triage", "agents": ["agents/triage.json"], "skills": ["skills/ticket-analysis"] }
```
(that snippet in apps.md omits the required `version`, `displayName`, `description`; the manifest page lists them as required. [UNCERTAIN] snippet is illustrative.)
Manifest sections (field tables are in manifest.md; key names): resources (`agents`, `skills`, `sops`, `mcpServers`), store listing (`repo`, `iconPath` PNG >= 256x256 square, `screenshots` max 5, `highlights` max 10, `heroImage*`), `crons` (`name`, `every` XOR `cron_expr`, `message`, `agent`, `enabled`), `ui` (`entry`, `pages[].route/label/icon/entryPoint/mountFunction`, `sidebar.section/order`), `backend` (`entryPoint`, `port` default `"auto"`, `healthCheck` default `/health`, `routes`, `type` python|asgi|node|exec; `backend.hooks.routes|on_startup|on_shutdown`), `permissions` (`api`, `events`, `mcpTools`, `storage`, `cron`, `memory`, `network`, `jobs`), `agentReadOnlyDirs` (0.13.0+), `contributes` (`commands`, `sessionControls` max 2, `panelTabs` max 8, `fileMenuItems` max 10), `setup` (`onInstall`, `onUninstall`, `onUpdate`, `onEnable`, `onDisable`, timeouts: install/update 300 s, uninstall 120 s, enable/disable default 30 s; run with `set -euo pipefail`), `dependencies`, `lifecycle` (`gateway` | `app` | `locked`), `resources` (`gateway` | `app`), `platform` (`os` default `["macos","linux"]`, `arch`, `installMode` `server`|`client`), `openCommand`.
Validation at install: relative paths only inside the app root; each cron has `every` or `cron_expr`; each UI page has `route` and `label`; unknown fields are preserved (forward compatibility). [DOCS]
**Permissions are mostly advisory**: only `permissions.api` is enforced today (deny by default on out-of-scope paths via app-token scope check). [DOCS manifest.md, apps.md]
Agent file inside an app: `{"name","model":"auto","description","prompt","tools":["@kirocrew-core"]}`; `@kirocrew-core` includes the core MCP server. Skills use SKILL.md frontmatter (`name`, `description`, `triggers`, `always`). [DOCS]
UI: React page bundled to ESM (`ui/dist/index.mjs`); the host supplies `react`, `react-dom`, `lucide-react`, `@kirocrew/app-sdk` through an import map, so mark them as Vite `external`; do NOT `npm install @kirocrew/app-sdk`. Hooks: `useAppApi`, `useAppEvents`, `useTheme`, `useAppInfo`, `useNavigate`, `useNotify`, `useNavBadge`, `useChatLauncher`. Shared components in `@kirocrew/app-sdk/ui`: `Card`, `CardTitle`, `Btn`, `SendBtn`, `Input`, `SearchInput`, `Badge`, `AimBadge`, `StatCard`, `Skeleton`, `ContentSkeleton`, `EmptyState`, `PageHeader`, `Toggle`, `InfoTip`, `SegmentedControl`, `MarkdownRenderer`. [DOCS build-first-app.md, sdk.md]
Backends: Gateway launches your process, reverse-proxies `/apps/<name>/api/*`, signs each request with `X-Crew-Proxy: <timestamp>:<hmac-sha256>`; verify with `kirocrew_client.verify_proxy_request(request, 'my-dashboard')`; signature over `timestamp:method:/api/path[?query]:sha256(body)`, +-60 s window. `exec` backends are POSIX only. [DOCS]
Node 18+ for apps with UI (build-first-app) vs Node 22+ for building Crew itself (installation). Different requirements for different jobs. [DOCS]

## 3. Install, run and iterate (commands)
[DOCS apps.md, build-first-app.md, publishing.md, cli-reference.md]
```
# REST (dashboard owner)
curl -X POST http://localhost:5476/api/apps/install -H 'Content-Type: application/json' -d '{"source": "./my-dashboard"}'
curl -X POST http://localhost:5476/api/apps/my-dashboard/enable
# CLI
kirocrew app install /path/to/my-dashboard        # or a git URL (0.13.0+): https://github.com/example/my-app.git --ref main --subdirectory my-app
kirocrew app list | enable | disable | update | info | uninstall <name>
kirocrew app dev my-dashboard [--off]             # live reload: watches ui/, broadcasts app_reload
kirocrew app import <plugin-package-dir> [--out DIR --name NAME] [--install]   # convert another harness's plugin; never executes its code
```
Paths: installed app at `~/.kiro/crew/apps/<name>/`; sources at `~/.kiro/crew/app-sources/<name>/`; app secret at `~/.kiro/crew/apps/<name>/.app_secret`; git installs at `app-git-checkouts` under the data home. Install copy rules: symlinks are not followed (outside targets dropped), `node_modules`, `.git`, `__pycache__`, `.venv` excluded, so **commit the built `ui/dist/` bundle**. Third-party apps install **disabled**; the trust dialog lists permissions; enabling needs the dashboard owner. Apps can act on sessions only after an explicit grant. [DOCS]
Version gate: `minKiroCrewVersion` rejects install/update on older Crew. [DOCS]
Local verification: dashboard App Store -> Installed lists the app; `GET /api/apps` and `/api/apps/<name>/manifest` return JSON.

### Python client (`kirocrew-client`)
Not on PyPI as far as the docs say; install from a source checkout: `git clone https://github.com/kirodotdev/KiroCrew` then `python -m pip install -e /path/to/KiroCrew/packages/kirocrew-client-py`. Key classes: `CrewClient(app_name=..)`, `AppManifest.from_dict(...).validate()` (returns list of errors; useful offline manifest validation), `AppLifecycle`, `GatewayManager`. Error codes: `AUTH_REQUIRED`, `AUTH_EXPIRED`, `VALIDATION_ERROR`, `NOT_FOUND`, `RATE_LIMITED`, `SERVER_ERROR`, `NETWORK_ERROR`, `WS_DISCONNECTED`. There is no published TypeScript gateway-client npm package. [DOCS sdk.md]
Gateway REST list in sdk.md: `GET /api/apps`, `/api/apps/registry`, `POST /api/apps/install`, `/register`, `/registry/install`, `GET /api/apps/<n>/manifest`, `POST .../update|uninstall|enable|disable|dev|open`, `/apps/<n>/ui/*`, `/apps/<n>/api/*`.

## 4. Publishing a Crew app
Docs path (publishing.md) [DOCS]: 1 develop locally -> 2 test locally (install, enable, dashboard checks, `kirocrew logs -f`) -> 3 checklist (valid `app.json`, kebab-case unique `name`, semver, `author`, `tags`, minimal `permissions`, built UI **committed**, valid agent JSON and SKILL.md frontmatter, README) -> 4 submit: add an entry to the registry via pull request (`src/kiro_crew/apps/app-registry.json` in the Crew repo): `{"name","gitUrl","branch","subdirectory?","resources?","lifecycle?","detectInstalled?"}` -> 5 optional **federated external registries** (`"registries": [{"name":"team-a","repo":"...","branch":"main"}]` in user config) -> users install from App Store -> Browse -> Install; updates by bumping `version` (cache 24 h or on refresh).
**Newer path (GitHub, 2026-11-27)** [VERIFIED by reading the repos]: the official catalog now lives in https://github.com/kirodotdev/KiroCrewApps (Apache-2.0): files `catalog/official-registry.json`, `catalog/editorial.json`, `catalog/category-order.json`, JSON schemas, `tools/validate.py`, `tools/publish.py`. Adding an app is two fields: `{ "name": "my-app", "source": { "type": "git", "url": "https://github.com/org/my-app.git", "ref": "main" } }` plus `"categories": ["<id>"]`. Requirements: public repo that clones over https without credentials, valid `app.json` at the root (or named `subdirectory`), display copy baked from the manifest at publish time (never written in the catalog). A PR runs the deterministic gate (`pytest tests/ -q`, `python tools/validate.py`, `python tools/format.py`) and agentic review lanes including an "app-readiness" review of your repo at the pinned ref. As of my read the catalog listed 35 apps (e.g. `launchdarkly`, `aws-control`, `mochi`, `code-review-sage`, `design-critique`, `personal-shopper`, `pptx-maker`; some `builtin`, most `git`). First-party apps live in the `KiroCrewCaptain` GitHub org and start from https://github.com/KiroCrewCaptain/kirocrew-app-template (Apache-2.0, `is_template=true`: README standard, capture harness, `CHECKLIST.md`, CI).
**Conflict**: publishing.md (docs) says "The App Registry is `src/kiro_crew/apps/app-registry.json` in the Crew repo ... opening a pull request", while the KiroCrewApps README says the catalog is "the official app catalog for the KiroCrew App Store" and that publishing there is what makes a third-party app installable without a Crew release. Treat the KiroCrewApps repo as current and the docs page as possibly stale. [UNCERTAIN] -> recheck.
**For the hackathon you do NOT have to publish to the App Store**: the bonus rules only ask for a public GitHub repo plus a description (see section 6). [DOCS: official rules]

## 5. AWS Control (built-in example app) [DOCS aws-control.md]
Shipped disabled; enable at Apps -> Library. Four areas: account health, a private versioned S3 drive (prefixes `drive/`, `artifacts/`, `backup/`; created only after you confirm; block public access, AES-256, versioning), cloud backups (snapshot to `backup/snapshots/`, sessions archive to `backup/sessions/`; restore downloads to `~/.kiro/crew/restore/` then you run `kirocrew restore <path>`), Bill view (Cost Explorer, cached daily). Uses your AWS account and can cost money; every paid service asks consent first. Not a learner exercise.

## 6. The "Best Kiro Crew App" bonus prize (Kiroween 2026)
Sources: local copy `.kiro/reference/kiroween-2026/official-rules.md` (already in repo) and the live rules page https://kiroween.devpost.com/rules and the main page https://kiroween.devpost.com/ [VERIFIED: I read the live pages through Playwright on 2026-11-27 and the Crew passages match the local copy].
Exact rule texts (quoted, each under 30 words):
- Entry requirement: "To be considered for the Best Kiro Crew App Bonus Prize, provide a writeup describing the features and functionality of your Kiro Crew app with a public URL to the code repository for the app on GitHub."
- Newness: "Your Kiro Crew app must be newly created during the Submission Period."
- Form field: "For the Best Kiro Crew App Bonus Prize only: Provide the URL to your GitHub repo with the Kiro Crew app and a description of its features and functionality."
- Judging: "Best Kiro Crew App Bonus Prizes will be evaluated by the Kiro team from among the top 50 eligible Submissions that include a Kiro Crew app GitHub repo link."
- Criteria: "based on the value/usefulness and technical innovation/idea" at "the sole discretion of the Kiro team".
- Prize table: Best Kiro Crew App, **$1,000 USD**, 1 winner. Eligibility cell: "All Eligible Submissions that include a separate repo submission to a Kiro Crew app (GitHub account must match overall submission)".
- Live main page, "Best Kiro Crew App: Provide the public URL to the GitHub repo for your Kiro Crew app. Describe its features and functionality."
- Rules also say a project can win one Overall or one Category prize plus any number of Bonus prizes (see workspace rules), so a Skeleton Crew entry can also win this bonus. [DOCS]
Submission period: Oct 30 to Dec 4, 2026 (deadline Fri Dec 4, 2026, 2:00 PM PT). Therefore the Crew app repo needs commits dated inside that window. [DOCS]
Interpretation notes:
- "separate repo": the Crew app must be its own GitHub repo, distinct from the main project repo; the GitHub account must match the main submission. [DOCS]
- No rule requires App Store listing, an `app.json`-valid manifest, or a particular Crew version, but "Kiro Crew app" naturally means a package that installs into Crew, and the judges judge on usefulness plus technical idea. [UNCERTAIN: how strictly a repo must be a real Crew app is not defined]
- "top 50 eligible Submissions that include a Crew link": it is not stated whether the top 50 is by overall score among all submissions (so a Crew link must come from a high-scoring project) or the first 50 among Crew-link submissions. [UNCERTAIN] -> recheck.
- The Skeleton Crew repo rule ("2 separate repo folders for the 2 separate applications") is independent from the Crew-app repo rule. [DOCS]
- The Crew app may be built using any Kiro surface; the write-up skeleton already asks "Kiro IDE, CLI, Web, Crew? How did they differ?". [DOCS: live main page]
Practical constraints a curriculum should state accurately: the local Crew desktop build on this machine is 0.12.2 [VERIFIED, see 17a], whereas docs for `kirocrew app install <git-url>` and several manifest fields (`agentReadOnlyDirs`) say 0.13.0+; stable is 0.13.1, release candidate 0.14.0-rc.5 on 2026-11-26. Test against the learner's actual version.

## 7. Surface availability
Crew apps run only in Crew (desktop app / dashboard / Gateway). Skills and agents inside an app use Crew's own `~/.kiro/crew/skills` and Crew agent files; they are not automatically IDE skills or IDE custom agents. Crew `kirocrew app import` can convert other harnesses' plugin manifests, but the docs do not mention converting Kiro Powers; and "Kiro Powers" appear in Crew only as a read-only list in 0.13.0+. [DOCS]

## 8. Limits, gotchas
- `permissions` other than `api` are advisory; do not teach them as a security boundary.
- Built UI must be committed (`ui/dist/index.mjs`); `node_modules` is stripped at install.
- Disabling an app deletes its registered crons; re-enabling re-registers them from the manifest.
- Crew's open-source edition ships no capability manager, so `dependencies.capabilities` entries are reported unresolved.
- The tombstone/removal mechanism in the catalog is not supported by shipped clients (README warning).
- Apps are copied from a pinned commit in the official catalog; updates are signalled by the `version` field.

## 9. Misconceptions
1. "Crew app = skeleton app": two different meanings of "app" in this hackathon (Skeleton Crew's two applications vs the Crew bonus prize app). A single repo cannot satisfy the bonus by itself because it must be a separate repo.
2. "Must be in the App Store": not required by the rules.
3. "`npm install @kirocrew/app-sdk`": wrong; host-provided.
4. "Permissions enforce sandboxing": mostly advisory today.

## 10. Hands-on exercises (no install into Crew needed)
Ex 1 Manifest check (scratch folder in %TEMP%, offline): write `app.json` with the four required fields, then verify with this rule set: name matches `^[a-z0-9]+(?:-[a-z0-9]+)*$`, version matches `^\d+\.\d+\.\d+$`, all four fields are non-empty strings, each cron has `every` XOR `cron_expr`. Expected: valid manifest passes; changing `name` to `My_App` fails. Checker: a 20-line script implementing the validation rules in manifest.md.
Ex 2 Skill-only app: create `skills/hello/SKILL.md` with frontmatter (`name`, `description`, `triggers`, `always: false`) and an `app.json` listing it under `skills`. Expected: the folder contains exactly `app.json` and the skill; the checker verifies frontmatter parses and the manifest path resolves inside the app root (no `..`).
Ex 3 (needs a Crew install; changes Crew state, so only on a learner's own machine): `kirocrew app install ./hello-app`, `kirocrew app info hello-app`, `kirocrew app enable hello-app`, ask chat "what skills do you have about hello" ; then `kirocrew app uninstall hello-app`. Expected: `app list` shows it, installed disabled; after enable the skill is discoverable (`skill_search`); after uninstall it is gone. Check: `kirocrew app list` output at each step.
Ex 4 Bonus-prize checklist (paper): given a repo URL, a commit history and a description, decide if it meets the rules: separate public GitHub repo, same account as main submission, first commit on or after Oct 30 2026, write-up describing features. Checker compares to the rule quotes above.

## 11. Source URLs
https://kiro.dev/docs/crew/apps.md ; /apps/build-first-app.md ; /apps/manifest.md ; /apps/sdk.md ; /apps/publishing.md ; /apps/aws-control.md ; https://github.com/kirodotdev/KiroCrew ; https://github.com/kirodotdev/KiroCrewApps ; https://github.com/KiroCrewCaptain/kirocrew-app-template ; https://kiroween.devpost.com/ ; https://kiroween.devpost.com/rules ; local `.kiro/reference/kiroween-2026/official-rules.md`.
