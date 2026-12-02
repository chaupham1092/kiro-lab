# Leave no trace: undo, diff and the practice Kiro home

About 40 minutes, or about 30 without the optional real-Kiro step. You do the exercise in this page, in a practice window that has a writable practice copy of a Kiro home. You need nothing installed. An optional last step repeats part of it in real Kiro.

## Why this matters

Every lesson so far said "nothing permanent". This lesson shows you how to prove it, and what to do when something did stay behind.

You will learn four things: what deleting a project removes and what it leaves, how to read a footprint diff, what can and cannot be undone, and how a practice copy of a Kiro home keeps experiments away from your real one. You will practise all of it on a throwaway copy, so a mistake costs nothing.

## The idea

**Four places a trace can hide.** You met these in lesson 00. Here is how each one is removed.

| Place | Example | Removed by |
|---|---|---|
| The project folder | the folder you opened, with your lesson files | deleting the folder |
| Your Kiro home folder | steering, hooks, agents, permission rules, trust records | you, by reading a diff and undoing each change |
| Your account | sign-in, plan, credits, cloud sessions | you, inside Kiro and your account pages |
| The app and its storage | the installed program, its logs, your chat history | you, inside Kiro or with your operating system |

**What a footprint diff is.** A footprint compares a folder with a snapshot taken earlier. It lists the paths **added**, **changed** and **removed**. Paths are written relative to the Kiro home folder, with forward slashes, for example `steering/crypt-decoy.md`. In the practice window the Footprint view does this for the practice home: press Take snapshot, make changes, and the diff updates. It compares file contents, so rewriting a file with an extra blank line still shows it as changed.

| Footprint button | What it does |
|---|---|
| Take snapshot | Remembers the practice home as it is now. Without a snapshot the diff compares with how the exercise started. |
| Restore, dry run | Lists what could be undone and marks each path "would delete" or "blocked". |
| Delete (one path) | Deletes that one path, and only if the diff shows it was added. |

**Why restore only deletes.** A snapshot that keeps only fingerprints can tell you a file was added, so it can delete it. It cannot bring back a file that was changed or removed, because it has no copy of the old content. The practice works the same way on purpose, so you practise undoing a change by hand. For a changed file the dry run says "blocked" and you rewrite the file yourself. Even then the comparison is exact: the same text with different line endings is still a change.

**What only you or Kiro can remove.** Chat history stays in Kiro's own storage until you delete it in Kiro. Memories, if you ever turn that feature on, are managed inside Kiro. Your sign-in belongs to your account. A power you install is written to a global folder. The installed Kiro app is removed like any other app. A page like this one cannot reach any of these.

**Which clicks leave a rule behind.** The documentation says a command prompt offers Allow, Always allow, Deny and Always deny. Lesson 01 showed that your prompt may have fewer: in one trial on IDE 1.5.49 a prompt had no Always allow button. "Allow" runs once and saves nothing. "Always allow" asks for a reach: all workspaces, this workspace, or this session. All workspaces is saved in `settings/permissions.yaml` in your Kiro home. This workspace is saved in `workspace-roots/<hash>/permissions.yaml`, also in your Kiro home, not in the project. This session is not saved. The practice chat lets you compare them.

**A sandbox in your browser.** Real Kiro reads the environment variable `KIRO_HOME` to find its global folder, and you may meet that in later study. The home you see in this practice window is a sandbox in a simpler sense: a copy that lives only in your browser page. It can never touch your real Kiro home.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - Which permission mode a fresh Kiro IDE starts in is not settled. The practice chat has a mode menu that starts on "Choose a mode". (X13)
> - The exact wording of Kiro's trust prompt is not documented, so no step here depends on it. (agents-perms-9)
> - Nobody has confirmed that the IDE keeps **all** its global files inside a folder named by `KIRO_HOME`: where the sign-in is stored, whether trust records and memories move, whether the IDE still writes something into your real Kiro home. So this course never starts real Kiro in a sandbox, and the real Kiro step below does not either.

## Worked example

This is a whole round trip on the practice Kiro home, with the buttons you will press and what you should see. Your wording on screen may differ a little.

