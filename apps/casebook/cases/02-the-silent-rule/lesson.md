# Case 02: The silent rule

About 20 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`. The Field notes teach the one idea you need, so you can start this case cold.

## Why this matters

Pip: Foreman Pip again. Different crypt, same kind of trouble. The owner keeps two house rules in steering files. One is loud and works. The other is supposed to stay quiet until called, and the owner swears it is behaving oddly. The owner cannot say how. There is no error message anywhere.

A steering file can look perfect on screen and still be wrong in a way your eyes skip over. This case trains you to check the part of the file that is easiest to get wrong and hardest to see: the very top.

## Field notes

**Steering is standing advice.** A steering file is a Markdown note in `.kiro/steering/` that Kiro reads for you, so you do not repeat yourself in every chat. Each file may begin with a small settings block called **front matter**, between two lines of three dashes.

**The setting that matters here is `inclusion`.** It decides when Kiro reads the file:

| `inclusion` value | When Kiro reads the file |
|---|---|
| `always` | Every chat in the project |
| `manual` | Only when you ask: type `#` plus the file name without `.md`, or type `/` and pick it |
| `fileMatch`, `auto` | Two more modes exist; this case does not need them |

A file with no front matter at all counts as `always`.

**The rule of the first line.** The front matter must be the very first thing in the file. Not "near the top". The first three bytes. The documentation warns that a blank line or a stray invisible character before the opening dashes can break it. This is what a healthy file looks like:

```markdown
---
inclusion: manual
---
# Quiet rule
When this file is included, end the answer with the exact line: CRYPT-QUIET
```

And this is a broken one. It is the same text, and the only difference is an empty first line that you will not notice unless you look at the line numbers:

```markdown

---
inclusion: manual
---
# Quiet rule
When this file is included, end the answer with the exact line: CRYPT-QUIET
```

**Ways to push the dashes off the first line.** A blank line, spaces, a title or comment above them, or an invisible byte-order mark. That last one can sneak in on Windows: PowerShell 5.1 adds one when a file is saved with `Set-Content -Encoding utf8`. An editor can hide it, so the Lab checks the raw bytes.

**What this case does not claim.** The documentation says front matter that is not first can break. It does not say exactly what Kiro then does with the file. A reasonable guess is that Kiro stops seeing the settings and treats the file like one with no settings, which would make it behave as `always`. That is a prediction. You can test it below, and nobody has recorded the result here.

> **Things the documentation has not settled.**
> - **(X1)** Whether a custom agent receives your steering files is not settled. The lab folder ships a helper agent named `tutor`. Run the optional test in the default chat agent, not in `tutor`.
> - Whether an untrusted folder loads its steering at all matters for the test. The documentation says it does not, so trust the lab folder first, as the steps say.

## The scene

The lab workspace holds two steering files in `.kiro/steering/`:

- `crypt-loud.md` is an `always` file that asks Kiro to start every answer with the line `CRYPT-LOUD`. The owner says it works.
- `crypt-quiet.md` should be a `manual` file. When called, it asks Kiro to end the answer with the line `CRYPT-QUIET`. The owner says that it "does not behave like a manual file".

There is also a small `guestbook.md` so that Kiro has something to answer questions about.

## Investigate

Pip: Compare the healthy file with the sick one. The difference is small enough to hide.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. It records a fingerprint (hashes only) of your Kiro configuration folder, so `lab diff` can later show what the case changed there.

**Step 1.** Run `lab start 02-the-silent-rule`. The Lab builds a throwaway workspace folder and prints where it is.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder**, not the whole repository. If Kiro asks whether you trust the folder, trust it: it is a throwaway folder.

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Open `.kiro/steering/crypt-loud.md` and then `.kiro/steering/crypt-quiet.md`. Look at the line numbers in the margin. On which line does the first `---` sit in each file?

**Step 5.** Run `lab check` in a terminal. The front-matter check for `crypt-quiet.md` fails and says what it found. It reads raw bytes, so it sees what the editor can hide.

