# Case 03: The spec that will not start

About 25 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`. You do not need to have used specs before. The Field notes teach what a task list must look like.

## Why this matters

Pip: Foreman Pip, third case of the night. This client has a spec for a small door that greets visitors. The requirements are fine. The design is fine. The task list looks like a task list, with numbers and titles and everything. It is still not one, as far as Kiro is concerned.

Kiro reads `tasks.md` as a structured document, and it is strict. A list that looks right to a human can be the wrong shape for the machine. Learning to spot the difference saves you the dull kind of confusion where you are sure the file is fine.

## Field notes

**A spec is a folder of three documents.** It lives at `.kiro/specs/<name>/` and holds `requirements.md` (what to build), `design.md` (how) and `tasks.md` (the checklist Kiro works through). The name of the folder is the name of the spec. Kiro finds a spec file by its path, exactly one folder level under `specs`, so a task list in the wrong place is invisible.

**The task list has a strict shape.** Three rules matter for this case:

1. The title line starts with `# Implementation Plan`. Kiro's checker reports it as an error otherwise. The Lab's check does not test this one, and the starter file already has the right title.
2. Every task is a **checkbox line** in a list: a dash, a box, the number, a title. A sub-task is indented under its parent and numbered `2.1`. A heading such as `## Task 1` is rejected.
3. After the tasks comes a section named `## Task Dependency Graph` holding a `json` block with a non-empty list called `waves`. Each wave lists the task numbers, as text, that can run together.

Here is the task part of a healthy file:

```markdown
# Implementation Plan: Example

## Tasks

- [ ] 1. Set up the project
  - Create the folders
  - _Requirements: 1.1_

- [ ] 2. Build the feature
  - [ ] 2.1 Write the function
    - _Requirements: 1.1_
  - [ ] 2.2 Write the tests
    - _Requirements: 1.2_

- [ ] 3. Checkpoint
```

And here is the graph that goes at the end of the same file:

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3"] }
  ]
}
```

**Box markers.** `[ ]` means not started, `[x]` means done (a lowercase x only, a capital `X` is reported as malformed), `[-]` means in progress, `[~]` means queued.

**What the waves are for.** When you press Run all Tasks, Kiro groups the tasks that do not depend on each other into waves. The waves run one after another, and the tasks inside one wave run together.

**What was actually tested, and what was not.** Both problems in this case, the heading format and the missing graph, were run through the checker that ships with Kiro IDE 1.5.49, and both were reported. The graph rule belongs to that version: an older IDE may not demand it, and this has not been settled. Whether the IDE's Specs panel lists a spec folder that you made by hand, and whether it shows the Start task buttons for it, is also not settled. This case does not depend on it. The Lab checks the file itself.

## The scene

The lab workspace has a spec called `crypt-door` with all three documents. The owner says: "I wrote a task list. I want to press Start task on it like in the videos, and instead it just sits there as a document."

You are going to find out what is wrong with `tasks.md`, fix it, and leave `requirements.md` and `design.md` alone. They were fine.

## Investigate

Pip: A task list that "just sits there" is a clue. Something is stopping it from being read as tasks.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. It records a fingerprint (hashes only) of your Kiro configuration folder, so `lab diff` can later show what the case changed there.

**Step 1.** Run `lab start 03-the-spec-that-wont-start`. The Lab builds a throwaway workspace folder and prints where it is.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder**, not the whole repository. If Kiro asks whether you trust the folder, trust it: it is a throwaway folder.

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Open `.kiro/specs/crypt-door/tasks.md`. Compare it with the healthy example in the Field notes. Write down every difference you can find, in your own words.

**Step 5.** Run `lab check` in a terminal. The task-format check reports each problem on a separate line after `found:`. Compare that list with your own notes. Did you miss one?

**Step 6 (optional).** Look at the same file in Kiro's Kiro panel, in the Specs list. Note whether `crypt-door` is listed and whether Start task buttons appear above any task. Write what you see in `evidence/observation.txt`. The Lab does not check this file. Because this is not settled, whatever you see is a useful record.

## Your turn
 To read the case text formatted, open `LESSON.md` and click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`.
You will rewrite the task list by hand. Keep the same three tasks and their two sub-tasks.

**Step 1.** In `tasks.md`, turn each `## Task` and `### Task` heading into a checkbox line. Task 1, task 2 and task 3 are top-level lines like `- [ ] 1. Write the greeting list`. The two sub-tasks become indented lines like `  - [ ] 2.1 Add the lookup function`. Indent what belongs to a task under it.

**Step 2.** Add a `## Tasks` heading above the first task, so the list sits in its own section. Keep `## Overview` and `## Notes` where they are.

**Step 3.** At the very end of the file, add a section called `## Task Dependency Graph` with a `json` block that matches the example in the Field notes, using this spec's own task numbers: `1`, `2.1`, `2.2` and `3`. Put `1` in the first wave, `2.1` and `2.2` in the second wave, and `3` in the third.

**Step 4.** Save the file, then create `evidence/diagnosis.txt` and write one or two sentences: what was wrong with `tasks.md` and what you changed.

**Step 5 (optional).** Look at the Specs list again and compare it with what you wrote in Step 6 above.

> **Stuck?** Run `lab check` after each small change. Its `found:` lines get shorter as you fix things, which tells you that you are going the right way. You can also switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers.

## Check yourself

Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. The check marked "evidence you wrote" only proves your diagnosis file names the problem. The Lab cannot judge your reasoning. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why is a heading such as "## Task 1" not good enough, even though it reads fine?</summary>

Kiro treats a task as a checkbox item in a list, because that is the thing it can mark as started or done. A heading has no box to tick, so the checker reports that tasks must use checkbox format.
</details>

<details>
<summary>2. What does the Task Dependency Graph add that the list itself does not?</summary>

The list says what the tasks are. The graph says which ones can run together and which must wait. Without it, the checker in this version of the IDE reports the file as missing a required section.
</details>

<details>
<summary>3. Which parts of this case did you confirm, and which did you only read about?</summary>

You confirmed that the checker's rules, as the Lab applies them, are satisfied by your file. You only read, in the documentation, how Run all Tasks uses waves. Whether the Specs panel shows a hand-made spec was a question for your own machine, so your observation note is your record of it.
</details>

## Clean up

1. Run `lab clean`. It deletes the lab workspace folder and nothing else. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. To remove it, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. If you chatted with Kiro, delete the conversation from Kiro's chat history yourself.

## Where this touches your Kiro settings

This case is scope **P**: it writes only inside the lab folder. The spec lives in the project's `.kiro/specs/` folder and vanishes with it. One thing outside the folder can change, caused by Kiro and not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history, if you chatted with Kiro (help request or tutor agent) | Kiro's own storage | Delete the conversation yourself |

If you ask Kiro in chat to help with the spec, it keeps the chat in its own history, which the Lab cannot remove. This case works fine without any chat. Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

Choosing **Always allow** in a permission prompt writes a rule outside any project. This case does not need it, so choose the one-time "Allow" if Kiro asks.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `05-specs.md`, sections 2, 10.3, 11: https://kiro.dev/docs/specs.md. The path rule, the title rule (`# Implementation Plan`), the box markers and the graph format were read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]. The heading error and the missing-graph error were reproduced by running that IDE's own checker over small samples [VERIFIED-run]. The wave description for Run all Tasks comes from the documentation [DOCS].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md

This case matches Kiro IDE 1.5.49. Whether the Specs panel lists a hand-made spec folder was not tested.
