# Make Kiro react to events (hooks)
About 30 minutes. You do the exercise in this page, in a practice window that looks like Kiro. You need nothing installed. An optional last step repeats it in real Kiro.

## Why this matters

Steering asks Kiro to follow a rule. A **hook** makes something happen whether Kiro remembers the rule or not. A hook says: when this event occurs, run this. The event can be "Kiro saved a file", "you sent a prompt", or "Kiro is about to run a tool". What runs can be a command on your computer, or a prompt to Kiro.

Hooks are how you add checks and automatic notes without retyping instructions. Because a hook runs without you watching, you need to know three things before you write one: what the file looks like, which events exist and how they are spelled, and what a hook does not react to. This lesson covers all three with a small hook that writes one line to a log file.

## The idea

**Where hooks live.** A project's hooks are JSON files in `.kiro/hooks/`. One file can hold several hooks, and the file name does not matter. The documentation says hooks activate when a session starts, so start a new chat after you add or change one. The IDE also lets you create a hook from the Agent Hooks section of the Kiro panel, where you can describe the hook in chat and Kiro writes the JSON. A global folder `hooks` inside your Kiro home runs in every project. The documentation lists it for the CLI. Whether the IDE reads it is not settled, and this lesson does not use it.

**The file.** This is the shape of a hook file (IDE 1.5.49):

| Field | Needed | Meaning |
|---|---|---|
| `version` | yes | Must be the exact text `"v1"` |
| `hooks` | yes | A list with at least one hook |
| `name` | yes | Short name, shown in the hook list |
| `trigger` | yes | The event, spelled exactly as in the table below |
| `matcher` | no | Narrows the event. For file triggers it is a regular expression tested against the file path |
| `action` | yes | `{ "type": "command", "command": "..." }` or `{ "type": "agent", "prompt": "..." }` |
| `timeout` | no | Seconds, a whole number. The default is 60 |
| `enabled` | no | `false` skips the hook without deleting it |

Some documentation pages still show `timeout_ms` and `cache_ttl_seconds`. Those belong to an older profile form, and the field for a standalone hook file is `timeout` in seconds.

**Triggers.** The name goes in the file exactly as written, with capital letters.

| Trigger | Fires when |
|---|---|
| `UserPromptSubmit` | You send a prompt |
| `PreToolUse` | Kiro is about to run a tool. Can block it |
| `PostToolUse` | A tool has run |
| `PostFileCreate`, `PostFileSave`, `PostFileDelete` | Kiro creates, saves or deletes a file |
| `PreTaskExec`, `PostTaskExec` | A spec task starts or ends (lesson 03) |
| `Stop` | Kiro finishes a turn |
| `SessionStart` | A new chat session begins |

The IDE's code names sixteen triggers; `SessionEnd`, `SubagentStop` and `Manual` are not used in this lesson. Names you may see in older tutorials, such as `PromptSubmit`, `FileSave` or `PreTaskExecution`, are wrong for these files. Older tutorials also use a different file format with the ending `.kiro.hook`. This lesson does not use it. Kiro's format check of a hook file only requires the trigger to be non-empty text, so a misspelled trigger passes it. When Kiro then loads the hook, the shipped code looks the name up in a fixed table. A name that is not in the table makes Kiro skip that hook and write a warning ("Hook trigger is not a recognized name") to its log. Nothing in the code sends that warning to the chat, and where the log shows on screen has not been checked. The same table also accepts a few older camelCase spellings, such as `promptSubmit` or `fileEdited`. This lesson uses only the exact names above. The Lab's own check is stricter and rejects a name that is not on the list, and you will see it do so.

**Two kinds of action.** A `command` hook runs a program on your computer in the project folder. It is fast and uses no credits. Kiro sends the event as JSON on the standard input of the command. For file triggers that JSON includes `file_path`, which is the path as Kiro's file tool received it. It can be relative or absolute, and on Windows it may use `\` or `/`. An `agent` hook sends a prompt to Kiro, so it uses credits and cannot block anything. Be careful with an agent hook that edits the file it reacts to: the documentation does not describe a safeguard against it triggering itself.

**Exit codes.** For a hook that runs before something happens, the exit code of the command decides.

| Exit code | Effect |
|---|---|
| 0 | Success |
| 2 | Block. For `PreToolUse`, the tool does not run and the error text goes back to Kiro |
| anything else | A warning appears and Kiro carries on |

Exit code 1 does not block. Only 2 does. Whether exit code 2 stops a prompt on `UserPromptSubmit` in the IDE is not settled, so this lesson uses it only on `PreToolUse`, where the practice window already ships a real example.

