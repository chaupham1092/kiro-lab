# Meet Kiro and map its footprint

About 20 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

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

**The footprint map.** Kiro leaves marks in four places. The Lab tags them so you can tell at a glance what a lesson touches.

| Place | Example | Tag | Survives deleting the project? |
|---|---|---|---|
| The project folder | the `.kiro/steering` folder inside the project | P | No. It goes with the folder. |
| Your Kiro home folder | the `.kiro` folder in your user folder (or the folder named in `KIRO_HOME`) | G | Yes |
| Your account | sign-in, plan, credits, cloud sessions | A | Yes |
| The app itself | the installed program and its log files | none | Yes |

Your Kiro home folder is not one settings file. It is a whole tree. On a real installation it holds entries such as `settings`, `steering`, `hooks`, `agents`, `sessions`, `memories` and `workspace-roots`. Anything you put in `steering`, `hooks` or `agents` there applies to every project you open. The `workspace-roots` entry holds trust records and per-workspace permission rules. Those live there, outside your project, so that a downloaded project cannot grant itself permissions.

**Trust.** Until you trust a folder, Kiro does not load that folder's steering, custom agents or other project configuration. When you open the lab folder, say yes: it is a throwaway folder.

**How the Lab treats each place.** For P, you build things and then delete the folder. For G, you only look: `lab peek` lists file names and counts in your Kiro home and never prints contents. `lab snap` and `lab diff` show what changed there between two moments. Nothing in this course writes to your real Kiro home.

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

Mina read the permission mode from the menu in her chat box and the home folder from `lab doctor`. She got the steering count from `lab peek steering`.

## Your turn

You will do this in a real Kiro window. Each step is small.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. This records a fingerprint of your Kiro configuration folder (hashes only, no contents). At the end, `lab diff` shows whether this lesson changed anything there.

**Step 1.** Run `lab start 00-first-run-and-footprint`. The Lab builds a throwaway workspace folder and prints its location.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder** (not the whole repository). If Kiro asks whether you trust the folder, trust it.

**Step 3.** Open `LESSON.md` in that folder. It may open as plain Markdown text, or already formatted as a Markdown Preview tab (that happened in one trial on IDE 1.5.49). If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. Kiro IDE is built on the same editor base as VS Code, where these are the standard ways. They are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** In a terminal, run `kiro --version`. Copy the whole output into a new file `evidence/version.txt`. If your terminal does not know `kiro`, look for the version number in Kiro's own About screen and write it on the first line of that file.

**Step 5.** Find your way around. Click the ghost icon in the side bar and find the four areas: Specs, Agent Hooks, Steering, MCP Servers. Press `Ctrl+L` to open the chat. Look at the chat box and find the agent picker and the permission mode menu. Note which mode the menu shows.

**Step 6.** Ask Kiro one question in the chat: `In two sentences, what is in the folder I opened?` Send it with the send button in the chat box. In one trial on IDE 1.5.49, pressing Enter after typing did not send. Kiro only needs to read for this, so it should answer without changing anything. Notice whether it asked you for anything. It may ask before running a command that lists the folder; in that trial the prompt showed Allow, Deny and Always deny. Click **Allow**, which runs it once and saves nothing.

**Step 7.** In a terminal, run `lab doctor`. One line says where your Kiro home folder is. Then run `lab peek steering` and note how many global steering files you have. Then run `lab peek all` for the whole tree. These commands read file names and counts only.

**Step 8.** Open `evidence/footprint.md` and replace every `TODO` with your own answer, following Mina's example.

## Check yourself

Now see how you did. Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. Checks marked "evidence you supply" only prove that your file says what the check looks for. The Lab cannot tell whether you copied the text from the right place. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. You delete the lab folder. Name two things Kiro may still hold about it.</summary>

A trust record for the folder, kept under `workspace-roots` in your Kiro home folder, and the chat history from your question in Step 6. Both live outside the project, so deleting the project does not remove them. The Clean up section shows how to remove the first. The second you remove yourself from Kiro's chat history.
</details>

<details>
<summary>2. What is the difference between `kiro` and `kiro-cli`?</summary>

`kiro` starts the desktop IDE and prints its version with `--version`. `kiro-cli` is the separate terminal agent. They share the same agent program and the same settings folders, but each has its own install and its own sign-in.
</details>

<details>
<summary>3. What does `lab peek` show, and what does it never show?</summary>

It shows file names and counts from your Kiro home folder. It never prints what is inside a file, so a secret in a settings file cannot leak through it.
</details>

## Clean up

1. Run `lab clean`. This deletes the lab workspace folder and nothing else. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. To remove it, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

Installing Kiro and signing in were yours, not the Lab's, and this lesson did not change them. To sign out later, open the Command Palette (`Ctrl+Shift+P`) and run "Kiro: Sign Out". To uninstall on Windows, use Settings, then Apps.

## Where this touches your Kiro settings

This lesson is scope **P**, with one read-only look at your global folder (scope G-read). It writes only inside the lab folder. Two things outside the folder can still change, both caused by Kiro and not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:

- Trusting a folder: the record lives in `workspace-roots/`, as shown above.
- Choosing **Always allow** in a permission prompt with "all workspaces" or "this workspace". Lesson 01 shows where these are stored. This lesson does not need them.
- Putting a steering, hook or agent file in your Kiro home folder.
- Signing in. It ties the app to your account until you sign out.

The Lab never clicks these for you.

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

Not in the knowledge base: the Open Preview button and `Ctrl+Shift+V`. They come from Kiro IDE's VS Code editor base. Confirm them in your own Kiro window.
