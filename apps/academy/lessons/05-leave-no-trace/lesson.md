# Leave no trace: undo, diff and the sandbox

About 40 minutes, or about 30 without the optional Part C. You need Node.js 18 or newer for the `lab` commands. Kiro IDE is needed only for Part C. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

This lesson is different from the others. It changes files in a Kiro home folder, so the Lab will not start it until `KIRO_HOME` points into a sandbox. Steps 1 to 4 in Your turn set that up. Do them first. The Kiro home folder you use here starts empty, lives inside this project, and is not your real one.

## Why this matters

Every lesson so far said "nothing permanent". This lesson shows you how to prove it, and what to do when something did stay behind.

You will learn four things: what `lab clean` removes and what it leaves, how to read a `lab diff`, what `lab restore` can and cannot undo, and how a sandbox keeps experiments away from your real Kiro folder. You will practise all of it on a throwaway Kiro home, so a mistake costs nothing.

## The idea

**Four places a trace can hide.** You met these in lesson 00. Here is how each one is removed.

| Place | Example | Removed by |
|---|---|---|
| The lab workspace | the folder `lab start` builds, with your lesson files | `lab clean` |
| Your Kiro home folder | steering, hooks, agents, permission rules, trust records | you, with help from `lab diff` and `lab restore`, or the sandbox |
| Your account | sign-in, plan, credits, cloud sessions | you, inside Kiro and your account pages. The Lab cannot |
| The app and its storage | the installed program, its logs, your chat history | you, inside Kiro or with your operating system. The Lab cannot |

**What `lab clean` does.** It deletes the lab workspace folder, and only when that folder carries the Lab's marker file. It keeps your progress mark and any snapshots. It never touches your Kiro home folder, your chat history or anything you installed.

**Snapshot, diff, restore.** These three commands watch your Kiro home folder from the outside.

| Command | What it does |
|---|---|
| `lab snap` | Records a fingerprint (a SHA-256 hash and a size) for each file under the config and trust paths. It stores hashes only, never contents, so a secret in a settings file is never copied. |
| `lab diff` | Compares the folder now with the latest snapshot. It lists paths **added**, **changed** and **removed**. |
| `lab restore` | A dry run. It lists what could be undone and prints the exact command for one path. |
| `lab restore --apply --only <path>` | Deletes that one path, and only if the diff shows it was added. It refuses anything else. |

Paths in the diff are written relative to the Kiro home folder, with forward slashes, for example `steering/crypt-decoy.md`.

The Lab sorts paths into classes. `config` covers `settings`, `steering`, `hooks`, `agents`, `skills`, `prompts`, `workflows` and `powers`. `trust` covers `workspace-roots`. These two are fingerprinted. Memories and everything else, such as sessions and logs, are not, and are never restored.

**Why restore only deletes.** The Lab keeps hashes, not copies. It can tell you a file was added, so it can delete it. It cannot bring back a file that was changed or removed, because it has no copy of the old content. For those, the dry run says "blocked" and you undo the change by hand. Even then, a hash compares bytes. If you rewrite a file with different line endings, the diff still shows it as changed.

**What only you or Kiro can remove.** Chat history stays in Kiro's own storage until you delete it in Kiro. Memories, if you ever turn that feature on, are managed inside Kiro. Your sign-in belongs to your account. A power you install is written to a global folder, and the Lab teaches that by explanation only. The installed Kiro app is removed like any other app. The Lab never reads or restores these.

**Which clicks leave a rule behind.** The documentation says a command prompt offers Allow, Always allow, Deny and Always deny. Lesson 01 showed that your prompt may have fewer: in one trial on IDE 1.5.49 a prompt had no Always allow button. "Allow" runs once and saves nothing. "Always allow" asks for a reach: all workspaces, this workspace, or this session. All workspaces is saved in `settings/permissions.yaml` in your Kiro home. This workspace is saved in `workspace-roots/<hash>/permissions.yaml`, also in your Kiro home, not in the project. This session is not saved. Part C compares them in the sandbox.