**What a file hook ignores.** The three file triggers fire only for changes **Kiro** makes. If you save a file yourself in the editor, they do not run. Hooks on Kiro Web and Kiro Mobile are not settled, so this lesson uses the IDE only.

**Matchers.** A matcher keeps a hook narrow. For a file trigger it is a regular expression matched against that same `file_path`, and it matches anywhere in the path unless you anchor it. Because the separator can be `\` or `/`, match the file name, or allow both separators: the regular expression `[\\/]`, written `[\\\\/]` inside the JSON string. In JSON a backslash must be doubled, so a dot is written `\\.`. Narrow matchers are good practice: a hook that fires on every save is slow and noisy.

**Trust.** A hook command runs with your own permissions, and Kiro treats what a hook prints as something you set up yourself. Only run hooks you have read.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Whether `UserPromptSubmit` blocks on exit code 2 differs between pages and versions. Not used here. (X3)
> - Timeout names differ between pages. The lesson uses `timeout` in seconds. (X5)
> - Which shell the IDE uses to run a hook command on Windows is not documented. The command here, `node .kiro/hooks/save-log.mjs`, is written to work the same in any shell, as long as `node` is on the path of the shell Kiro uses.
> - Whether an edit to an **existing** file fires `PostFileSave` has not been seen in a running window. The shipped code of IDE 1.5.49 sends `PostFileSave` after Kiro's write, append and replace tools, and sends both `PostFileCreate` and `PostFileSave` when Kiro creates a file. In one trial, a hook fired about six seconds after Kiro created a new file. You will test the edit case yourself.

## Worked example

You will write one hook and one script. The script is already in your lab folder. It reads the event JSON and adds one line to `evidence/hook-log.txt`.

```javascript
// .kiro/hooks/save-log.mjs (already in your lab folder, read it)
import fs from 'node:fs';
import path from 'node:path';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('end', () => {
  let file = '(no path)';
  try { file = JSON.parse(raw).file_path || file; } catch { /* keep the default */ }
  try {
    fs.mkdirSync('evidence', { recursive: true });
    fs.appendFileSync(path.join('evidence', 'hook-log.txt'), `saved: ${file} at ${new Date().toISOString()}\n`);
  } catch { /* a logging problem must never break the hook */ }
  process.exit(0);
});
```

The hook file you create is `.kiro/hooks/save-log.json`:

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "save-log",
      "description": "Writes one line to evidence/hook-log.txt when Kiro saves ghost-note.md.",
      "trigger": "PostFileSave",
      "matcher": "ghost-note\\.md$",
      "action": { "type": "command", "command": "node .kiro/hooks/save-log.mjs" },
      "timeout": 10
    }
  ]
}
```

Read it left to right. When Kiro saves a file whose path ends in `ghost-note.md`, run the script, and give it ten seconds. Files with other names are ignored because of the matcher.

If everything works, `evidence/hook-log.txt` gains a line each time Kiro saves that file. An illustration, not exact output:

```text
saved: C:\labs\crypt\ghost-note.md at 2026-12-01T10:15:02.331Z
```

## Your turn
The window below is a practice simulator, not Kiro. It never runs a command. Its Hooks view lists the hook files in `.kiro/hooks` with an On/Off button and flags a trigger that is not one of the 16 names. When Kiro creates a file in the chat, the practice shows which hooks would run, and for the one command `node .kiro/hooks/save-log.mjs` it adds the line that script would write. It fires file hooks for files Kiro creates and not for your own edits, as the documentation says. For an edit Kiro makes to an existing file it fires nothing, because that case has not been watched in a running window. The practice reads your hook files at every message; in real Kiro you start a new chat after you add or change one. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself
The checklist below is the same one the window shows. Required items must pass; advice items are optional.
{{checks}}
Then think about these three questions. The answers are folded away on purpose.
<details>
<summary>1. You want a rule that must never be broken, such as "never write to a certain folder". Why is a PreToolUse hook a better fit than a steering file?</summary>

Steering is guidance that Kiro usually follows but can ignore. A `PreToolUse` hook is a program that checks the tool call and can exit with code 2 to stop it. The tool does not run. That is why the practice project's own guard is a hook.
</details>

<details>
<summary>2. Your hook never fires when you save a file in the editor. Is it broken?</summary>

No. File triggers fire for changes Kiro makes, not for your own edits. To react to your own saves, you would need a different tool, such as an editor task or a git hook.
</details>

<details>
<summary>3. Why is a narrow matcher better than no matcher?</summary>

