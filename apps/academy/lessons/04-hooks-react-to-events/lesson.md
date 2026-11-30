# Make Kiro react to events (hooks)

About 30 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands and for the hook in this lesson. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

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

Exit code 1 does not block. Only 2 does. Whether exit code 2 stops a prompt on `UserPromptSubmit` in the IDE is not settled, so this lesson uses it only on `PreToolUse`, where the lab folder already ships a real example.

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

You will do this in a real Kiro window. Take your time; each step is small.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. At the end, `lab diff` shows what this lesson changed in your Kiro home folder.

**Step 1.** Run `lab start 04-hooks-react-to-events`. The Lab builds a throwaway workspace folder and prints its location.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder** (not the whole repository). If Kiro asks whether you trust the folder, trust it. The prompt's exact wording is not documented (agents-perms-9). It is a throwaway folder.

**Step 3.** Open `LESSON.md` in that folder. It may already open formatted, as a Markdown Preview tab. If you see plain text, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 4.** Open `.kiro/hooks/lab-guard.json`. Every lab folder ships with it. Find its trigger and note what its `matcher` is for. Open `.kiro/hooks/save-log.mjs` and read it. Then open `evidence/what-i-saw.md` and fill in the first two lines.

**Step 5.** Create `.kiro/hooks/save-log.json` with the content from the worked example. Choose one way:
- Create the file in the editor yourself and paste the JSON.
- Or ask Kiro: `Create .kiro/hooks/save-log.json with exactly the JSON I give you.` and paste it. Review and accept the change. If Kiro offers more than a one-time "Allow", choose the one-time "Allow".

**Step 6.** Break it on purpose. Change `PostFileSave` to `FileSave`, save, and run `lab check`. The check named `h2` fails and names the trigger it does not accept. Change it back to `PostFileSave`, save, and run `lab check` again to see `h2` pass.

**Step 7.** Start a new chat so that Kiro loads the hook. In the Kiro panel (the ghost icon in the side bar), open Agent Hooks and look for `save-log`. Write down whether it is listed.

**Step 8.** Ask Kiro: `Create a file ghost-note.md in the root of this folder that contains: A ghost was here.` Accept it. Wait about ten seconds, then open `evidence/hook-log.txt`. Did a new line appear?

**Step 9.** Ask Kiro: `Add a second line to ghost-note.md: It left a note.` Accept it, wait, and look at the log again. Write down whether a new line appeared. If you are not sure, write that.

**Step 10.** Open `ghost-note.md` in the editor yourself, add a line of your own, and save it with `Ctrl+S`. Wait ten seconds and look at the log.

**Step 11.** Ask Kiro: `Create a file other.md that contains: not a ghost note.` Wait and look at the log.

**Step 12.** Fill in the rest of `evidence/what-i-saw.md`. If `evidence/hook-log.txt` never appeared, see the note below.

**Step 13.** Run `lab peek hooks`. It lists file names and counts in your global hooks folder and never prints contents. Any file listed there runs in every project you open. Nothing in this lesson adds to it.

> **Stuck?** In the chat, switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers. If the log never appears, check these in order: the hook is listed and enabled in Agent Hooks (look for an enable toggle), you started a new chat after saving the hook file, the file name ends in `ghost-note.md`, and running `node --version` in a terminal works. Where Kiro shows hook errors has not been checked, so look for a message in the chat or in the editor's output views.

## Check yourself

Now see how you did. Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. Checks marked "evidence you supply" only prove that your files say what the check looks for. The Lab cannot see whether Kiro ran the hook, and it cannot tell a log line the hook wrote from one you typed. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. You want a rule that must never be broken, such as "never write to a certain folder". Why is a PreToolUse hook a better fit than a steering file?</summary>

Steering is guidance that Kiro usually follows but can ignore. A `PreToolUse` hook is a program that checks the tool call and can exit with code 2 to stop it. The tool does not run. That is why the lab folder's own guard is a hook.
</details>

<details>
<summary>2. Your hook never fires when you save a file in the editor. Is it broken?</summary>

No. File triggers fire for changes Kiro makes, not for your own edits. To react to your own saves, you would need a different tool, such as an editor task or a git hook.
</details>

<details>
<summary>3. Why is a narrow matcher better than no matcher?</summary>

Without one, the hook runs for every file Kiro touches. That costs time, fills logs with noise, and with an agent action it costs credits too. A matcher states exactly which files you care about, and it documents your intent.
</details>

## Clean up

1. Run `lab clean`. This deletes the lab workspace folder, including the hook you wrote and the log. Nothing else is deleted. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. A changed or added permissions file would mean you chose an "Always" button. To remove an added path, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This lesson is scope **P**: it writes only inside the lab folder. The hook you wrote lives in the project's `.kiro/hooks` folder, so it exists only while the lab folder does. The global form of a hook, the `hooks` folder in your Kiro home, would run in every project. You only looked at it with `lab peek`. Two things outside the folder can still change, both caused by Kiro, not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your Kiro home folder is the `.kiro` folder inside your user folder, unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:

- Choosing **Always allow** in a permission prompt, then "all workspaces": saved in `settings/permissions.yaml` in your Kiro home folder.
- Choosing **Always allow**, then "this workspace": saved in `workspace-roots/<hash>/permissions.yaml`, outside the project.
- "This session" is the choice that is not saved.
- A hook file placed in the global `hooks` folder.
- Trusting a folder: the record lives in `workspace-roots/`.

The Lab never clicks these for you and this lesson does not need them. Lesson 05 shows how to try them safely in a sandbox.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `07-hooks.md`, sections 1, 2, 3, 4, 5, 6, 9, 11, 12, 13: https://kiro.dev/docs/hooks.md, https://kiro.dev/docs/hooks/types.md, https://kiro.dev/docs/hooks/actions.md, https://kiro.dev/docs/hooks/best-practices.md, https://kiro.dev/docs/hooks/troubleshooting.md, https://kiro.dev/docs/ide/whats-new-v1/hooks.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `21-config-scopes-and-precedence.md`, section 2 and the hooks row of section 3: https://kiro.dev/docs/configuration.md
- [VERIFIED-bundle] The trigger names and the alias table, the skip-and-log rule for an unknown trigger, the file fields, the exit-code set, the `file_path` value and which file tools send `PostFileSave`, read from the shipped code of IDE 1.5.49.
- [VERIFIED-run] A hook fired about six seconds after Kiro created a file, in one trial on IDE 1.5.49 with a hook that matched a single file name. It does not cover edits of existing files, editor saves or other triggers.

Written against Kiro IDE 1.5.49. The buttons and menus have not been checked in a running window, so wording on screen may differ a little from the text.

Not in the knowledge base: the Open Preview button and `Ctrl+Shift+V`. They come from Kiro IDE's VS Code editor base. Confirm them in your own Kiro window.