**The sandbox.** Kiro reads the environment variable `KIRO_HOME` to find its global folder. The value must be an absolute path. A relative path, a drive root, your own home folder or any folder above it is ignored, and Kiro silently uses the real folder instead. The IDE's agent code reads this variable, and the V3 CLI keeps its global config, sign-ins and sessions there.

`lab sandbox` creates three empty folders under `.lab/sandbox/` and a marker file: `kiro-home`, `ide-user` and `ide-ext`. It then prints a command that starts Kiro with `KIRO_HOME` and two IDE folder options pointed at them. The Lab does not start Kiro for you. `lab sandbox --teardown` deletes the sandbox, and only when the marker is present.

Because `KIRO_HOME` moves everything the Lab reads, `lab snap`, `lab diff`, `lab restore` and `lab check` in a terminal that has the variable set all work on the sandbox's Kiro home. That is why this lesson can practise on a safe folder without starting Kiro at all.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Which permission mode a fresh Kiro IDE starts in is not settled. Part C asks you to read the mode off your own chat box. (X13)
> - Nobody has confirmed that the IDE keeps **all** its global files inside the sandbox. Open questions: where the sign-in is stored (expect to sign in again), whether trust records and memories move, whether the IDE still writes something into your real Kiro home, whether the `kiro` command passes the folder options along, whether a second Kiro can run beside your main one, and whether a new sandbox starts as a fully fresh IDE. Steps 5 to 12 never start Kiro, so they do not depend on any of this. Part C is an experiment with a safety net.

## Worked example

This is a whole round trip on the sandbox's Kiro home, with the commands you will run and what you should see. Your folder paths and snapshot id will differ.

```text
lab snap
  snapshot 20261201T101502331Z: 1 config and trust file(s) hashed (hashes only, no contents saved)

(you add steering/crypt-decoy.md and change settings/crypt-setting.txt by hand)

lab diff
  added: 1
    steering/crypt-decoy.md
  changed: 1
    settings/crypt-setting.txt
  removed: 0

lab restore
  would delete: steering/crypt-decoy.md (added since the snapshot)
  blocked: settings/crypt-setting.txt (needs a backup, which this slice does not take; undo by hand)
  Dry run. To delete one path: lab restore --apply --only <path>

lab restore --apply --only steering/crypt-decoy.md
  deleted: steering/crypt-decoy.md

(you rewrite settings/crypt-setting.txt with its first content, using the same command that made it)

lab diff
  added: 0
  changed: 0
  removed: 0
```

Read it in three parts. The added file was removed by the Lab, one path at a time. The changed file was blocked, so you fixed it yourself. The last diff is empty, which is the proof that the folder is back to how it was.

## Your turn

You will do this in a terminal. Part C also uses Kiro. Take your time; each step is small.

**One rule for everything below.** Use **one** terminal window for Steps 1 to 12, the one where you set `KIRO_HOME`. A new window does not have the variable, and its commands would look at your real Kiro folder. Before you create or change any file, check that `KIRO_HOME` shows the sandbox.

**Step 1.** Run `lab sandbox`. It prints `Sandbox ready:` followed by a folder. Call that folder the sandbox folder. The Kiro home you will use is the folder `kiro-home` inside it.

**Step 2.** In the same terminal, point `KIRO_HOME` at it.

PowerShell:

```powershell
$env:KIRO_HOME = "<sandbox folder>\kiro-home"
```

macOS, Linux or Git Bash:

```bash
export KIRO_HOME="<sandbox folder>/kiro-home"
```

Replace `<sandbox folder>` with the folder from Step 1.

**Step 3.** Run `lab doctor`. Find the line `Kiro home resolves to:`. It must end with `(KIRO_HOME)` and the path must contain `.lab` and `sandbox`. If it says `(default)` or `(ignored...)`, stop. The variable was not accepted, and the next steps would touch your real folder. Fix the path from Step 1 first.

**Step 4.** Run `lab start 05-leave-no-trace`. It prints the lab workspace folder. Ignore the line that tells you to open the folder in Kiro: you do not need to for Steps 5 to 12. Then save the doctor output as evidence.

PowerShell:

```powershell
npm run lab -- doctor | Set-Content .lab\workspace\evidence\home.txt
```

macOS, Linux or Git Bash:

```bash
npm run lab -- doctor > .lab/workspace/evidence/home.txt
```

**Step 5.** Read this lesson in its formatted view. In Kiro IDE choose File, then Open File (not Open Folder), and pick `LESSON.md` in the lab workspace folder. Then click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. Opening a single file should not open the folder as a workspace, so it should not create a trust record. That, and the Open Preview button, come from the VS Code editor base of Kiro IDE, are not listed in Kiro's own documentation, and need confirming in your own window. If neither works, read this text on GitHub, or press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 6.** Create a starting state in the sandbox's Kiro home, then take a snapshot. Check first that `KIRO_HOME` shows the sandbox path.

PowerShell:

```powershell
echo $env:KIRO_HOME
New-Item -ItemType Directory -Force "$env:KIRO_HOME\settings", "$env:KIRO_HOME\steering" | Out-Null
Set-Content -Path "$env:KIRO_HOME\settings\crypt-setting.txt" -Value "keep"
npm run lab -- snap
```

macOS, Linux or Git Bash:

```bash
echo "$KIRO_HOME"
mkdir -p "$KIRO_HOME/settings" "$KIRO_HOME/steering"
echo keep > "$KIRO_HOME/settings/crypt-setting.txt"
npm run lab -- snap
```

The snapshot should report 1 file.

**Step 7.** Make two changes: add a new file and change the existing one.

PowerShell:

```powershell
Set-Content -Path "$env:KIRO_HOME\steering\crypt-decoy.md" -Value "CRYPT-DECOY house rule"
Set-Content -Path "$env:KIRO_HOME\settings\crypt-setting.txt" -Value "changed"
```

macOS, Linux or Git Bash:

```bash
echo "CRYPT-DECOY house rule" > "$KIRO_HOME/steering/crypt-decoy.md"
echo changed > "$KIRO_HOME/settings/crypt-setting.txt"
```

**Step 8.** Read the diff and keep it as evidence.

PowerShell:

```powershell
npm run lab -- diff | Set-Content .lab\workspace\evidence\diff-before.txt
Get-Content .lab\workspace\evidence\diff-before.txt
```

macOS, Linux or Git Bash:

```bash
npm run lab -- diff > .lab/workspace/evidence/diff-before.txt
cat .lab/workspace/evidence/diff-before.txt
```

You should see one added path and one changed path.

**Step 9.** Run `lab restore` with no flags and read what it lists. Which path would it delete, and which is blocked? Then delete the added one: `lab restore --apply --only steering/crypt-decoy.md`. Optional: run `lab restore --apply` with no `--only`, and then try `--only settings/crypt-setting.txt`, to see how it refuses. Neither deletes anything.

**Step 10.** Undo the change by hand. Use the **same command** that created the file in Step 6, so the bytes match. For PowerShell that is `Set-Content -Path "$env:KIRO_HOME\settings\crypt-setting.txt" -Value "keep"`. For a POSIX shell it is `echo keep > "$KIRO_HOME/settings/crypt-setting.txt"`. Then save a second diff.

PowerShell:

```powershell
npm run lab -- diff | Set-Content .lab\workspace\evidence\diff-after.txt
Get-Content .lab\workspace\evidence\diff-after.txt
```

macOS, Linux or Git Bash:

```bash
npm run lab -- diff > .lab/workspace/evidence/diff-after.txt
cat .lab/workspace/evidence/diff-after.txt
```

All three counts should now be 0.

**Step 11.** Open `evidence/what-i-saw.md` in the lab workspace folder and replace every `TODO` with your answer.

**Step 12.** Run `lab check`. Fix anything that fails, one thing at a time, then run it again.

**Part C (optional): try the Allow choices in a sandboxed Kiro.** This is an experiment. It may not work, and that is a useful result. Skip it if you want. If you skip it, write `no` after `Part C done` in `evidence/sandbox-observed.md` and go on to Clean up.

