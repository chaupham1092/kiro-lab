# Case 01: The deaf hook

About 20 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`. This case is about hooks, but you do not need to know anything about them yet: the Field notes teach what you need before the scene begins.

## Why this matters

Pip: Foreman Pip here. A client rang about a haunted crypt. They wrote a hook so that every message they send leaves a line in a log file. They sent ten messages. The log never appeared. The hook is not broken in a loud way. It is just deaf.

That is the worst kind of bug in Kiro setups: nothing crashes, nothing complains, and the thing you wanted simply does not happen. The skill you practise here is reading a configuration file the way a detective reads a room, and comparing what is written with what Kiro actually accepts.

## Field notes

Read these first. The case is easy once you know them, and nearly impossible without them.

**A hook is "when this happens, run that".** The "when" is called the **trigger**. The "that" is the **action**: either a shell command (free, fast, no credits) or a prompt for the agent (costs credits). In a project, hooks live in `.kiro/hooks/` as JSON files. One file can hold several hooks. A command action runs in the project root, so a plain file name like `crypt-heard.log` lands in the root of the folder you opened.

**The file has a fixed shape.** The top level needs `"version": "v1"` and a `hooks` list with at least one hook. Each hook has a `name`, a `trigger` and an `action`. A finished file looks like this:

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "say-hello",
      "trigger": "UserPromptSubmit",
      "action": { "type": "command", "command": "echo hello >> hello.log" },
      "timeout": 10
    }
  ]
}
```

**The trigger must be one of sixteen exact names.** Kiro IDE 1.5.49 knows these, and the spelling and capital letters matter:

```text
SessionStart, SessionEnd, Stop, SubagentStop, PreToolUse, PermissionRequest,
PostToolUse, PreTaskExec, PostTaskExec, PreCompact, PostCompact,
UserPromptSubmit, PostFileCreate, PostFileSave, PostFileDelete, Manual
```

**The names on screen are friendlier than the names in the file.** The hook editor and the documentation talk about "Prompt Submit", "File Save" and "Pre Task Execution". The JSON wants the long forms: `UserPromptSubmit`, `PostFileSave`, `PreTaskExec`. Typing the friendly words into the file is the classic slip.

**Here is the trap.** The check that Kiro runs on a hook file only asks that `trigger` is some non-empty text. It does not compare it with the list of sixteen. So a file with a made-up trigger name passes the format check and looks perfectly healthy. Only later, when Kiro loads the hook, does the name get looked up. The table it uses also accepts a few older camelCase spellings such as `promptSubmit` (small p), but not `PromptSubmit`.

**Two limits on what this case claims.**

- The claim "this trigger is not on Kiro's list" is solid, because the list comes from the code that ships with the IDE. That code also says what happens next: Kiro skips the hook and writes a warning, "Hook trigger is not a recognized name", to its log, not to the chat. Nobody has yet watched this happen in a running window, and where that log shows on screen has not been checked. This case shows you how to see it for yourself.
- Which shell Kiro uses to run a hook command on Windows is not settled either. The commands in this case, `echo text >> file`, work in the Windows command prompt, in PowerShell and in Linux or macOS shells.

> **Things the documentation has not settled.**
> - **(X3)** The documentation disagrees about whether a failing hook on `UserPromptSubmit` can stop your message from being sent. This case never makes a hook fail on purpose and never uses exit codes, so it cannot trip you up.
> - Whether hooks run at all in a folder you have not yet trusted is not stated. Trust the lab folder before you test, as the steps below say.

## The scene

The client's lab workspace has one hook file, `.kiro/hooks/crypt-greeter.json`, with two hooks in it.

- `crypt-door-log` should add a line to `crypt-heard.log` every time a message is sent to Kiro.
- `crypt-bell` should add a line to `crypt-bell.log` when Kiro finishes answering.

The client says: "The log for the door never shows up. I have not looked at the bell." Your job: find out why the door hook is deaf, fix exactly that, and write down the cause.

## Investigate

Pip: Do not start by changing things. Look first.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. It records a fingerprint (hashes only) of your Kiro configuration folder, so `lab diff` can later show what the case changed there.

**Step 1.** Run `lab start 01-the-deaf-hook`. The Lab builds a throwaway workspace folder and prints where it is.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder**, not the whole repository. If Kiro asks whether you trust the folder, trust it: it is a throwaway folder.

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Open `.kiro/hooks/crypt-greeter.json`. Read both hooks slowly. For each hook, ask three questions: is `version` right, is the trigger on the list of sixteen, is the action complete?

