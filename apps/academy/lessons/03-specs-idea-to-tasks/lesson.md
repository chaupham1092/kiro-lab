# From idea to task list (specs)

About 35 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

## Why this matters

A short chat works well for a small change. A bigger feature is different. The request gets long, Kiro makes choices you did not see, and a week later nobody remembers what was agreed.

A **spec** is Kiro's answer. It turns an idea into three short Markdown documents that you read and approve before any code is written: what to build, how to build it, and a checklist of steps. The documents stay in your project, so they also work as a record of what you decided.

A spec takes several turns of conversation, so it uses more of your monthly credits than a one-line question. This lesson stops after the checklist. You will not run a single task, and no program code is written.

## The idea

**Where a spec lives.** One folder per feature, inside the project: `.kiro/specs/<name>/`. Use lowercase words joined with dashes for the name. A project can hold many specs. The folder holds three files, `requirements.md`, `design.md` and `tasks.md`, and Kiro also creates a hidden file named `.config.kiro` that records the spec type. Let Kiro create that hidden file. Whether a hand-written one is honoured is not settled, so do not write one.

**Four ways to start.** You choose the way when you create the spec, and you cannot switch later. To change your mind, start a new spec and copy the text over.

| Way | Order of the files | Pick it when |
|---|---|---|
| Feature spec, Requirements-First | requirements, then design, then tasks. You approve each one. | You know what the feature should do and the technology is open. |
| Feature spec, Design-First | design, then requirements, then tasks | The technology or a hard limit (speed, size, rules) is already fixed. |
| Bugfix spec | `bugfix.md` instead of requirements, then design, then tasks | A bug is serious or keeps coming back. The document has a section called Unchanged Behavior that lists what must keep working. |
| Quick Spec | all three files in one pass, with no approval stops | The feature is small and well understood. Kiro usually asks questions first. |

Plan mode looks similar but is not a spec. It is read-only, lives only in the chat, and leaves no files behind.

You start a spec from the "Let's build" screen of a new chat, from the agent name in the chat input bar, or from the plus button next to Specs in the Kiro panel. There is no vibe-to-spec switch in IDE 1.x. Today you will use Quick Spec, because it is the cheapest way to get all three documents.

**Requirements, written in EARS.** EARS means writing each requirement as a single sentence in a set pattern, which makes it easy to test. The instructions that ship with the IDE name six patterns:

| Shape | Template |
|---|---|
| Ubiquitous (always true) | THE `<system>` SHALL `<response>` |
| Event-driven | WHEN `<trigger>`, THE `<system>` SHALL `<response>` |
| State-driven | WHILE `<condition>`, THE `<system>` SHALL `<response>` |
| Unwanted event | IF `<condition>`, THEN THE `<system>` SHALL `<response>` |
| Optional feature | WHERE `<option>`, THE `<system>` SHALL `<response>` |
| Complex | a mix of the above, in the order WHERE, WHILE, WHEN or IF, THE, SHALL |

The public documentation shows only the event-driven shape. The six come from the IDE's instructions, so treat them as how this version behaves. Kiro's own format check does not look at the wording at all. A sentence that says SHALL is enough to pass it. Requirement headings should read `### Requirement 1: Title`, with the colon.

**Design.** `design.md` explains how the feature will be built: an overview, the architecture, the parts and their interfaces, and the data. For a spec with property-based testing it also lists correctness properties, rules that must hold for any input. That testing is available only in the IDE and is optional, so this lesson leaves it out.

**Tasks.** `tasks.md` is where the format is strict, because Kiro reads it to show the task list and to run tasks.

- Each task is a Markdown checkbox line such as `- [ ] 2. Title`. Indent sub-tasks and number them `2.1`, `2.2`.
- The character inside the brackets is the state: space means not started, a **lowercase** `x` means done, a dash means in progress, a tilde means queued. An uppercase `X` is reported as malformed.
- Put an asterisk right after the brackets, as in `- [ ]* 2.2`, to make a task optional. Run all skips optional tasks.
- Under a task, a line like `_Requirements: 1.2, 1.3_` names the requirements the task serves.
- If you write headings like `## Task 1` instead of checkboxes, Kiro's format check reports an error ("Tasks must use checkbox format"). Do not expect Start task buttons on such headings; that part has not been watched in a running window.
- At the bottom, a section headed `## Task Dependency Graph` holds a small JSON block that groups tasks into waves. IDE 1.5.49 treats a missing graph as an error. Older versions may not.

