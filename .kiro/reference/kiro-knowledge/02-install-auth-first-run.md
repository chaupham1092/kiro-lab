# 02. Install, authenticate, first run (every surface) and the official guides

Research date: 2026-11-27. Labels: **[DOCS]**, **[VERIFIED]** (method named), **[UNCERTAIN]** (ID U# also logged in `_recheck-overview-install.md`). Nothing was installed or signed in during research (user rule: nothing persistent, no sign-ups), so install/sign-in flows are [DOCS] unless stated.

---

## 1. Plain-language summary
Pick a surface, install it, sign in through your browser with GitHub, Google, AWS Builder ID or your organisation, and open a folder. Settings in `.kiro/` follow you between surfaces. The CLI is one command to install, the IDE is a normal installer, Web needs only a browser plus a paid plan, Mobile is an app, Crew is a separate download.

## 2. Install, by surface
Source for all rows: https://kiro.dev/docs/getting-started/installation.md [DOCS]

### 2.1 System requirements
| Surface | Requirement |
|---|---|
| IDE | macOS (Intel + Apple Silicon); Windows 10/11 x64 or ARM64; Linux Ubuntu 24+, Debian 13+, Fedora 40+, Arch, Mint 22+ (x86_64 or ARM64) |
| VS Code ext | VS Code 1.145+, macOS/Windows/Linux x64 or ARM64, local workspaces only |
| CLI | macOS, Windows 11 (PowerShell, not Command Prompt; Windows Terminal or PowerShell), Linux glibc 2.34+ or musl build |
| Web | any modern browser |
| Mobile | Android 10+; iPhone iOS 26+ (see 2.6) |
| Crew | macOS, Linux (x86_64, ARM), Windows. Installation page says "Python 3.9+ required for source installs", but the Crew installation page says Python 3.12+ (see U1). |

### 2.2 IDE
1. Download the installer for your OS from https://kiro.dev (also https://kiro.dev/downloads; macOS DMG or PKG, Windows, Linux). 
2. Run it.
3. First launch: sign in, optionally import VS Code settings, pick theme (Kiro Dark or Kiro Light), allow shell integration so the agent can run commands. [DOCS] https://kiro.dev/docs/ide/setup.md
4. Open a folder: `File > Open Folder`, drag a folder in, or `kiro .` from a terminal. 
- **[VERIFIED]** on this Windows machine: IDE is installed at `%LOCALAPPDATA%\Programs\Kiro`, the `kiro` command resolves to `...\Programs\Kiro\bin\kiro.cmd`, `kiro --version` prints `Kiro 1.5.49`, a commit hash and `x64`. User data folder name is `.kiro`.
- Updates: automatic in background, notification asks for restart. Manual: Kiro menu > Check for Updates, or on Windows/Linux Command Palette (`Ctrl+Shift+P`) "Kiro: Check for Updates". [DOCS]
- Downgrade: https://kiro.dev/downloads past versions, uninstall current, run old installer; settings, extensions and sign-in preserved. [DOCS]
- Uninstall: OS standard removal (Windows: Settings > Apps). Linux: `sudo apt remove kiro` or `sudo dnf remove kiro`. [DOCS]
- Log locations: Windows `%APPDATA%\Kiro\logs\`. [DOCS] https://kiro.dev/docs/ide/troubleshooting.md
- macOS gotcha "Kiro is damaged and can't be opened": System Settings > Privacy & Security > Allow, or `sudo xattr -d com.apple.quarantine /Applications/Kiro.app`. [DOCS]
- Migrating from VS Code: Command Palette "Preferences: Open Profiles (UI)" in VS Code, export profile (file or Gist); in Kiro import via the dropdown beside New Profile. Kiro uses OpenVSX; only OpenVSX extensions can be imported. Remote SSH and Dev Containers are built in. [DOCS] https://kiro.dev/docs/upgrade-guides/migrating-from-vscode.md

### 2.3 Kiro for VS Code
1. Extensions view, search "Kiro", Install (Visual Studio Marketplace `kiro.kiro-for-vscode` or Open VSX).
2. Command Palette > **Kiro: Sign In**.
3. Open the secondary side bar, select Kiro, start a chat or spec session. Plan and usage appear in the Kiro status bar item.
4. Trust the workspace: in Restricted Mode, workspace MCP servers and hooks do not run.
5. **Kiro: Switch Profile** (Identity Center), **Kiro: Sign Out**. Sign-in is separate from Kiro IDE.
[DOCS] https://kiro.dev/docs/extensions/vscode/setup.md

### 2.4 CLI
Commands (exact):
- macOS Homebrew: `brew install kiro-cli`
- macOS and Linux: `curl -fsSL https://cli.kiro.dev/install | bash`
- Windows PowerShell: `irm 'https://cli.kiro.dev/install.ps1' | iex`
- Linux zip: download `https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-x86_64-linux.zip` (or `-aarch64-linux.zip`; musl variants `-linux-musl.zip` for glibc older than 2.34), then `unzip kirocli.zip && ./kirocli/install.sh`. Default install dir `~/.local/bin`; flags `--no-modify-path`, `--global` (installs to `/usr/local/bin`, use sudo).
- Ubuntu .deb (amd64 only): `wget https://desktop-release.q.us-east-1.amazonaws.com/latest/kiro-cli.deb`, `sudo dpkg -i kiro-cli.deb`, `sudo apt-get install -f`.
- Amazon Linux 2023/2027: add repo file from `https://prod.download.cli.kiro.dev/rpm/kiro-cli.repo`, `sudo dnf install kiro-cli`; GPG fingerprint shown in docs `9600 944A F4B4 0FA8 1C3F 6EE8 724E 8BC8 D4F7 DD61`.
All [DOCS] installation.md.

Check linux glibc: `ldd --version`.

First run: `cd my-project` then `kiro-cli` (or `kiro-cli chat`). First launch asks you to sign in in the browser ("press Enter to complete sign-in in your browser"). 
- Version check: `kiro-cli --version` should be 3.0.0 or later for V3. Seen latest 3.6.2.
- Updates: auto in background, installs on exit; not for package-manager installs (`brew upgrade --cask kiro-cli`, `sudo dpkg -i`, `sudo dnf upgrade kiro-cli`). Disable: `kiro-cli settings "app.disableAutoupdates" "true"` or env `KIRO_NO_AUTO_UPDATE` (any value). [DOCS]
- Uninstall: `kiro-cli uninstall` (removes `~/.local/bin/kiro-cli`, signs out, keeps `~/.kiro`), Homebrew `brew uninstall --cask kiro-cli`, Windows `kiro-cli uninstall` or Settings > Apps. [DOCS]
- Moving from the old CLI desktop app: removed features (autocomplete, translate, dashboard, doctor); chats, settings and login carry over. Use `kiro-cli diagnostic` (system info) and `kiro-cli issue` (opens GitHub issue form). [DOCS]
- Logs: Windows `%TEMP%\kiro-log\logs\kiro-chat.log`, macOS `$TMPDIR/kiro-log/kiro-chat.log`, Linux `$XDG_RUNTIME_DIR/kiro-log/kiro-chat.log`; override with `KIRO_CHAT_LOG_FILE`. [DOCS]
- **[VERIFIED]** on this machine: `kiro-cli` and `kirocrew` are not installed (Get-Command finds neither). Not installed during research per the no-persistent-changes rule.
- Proxy: honors `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`; IDE also Settings > Proxy; browser sign-in bypasses proxy settings. [DOCS]

### 2.5 Web
1. Go to https://app.kiro.dev and sign in (GitHub, Google, AWS Builder ID, IAM Identity Center, or org IdP).
2. Needs a paid plan (Pro or higher). Not on free tier.
3. Settings > Integrations (https://app.kiro.dev/settings/general): **Connect GitHub** (authorize the Kiro Agent GitHub app, choose repos; you need write permission) or **Connect GitLab** (personal access token, `api` scope gives full access).
4. Start a session, optionally **Select repo**, describe the task. 
[DOCS] https://kiro.dev/docs/web/setup.md, getting-started/authentication.md. Region limits: `us-east-1`, `eu-central-1`; Identity Center admins must enable Cloud Sessions first.

### 2.6 Mobile
- Android: Google Play `dev.kiro.mobile`. 
- iPhone with org sign-in: **Kiro Enterprise** on the App Store (App Store ID id6828098828), org sign-in only. 
- iPhone with Google, GitHub, Builder ID: existing Kiro app through TestFlight, early access request at https://kiro.dev/mobile/ (limited invites).
- Needs Pro, Pro+, Pro Max, Power, Kiro Teams or Kiro Enterprise. Connect repos in Kiro Web first; app cannot add providers.
- First session: tap new session button (bottom right), **Connect repositories**, describe task. Turn on **Build with spec** or **Autonomous** before sending to use those modes. First reply is slower because the sandbox is created ("Cloning repo" rows).
[DOCS] https://kiro.dev/docs/mobile/setup.md. iOS route details are in flux, see U7.

### 2.7 Crew
- Desktop app from https://kiro.dev/downloads (macOS signed DMG, Windows signed exe, Linux deb/rpm/AppImage). Bundles Kiro CLI and starts a bundled Gateway.
- One-line: `curl -fsSL https://download.crew.kiro.dev/cli.sh | sh` (installs wheel via pipx or managed venv at `~/.kiro/crew-venv`; channels stable, insider, nightly; `--version` to pin).
- Then `kirocrew setup`, `kirocrew doctor`, `kirocrew gateway`, open `http://localhost:5476`. First launch guides installing `kiro-cli` and sign-in.
- Source: `git clone https://github.com/kirodotdev/KiroCrew`, `cd KiroCrew`, `make build` (Python 3.12+, Node 22+). Docker: `docker run -d --name kirocrew -p 127.0.0.1:5476:5476 -v kirocrew-home:/home/kirocrew ghcr.io/kirodotdev/kirocrew:stable`, then `docker exec -it kirocrew kiro-cli login` and `docker exec kirocrew kirocrew token --ttl 2h`.
- Warning in docs: do not run `pip install "kirocrew[<extra>]"`, that installs a different package from PyPI.
[DOCS] https://kiro.dev/docs/crew.md, /crew/installation.md. Crew needs Python 3.12 (crew install page) vs 3.9 (getting-started page): U1. Not run here (rule: no kirocrew install).

## 3. Authentication
Source: https://kiro.dev/docs/getting-started/authentication.md [DOCS]

### 3.1 Providers by surface
| Provider | IDE | VS Code | CLI | Web | Mobile |
|---|:-:|:-:|:-:|:-:|:-:|
| GitHub | yes | yes | yes | yes | yes |
| Google | yes | yes | yes | yes | yes |
| AWS Builder ID | yes | yes | yes | yes | yes |
| AWS IAM Identity Center | yes | yes | yes | yes | yes |
| External IdP (Okta, Entra ID) | yes | yes | yes | yes | yes |
| API key | no | no | yes | no | no |

Notes:
- All sign-ins complete in the browser. On GitHub the app to authorize shows as **kirodotdev**.
- "Your organization": Identity Center needs a **Start URL** and **AWS Region** from your admin; external IdP needs your work email or Kiro Start URL.
- Individual subscribers (social login or Builder ID) may have content used for service improvement unless they opt out. See privacy page: https://kiro.dev/docs/privacy-and-security/data-protection.md#service-improvement
- GovCloud (US): only Identity Center and external IdP; Start URL must contain `us-gov-home`; IDE 0.9.2+ and CLI 1.25.0+.

### 3.2 Per-surface flow
- **IDE:** welcome screen, choose sign-in, browser opens, return to IDE. Sign out: Command Palette "Kiro: Sign Out". Expired Identity Center or Builder ID sessions show "Your Kiro session expired. Reconnect to ..." with **Reconnect**; messages "Reconnected to Kiro." / "We could not reconnect to Kiro. Please sign in again." Identity Center sessions time out after 8 hours by default (admin configurable, https://kiro.dev/docs/ide/troubleshooting.md).
- **CLI:** `kiro-cli` or `kiro-cli login`, press Enter, finish in browser. `kiro-cli logout` (user-wide). `kiro-cli whoami` (shows account, `--format json` or `json-pretty`). 3.5.0+: browser sign-in opens `https://app.kiro.dev` by default; `kiro-cli settings auth.portalUrl <https-url>` sets a personal portal unless an admin sets one. Flags in cli-commands page: `kiro-cli login --license pro --identity-provider <start-url> --region us-east-1`, `kiro-cli login --social google`, `kiro-cli login --use-device-flow`. [DOCS] https://kiro.dev/docs/reference/cli-commands.md
- **Remote or headless machine:** device flow shows a URL and a one-time code to enter in any browser. Supported for Builder ID, Identity Center, Google, GitHub. Not supported for external IdP. 3.2.1+ uses device flow automatically on Linux with no `DISPLAY` or `WAYLAND_DISPLAY` (WSL keeps browser). [DOCS]
- **API key (CI):** create at app.kiro.dev > API Keys (Pro, Pro+, Pro Max, Power only; admin must enable for managed subscriptions). Full key shown once, example prefix `ksk_`. Use: `export KIRO_API_KEY=ksk_xxxxxxxx` then `kiro-cli chat --no-interactive "your prompt here"`. Windows: `$env:KIRO_API_KEY = "ksk_xxxxxxxx"`. Precedence: active browser session, then `KIRO_API_KEY`, then prompt to sign in. `kiro-cli whoami` shows which is active. Credits are billed to your subscription. [DOCS]
- **Web:** sign in at app.kiro.dev, connect GitHub/GitLab. Sign out via profile icon top right.
- **Mobile:** "Enterprise sign-in" (work email or start URL) or "Other sign-in options" (Google, GitHub, Builder ID). Log out: tap the initial circle, Settings, **Log out**; sessions keep running.

### 3.3 Plans and credits (affects what a new learner can try)
Source: https://kiro.dev/docs/billing.md [DOCS]
| Tier | Monthly credits |
|---|---|
| Free | 50 (no add-on credits; some models only) |
| Pro | 1,000 |
| Pro+ | 2,000 |
| Pro Max | 5,000 |
| Power | 10,000 |
New users start on perpetual Free. From Nov 1, 2026: first upgrade from Free gets the rest of that month on Pro free plus 500 trial credits (expire after 12 months); plan fees and credits are prorated to the second. Pro is $20/month in the docs example. Digest correction: the digest lists the tiers but omits trial credits and proration. Hackathon grant of 4,000 credits is outside this file.
Free tier means no Web, no Mobile, no CLI API key. [DOCS]

## 4. First project (official guide)
Source: https://kiro.dev/docs/getting-started/first-project.md [DOCS]. Prerequisites: installed, signed in, a project folder.

Five areas, each with IDE / CLI / Web / Mobile variants:

1. **Open the project**
   - IDE: File > Open Folder, drag in, or `kiro .`; click the Kiro Ghost icon in the activity bar for the Kiro panel (Specs, Agent Hooks, Steering, MCP Servers); chat pane opens by default.
   - CLI: `cd /path/to/project`, `kiro-cli` or `kiro-cli chat "Help me understand this project"`.
   - Web: app.kiro.dev, connect repo, **New session**.
   - Mobile: sign in, tap **Add repository**.
2. **Set up steering.** Files live in `.kiro/steering/` (workspace) or `~/.kiro/steering/` (global). IDE: **Generate Steering Docs** in the Kiro panel or the `+` in the steering section; learn-by-playing names the command **"Kiro: Generate project steering documents"**. Foundational files: `product.md`, `tech.md`, `structure.md`. CLI: create the folder and files yourself or ask the agent. Web/Mobile: ask "Generate steering files for this project"; the agent commits to a branch.
3. **Build with a spec.** Three phases: Requirements (user stories, EARS), Design, Tasks. IDE: **Spec** button in chat or `+` in Specs section; execute by clicking task items in `tasks.md`; status moves to In Progress and Done. CLI: `/spec new <name>` (Spec mode asks Feature, Bug or Quick Spec; artifacts land in `.kiro/specs/<name>/`), `/spec run <name>` to execute all tasks, `/spec <name>` to step through. Web: choose **Spec** in the chat input, select repo(s) via **Select repo**; agent implements and opens a PR. Mobile: **Build with spec**, then **Generate design** or **Generate design & tasks**, then **Generate tasks**, then **Run all tasks**.
4. **Hooks.** IDE: Agent Hooks section, `+`, describe in natural language, choose event type (agent file events created/saved/deleted, prompt and agent lifecycle, spec task events) and file pattern like `src/**/*.tsx`. CLI: hooks are shell commands receiving event JSON on STDIN, result via exit code. Web: runs `.kiro/hooks/` in the repo plus Agent Config > Hooks. Mobile: same as Web, cannot manage hooks from the app.
5. **MCP.** IDE: Kiro panel, enable MCPs, pencil icon; default fetch server ships disabled (`"disabled": false` to connect). CLI: `kiro-cli mcp add --name "web-search" --scope global --command "uvx" --args "mcp-server-brave-search"` or edit `~/.kiro/settings/mcp.json` (global) / `.kiro/settings/mcp.json` (workspace). **[VERIFIED]** from https://kiro.dev/docs/reference/cli-commands.md that `kiro-cli mcp add` takes `--name`, `--command`, `--args`, `--url`, `--scope workspace|global`, `--agent`, `--env`, `--timeout`, `--disabled`, `--force`. Web/Mobile: servers from the repo's `.kiro/settings/mcp.json` plus sandbox settings or cloud configuration.

Note: The `.md` twin of this page lost the example JSON block for MCP (rendered as a stray `, "disabled": false, "autoApprove": ["search"] } } }`). Fetch the HTML page or other MCP docs for a full example. See U8.

### CLI Setup & First Run (official)
Source: https://kiro.dev/docs/cli/setup.md [DOCS]
- `/guide` switches to the built-in Guide agent (answers from docs matching your version, can write agents, prompts, steering). `Shift+Tab` returns to the main agent.
- `@src/api/routes.ts` references a file. `!npm run build` runs a shell command without the agent.
- `Shift+Tab` toggles Plan mode (plan before acting). `Shift+Enter` multiline. `Esc` cancels agent or closes a panel.
- Approval prompt: `y` approve, `n` reject, `Tab` to give feedback.
- Slash commands: `/help`, `/guide`, `/context`, `/model`, `/agent`, `/chat new`; trust: `/tools trust <name>`, `/tools untrust <name>`, `/tools reset`.
- Subagents: `Ctrl+G` opens the crew monitor.
- Example steering file `.kiro/steering/project.md` with bullet conventions. 
- The page says `/guide Create an agent for code review` generates `.kiro/agents/code-review.yaml`, switch with `/agent swap code-review`. Other docs describe Markdown agents; see U3.

## 5. IDE first-run orientation
Source: https://kiro.dev/docs/ide/setup.md [DOCS]
- "Let's build" screen offers free-flow chat or a built-in workflow agent: **Spec** (requirements, design, tasks with approval gates), **Plan** (read-only plan), **Bug Fix** (root cause, fix design, implementation), **Quick Spec** (no approval gates). Default agent is a general coding assistant.
- Agent picker is in the chat input bar; groups: Built-in, User (`~/.kiro/agents/`), Workspace (`.kiro/agents/`). Disabled while a multi-step workflow is running.
- **Build with spec** button in the chat input invokes a spec workflow mid-conversation.
- Chat permission modes: Supervised, Accept file changes, Approve for me (https://kiro.dev/docs/ide/chat.md).

## 6. Learn by Playing (official interactive guide)
Source: https://kiro.dev/docs/guides/learn-by-playing.md and subpages 00 to 99 [DOCS]. Guides index: https://kiro.dev/docs/guides.md.

What it is: complete tasks on the open-source game **Spirit of Kiro** (https://github.com/kirodotdev/spirit-of-kiro, MIT-0 license, 95%+ AI-written). Use branch `challenge`. **[VERIFIED]** via GitHub contents API: `.kiro` does not exist on either `main` or `challenge` (404), so learners generate steering, specs, hooks and MCP config themselves. The README of the challenge branch lists CHALLENGE.md, ROADMAP.md, architecture.md, local-setup.md etc.

Module list (exact titles and order):
| # | Page | Task | Kiro feature taught | Learner-observable result |
|---|---|---|---|---|
| 00 | `00-setup` | Clone, install prerequisites, run stack | none (environment) | `curl localhost:8080` returns `OK`; `localhost:5173` shows homepage |
| 01 | `01-improve-the-homepage` | Generate steering then "make my homepage better" | Steering (`product.md`, `tech.md`, `structure.md`), vibe coding | `.kiro/steering/` has 3 files; homepage changes live via Vite |
| 02 | `02-physics-bug` | Tab-out causes huge `deltaTime` in `physics-system.ts` | Investigation, follow-up prompts ("what else?") | Kiro identifies stale `lastTimestamp` and fixes it |
| 03 | `03-interactions-bug` | Interact "E" prompt picks walls as nearest object | `#` context picker, reviewing AI fixes, semantic naming | Refactor adds required `interactive` property (22 changes across files in the docs example) |
| 04 | `04-dry-code-refactor` | DRY the duplicated interact prompt into one component | Vibe refactoring, open files as context | One shared component replaces copies in `Computer.vue`, `Workbench.vue`, `Chest.vue`, etc. |
| 05 | `05-using-specs-for-complex-work` | Email verification and password reset | Specs: requirements, design, tasks; **Start Task** link; steering can change task order (example `.kiro/steering/specs.md` "write tests first") | `.kiro/specs/<name>/` created; commit it |
| 06 | `06-managing-assets-with-agent-hooks` | Update `client/src/assets/index.ts` when assets are added or removed | Agent hooks (create via Agent Hooks `+` in natural language) | Dropping an image into `client/src/assets` triggers the hook |
| 07 | `07-extending-kiro-with-mcp` | Add memory and sequential-thinking MCP servers via Podman; steering `.kiro/steering/behavior.md` | MCP + steering | Kiro writes `user_request` entities to a knowledge graph; follow-up prompt builds a commit message |
| 99 | `99-conclusion` | Wrap-up | n/a | n/a |

Prerequisites for 00 (heavy): Docker Desktop or Podman, an AWS account with AWS CLI authenticated, Amazon Bedrock model access (docs list Anthropic Claude Sonnet 5 or Amazon Nova Pro), scripts `./scripts/check-dependencies.sh`, `./scripts/deploy-cognito.sh game-auth`, `podman compose build && podman compose up --watch --remove-orphans --timeout 0 --force-recreate`, then bootstrap DynamoDB tables with a `podman exec`/`podman cp`/`bun run` sequence. Game is at `localhost:5173`, server at `localhost:8080`. Cleanup: `Control+C` stops the stack; DB file `docker/dynamodb/shared-local-instance.db` can be deleted to reset. Podman first-time: `podman machine init && podman machine start`. Time-sync fix: `podman machine ssh sudo systemctl restart chronyd.service`.

Prompts quoted by the guide worth reusing (short): "I want you to make my homepage better."; "Give me 20 potential themes for a game landing page."; "What other potential solutions or mitigations should I consider?"; "I need a specification for email verification and password reset"; hook text "When a file is created in the assets folder, ensure that the assets folder index.ts file is appropriately updated"; memory steering text "put a `user_request` type entity into the knowledge graph using the `create_entities` tool." 

Teaching principles stated in the guide (paraphrased): set steering first; keep experimenting cheaply; do not stop at the first AI answer; stay mentally engaged and check fixes; use `#` to pin code symbols in prompts; open relevant files before prompting; refactor as often as you build; ask the model to critique because it will not push back unprompted; commit specs as history. 

Gotchas:
- The `.md` twins of modules 06 and 07 drop the JSON snippets (hook JSON, MCP JSON), so a checker cannot copy them from the markdown. See U4.
- Module 06 asks learners to save `image-asset-remover.kiro.hook`, the legacy `.hook` extension. IDE 1.0 replaced `.hook` with v1 JSON in `.kiro/hooks/*.json` and says legacy hooks show an upgrade badge and "won't execute until you migrate them" (https://kiro.dev/docs/ide/whats-new-v1.md). U4 [UNCERTAIN] whether the guide is stale for IDE 1.5.x.
- Setup needs AWS account and Bedrock; an offline or no-AWS learner cannot complete modules 02 to 07 on that repo as written (U5 on model names and cost).
- Module 05 says "click Start Task"; in IDE 1.x tasks are also run from `tasks.md`, per first-project guide ("clicking on individual task items"). Wording differs, behaviour likely the same.

## 7. Interactions with other features
- Steering generated in first-project/learn-by-playing is read by all surfaces and by CLI agents. [DOCS]
- Custom agents do not automatically load steering unless `resources` lists it (from the shallow digest; not re-verified here).
- MCP config: `~/.kiro/settings/mcp.json` or `.kiro/settings/mcp.json`. 
- CLI auth feeds Crew: Crew calls `kiro-cli` (`kiro-cli login` inside Docker). [DOCS]

## 8. Limits and gotchas
- Web and Mobile need a paid plan. Free plan: 50 credits/month, restricted models.
- Windows CLI needs Windows 11 and PowerShell or Windows Terminal, not Command Prompt. 
- Browser sign-in ignores IDE proxy settings. 
- `kiro-cli login` fails with "already logged in" until `kiro-cli logout`. 
- API key auth for CI uses `--no-interactive`; V2 is the default harness for headless runs unless you pass `--v3`. Name the harness in scripts.
- Package-manager installs of the CLI do not auto-update.
- Docs warn that browser sign-in on remote machines needs device flow; external IdP not supported there.
- IDE macOS Gatekeeper and `ioreg` PATH issues (https://kiro.dev/docs/ide/troubleshooting.md).

## 9. Common beginner misconceptions
1. "I must install the IDE first." No, the CLI, Web, VS Code extension each stand alone.
2. "Signing in on one surface signs me in everywhere." The VS Code extension keeps separate sign-in from Kiro IDE; CLI keeps its own login.
3. "`kiro` and `kiro-cli` are the same command." `kiro` launches the IDE; `kiro-cli` is the terminal agent.
4. "The free tier can run cloud sessions." No.
5. "Generate Steering Docs is a one-time magic step." It writes ordinary markdown you should review and edit.
6. "Learn-by-playing is a short tutorial." It needs AWS, Docker or Podman and local services.

## 10. Hands-on exercises
### Exercise 1: Verify the IDE install (no sign-in needed)
Steps: terminal, `kiro --version`, then `kiro --help`.
Expected: three lines (version, commit hash, arch). On this machine: `1.5.49`, `a2108536b733d3d511bab39ebd8939f4c753c2fe`, `x64`. Checker: exit code 0 and first line matches `^\d+\.\d+\.\d+$` (note the first line printed by `--version` is the bare number; `--help` prints a `Kiro <version>` heading). **[VERIFIED]**

### Exercise 2: Sign in and prove who you are
Steps: install CLI per 2.4, run `kiro-cli login`, finish in browser, run `kiro-cli whoami --format json`.
Expected: JSON with your account type. Checker: exit code 0; run `kiro-cli logout` then `kiro-cli whoami` and expect a "not logged in" style error (docs: "Not logged in error: Login with kiro-cli login"). [DOCS], not run (no sign-in allowed).

### Exercise 3: First steering file by hand
Steps: in an empty folder `mkdir -p .kiro/steering`, write `.kiro/steering/project.md` with 3 bullets of conventions, open the folder in Kiro (`kiro .`), ask "What conventions should you follow in this project?"
Expected: the agent restates your bullets. Checker: file exists; reply contains at least one phrase from the file. Mechanism [DOCS] cli/setup.md and first-project.md.

### Exercise 4: First spec, CLI path
Steps: in the same folder, `kiro-cli`, run `/spec new todo-cli`, choose Feature or Quick Spec, describe "a command line todo list".
Expected: `.kiro/specs/todo-cli/` appears with requirements, design and tasks files. Checker: directory exists and contains three Markdown files (exact file names for the Bug path differ, see the specs research file). [DOCS] first-project.md.

### Exercise 5 (optional, heavy): Learn-by-playing module 01 only
Steps: clone spirit-of-kiro, `git checkout challenge`, open in IDE, Command Palette "Kiro: Generate project steering documents".
Expected: `.kiro/steering/product.md`, `tech.md`, `structure.md`. Checker: three files exist. Running the game is not needed for this step. [DOCS]

## 11. Sources
- https://kiro.dev/docs/getting-started/installation.md
- https://kiro.dev/docs/getting-started/authentication.md
- https://kiro.dev/docs/getting-started/first-project.md
- https://kiro.dev/docs/ide/setup.md , /ide/troubleshooting.md , /ide/chat.md , /ide/whats-new-v1.md
- https://kiro.dev/docs/extensions/vscode/setup.md
- https://kiro.dev/docs/cli/setup.md , /cli/agent-harness.md , /cli/v3.md , /cli/troubleshooting.md
- https://kiro.dev/docs/reference/cli-commands.md
- https://kiro.dev/docs/web/setup.md , /web.md
- https://kiro.dev/docs/mobile.md , /mobile/setup.md
- https://kiro.dev/docs/crew.md , /crew/installation.md
- https://kiro.dev/docs/billing.md
- https://kiro.dev/docs/upgrade-guides/migrating-from-vscode.md
- https://kiro.dev/docs/guides.md , /guides/learn-by-playing.md and subpages 00-setup, 01-improve-the-homepage, 02-physics-bug, 03-interactions-bug, 04-dry-code-refactor, 05-using-specs-for-complex-work, 06-managing-assets-with-agent-hooks, 07-extending-kiro-with-mcp, 99-conclusion
- https://github.com/kirodotdev/spirit-of-kiro (page fetch of `challenge` branch; contents API 404 for `.kiro` on `main` and `challenge`)
- Local: `kiro --version`, `kiro --help`, `Get-Command kiro-cli`.

