# Submission checklist status (updated 2026-12-01)

Source: `.kiro/steering/submission-checklist.md`. Deadline Fri Dec 4, 2026, 2:00 PM PT. Aim for a full draft by Dec 3.
Status values: **done** (evidence given), **user action** (only you can do it), **partly** (what is left is named).

## Repo
| Item | Status | Evidence or what to do |
|---|---|---|
| Public GitHub repo created in the window | done | https://github.com/chaupham1092/kiro-lab is public (made public 2026-11-30), MIT license detected by GitHub, first commit 2026-11-27. |
| LICENSE shown in About sidebar | partly | `LICENSE` (MIT, 2026, josieta) is committed. The sidebar shows it only after the repo is public and GitHub detects it. Check it. |
| `/.kiro` committed, `git check-ignore -v .kiro` prints nothing | done | Command printed nothing (exit 1) on 2026-11-29. `.kiro/` is tracked. |
| `.kiro/specs`, `steering`, `hooks`, agents, MCP, powers actually used | partly | Specs (2), steering (8 files), hooks (2), agents (2), prompts (2) are present and in use. There is no MCP config and no power, and `KIRO_USAGE.md` says so. |
| README: what it is, category, install, run, env vars, credentials, Kiro summary | done | `README.md` (names both apps and the skeleton in the first lines). Env var: `KIRO_HOME`. No credentials needed. |
| No secrets in code or history | partly | A pattern scan of tracked files for AWS, GitHub and OpenAI key shapes and private key headers found nothing, and `git log -S"ghp_"` found nothing. This is not a full scanner run. Run a real one (for example gitleaks) before you push. |
| Pre-existing code or assets disclosed | done | Nothing pre-existing. The repo has no dependencies and no third-party assets. Say so in the form. |
| Skeleton Crew: two separate app folders built from the skeleton | done | `apps/academy` and `apps/casebook`, each with its own README, `pack.json` and `package.json`. The Casebook commit changed nothing under `skeleton/src/`. |
| Kiro Crew bonus: separate public repo | not applicable | Not a Crew app. Do not tick the bonus. |

## App
| Item | Status | Evidence or what to do |
|---|---|---|
| Live URL works from a clean browser | done | https://chaupham1092.github.io/kiro-lab/ (GitHub Pages from main /docs). Home, Academy and Casebook pages plus all 9 lesson and case pages return 200. Every page has an interactive practice window. |
| Works on the device shown in the video | user action | The course is a desktop browser experience. Record on that machine. |
| Credentials in the private Devpost field | done | No login. Write "none needed". |
| First 30 seconds make sense to a stranger | partly | The README and `submission/devpost-description.md` open with what, who and why. Read them once as a stranger would. |

## Video (you record it; nothing here prepares or edits one)
| Item | Status | Notes |
|---|---|---|
| Script, product visible in 10 to 15 s, starts logged in, waits cut, no live typing | user action | Facts in `submission/video-notes.md`. |
| Shows Kiro on screen: spec, hook, steering | user action | Files to show are listed in the notes. No MCP or power was used, so none can be shown. |
| No copyrighted music or third-party trademarks | user action | |
| States problem, audience, why it matters | user action | |
| Under 3:00, public on YouTube | user action | |

## Devpost form
| Item | Status | Evidence or what to do |
|---|---|---|
| One category chosen | done | Skeleton Crew. |
| Bonus prizes ticked | user action | Startup: only if you are a founder with a site. Student: only if eligible. Ghost of Kiroween Past: only if you were registered in 2025. Kiro Crew App: not applicable. Best Demo: automatic. |
| Description names the Kiro features, Built With includes Kiro | done | `submission/devpost-description.md`. Paste it and fill the bracketed links. |
| Kiro usage write-up | done | `KIRO_USAGE.md`. It says plainly what was not used or not seen working. Paste its essentials into the form. |
| Social Blitz post | user action | You write it. It must start with `#KiroweenHackathon26`. Notes: `submission/social-post-notes.md`. Add the URL. |
| Bonus Blog post | user action | Draft in `submission/blog-post-draft.md`, which states it is written for the Kiroween 2026 hackathon. Rewrite in your voice, publish on a third-party platform, add the URL. |
| Teammates added, Representative submits | user action | |
| Submitted, then re-opened to confirm | user action | Do this by Dec 3 evening. |

## Other open items from `tasks.md`
- 9.1 (a `casebook-pack` spec run in Kiro) and 10.2 (measured credits per lesson) are unticked. 10.3 (CLI pass) is optional and unticked.
- 11.2 is the video and is yours. 11.1 and 11.3 are ticked for the files in this repository; you still paste and publish them. 11.4 stays unticked: the push, the license in the About box and a real secrets scan are yours.
- Credit request closed Tue Dec 1, 12:00 PM PT. Redeem the code before Dec 4.
- `apps/academy/README.md` and `apps/casebook/README.md` now lead with the web course and keep the builder CLI as a second section. Six lessons and three cases are built, four cases are planned.