**Running tasks, not today.** In the IDE you click Start task above a task, or Run all tasks. Run all groups tasks into waves. Tasks in one wave run together, and the waves run one after another. A task marked done still needs your review.

**Keeping a spec in step.** If you change the requirements, ask Kiro to update the design, then open `tasks.md` and click Sync Files to add tasks for what is new. Sync Files can also tick tasks that the code already covers.

**Other surfaces.** Specs also work in the CLI (`/spec new <name>`) and in Kiro Web. Those steps come from the documentation and have not been run for this course.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Whether Quick Spec asks questions before it writes is not settled. The questions Quick Spec asks, and the exact files it writes, differ from run to run. The checks below look for structure, not for particular words.

## Worked example

Here is the idea you will give Kiro. It is a very small program: a greeter for visitors to the crypt.

```text
idea.md
A Node script greet.mjs. Run as: node greet.mjs <name>
It prints: Welcome to the crypt, <name>
If no name is given it prints a usage line and exits with code 1.
```

You ask for a Quick Spec named `guestbook-greeter`. Kiro may ask a few short questions, then writes three files:

```text
.kiro/specs/guestbook-greeter/
  .config.kiro
  requirements.md
  design.md
  tasks.md
```

The requirements come out in EARS form, for example:

```text
1.1 THE Greeter SHALL be a single script named greet.mjs.
1.2 WHEN the visitor gives a name, THE Greeter SHALL print "Welcome to the crypt, <name>".
1.3 IF no name is given, THEN THE Greeter SHALL print a usage line and exit with code 1.
```

Line 1.1 is ubiquitous, 1.2 is event-driven and 1.3 is an unwanted event. Your wording will differ.

The task list has the strict shape described above. This is the body of a `tasks.md`:

```markdown
# Implementation Plan: guestbook-greeter

## Overview
A single script that greets a visitor by name.

## Tasks

- [ ] 1. Create the greeter script
  - Create greet.mjs that reads the first argument
  - _Requirements: 1.1, 1.2_

- [ ] 2. Handle a missing name
  - [ ] 2.1 Print a usage line and exit with code 1
    - _Requirements: 1.3_
  - [ ]* 2.2 Write a test for the missing-name case
    - _Requirements: 1.3_

- [ ] 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes
- Tasks marked with `*` are optional and can be skipped for faster MVP
```

At the very bottom of the same file, under a heading `## Task Dependency Graph`, sits the graph:

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3"] }
  ]
}
```

Read it like this. This file has 3 top-level tasks and 1 optional task. The first wave holds one task, number 1, because nothing has to happen before it. Tasks 2.1 and 2.2 can start once task 1 is done. Task 3 waits for both.

## Your turn

You will do this in a real Kiro window. Take your time; each step is small.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. At the end, `lab diff` shows what this lesson changed in your Kiro home folder.

**Step 1.** Run `lab start 03-specs-idea-to-tasks`. The Lab builds a throwaway workspace folder and prints its location.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder** (not the whole repository). If Kiro asks whether you trust the folder, trust it. The prompt's exact wording is not documented (agents-perms-9). It is a throwaway folder.

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Open `idea.md` in the same folder and read it. Press `Ctrl+L` to open the chat. Note what the permission mode menu in the chat box says (X13).

**Step 5.** Start a Quick Spec. On the "Let's build" screen choose Quick Spec. Or click the agent name in the chat input bar and pick Quick Spec. Then type: `Create a Quick Spec named guestbook-greeter for the idea in idea.md. Do not implement any task.`

**Step 6.** Kiro usually asks a few clarifying questions. Answer in a few words each and choose the simplest option when offered. If it writes the files straight away without asking, go on to the review. Review and accept the files Kiro writes. If you do not use Supervised mode, still open each file to see what it holds.

**Step 7.** In the Kiro panel (the ghost icon in the side bar), open the Specs section. Look for `guestbook-greeter`. Note whether it is listed. Then open `.kiro/specs/guestbook-greeter/` in the file explorer and confirm that it holds `requirements.md`, `design.md` and `tasks.md`. If Kiro used a different folder name, ask it to move the folder to `.kiro/specs/guestbook-greeter`.

**Step 8.** Open `requirements.md`. Find the first requirement and decide which of the six EARS shapes it uses.

**Step 9.** Open `tasks.md`. Count the top-level tasks, count the optional ones (the box followed by an asterisk), and read the dependency graph at the bottom to see how many tasks are in the first wave. If there is no `## Task Dependency Graph`, ask Kiro: `Add a Task Dependency Graph section to tasks.md.`