```text
Take snapshot
  snapshot taken
(you add steering/crypt-decoy.md and change settings/crypt-setting.txt)
Footprint diff
  added: 1
    steering/crypt-decoy.md
  changed: 1
    settings/crypt-setting.txt
  removed: 0
Restore, dry run
  would delete: steering/crypt-decoy.md (added since the snapshot)
  blocked: settings/crypt-setting.txt (changed; no backup is kept, so undo it by hand)
Delete steering/crypt-decoy.md
  deleted: steering/crypt-decoy.md
(you rewrite settings/crypt-setting.txt with its first content, exactly keep)
Footprint diff
  added: 0
  changed: 0
  removed: 0
```

Read it in three parts. The added file was deleted with one button. The changed file was blocked, so you fixed it yourself. The last diff is empty, which is the proof that the folder is back to how it was.

## Your turn

The window below is a practice simulator, not Kiro. Its Files view shows the project and a **writable** practice copy of a Kiro home folder. Its Footprint view takes a snapshot, shows the diff, lists the restore dry run and saves the diff as evidence. Its chat can ask to run two commands, and the prompt works as described above: Always allow with all workspaces or this workspace writes a rule file into the practice home, and this session saves nothing. Nothing here touches your real Kiro folder. Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself

The checklist below is the same one the window shows. Required items must pass; advice items are optional.

{{checks}}

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. A diff shows a changed permissions file in your real Kiro folder after a session. Can the restore step fix it?</summary>
No. A snapshot that keeps only fingerprints cannot bring back the old content, so the dry run lists the path as blocked. You open the file, remove the rule you added by hand, and compare again. Taking a snapshot before the session is what lets you see the problem at all.
</details>

<details>
<summary>2. Why is the home folder in this lesson a practice copy and not a real folder you can edit?</summary>
Because the exercise creates, changes and deletes files in a Kiro home folder. If that folder were your real one, a typo could damage your own settings. A copy that lives only in the page makes the safe folder the only possible target.
</details>

<details>
<summary>3. After you delete a project and close this page, name two things that can still exist on your machine.</summary>
Your chat history in Kiro's storage, and your sign-in. A trust record or a saved permission rule in your real Kiro folder could also remain, if you chose an Always button or trusted the folder. Only you can remove chat history and sign-in. A rule or trust record is removed by opening its file in your Kiro home and deleting that entry by hand.
</details>

### Try it in real Kiro (optional)

You cannot try the Always choices safely in real Kiro, because they are saved in your real Kiro home. What you can do is keep it clean.

- [ ] When a command prompt appears in real Kiro, choose the one-time **Allow**. Do not choose an Always button unless you want a saved rule.
- [ ] If you ever chose an Always button by mistake, look for the rule in the two places this lesson names: `settings/permissions.yaml` for all workspaces, and `workspace-roots/<hash>/permissions.yaml` for this workspace, both in your Kiro home. Keep a copy of the file, then remove the one rule you added.
- [ ] Delete any chat conversation you do not want to keep, from Kiro's chat history.
- [ ] To sign out of Kiro, open the Command Palette (`Ctrl+Shift+P`) and run "Kiro: Sign Out".

## Clean up

1. In this page: nothing to remove. Press Reset in the practice window to clear what the page saved in your browser for this lesson, including the practice home. Closing the tab keeps that saved state until you press Reset or clear your browser's site data.
2. Kiro keeps your chat history in its own storage. Only you can remove it: delete the conversation from Kiro's chat history.
3. Your sign-in belongs to your account. Sign out with "Kiro: Sign Out" in the Command Palette if you want it gone.

## Where this touches your Kiro settings

The practice window is scope **P**: everything it changes is a copy that lives in your browser page, including the practice Kiro home. Your real Kiro home folder is never read or written.

| What | Where | Undo |
|---|---|---|
| Files you create in the practice home | the practice copy in this page | the Footprint view, or Reset |
| Sign-in session (scope A) | Your account | You sign out with "Kiro: Sign Out" |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your real Kiro home folder is the `.kiro` folder inside your user folder, unless you set `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** In real Kiro these write to your real Kiro home and outlive any project:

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

Written against Kiro IDE 1.5.49. Everything about the Footprint view describes this practice window's own behaviour. Whether the IDE keeps every global file inside a folder named by `KIRO_HOME` has not been tested. The real Kiro buttons and menus may differ a little from the text.
