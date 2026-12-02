# Case 03: The spec that will not start

About 25 minutes. You do the case in this page, in a practice window that looks like Kiro. You need nothing installed. The Field notes teach the task format the case needs.

## Why this matters

Pip: Foreman Pip, third case of the night. This client has a spec for a small door that greets visitors. The requirements are fine. The design is fine. The task list looks like a task list, with numbers and titles and everything. It is still not one, as far as Kiro is concerned.

Kiro reads `tasks.md` as a structured document, and it is strict. A list that looks right to a human can be the wrong shape for the machine. Learning to spot the difference saves you the dull kind of confusion where you are sure the file is fine.

## Field notes

**A spec is a folder of three documents.** It lives at `.kiro/specs/<name>/` and holds `requirements.md` (what to build), `design.md` (how) and `tasks.md` (the checklist Kiro works through). The name of the folder is the name of the spec. Kiro finds a spec file by its path, exactly one folder level under `specs`, so a task list in the wrong place is invisible.

**The task list has a strict shape.** Three rules matter for this case:

1. The title line starts with `# Implementation Plan`. Kiro's checker reports it as an error otherwise. The check here does not test this one, and the starter file already has the right title.
2. Every task is a **checkbox line** in a list: a dash, a box, the number, a title. A sub-task is indented under its parent and numbered `2.1`. A heading such as `## Task 1` is rejected.
3. After the tasks comes a section named `## Task Dependency Graph` holding a `json` block with a non-empty list called `waves`. Each wave lists the task numbers, as text, that can run together.

Here is the task part of a healthy file:

```markdown
# Implementation Plan: Example

- [ ] 1. First task
- [ ] 2. Second task
  - [ ] 2.1 A sub-task
- [x] 3. A finished task

## Task Dependency Graph

```json
{ "waves": [["1"], ["2", "2.1"]] }
```
```

**The character inside the brackets is the state.** A space means not started, a lowercase `x` means done, a dash means in progress, and a tilde means queued. An uppercase `X` is reported as malformed.

**Running tasks, not today.** In the IDE you click Start task above a task, or Run all tasks. Run all groups tasks into waves. Tasks in one wave run together, and the waves run one after another. That part comes from the documentation, not from this case.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Whether the Specs panel lists a spec folder that was made by hand has not been tested. The practice Specs view shows only the files in the page. (agents-perms-9)
> - The case checks the task format the IDE ships, not what the real panel does with it.

## The scene

The practice window has a spec called `crypt-door` with all three documents. The owner says: "I wrote a task list. I want to press Start task on it like in the videos, and instead it just sits there as a document."

You are going to find out what is wrong with `tasks.md`, fix it, and leave `requirements.md` and `design.md` alone. They were fine.

## Investigate

Pip: A task list that "just sits there" is a clue. Something is stopping it from being read as tasks.

**Step 1.** Open `.kiro/specs/crypt-door/tasks.md` in the practice window. Compare it with the healthy example in the Field notes. Write down every difference you can find, in your own words.

**Step 2.** Open the Specs view. It runs the task-format check that ships with Kiro IDE 1.5.49, as read from its code. It reports each problem on its own line. Compare that list with your own notes. Did you miss one?

**Step 3.** Rewrite the task list by hand, keeping the same three tasks and their two sub-tasks. Leave `requirements.md` and `design.md` alone. They were fine.

**Step 4.** Create `evidence/diagnosis.txt` and write one or two sentences: which two problems you found and how you fixed them.

**Step 5 (optional).** After the fix, open the Specs view again and see whether it now counts the tasks. In real Kiro the Specs panel may not list a hand-made spec folder; that part has not been tested.

## Your turn

The window below is a practice simulator, not Kiro. Its Specs view applies the task-list format check that ships with Kiro IDE 1.5.49, as read from its code, to the `tasks.md` you edit. You will rewrite the task list by hand and keep the same three tasks and their two sub-tasks. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself

The checklist below is the same one the window shows. Required items must pass; advice items are optional.

{{checks}}

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Which parts of tasks.md does Kiro's format check care about?</summary>
The checkbox lines (with a lowercase x for done), the absence of `## Task 1` style headings, and the Task Dependency Graph with a non-empty list of waves. It does not judge whether the tasks are good. A well-formed list can still be a poor plan, which is why you read the documents before approving them.
</details>

<details>
<summary>2. Why does the check also complain about a missing Task Dependency Graph?</summary>
Running all tasks needs the wave list to know what can run together. Without it Kiro has no plan it can execute, so the file stays a document.
</details>

<details>
<summary>3. What does "task format is fine" not prove?</summary>
It proves the shape of the file, not the quality of the plan and not how the real Specs panel will treat a hand-made folder. A check is evidence about one question only.
</details>

### Try it in real Kiro (optional)

- [ ] Open an empty folder in Kiro, make `.kiro/specs/crypt-door/`, and copy `tasks.md` from this page into it.
- [ ] Open the Specs area in the Kiro panel and note whether the folder appears and whether Start task buttons appear. The practice cannot tell you this. Write down what you see.

## Clean up

1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this case.
2. In real Kiro, delete the throwaway folder and the chat conversation if you do not want to keep them. A trust record for a folder is removed from `workspace-roots/` in your Kiro home if you want it gone.

## Where this touches your Kiro settings

The practice window is scope **P**: it changes only files in the page. It never reads or writes your real Kiro home.

| What | Where | Undo |
|---|---|---|
| The files you edit in the practice | the page | Reset |
| A trust record, if you do the real Kiro step | `workspace-roots/<hash>/` in your Kiro home | open that folder and delete the record |
| Chat history, if you chatted in real Kiro | Kiro's own storage | delete the conversation yourself |

Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set `KIRO_HOME` to another absolute folder.

## Sources

Knowledge-base files used (each cites the documentation pages listed):

- `05-specs.md`, sections 2, 10.3, 11: https://kiro.dev/docs/specs.md. The path rule, the title rule (`# Implementation Plan`), the box markers and the graph format were read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]. The heading error and the missing-graph error were reproduced by running that IDE's own checker over small samples [VERIFIED-run]. The wave description for Run all Tasks comes from the documentation [DOCS].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md

This case matches Kiro IDE 1.5.49. Whether the Specs panel lists a hand-made spec folder was not tested. (agents-perms-9)
