# Meet Kiro and map its footprint
About 25 minutes. You do the exercise in this page, in a practice window that looks like Kiro. You need nothing installed. An optional last step repeats it in real Kiro.

## Why this matters

You are about to try a tool that edits files, runs commands and keeps settings. Before you try any feature, you need two pictures in your head.

The first picture is what Kiro is and where you meet it. The second is where Kiro keeps things. The second one is the reason this course says "nothing permanent" so often: Kiro writes to more than one place, and some of those places outlive the project you were working in. If you can name the places, you can always find a leftover and remove it.

This lesson builds both pictures and ends with a small map you fill in yourself.

## The idea

**What Kiro is.** Kiro is an AI coding agent. You describe what you want in a chat. Kiro reads your project, edits files, runs commands, and asks you before anything risky. On top of plain chat it adds structure that you can store with your project: specs, steering, hooks, extra tools, custom agents and permissions. Later lessons take these one at a time.

**One agent, several doors.** You can reach the same agent in a desktop editor (Kiro IDE), in a VS Code extension, in a terminal (`kiro-cli`), in a browser (Kiro Web) and on a phone (Kiro Mobile). Kiro Crew is a separate product that sits on top of the CLI. The IDE and the CLI read the same project folders and the same Kiro home folder. Support for each feature on Web and Mobile differs and is not settled, so do not assume a setting you write for the IDE works there. Two commands are easy to mix up: `kiro` opens the IDE, and `kiro-cli` is the terminal agent. This course uses the IDE. CLI steps are written from the documentation and have not been run yet.

**Install and sign in.** You download the installer from kiro.dev and run it. The first launch asks you to sign in. The sign-in happens in your browser, with GitHub, Google, an AWS Builder ID or your organisation's account. After that you open a folder with File, then Open Folder. To see which version you have, run `kiro --version` in a terminal. On version 1.5.49 it prints three lines: the version number, a build hash and the processor type.

**Plans in one line.** A new account starts on a free plan with 50 credits a month. Credits are what chat uses up. Kiro Web and Kiro Mobile need a paid plan, and the IDE does not.

**What you see on first run.** A new chat shows a "Let's build" screen. It offers four built-in workflows (Spec, Plan, Bug Fix, Quick Spec), or you can just start talking to the default agent. Open the chat with `Ctrl+L`. The chat box has an agent picker, a model picker and a permission mode menu. The Kiro panel, behind the ghost icon in the side bar, has four areas: Specs, Agent Hooks, Steering and MCP Servers. Each is a later lesson.

**The footprint map.** Kiro leaves marks in four places. The course tags them so you can tell at a glance what a lesson touches.

| Place | Example | Tag | Survives deleting the project? |
|---|---|---|---|
| The project folder | the `.kiro/steering` folder inside the project | P | No. It goes with the folder. |
| Your Kiro home folder | the `.kiro` folder in your user folder (or the folder named in `KIRO_HOME`) | G | Yes |
| Your account | sign-in, plan, credits, cloud sessions | A | Yes |
| The app itself | the installed program and its log files | none | Yes |

Your Kiro home folder is not one settings file. It is a whole tree. On a real installation it holds entries such as `settings`, `steering`, `hooks`, `agents`, `sessions`, `memories` and `workspace-roots`. Anything you put in `steering`, `hooks` or `agents` there applies to every project you open. The `workspace-roots` entry holds trust records and per-workspace permission rules. Those live there, outside your project, so that a downloaded project cannot grant itself permissions.

**Trust.** Until you trust a folder, Kiro does not load that folder's steering, custom agents or other project configuration. When you open the practice window, say yes: it is a throwaway folder.

**How the course treats each place.** For P, you build things in the project and delete the folder when done. For G, you only look: the Footprint view lists file names in the practice copy of your Kiro home and never prints contents. The builder CLI has `lab snap` and `lab diff` for a real folder. Nothing in this course writes to your real Kiro home.

> **Things the documentation has not settled.** The lesson works around both, so neither can trip you up.
> - Which permission mode a fresh Kiro IDE starts in is not settled. You will read the mode off your own chat box instead of assuming it. (X13)
> - The exact wording of the IDE's trust prompt is not documented. This course describes the prompt by what it does, not by its words, in every lesson. (agents-perms-9)

## Worked example

You will fill in a short file called `evidence/footprint.md`. Here is a finished one for an imaginary learner, Mina. Your answers will differ, because they come from your own machine.

```markdown
evidence/footprint.md
# My footprint map

Kiro version: 1.5.49
Surface I am using today: Kiro IDE
Permission mode my chat box shows: Supervised
My Kiro home folder: C:\Users\mina\.kiro
Global steering files I have: 0
Where a project keeps its steering files: .kiro/steering
Where global steering lives: .kiro/steering inside my user folder
```

(The first line of the block above is only the file name. It is not part of the file.)

And here is the kind of output `kiro --version` gives. The numbers will differ with your version:

```text
1.5.49
a2108536b733d3d511bab39ebd8939f4c753c2fe
x64
```

Mina read the permission mode from the menu in her chat box and the home folder from `Kiro: About`. She got the steering count from `the Steering view`.

## Your turn
The window below is a practice simulator, not Kiro. It holds a small project, a read-only practice copy of a Kiro home folder, the Steering, Hooks and Specs views, a permission mode menu, and a chat with one prepared answer. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself
The checklist below is the same one the window shows. Required items must pass; advice items are optional.
{{checks}}
Then think about these three questions. The answers are folded away on purpose.
<details>
<summary>1. You delete the project folder. Name two things Kiro may still hold about it.</summary>

A trust record for the folder, kept under `workspace-roots` in your Kiro home folder, and the chat history from your question in Step 6. Both live outside the project, so deleting the project does not remove them. The Clean up section shows how to remove the first. The second you remove yourself from Kiro's chat history.
</details>

<details>
<summary>2. What is the difference between `kiro` and `kiro-cli`?</summary>

`kiro` starts the desktop IDE and prints its version with `--version`. `kiro-cli` is the separate terminal agent. They share the same agent program and the same settings folders, but each has its own install and its own sign-in.
</details>

<details>
<summary>3. What does the practice Footprint view show, and what does it never show?</summary>

It shows file names and counts from your Kiro home folder. It never prints what is inside a file, so a secret in a settings file cannot leak through it.
</details>
### Try it in real Kiro (optional)
Do this only if you have Kiro IDE installed. It takes about ten minutes and uses a throwaway folder.
- [ ] Open any empty folder in Kiro with File, Open Folder. If Kiro asks whether you trust the folder, trust it only because it is a throwaway folder. The prompt's exact wording is not documented (agents-perms-9).
- [ ] Press `Ctrl+L` to open the chat. Find the agent picker and the permission mode menu, and note which mode the menu shows (X13: which mode a fresh Kiro starts in is not settled).
- [ ] Click the ghost icon in the side bar and find the four areas: Specs, Agent Hooks, Steering, MCP Servers.
- [ ] Ask `In two sentences, what is in the folder I opened?` and send it with the send button. In one trial on IDE 1.5.49, pressing Enter did not send. In that trial a folder listing asked for approval with the buttons Allow, Deny and Always deny. Click **Allow**, which runs it once and saves nothing.
- [ ] Find your Kiro home folder (the `.kiro` folder inside your user folder). Look at the folder names in it and count the files in its `steering` folder. Look only; change nothing.
- [ ] When you are done, delete the folder and remove the conversation from Kiro's chat history.

## Clean up
1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this lesson. Closing the tab keeps that saved state until you press Reset or clear your browser's site data.
2. If you did the real Kiro exercise: delete the folder you opened. Kiro may have stored a record that you trusted that folder, in the `workspace-roots` folder of your Kiro home. Deleting that record is optional and is done by hand.
3. Kiro keeps your chat history in its own storage. Only you can remove it: delete the conversation from Kiro's chat history.
4. Installing Kiro and signing in are yours, not this page's. To sign out later, open the Command Palette (`Ctrl+Shift+P`) and run "Kiro: Sign Out". To uninstall on Windows, use Settings, then Apps.

## Where this touches your Kiro settings
The practice window is scope **P**: it changes nothing on your computer. The optional real Kiro exercise is also project only, with two things outside the folder that Kiro itself can change:
| What | Where | Undo |
|---|---|---|
| A trust record for the folder | `workspace-roots/<hash>/` inside your Kiro home folder | Delete that one folder by hand (optional) |
| Chat history | Kiro's own storage | Delete the conversation yourself |
Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `01-what-is-kiro-and-surfaces.md`, sections 1, 2, 4, 9: https://kiro.dev/docs/how-kiro-works.md and https://kiro.dev/docs/getting-started/installation.md
- [DOCS] `02-install-auth-first-run.md`, sections 2.2, 3.1, 3.2, 3.3, 4, 5: https://kiro.dev/docs/getting-started/installation.md, https://kiro.dev/docs/getting-started/authentication.md, https://kiro.dev/docs/ide/setup.md
- [DOCS] `03-chat-modes-permissions-checkpoints.md`, sections 1.1, 4.1: https://kiro.dev/docs/ide/chat.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `21-config-scopes-and-precedence.md`, section 2: https://kiro.dev/docs/configuration.md
- [VERIFIED-run] The three-line `kiro --version` output and the list of entries in the Kiro home folder, read from a real installation of Kiro IDE 1.5.49.
- [VERIFIED-run] One trial on IDE 1.5.49 (2026-11-30): `LESSON.md` opened as a Markdown Preview tab, a read-only folder listing asked for approval with Allow, Deny and Always deny, and the send button sent a message while Enter did not.

Written against Kiro IDE 1.5.49. Apart from the items labelled `[VERIFIED-run]`, everything comes from the documentation.