**Step 10.** Open `evidence/spec-reading.md` and replace every placeholder word `TODO` with your answer.

**Step 11.** In `tasks.md`, tick the first task by hand. Change `- [ ] 1.` to `- [x] 1.` with a lowercase x, and save. Look at the task list in Kiro and note whether it changed. Do not click Start task or Run all tasks.

> **Stuck?** In the chat, switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers. If Kiro writes `## Task 1` headings instead of checkboxes, ask it to rewrite `tasks.md` with checkbox tasks and a Task Dependency Graph.

## Check yourself

Now see how you did. Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files, including the strict format of `tasks.md`. Checks marked "evidence you supply" only prove that your notes say what the check looks for. The Lab cannot see your screen, and it cannot tell whether the spec came from Quick Spec. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why can you not switch a spec from Requirements-First to Design-First after you start it?</summary>

The documents are written in a fixed order, and each one is built from the one before it. A different order would need different documents. The way to change is to start a new spec and copy over what you want to keep.
</details>

<details>
<summary>2. Which parts of tasks.md does Kiro's format check care about?</summary>

The checkbox lines (with a lowercase x for done), the absence of `## Task 1` style headings, and the Task Dependency Graph with a non-empty list of waves. It does not judge whether the tasks are good. A well-formed list can still be a poor plan, which is why you read the documents before approving them.
</details>

<details>
<summary>3. When would a Quick Spec be the wrong choice?</summary>

When the feature is large or unclear, or when a mistake would be costly. Quick Spec has no approval stops, so you learn what Kiro decided only after it has written everything. A normal spec lets you correct the requirements before the design is written on top of them.
</details>

## Clean up

1. If you want to keep the spec, copy the folder `.kiro/specs/guestbook-greeter` somewhere else first. Everything in the lab workspace is deleted in the next step.
2. Run `lab clean`. This deletes the lab workspace folder and nothing else. Your progress mark stays.
3. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
4. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. A changed or added permissions file would mean you chose an "Always" button. To remove an added path, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
5. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This lesson is scope **P**: it writes only inside the lab folder. Specs have no global form, so the spec files you made all go away with the workspace. Two things outside the folder can still change, both caused by Kiro, not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** Kiro may ask permission to run a command while it works on a spec. These choices write outside any project:

- **Always allow**, then "all workspaces": saved in `settings/permissions.yaml` in your Kiro home folder.
- **Always allow**, then "this workspace": saved in `workspace-roots/<hash>/permissions.yaml`, outside the project.
- "This session" is the choice that is not saved.

Choose the one-time **Allow** in this lesson. Lesson 05 shows how to try the other choices safely in a sandbox.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `05-specs.md`, sections 1, 2, 2.1, 3, 4, 5, 6, 7, 9, 10.1, 10.3, 11, 12, 13: https://kiro.dev/docs/specs.md, https://kiro.dev/docs/specs/feature-specs.md, https://kiro.dev/docs/specs/quick-spec.md, https://kiro.dev/docs/specs/bugfix-specs.md, https://kiro.dev/docs/specs/plan.md, https://kiro.dev/docs/specs/best-practices.md, https://kiro.dev/docs/specs/correctness.md
- [DOCS] `03-chat-modes-permissions-checkpoints.md`, sections 1.2 and 2: https://kiro.dev/docs/ide/chat.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `21-config-scopes-and-precedence.md`, section 2: https://kiro.dev/docs/configuration.md
- [VERIFIED-bundle] The six EARS shapes, the task markers, the optional-task asterisk and the Task Dependency Graph rule, read from the shipped code of IDE 1.5.49 and checked with its own format validator.

Written against Kiro IDE 1.5.49. Apart from the `[VERIFIED-bundle]` item, everything comes from the documentation. The buttons and menus have not been checked in a running window, so wording on screen may differ a little from the text.

Not in the knowledge base: the Open Preview button and `Ctrl+Shift+V`. They come from Kiro IDE's VS Code editor base. Confirm them in your own Kiro window.
