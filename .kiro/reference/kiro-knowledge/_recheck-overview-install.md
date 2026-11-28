# Recheck list: overview and install topics (files 01 and 02)

Date: 2026-11-27. Source of truth for items: `01-what-is-kiro-and-surfaces.md`, `02-install-auth-first-run.md`.

## [UNCERTAIN] items (8)
- **U1** Crew Python requirement: https://kiro.dev/docs/getting-started/installation.md says "Python 3.9+ required for source installs"; https://kiro.dev/docs/crew/installation.md says Python 3.12+ ("3.12 is the supported floor"). Probably the Crew page is right, recheck before teaching.
- **U2** Cloud sessions labelled "Preview" in https://github.com/kirodotdev/Kiro README but not in the docs pages (cloud-sessions.md, how-kiro-works.md).
- **U3** Custom agent file format in the CLI: https://kiro.dev/docs/cli/setup.md says the Guide agent writes `.kiro/agents/code-review.yaml`; IDE 1.0 and CLI v3 pages describe Markdown (`.md`) agents (the digest also says `.md` or `.json`). Check https://kiro.dev/docs/custom-agents/configuration-reference.md.
- **U4** Learn-by-playing module 06 tells learners to save `image-asset-remover.kiro.hook` (legacy format). IDE 1.0 replaced it with `.kiro/hooks/*.json`, legacy hooks do not run until migrated. The guide may be stale. Also the `.md` twins of modules 06 and 07 lost their JSON snippets (hook and MCP config), so exact content could not be captured.
- **U5** Learn-by-playing prerequisites (AWS account, Bedrock access to "Anthropic Claude Sonnet 5" or "Amazon Nova Pro", Cognito, Docker/Podman) not verified. No sign-ups or AWS use allowed in research, and model names may drift.
- **U6** IDE "current version": changelog headline 1.5.11 (Nov 20) with patches to 1.5.49 (Nov 25); downloads page gives no IDE number. Local install reports 1.5.49.
- **U7** Mobile iOS availability (TestFlight limited invites, Kiro Enterprise app for org sign-in only, iOS 26 minimum) is a moving rollout; recheck at teaching time.
- **U8** First-project guide: the `.md` twin dropped the MCP JSON example (only a fragment `"disabled": false, "autoApprove": ["search"]` remains). Hooks availability on Web ("partial triggers" in the digest) not confirmed by pages read here; first-project says Web runs `.kiro/hooks/` and Agent Config > Hooks.

## Where the shallow digest (`.kiro/reference/kiro-docs-digest.md`) was wrong or incomplete
1. Surfaces: digest lists "IDE, CLI, Web, Mobile (iOS) and any ACP editor". Missing the **Kiro for VS Code** extension (https://kiro.dev/docs/extensions/vscode.md). Mobile is not iOS-only: Android 10+ via Google Play; iPhone is split between Kiro Enterprise (App Store, org sign-in) and TestFlight (social/Builder ID).
2. Digest table row "Hooks on Mobile: no" is misleading. Mobile sessions run repo hooks (`.kiro/hooks/`) and Web-configured hooks, you just cannot manage them in the app.
3. Digest table row "Steering/Specs on Mobile: yes" is right (Build with spec toggle), but "Powers on Mobile: yes" was not verified here.
4. Digest says Web needs no paid plan implicitly; docs say Web, Mobile and CLI API keys require Pro or higher (Free tier excluded).
5. Digest omits: Web/Mobile region limits (us-east-1, eu-central-1), Identity Center admin must enable Cloud Sessions, Q Developer profiles unsupported, 10 concurrent cloud sessions, minimum IDE/CLI versions for cloud sessions (IDE v1.0.293, CLI v2.17; Frankfurt IDE 1.4.215, CLI 3.4.0).
6. Digest billing: tiers correct (Free 50, Pro 1,000, Pro+ 2,000, Pro Max 5,000, Power 10,000), but omits the Nov 1, 2026 rule: first upgrade from Free gets the rest of the month on Pro free plus 500 trial credits (expire in 12 months), and per-second proration.
7. Digest Crew: omits that Crew needs Kiro CLI (it talks ACP to it), data home `~/.kiro/crew/`, that desktop app bundles Kiro CLI, current version 0.13.1, and Python 3.12 requirement for non-desktop installs.
8. Digest silent on CLI install commands, V3/V2 harness resolution, `--v3`/`--v2`, first-launch harness prompt, auth precedence (browser session, then `KIRO_API_KEY`), device flow, `kiro-cli whoami`, API key prefix `ksk_`, Windows needs Windows 11 and PowerShell.
9. Digest does not cover Learn-by-Playing at all (Spirit of Kiro, challenge branch, module list, AWS prerequisites). Note `.kiro` does not exist on either `main` or `challenge` of spirit-of-kiro (GitHub contents API 404).
10. Digest says "Hackathon grant 4,000 credits" under plans: that is hackathon info, not billing docs; fine but not sourced from docs.
11. Digest "Config scopes ... workspace trust in `~/.kiro/workspace-roots/`": docs say `~/.kiro/workspace-roots/<hash>/` and it matches the local `~/.kiro` listing. Correct, but the digest does not mention Cloud scope needs Configuration Sync (local to cloud only).
12. Extra Kiro-specific finding not in docs: `kiro --help` includes `--agents` ("Opens the agents window..."), seen on IDE 1.5.49.

## Method notes
- All .md twins fetched with HTTP GET to the `.md` path (no 403s). Changelog and downloads pages read as HTML with tags stripped.
- Nothing installed, signed in, or changed. Local read-only checks: `kiro --version`, `kiro --help`, `Get-Command`, names of entries in `~/.kiro` (no contents read).
- Scratch folder `%TEMP%\kiro-research-overview` deleted at the end.
