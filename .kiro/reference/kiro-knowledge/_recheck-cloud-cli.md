# Recheck list: cloud-cli step (files 13 to 16)

Source date: kiro.dev Markdown twins fetched 2026-11-27. Not verifiable here: `kiro-cli` is not installed (Get-Command empty); IDE is 1.5.49 (`kiro.cmd --version`). No sign-in, no cloud session, no CLI run.

## [UNCERTAIN] items (count: 17)
1. Memory: on-disk location and format of the memory store not documented (13).
2. Memory: default access level in the CLI not stated (13).
3. Memory: whether cloud sessions read local memories is not stated (13/14).
4. Memory: relation between Kiro Web "learning from PR comments" and Memory not stated (13).
5. Memory: whether the VS Code extension supports Memory not stated (13).
6. Memory vs Kiro Crew memory: no documented link between the two stores (13).
7. Cloud: plan list differs between pages (Web page lists Pro, Pro+, Pro Max, Power; mobile setup also lists Kiro Teams and Kiro Enterprise) (14).
8. Cloud: CLI minimum for cloud attach cited as v2.17, yet `--cloud` is described as V3-only, so the practical minimum for creating is 3.x (14).
9. CLI: `/guide` conflict. cli/setup.md and slash-commands.md say `/guide` switches to the Guide agent; terminal-ui.md says "CLI 2.x only", v3/acp-migration.md says retired, exit-codes.md says V3 has no guide agent and `--agent kiro_guide` exits 4 (15).
10. CLI: `/tools trust|untrust|reset` shown in slash-commands.md and cli/setup.md; terminal-ui.md says per-tool trust and reset are CLI 2.x-only in V3 (only `trust-all` remains) (15).
11. CLI: `Ctrl+T` documented both as transcript (terminal-ui, `/transcript`) and as tangent toggle (V2 experimental) (15).
12. CLI: `Ctrl+S` documented as steer/queue toggle (queue-steering.md) and as fuzzy search of commands/context files (slash-commands.md) (15).
13. CLI: whether experimental `delegate` works on V3 is not stated; page only says deprecated in favour of sub-agents (15).
14. CLI: slash-commands.md `/chat save` examples with `.json` and `/save`, `/load` entries are CLI 2.x style; V3 uses zip archives (15).
15. ACP: which third-party editors besides JetBrains and Zed are officially supported is not listed; Windows install path of `kiro-cli` for editor config not stated (16).
16. ACP: whether stdout must stay protocol-only is implied, not stated (16).
17. ACP: `agentInfo.version: "1.5.0"` in the doc example is illustrative; unclear if real format (16).

## Where the shallow digest (kiro-docs-digest.md) is wrong or incomplete
- Mentions no Memory feature for IDE/CLI (only Crew memory). Missing: levels, versions, Memories view, `/memories` (13).
- "Web / Mobile (iOS)": Mobile is Android (Google Play, Android 10+) and iPhone (iOS 26+; TestFlight for social/Builder ID, Kiro Enterprise App Store app for org sign-in) (14).
- Does not give the 10-concurrent-session limit, 90-day session expiry, no Supervised mode in cloud, Configuration Sync folders and limits, VPC option, Web GitHub/GitLab details (14).
- "Headless / CI: IDE no; CLI yes": correct, but missing that headless defaults to V2 unless `--v3`/`--trust-all-tools`/`--cloud` are used, exit codes 0/1/3/4, `stream-json` (15).
- Does not state that `kiro-cli acp` is hidden, ACP harness choice via `acp.agentEngine`, V3 vs v2 extension methods, editor config paths (16).
- Digest says global hooks live in `~/.kiro/hooks/` (CLI V3): consistent with configuration.md, which lists them for both IDE and CLI.
- Digest workspace trust path `~/.kiro/workspace-roots/` matches configuration.md (permissions.yaml per workspace root), no error found.
