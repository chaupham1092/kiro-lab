# Case 02: The silent rule
About 20 minutes. You do the case in this page, in a practice window that looks like Kiro. You need nothing installed. You do not need to know steering yet: the Field notes teach it.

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

**Ways to push the dashes off the first line.** A blank line, spaces, a title or comment above them, or an invisible byte-order mark. That last one can sneak in on Windows: PowerShell 5.1 adds one when a file is saved with `Set-Content -Encoding utf8`. An editor can hide it, so the practice checks the raw bytes.

**What this case does not claim.** The documentation says front matter that is not first can break. It does not say exactly what Kiro then does with the file. A reasonable guess is that Kiro stops seeing the settings and treats the file like one with no settings, which would make it behave as `always`. That is a prediction. You can test it below, and nobody has recorded the result here.

> **Things the documentation has not settled.**
> - **(X1)** Whether a custom agent receives your steering files is not settled. The practice folder ships a helper agent named `tutor`. Run the optional test in the default chat agent, not in `tutor`.
> - Whether an untrusted folder loads its steering at all matters for the test. The documentation says it does not, so trust the practice window first, as the steps say.

## The scene

The practice folder holds two steering files in `.kiro/steering/`:

- `crypt-loud.md` is an `always` file that asks Kiro to start every answer with the line `CRYPT-LOUD`. The owner says it works.
- `crypt-quiet.md` should be a `manual` file. When called, it asks Kiro to end the answer with the line `CRYPT-QUIET`. The owner says that it "does not behave like a manual file".

There is also a small `guestbook.md` so that Kiro has something to answer questions about.

## Investigate

Pip: Compare the healthy file with the sick one. The difference is small enough to hide.

**Step 1.** Open `.kiro/steering/crypt-loud.md` and then `.kiro/steering/crypt-quiet.md` in the practice window. Look at the line numbers in the margin. On which line does the first `---` sit in each file?

**Step 2.** Open the Steering view and read how it labels each file. One file is not applied the way the client meant it.

**Step 3.** Send a message in the chat. Notice that `CRYPT-QUIET` is missing from the reply.

**Step 4.** Fix `crypt-quiet.md`: remove the empty first line so the opening `---` is the very first line of the file. Do not change `crypt-loud.md`.

**Step 5.** Create `evidence/diagnosis.txt` and write one or two sentences: which file was wrong, what was wrong with it, and how you fixed it.

**Step 6.** Send another message. Both markers should now appear.

**Optional experiment in real Kiro.** In a throwaway folder, create the two steering files with the empty first line still in `crypt-quiet.md`. Start a new chat session and ask: `In one sentence, what is this folder for?` Then fix the file and ask again in a new session. Write what you saw in `evidence/observation.txt`. The practice does not check this file. Model replies vary, and a missing marker does not by itself prove Kiro skipped a file.

## Your turn
The window below is a practice simulator, not Kiro. Its chat gives prepared replies that react to the steering files you see. A file whose first line is not `---` is shown as not applied. The practice editor has no line numbers. The fix: repair `crypt-quiet.md` so that `---` is the first thing in the file, by hand in the editor, changing nothing else in that file and not touching `crypt-loud.md`. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself
The checklist below is the same one the window shows. Required items must pass; advice items are optional.
{{checks}}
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
### Try it in real Kiro (optional)
Do this only if you have Kiro IDE installed. It takes about ten minutes and uses a throwaway folder.
- [ ] Open an empty folder in Kiro and create the two steering files and `guestbook.md` from the practice window, with the empty first line in `crypt-quiet.md` that the case is about. If Kiro asks whether you trust the folder, trust it only because it is a throwaway folder. The prompt's exact wording is not documented (agents-perms-9).
- [ ] Start a new chat in the default agent (a custom agent may not receive steering: X1) and ask `In one sentence, what is this folder for?` Send with the send button; in one trial on IDE 1.5.49 Enter did not send. Ask once more if the result looks odd. The prediction in the Field notes says what you might see.
- [ ] Ask `#crypt-quiet In one sentence, what is this folder for?` and note whether `CRYPT-QUIET` appears.
- [ ] Remove the empty first line, start a new chat and ask both questions again. Compare the replies.
- [ ] When you are done, delete the folder and remove the conversation from Kiro's chat history.

## Clean up
1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this lesson. Closing the tab keeps that saved state until you press Reset or clear your browser's site data.
2. If you did the real Kiro exercise: delete the folder you made. Kiro may have stored a record that you trusted that folder, in the `workspace-roots` folder of your Kiro home. Deleting that record is optional and is done by hand.
3. Kiro keeps your chat history in its own storage. Only you can remove it: delete the conversation from Kiro's chat history.

## Where this touches your Kiro settings
This case is scope **P**. The practice window changes nothing on your computer. Steering in a project lives in `.kiro/steering/` and vanishes with the folder. If you repeat the case in real Kiro, two things outside the folder can still change, both caused by Kiro:
| What | Where | Undo |
|---|---|---|
| A trust record for the folder | `workspace-roots/<hash>/` inside your Kiro home folder | Delete that one folder by hand (optional) |
| Chat history | Kiro's own storage | Delete the conversation yourself |
Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.
This case did not touch global steering, the files in the `steering` folder of your Kiro home, which apply to every project. Choosing **Always allow** in a permission prompt writes a rule outside any project. This case does not need it.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `06-steering.md`, sections 2, 4, 4.3, 4.5, 12: https://kiro.dev/docs/steering.md. The default-to-always rule for files without front matter was read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]; the rest comes from the documentation [DOCS].
- `interactivity-capabilities.md`, the note on byte-order marks in the workflows section: a PowerShell 5.1 run on the build machine [VERIFIED-run].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md
- [VERIFIED-run] One trial on IDE 1.5.49 (2026-11-30): the send button sent a message while Enter did not, and the first reply in a new session left out the marker of a correct `always` file.

This case matches Kiro IDE 1.5.49. What Kiro does with a file whose front matter is not first was not tested.