**Step 5.** Now ask the Lab for its opinion. In a terminal run `lab check`. Several checks will fail, and that is fine: it is a detector here, not a grade. Look at the lines that start with `found:`. The one for the hook-format check names the hook and the exact trigger it does not recognise.

**Step 6 (optional experiment).** Learn what Kiro does with the bad name, on your own machine. Start a new chat session (hooks activate when a session starts), send any short message, and then look in the folder for `crypt-heard.log`. Also open the Kiro output panel, where the documentation says the IDE shows hook output, and look for a line about the hook. That has not been checked in a running window, so "not found" is a fine answer. Write what you saw in `evidence/observation.txt`. The Lab does not check this file. If nothing appears, that is an answer too: it fits the case but does not prove why, because the shell question above is also unsettled.

## Your turn
 To read the case text formatted, open `LESSON.md` and click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`.
The fix is one word. Do it by hand in the editor.

**Step 1.** In `crypt-greeter.json`, change the trigger of the first hook (`crypt-door-log`) to the correct JSON name for "a message was sent". Do not touch the command, and do not touch the second hook. The second hook was already fine, and "fixing" it is the tempting wrong move.

**Step 2.** Save the file.

**Step 3.** Create `evidence/diagnosis.txt` and write one or two sentences: which field was wrong, and what the right value is.

**Step 4 (optional).** Start a new chat session, send a short message, and look for `crypt-heard.log` in the workspace folder. If it appears, the hook now listens. If it does not, record that in `evidence/observation.txt` and remember the Windows shell question from the Field notes.

> **Stuck?** Compare the trigger in the file with the list in Field notes, letter by letter. You can also switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers.

## Check yourself

Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. The check marked "evidence you wrote" only proves your diagnosis file mentions the trigger. The Lab cannot judge whether your reasoning is right. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why did Kiro's own format check let the wrong name through?</summary>

Because that check only asks for non-empty text in the trigger field. It does not compare the text with the list of known triggers. A file can be well-formed and still point at an event that does not exist.
</details>

<details>
<summary>2. Where would you look to find the right JSON name when the screen says "File Saved"?</summary>

Look for the list of sixteen names, like the one in Field notes, or open the hook editor in the IDE and create a hook from its dropdown, then read the JSON it writes. The screen label and the JSON value are different words, and the JSON value is the one that counts.
</details>

<details>
<summary>3. What do you know for certain about the deaf hook, and what do you only suspect?</summary>

You know the trigger name is not on the list that ships with the IDE. You only suspect that this is why the log never appeared, until you run the experiment. What Kiro does with an unknown trigger, and which shell runs the command on Windows, are not settled by the documentation.
</details>

## Clean up

1. Run `lab clean`. It deletes the lab workspace folder, including `crypt-heard.log` and `crypt-bell.log` if they appeared. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. To remove it, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. If you used chat (the experiment or the tutor agent), Kiro keeps the chat in its own history. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This case is scope **P**: it writes only inside the lab folder. Hooks in a project live in `.kiro/hooks/` and vanish with the folder. Two things outside the folder can still change, both caused by Kiro and not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history, if you used chat (experiment or tutor agent) | Kiro's own storage | Delete the conversation yourself |

A hook runs commands with your own rights, so only trust folders whose hooks you have read. This case did not touch global hooks, the ones kept in the `hooks` folder of your Kiro home folder, which run in every project. Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

Choosing **Always allow** in a permission prompt writes a rule outside any project. This case does not need it, so choose the one-time "Allow" if Kiro asks.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `07-hooks.md`, sections 2, 3, 5, 6, 12, 13: https://kiro.dev/docs/hooks.md, https://kiro.dev/docs/hooks/types.md and https://kiro.dev/docs/hooks/actions.md. The trigger list and its alias table, the skip-and-log rule for an unknown name, the editor's friendly labels and the format check were read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]. The file location, the output panel, the cost of command and agent actions (a command is free, an agent action uses credits), and that `Stop` fires when Kiro finishes its turn come from the documentation [DOCS].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md

This case matches Kiro IDE 1.5.49. What Kiro does at run time with an unknown trigger name was read from the shipped code, not watched in a running window.
