# Chat, review and undo

About 25 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

## Why this matters

When Kiro answers a question, nothing on your disk changes. When Kiro acts on an instruction, it can create, edit and delete files and run commands. Chatting safely means knowing three things: who decides what Kiro may do, how you see what it did, and how you take it back.

This lesson gives you all three. You will make Kiro change a file, refuse one change, undo another, and answer one command prompt without making any choice permanent.

## The idea

**Chat.** You talk to Kiro in the chat panel. Open it with `Ctrl+L`. Kiro usually tells a question from an instruction by itself. "How does this work?" gets an explanation. "Create a file" or "Fix this bug" is treated as an action. This is the model's judgement, so it can be wrong. If Kiro acts when you only wanted an answer, say so and undo it with the tools below.

**No Vibe or Spec switch.** Older articles describe a Vibe and Spec picker. In IDE 1.x it is gone. Every new chat starts with the default agent, and the "Let's build" screen offers built-in workflows (Spec, Plan, Bug Fix, Quick Spec) if you want one. This lesson uses the default agent only. Specs come in lesson 03.

**Permission modes.** A menu in the chat box sets how much Kiro asks. It is set per chat and takes effect at Kiro's next action.

| Mode | What Kiro does |
|---|---|
| Supervised | Stops after any turn that edits files and shows you the changes. You accept or reject each one. Rejecting restores the files to how they were before the turn. |
| Accept file changes | Creates, edits and deletes files without stopping. It still asks before running commands, unless a rule allows the command. |
| Approve for me | Your rules decide first. For anything they do not cover, a model approves what it judges safe and asks you when unsure. |

Older text calls "Accept file changes" Autopilot. It is the same behaviour. Some chats show only an older Supervised/Autopilot toggle and no Approve for me. If yours does, read "Accept file changes" in this lesson as Autopilot. Supervised is a way to review changes, not a security wall: the agent can do the same things in both modes, and the only difference is whether you see a diff before moving on.

**Review.** A diff is a before-and-after view of a file, with added lines marked. In Supervised mode you can accept or reject each hunk (one block of change), each file, or everything at once. After a turn in Accept file changes mode, the chat offers View all changes, and a **Revert** button above the chat input undoes the last turn's file changes while keeping the conversation.

**Command prompts.** Kiro runs commands only with your approval, unless a rule or a default allows them. The documentation says reads inside the workspace and plain git status commands run silently. A shell command that only reads can still ask: in one trial on IDE 1.5.49, a folder listing (`Get-ChildItem`) asked for approval. The documentation lists four choices for the prompt:

| Button | What it does |
|---|---|
| Allow | Runs this one command, once. Nothing is saved. |
| Always allow | Saves a rule. You pick its reach: all workspaces, this workspace, or this session. |
| Deny | Refuses this once. |
| Always deny | Saves a refusal. |

Your prompt may not show all four. In that same trial the prompt had only Allow, Deny and Always deny, with no Always allow button. Read the buttons on your own prompt and write them down in Step 8.

This is the one place in everyday chat where a click leaves something behind. "All workspaces" is saved in your Kiro home folder. "This workspace" is saved there too, in a folder named after your project, not in the project itself. Only "this session" is not saved. This lesson uses **Allow** only.

**Checkpoints.** Each message you send creates a checkpoint, a marker in the chat history. Restoring one returns the files Kiro changed after it and discards the conversation after it. That is different from Revert, which undoes only the last turn and keeps the conversation. A third tool, Fork conversation, copies a chat up to an earlier turn into a new chat and leaves your files alone. Checkpoints track only the changes made by Kiro's own file tools. Your manual edits, and files created by shell commands, are not tracked. A checkpoint is not a git commit, so commit your work before a large agent run. In this lesson you only look for the markers. You do not restore one, because restoring cuts your conversation.

**Credits, as a read-only box.** Every message uses credits from your plan. The free plan gives 50 a month. The documentation says a context usage meter exists, but it does not say where it sits. If you spot one, note it. Nothing in this lesson depends on it.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Which permission mode a fresh Kiro IDE starts in is not settled. You will read the mode off your own chat box, and you will pick the mode you need yourself. (X13)
> - Whether your chat shows all three permission modes, or only a Supervised/Autopilot toggle, is not settled. Steps 4 and 7 tell you what to do in either case.
> - The place in the chat history where checkpoint markers appear is not settled. You will report what you find, including "not found".

## Worked example

You will ask Kiro for a small file and then change your mind twice. Here is the end state you are aiming for, and the three exchanges that lead to it. Kiro's wording will differ.

```text
hello.txt
ghost
```

```text
1. Mode Supervised.
   You:  Create a file hello.txt that contains only the word ghost.
   Kiro: Created hello.txt.            -> review shown -> you Accept
2. Mode Supervised.
   You:  Change hello.txt so it says spirit instead.
   Kiro: Updated hello.txt.            -> review shown -> you Reject
         hello.txt still says ghost.
3. Mode Accept file changes.
   You:  Change hello.txt so it says spirit instead.
   Kiro: Updated hello.txt.            (no pause; the file says spirit)
         you click Revert              -> hello.txt says ghost again
```

After step 3, `hello.txt` says `ghost`, and it looks the same as after step 2. Both undo routes, Reject and Revert, lead to the same file. The difference is when you decided: Reject before the change was kept, Revert after.

One more exchange gives you the command prompt:

```text
You:  Run node --version and show me the output.
Kiro: asks to run: node --version     -> you click Allow (once)
Kiro: v22.11.0                        (your version will differ)
```

## Your turn

You will do this in a real Kiro window. Take your time; each step is small.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. At the end, `lab diff` shows whether this lesson saved a permission rule in your Kiro home folder.

**Step 1.** Run `lab start 01-chat-review-undo`. The Lab builds a throwaway workspace folder and prints its location.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder** (not the whole repository). If Kiro asks whether you trust the folder, trust it. The prompt's exact wording is not documented (agents-perms-9).

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Press `Ctrl+L` to open the chat. Find the permission mode menu in the chat box and write down what it shows now. Then pick **Supervised**. Use the default agent. If the menu offers only a Supervised/Autopilot toggle, set it to Supervised and note that in your evidence.

**Step 5.** Ask: `Create a file hello.txt that contains only the word ghost.` Send each message with the send button in the chat box. In one trial on IDE 1.5.49, pressing Enter after typing did not send. When Kiro shows the changes, look at the diff, then accept them.

**Step 6.** Ask: `Change hello.txt so it says spirit instead.` When Kiro shows the changes, **reject** them. Open `hello.txt` and confirm it still says ghost.

**Step 7.** Switch the mode menu to **Accept file changes** (or **Autopilot**, if that is what your menu calls it). Ask the same question again: `Change hello.txt so it says spirit instead.` Notice that Kiro does not stop. Open `hello.txt`: it now says spirit. Click **Revert** above the chat input. Open `hello.txt` again: it says ghost. If you cannot find the Revert button, look at the chat footer and the turn itself, and write down where you looked.

**Step 8.** Ask: `Run node --version and show me the output.` Kiro should ask before running it. Read the choices on the prompt and note exactly which buttons you see, then click **Allow**, the one-time choice. Do not pick anything that says "Always". Copy the version line Kiro printed into a new file `evidence/node-version.txt`.

**Step 9.** Scroll up through the chat history and look for the checkpoint markers. Do not restore one.

**Step 10.** Open `evidence/what-i-saw.md` and replace every `TODO` with a few words about what you saw.

> **Stuck?** If Kiro creates the file somewhere else, ask it to move the file to the root of the open folder. If Kiro asks for a permission you did not expect, choose the one-time choice and carry on.

## Check yourself

Now see how you did. Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. Checks marked "evidence you supply" only prove that your files say what the check looks for. The Lab cannot see the buttons you clicked, and it cannot tell Reject from Revert, because both leave the same file. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Reject and Revert gave the same file. When would you choose each?</summary>

Reject is for Supervised mode, when you see the diff before it is kept and decide it is wrong. Revert is for after the fact, when Kiro already changed files and you only noticed later. Revert undoes the last turn's file changes and keeps the conversation.
</details>

<details>
<summary>2. Which click in this lesson could have left something behind after you delete the project, and where?</summary>

"Always allow". With "all workspaces" it saves a rule in the settings folder inside your Kiro home folder. With "this workspace" it saves one in a folder inside your Kiro home folder named after your project, so it also outlives the project. "This session" is the only reach that is not saved.
</details>

<details>
<summary>3. You ask Kiro to do something and a shell command creates a file. Will restoring a checkpoint remove that file?</summary>

Probably not. Checkpoints track changes made by Kiro's own file tools. Files made by shell commands, your own manual edits, and changes by extra tools are not tracked. The documentation says this, but this lesson does not test it.
</details>

## Clean up

1. Run `lab clean`. This deletes the lab workspace folder and nothing else. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. A changed or added permissions file would mean you chose an "Always" button. To remove an added path, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This lesson is scope **P**: it writes only inside the lab folder. Two things outside the folder can still change, both caused by Kiro, not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:

- Choosing **Always allow** or **Always deny**, then "all workspaces". It is saved in the `settings` folder of your Kiro home, in a file named `permissions.yaml`.
- Choosing **Always allow** or **Always deny**, then "this workspace". It is saved in `workspace-roots/<hash>/permissions.yaml`, outside the project.
- Choosing "this session" instead is the choice that is not saved.
- Trusting a folder: the record lives in `workspace-roots/`.

The Lab never clicks these for you and this lesson does not need them. Lesson 05 shows how to try them safely in a sandbox.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `03-chat-modes-permissions-checkpoints.md`, sections 1, 1.1, 1.2, 2, 4.1, 4.2, 6.1, 6.2, 6.3: https://kiro.dev/docs/ide/chat.md, https://kiro.dev/docs/ide/chat/autopilot.md, https://kiro.dev/docs/permissions.md, https://kiro.dev/docs/checkpoints.md, https://kiro.dev/docs/ide/setup.md
- [DOCS] `02-install-auth-first-run.md`, section 3.3: https://kiro.dev/docs/billing.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `21-config-scopes-and-precedence.md`, section 2: https://kiro.dev/docs/configuration.md

- [VERIFIED-run] One trial on IDE 1.5.49 (2026-11-30): a read-only `Get-ChildItem` command asked for approval with the buttons Allow, Deny and Always deny, and the send button sent a message while Enter did not.

Written against Kiro IDE 1.5.49. Apart from the item labelled `[VERIFIED-run]`, everything above comes from the documentation. The other buttons and menus have not been checked in a running window, so wording on screen may differ a little from the text.

Not in the knowledge base: the Open Preview button and `Ctrl+Shift+V`. They come from Kiro IDE's VS Code editor base. Confirm them in your own Kiro window.