**Step 13.** Take a safety net first. Open a **second** terminal window in the same folder (the one with `pack.json`). It has no `KIRO_HOME`. Run `lab doctor` there and check that it says `(default)`. Run `lab snap` there and write down the snapshot id it prints. Then, in your first terminal, run `lab snap` again so that the latest snapshot belongs to the sandbox.

**Step 14.** In the first terminal, run `lab sandbox` again. It prints two commands, one for PowerShell and one for POSIX shells. Each sets `KIRO_HOME` and starts Kiro with the two IDE folder options and the lab workspace folder. Run the one for your shell. If Kiro opens your normal window and profile instead, close it and stop here. It means the options were not passed along.

**Step 15.** In the sandboxed Kiro, expect to sign in again. Trust the lab folder if asked (the prompt's exact wording is not documented, so see the note above) (agents-perms-9). Press `Ctrl+L`, and write down the permission mode you see. Then ask Kiro: `Run node --version and show me the output.` When the prompt appears, read its choices, then click **Allow**. Ask the same thing again. Does it prompt you again? Write it down.

**Step 16.** Ask it a third time. If the prompt has no **Always allow** button, write `no button` on both Always allow lines of `evidence/sandbox-observed.md` and skip Steps 16 and 18. Otherwise choose **Always allow**, then "this session". Ask a fourth time. Does it prompt you? Write it down. Neither choice is saved to disk.

**Step 17.** Before you go further, check your real Kiro folder. In the second terminal, run `lab diff --snapshot <id>` with the id from Step 13. If it shows anything, your real folder was touched. Stop, close the sandboxed Kiro, and undo each added path with `lab restore --apply --only <path>` run in the second terminal. A changed file, such as a permissions file, must be fixed by hand. Do not continue to Step 18.

**Step 18.** Only if Step 17 showed nothing: ask `Run node -p 1+1 and show me the output.` and choose **Always allow**, then "this workspace". Before you close the sandboxed Kiro, open the Command Palette (`Ctrl+Shift+P`) and run "Kiro: Sign Out". Deleting the sandbox removes only the local sign-in token, and the session on your account stays until you sign out. Then close the sandboxed Kiro completely. In the first terminal, run `lab diff`. New paths such as a permissions file or a `workspace-roots` entry would show where Kiro saved the rule. Run `lab diff --snapshot <id>` in the second terminal once more, to confirm the real folder is still unchanged.

**Step 19.** Fill in `evidence/sandbox-observed.md`.

> **Stuck?** In the chat of a normal lab window, switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers. If a Lab command says the snapshot belongs to a different Kiro home, you ran it in the wrong terminal. Run `lab snap` in that terminal and try again.

## Check yourself

Now see how you did. Run `lab check` in the **first** terminal, where `KIRO_HOME` is the sandbox. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files and from the Kiro home that `KIRO_HOME` names. Checks marked "evidence you supply" only prove that your files say what the check looks for. The Lab cannot see which buttons you clicked, and it cannot tell output you pasted from output you typed. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. A diff shows a changed permissions file in your real Kiro folder after a lesson. Can `lab restore` fix it?</summary>

No. The Lab keeps hashes, not copies, so it cannot bring back the old content. The dry run lists the path as blocked. You open the file and remove the rule you added by hand, then run the diff again to confirm. Taking a snapshot before the lesson is what lets you see the problem at all.
</details>

<details>
<summary>2. Why does the Lab refuse to start this lesson unless KIRO_HOME is inside the sandbox?</summary>

Because the exercise creates and deletes files in a Kiro home folder. If that folder were your real one, a typo could damage your own settings. The sandbox gate makes the safe folder the only possible target, and `lab doctor` lets you see which folder the Lab is using.
</details>

<details>
<summary>3. After `lab clean` and a sandbox teardown, name two things that can still exist on your machine.</summary>

Your chat history in Kiro's storage, and your sign-in. A trust record or permission rule in your real Kiro folder could also remain, if Kiro ignored the sandbox. Only you can remove chat history and sign in. A real-folder record is found with `lab diff` against a snapshot, and removed with `lab restore` if it was added.
</details>

## Clean up

Do these in order, in the first terminal.

1. If the sandboxed Kiro is still open, run "Kiro: Sign Out" from the Command Palette (`Ctrl+Shift+P`), then close the window. Skip the sign-out if you skipped Part C.
2. Run `lab clean`. This deletes the lab workspace folder, including your evidence files. Your progress mark stays.
3. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers in the sandbox Kiro home.
4. Run `lab sandbox --teardown`. This deletes the sandbox folders and everything Kiro or you put in them. Only you can run this step: the Lab never removes the sandbox on its own.
5. Remove the variable from the terminal. PowerShell: `Remove-Item Env:KIRO_HOME`. POSIX shell: `unset KIRO_HOME`. Or close the terminal window.
6. If you did Part C, run `lab diff --snapshot <id>` in the second terminal one last time. It should show nothing. If it shows an added path, run `lab restore --apply --only <path>` there. If it shows a changed file, undo that by hand.
7. Snapshots stay in `.lab/snapshots`. They hold hashes only. Delete the folder `.lab` inside this app folder if you want them gone.
8. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This lesson is scope **G**, run only against a sandbox. Its files are inside `.lab/`: the workspace, the snapshots and the sandbox folders. In Steps 1 to 12 the only Kiro home that changes is the empty one inside `.lab/sandbox/`, and you change it by hand. Part C starts a Kiro that is meant to write into the sandbox too. Whether it really does is not confirmed, and the second terminal's diff is how you find out.

| What | Where | Undo |
|---|---|---|
| Files you create by hand in the sandbox Kiro home | `.lab/sandbox/kiro-home/` | `lab restore --apply --only <path>` for added files, by hand for changed ones, or `lab sandbox --teardown` |
| Anything the sandboxed Kiro writes in Part C (sign-in, trust record, permission rules) | `.lab/sandbox/`, if Kiro honours the folder options | `lab sandbox --teardown`, which only you can run |
| Sign-in session (scope A) | Your account | You sign out with "Kiro: Sign Out" |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your real Kiro home folder is the `.kiro` folder inside your user folder, unless you set `KIRO_HOME` to another absolute folder outside the sandbox. This lesson does not write to it. The only way it could change is if Kiro ignored the sandbox, and the real-folder diff in Part C is there to catch that.

**Know which clicks are permanent.** Outside a sandbox these write to your real Kiro home and outlive any project:

- **Always allow**, then "all workspaces": `settings/permissions.yaml`.
- **Always allow**, then "this workspace": `workspace-roots/<hash>/permissions.yaml`, outside the project.
- A steering, hooks or agents file placed in the global folders.
- Trusting a folder: a record in `workspace-roots/`.
- **Allow** and "this session" are the choices that are not saved.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- [DOCS] `21-config-scopes-and-precedence.md`, section 2 and the master table in section 3: https://kiro.dev/docs/configuration.md
- [DOCS] `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- [DOCS] `03-chat-modes-permissions-checkpoints.md`, section 4.2: https://kiro.dev/docs/permissions.md
- [DOCS] `02-install-auth-first-run.md`, the "Kiro: Sign Out" command: https://kiro.dev/docs/getting-started/authentication.md
- [VERIFIED-bundle] The IDE's agent code reads `KIRO_HOME` and ignores unusable values, read from the shipped code of IDE 1.5.49.
- [VERIFIED-run] One trial on IDE 1.5.49 (2026-11-30): a prompt for a read-only shell command showed Allow, Deny and Always deny, with no Always allow button.

Written against Kiro IDE 1.5.49. Everything about snapshots, diff, restore and the sandbox folders describes the Lab's own behaviour, which is documented in `skeleton/docs/PERSISTENCE.md` in this repository. Whether the IDE keeps every global file inside the sandbox has not been tested. The buttons and menus have not been checked in a running window, so wording on screen may differ a little from the text.

Not in the knowledge base: the Open Preview button, `Ctrl+Shift+V`, and the File, Open File menu item. They come from Kiro IDE's VS Code editor base. Confirm them in your own Kiro window.