**Step 6 (optional experiment).** Test the prediction from the Field notes before you fix anything. In the chat, with the default agent, ask: `In one sentence, what is this folder for?`. If `crypt-quiet.md` were read as a `manual` file, the reply should show the loud marker `CRYPT-LOUD` and not `CRYPT-QUIET`. Write what you actually got in `evidence/observation.txt`. The Lab does not check this file. Start a new chat session first, and send with the send button in the chat box (in one trial on IDE 1.5.49, Enter did not send). Model replies vary, so ask once more if the result looks odd. Steering is guidance that the model may not follow every time: in one trial on IDE 1.5.49 a correct `always` marker rule was missing from the first reply. So a missing marker on its own does not prove that Kiro skipped the file.

## Your turn
 To read the case text formatted, open `LESSON.md` and click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`.
**Step 1.** Repair `crypt-quiet.md` so that `---` is the first thing in the file. Do it by hand in the editor. Change nothing else in that file, and do not touch `crypt-loud.md`.

**Step 2.** Save the file.

**Step 3.** Create `evidence/diagnosis.txt` and write one or two sentences: what was wrong at the top of `crypt-quiet.md` and how you fixed it.

**Step 4 (optional).** Repeat the question from the experiment, now in a new chat. If you ran the experiment first, compare the two replies and note the difference in `evidence/observation.txt`.

**Step 5 (optional).** Call the quiet rule on purpose: ask `#crypt-quiet In one sentence, what is this folder for?` and see whether `CRYPT-QUIET` appears.

> **Stuck?** Look at line 1 of `crypt-quiet.md`. If line 1 is empty, you have found it. You can also switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers.

## Check yourself

Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. The check marked "evidence you wrote" only proves your diagnosis file mentions the problem. The Lab cannot judge your reasoning. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why is this bug so hard to see?</summary>

An empty first line looks like nothing. The text below it looks correct, so the file seems fine. Only the line numbers, or a tool that reads the raw bytes, show that the dashes are on line 2.
</details>

<details>
<summary>2. What is the one thing you know from the documentation, and what is only a prediction?</summary>

The documentation tells you the front matter must be first and can break otherwise. What Kiro does with a file that breaks the rule, for example treating it as having no settings, is a prediction until you test it. Your experiment is evidence from your own machine for one version of Kiro.
</details>

<details>
<summary>3. Why did the check also look at crypt-loud.md?</summary>

A repair should change the broken part and nothing else. Checking the healthy neighbour catches the common mistake of "fixing" both files, or of damaging the good one while you are in there.
</details>

## Clean up

1. Run `lab clean`. It deletes the lab workspace folder and nothing else. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. To remove it, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. If you used chat (the optional chat steps or the tutor agent), Kiro keeps the conversation in its own history. The Lab cannot remove it. Delete it from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This case is scope **P**: it writes only inside the lab folder. Both steering files live in the project's `.kiro/steering/` folder and vanish with it. Two things outside the folder can still change, both caused by Kiro and not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history, if you used chat (optional steps or tutor agent) | Kiro's own storage | Delete the conversation yourself |

Steering files in the `steering` folder of your Kiro home folder apply to every project, and nothing in this case touches them. Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

Choosing **Always allow** in a permission prompt writes a rule outside any project. This case does not need it, so choose the one-time "Allow" if Kiro asks.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `06-steering.md`, sections 2, 4, 4.3, 4.5, 12: https://kiro.dev/docs/steering.md. The default-to-always rule for files without front matter was read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]; the rest comes from the documentation [DOCS].
- `interactivity-capabilities.md`, the note on byte-order marks in the workflows section: a PowerShell 5.1 run on the build machine [VERIFIED-run].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md
- [VERIFIED-run] One trial on IDE 1.5.49 (2026-11-30): the send button sent a message while Enter did not, and the first reply in a new session left out the marker of a correct `always` file.

This case matches Kiro IDE 1.5.49. What Kiro does with a file whose front matter is not first was not tested.
