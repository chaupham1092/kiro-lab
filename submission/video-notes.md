# Video notes (facts only, no script)

Under 3:00, public on YouTube, no copyrighted music, no third-party trademarks. A working product must be visible in the first 10 to 15 seconds. The product is a website, so no sign-in is needed on screen.

## Outline (under 3 minutes)

- **0:00 to 0:15:** Open https://chaupham1092.github.io/kiro-lab/. Click Academy, then the steering lesson. The page teaches the idea and the practice window is already below it.
- **0:15 to 0:55:** In the practice window create the two steering files from the worked example. Ask the practice chat the plain question, then ask it with `#crypt-manual`. The replies end with different markers. Then open the Checks list: it turns green as each check passes.
- **0:55 to 1:25:** Show the persistence lesson. Add a decoy file to the practice Kiro home, open the Footprint view, press Take snapshot, delete with the dry-run button, restore the changed file by hand, save the diff with zero counts. On-screen text: "Nothing stays stuck."
- **1:25 to 1:50:** The seam. Show `.kiro/specs/kiro-learning-skeleton/` (requirements, design, tasks), `.kiro/steering/`, `.kiro/hooks/`, `.kiro/agents/`, and `skeleton/web/` next to `apps/academy/lessons/02-steering-house-rules/sim.json`. A new course is a pack folder, not an engine change.
- **1:50 to 2:30:** The second app. Open Casebook case 01, change `PromptSubmit` to `UserPromptSubmit`, send a chat message, and the missing `crypt-heard.log` appears in the explorer.
- **2:30 to 2:55:** Who it is for, why it matters, what is next.

## What to show for the judges

Kiro on screen: `.kiro/specs/kiro-learning-skeleton/{requirements,design,tasks}.md`, `.kiro/steering/`, `.kiro/hooks/guard-global-kiro.json`, `.kiro/agents/lesson-author.md`, and `KIRO_USAGE.md`.

Say the problem (new users, global settings), the audience (first-time Kiro users, and pack authors) and why it matters (try everything, keep nothing).

Say the answer to "which Kiro features": specs (two, plus the web-simulator requirements), steering, hooks, custom agents, saved prompts, property tests. MCP, powers, Kiro CLI and Crew were not used.

## Honest limits to mention, if you have time

- The chat in the page is scripted, not AI. It reacts to the files, and the page says so.
- The simulator's behaviour was checked against the installed Kiro IDE 1.5.49 code and one short live session. Real Kiro replies vary, so the lessons say where the documentation is not settled.

## Before you record

- Close tabs that show private data or account details.
- Use the live site, not a local server. It is the same product the judges get.
- Do not show your real Kiro home contents.
- Click once in the practice window before recording to make sure the browser lets localStorage through. Reset the exercise before the take.
- Keep the final cut under 3:00. Judges are not required to watch beyond that.
