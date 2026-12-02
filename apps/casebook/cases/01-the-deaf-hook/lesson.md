# Case 01: The deaf hook
About 20 minutes. You do the case in this page, in a practice window that looks like Kiro. You need nothing installed. You do not need to know hooks yet: the Field notes teach them.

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
> - Whether hooks run at all in a folder you have not yet trusted is not stated. Trust the practice window before you test, as the steps below say.

## The scene

The client's practice folder has one hook file, `.kiro/hooks/crypt-greeter.json`, with two hooks in it.

- `crypt-door-log` should add a line to `crypt-heard.log` every time a message is sent to Kiro.
- `crypt-bell` should add a line to `crypt-bell.log` when Kiro finishes answering.

The client says: "The log for the door never shows up. I have not looked at the bell." Your job: find out why the door hook is deaf, fix exactly that, and write down the cause.

## Investigate

Pip: Do not start by changing things. Look first.

**Step 1.** Open `.kiro/hooks/crypt-greeter.json` in the practice window. Read both hooks slowly. For each hook, ask three questions: is `version` right, is the trigger on the list of sixteen, is the action complete?

**Step 2.** Open the Hooks view. The editor line under a hook file says whether the JSON is valid and whether the hook format check passes. Notice what it says about this file.

**Step 3.** Send any short message in the chat. Read the **Agent hooks output** under the reply, and look in the explorer for `crypt-heard.log`. The hook that should write it does not run.

**Step 4.** Fix exactly one word: change the trigger of `crypt-door-log` to the correct JSON name for "a message was sent". Leave the command and the second hook alone.

**Step 5.** Create `evidence/diagnosis.txt` and write one or two sentences: which field was wrong, and what the right value is.

**Step 6.** Send another message. `crypt-heard.log` should now appear in the explorer, because the practice adds the line the hook would have written.

**Optional experiment in real Kiro.** Hooks activate when a session starts. Create the hook file in a throwaway folder, start a new chat session, send any short message, and look for the log file in the folder. Write what you saw in `evidence/observation.txt`. The output panel may show hook lines; that has not been checked in a running window, so "not found" is a fine answer. The practice does not check this file.

## Your turn
The window below is a practice simulator, not Kiro. It never runs a command. Its Hooks view lists the hooks in `.kiro/hooks` and flags a trigger that is not one of the 16 names. When you send a message, the practice shows which hooks would run, and for the two commands in this case, `echo heard >> crypt-heard.log` and `echo bell >> crypt-bell.log`, it adds the line the command would write. What real Kiro does with an unknown trigger name was read from the code shipped with IDE 1.5.49 and not watched in a running window; the practice shows the same thing the code says. The fix is one word. Do it by hand in the editor. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself
The checklist below is the same one the window shows. Required items must pass; advice items are optional.
{{checks}}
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
### Try it in real Kiro (optional)
Do this only if you have Kiro IDE installed. It takes about ten minutes and uses a throwaway folder.
- [ ] Open an empty folder in Kiro and create `.kiro/hooks/crypt-greeter.json` with the starting content from the practice window (the broken one, with `PromptSubmit`). If Kiro asks whether you trust the folder, trust it only because it is a throwaway folder. The prompt's exact wording is not documented (agents-perms-9).
- [ ] Start a new chat session, send any short message, and look in the folder for `crypt-heard.log`. Also open the Kiro output panel, where the documentation says the IDE shows hook output, and look for a line about the hook. That has not been checked in a running window, so "not found" is a fine answer.
- [ ] Fix the trigger of the first hook to `UserPromptSubmit`, start a new chat, send a message again and look for `crypt-heard.log`. If it does not appear, remember the Windows shell question from the Field notes.
- [ ] When you are done, delete the folder and remove the conversation from Kiro's chat history.

## Clean up
1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this lesson. Closing the tab keeps that saved state until you press Reset or clear your browser's site data.
2. If you did the real Kiro exercise: delete the folder you made, including `crypt-heard.log` and `crypt-bell.log` if they appeared. Kiro may have stored a record that you trusted that folder, in the `workspace-roots` folder of your Kiro home. Deleting that record is optional and is done by hand.
3. Kiro keeps your chat history in its own storage. Only you can remove it: delete the conversation from Kiro's chat history.

## Where this touches your Kiro settings
This case is scope **P**. The practice window changes nothing on your computer. Hooks in a project live in `.kiro/hooks/` and vanish with the folder. If you repeat the case in real Kiro, two things outside the folder can still change, both caused by Kiro:
| What | Where | Undo |
|---|---|---|
| A trust record for the folder | `workspace-roots/<hash>/` inside your Kiro home folder | Delete that one folder by hand (optional) |
| Chat history | Kiro's own storage | Delete the conversation yourself |
Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.
A hook runs commands with your own rights, so only trust folders whose hooks you have read. This case did not touch global hooks, the ones kept in the `hooks` folder of your Kiro home folder, which run in every project.
Choosing **Always allow** in a permission prompt writes a rule outside any project. This case does not need it, so choose the one-time "Allow" if Kiro asks.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `07-hooks.md`, sections 2, 3, 5, 6, 12, 13: https://kiro.dev/docs/hooks.md, https://kiro.dev/docs/hooks/types.md and https://kiro.dev/docs/hooks/actions.md. The trigger list and its alias table, the skip-and-log rule for an unknown name, the editor's friendly labels and the format check were read from the code shipped with Kiro IDE 1.5.49 [VERIFIED-bundle]. The file location, the output panel, the cost of command and agent actions (a command is free, an agent action uses credits), and that `Stop` fires when Kiro finishes its turn come from the documentation [DOCS].
- `11-permissions-sandbox-kiroignore.md`, section 4: https://kiro.dev/docs/permissions.md

This case matches Kiro IDE 1.5.49. What Kiro does at run time with an unknown trigger name was read from the shipped code, not watched in a running window.