Without one, the hook runs for every file Kiro touches. That costs time, fills logs with noise, and with an agent action it costs credits too. A matcher states exactly which files you care about, and it documents your intent.
</details>
### Try it in real Kiro (optional)
Do this only if you have Kiro IDE installed and Node.js available in the shell Kiro uses. It takes about twenty minutes and uses a throwaway folder.
- [ ] Open an empty folder in Kiro with File, Open Folder. If Kiro asks whether you trust the folder, trust it only because it is a throwaway folder. The prompt's exact wording is not documented (agents-perms-9).
- [ ] Create `.kiro/hooks/save-log.mjs` with the script from the worked example and `.kiro/hooks/save-log.json` with the hook. Create them in the editor or ask Kiro to write exactly the text you give it, and choose the one-time **Allow** if it asks to run anything.
- [ ] Start a new chat so Kiro loads the hook. In the Kiro panel open Agent Hooks and look for `save-log`. Write down whether it is listed and enabled.
- [ ] Ask `Create a file ghost-note.md in the root of this folder that contains: A ghost was here.` Accept it, wait about ten seconds, then open `evidence/hook-log.txt`. Did a line appear?
- [ ] Ask `Add a second line to ghost-note.md: It left a note.` Accept it, wait, and look at the log. If you are not sure, write that.
- [ ] Edit `ghost-note.md` yourself in the editor and save it with `Ctrl+S`. Wait ten seconds and look at the log. Then ask Kiro to create `other.md` and look again.
- [ ] If the log never appears, check in order: the hook is listed and enabled, you started a new chat after saving the hook file, the file name ends in `ghost-note.md`, and `node --version` works in a terminal. Where Kiro shows hook errors has not been checked, so look in the chat and in the editor's output views.
- [ ] When you are done, delete the folder and remove the conversation from Kiro's chat history.

## Clean up
1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this lesson. Closing the tab keeps that saved state until you press Reset or clear your browser's site data.
2. If you did the real Kiro exercise: delete the folder you made. Kiro may have stored a record that you trusted that folder, in the `workspace-roots` folder of your Kiro home. Deleting that record is optional and is done by hand.
3. Kiro keeps your chat history in its own storage. Only you can remove it: delete the conversation from Kiro's chat history.

## Where this touches your Kiro settings
The practice window is scope **P**: it changes nothing on your computer. The optional real Kiro exercise is also project only, with two things outside the folder that Kiro itself can change:
| What | Where | Undo |
|---|---|---|
| A trust record for the folder | `workspace-roots/<hash>/` inside your Kiro home folder | Delete that one folder by hand (optional) |
| Chat history | Kiro's own storage | Delete the conversation yourself |
Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.
Hooks in a project live in `.kiro/hooks/` and vanish with the folder. A global `hooks` folder inside your Kiro home runs in every project; this lesson does not touch it, and anything in it would stay after you delete a project. A hook runs commands with your own rights, so only trust folders whose hooks you have read. **Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:
- Choosing **Always allow** in a permission prompt, then picking "all workspaces". It is saved in `settings/permissions.yaml` in your Kiro home folder.
- Choosing **Always allow** and then "this workspace". Despite the name, it is saved in your home area, under `workspace-roots/<hash>/permissions.yaml`, not in the project.
- Choosing "this session" instead is the choice that is not saved.
- Putting a steering, hooks or agents file in your Kiro home folder.
- Trusting a folder: the record lives in `workspace-roots/` as shown above.
This page never does any of these for you, and this lesson does not need them. Choose the one-time **Allow** in real Kiro.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `07-hooks.md`, sections 1, 2, 3, 4, 5, 6, 9, 11, 12, 13: https://kiro.dev/docs/hooks.md, https://kiro.dev/docs/hooks/types.md, https://kiro.dev/docs/hooks/actions.md, https://kiro.dev/docs/hooks/best-practices.md, https://kiro.dev/docs/hooks/troubleshooting.md, https://kiro.dev/docs/ide/whats-new-v1/hooks.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `21-config-scopes-and-precedence.md`, section 2 and the hooks row of section 3: https://kiro.dev/docs/configuration.md
- [VERIFIED-bundle] The trigger names and the alias table, the skip-and-log rule for an unknown trigger, the file fields, the exit-code set, the `file_path` value and which file tools send `PostFileSave`, read from the shipped code of IDE 1.5.49.
- [VERIFIED-run] A hook fired about six seconds after Kiro created a file, in one trial on IDE 1.5.49 with a hook that matched a single file name. It does not cover edits of existing files, editor saves or other triggers.

Written against Kiro IDE 1.5.49. The buttons and menus have not been checked in a running window, so wording on screen may differ a little from the text.
