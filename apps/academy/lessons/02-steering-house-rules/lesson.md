# Give Kiro a house rule (steering)

About 25 minutes. You need Kiro IDE installed and signed in, and Node.js 18 or newer for the `lab` commands. In this text, `lab <command>` means `npm run lab -- <command>`, run from the folder that holds `pack.json`. In Windows PowerShell 5.1, npm drops flags such as `--clean` unless the double dash is quoted: write `npm run lab '--' check --clean`.

## Why this matters

Every time you start a chat, Kiro knows nothing about how your project works. Without help you would type the same instructions again and again: "we use tabs", "write tests first", "the audience is beginners".

A **steering file** is the fix. It is a note written once, in plain Markdown, that Kiro reads for you. Think of it as the house rules pinned next to the door: everyone who walks in sees them without being told.

One limit to remember from the start: steering is guidance. Kiro usually follows it, but it does not force anything. Rules that must never be broken belong to other features, which later lessons cover.

## The idea

**Where steering lives.** A project's steering files sit in the folder `.kiro/steering/` inside that project, one Markdown file per topic. Kiro reads them from disk, and a file you just added is available straight away in the IDE chat. There is also a global folder in your home directory, `~/.kiro/steering/`, whose files apply to every project on your machine. This lesson uses only the project folder, so everything you create disappears when the lab folder does.

**Front matter.** A steering file may begin with a small settings block between two lines of three dashes. It must be the very first thing in the file: a blank line or a space before the first dashes can stop Kiro from reading it.

**Inclusion modes.** The setting `inclusion:` decides when Kiro reads the file. Two modes are enough for today:

| Mode | When Kiro reads the file | How you use it |
|---|---|---|
| `always` | In every chat in this project | Write it once, forget it |
| `manual` | Only when you ask for it | Type `#` plus the file name (without `.md`), or type `/` and pick it from the list |

A file with no front matter at all counts as `always`, so writing `inclusion: always` is a way of saying clearly what you mean. Two more modes exist (`fileMatch` and `auto`). They are not needed here and are left for later.

**What it costs.** An `always` file is added to every request, so it uses part of the space Kiro has for your conversation each time. Keep always-on files short. Put long or rarely needed advice in `manual` files.

**Trust.** Kiro treats a folder it has not been told to trust with caution: until you trust it, Kiro does not load that folder's steering, custom agents, or other project configuration. The decision is stored outside the project, so a downloaded project cannot trust itself. Later in this lesson Kiro will ask whether you trust the lab folder. Say yes: it is a throwaway folder.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - If a global file and a project file give conflicting advice, the documentation pages disagree about which one wins. Today no global file is involved, so it does not matter. (X2)
> - Whether a custom agent also receives your steering files is not settled. The lab folder ships a helper agent named `tutor`. Do the test below in the default chat agent, not in `tutor`. (X1)
> - Which permission mode a fresh Kiro IDE starts in is not settled. Look at the mode menu in your chat box and note what yours says. Either way you will be able to review the file changes Kiro makes. (X13)

## Worked example

You will create two steering files. The first says "always end your answer with a marker line". The second does the same with a different marker, but only when called. Here they are, finished:

```markdown
.kiro/steering/crypt-always.md
---
inclusion: always
---
# Crypt house rule
End every answer with the exact line: CRYPT-ALWAYS
```

```markdown
.kiro/steering/crypt-manual.md
---
inclusion: manual
---
# Crypt manual rule
When this file is included, also end the answer with the exact line: CRYPT-MANUAL
```

(The first line of each block above is only the file name. It is not part of the file.)

With both files in place, the same question gets two different answers. This is an illustration of what you will see, not exact output, because Kiro's wording varies:

```text
You:   In one sentence, what is this folder for?
Kiro:  It holds a short guestbook with notes from visitors to the crypt.
       CRYPT-ALWAYS

You:   #crypt-manual In one sentence, what is this folder for?
Kiro:  It holds a short guestbook with notes from visitors to the crypt.
       CRYPT-MANUAL
       CRYPT-ALWAYS
```

The marker words are made up on purpose. They are easy to spot, and nothing else in Kiro will ever produce them, so seeing one proves which file Kiro read.

## Your turn

You will do this in a real Kiro window. Take your time; each step is small.

**Step 0 (optional, recommended).** In a terminal, run `lab snap`. This records a fingerprint of your Kiro configuration folder (hashes only, no contents). Later, `lab diff` shows exactly what the lesson changed there.

**Step 1.** Run `lab start 02-steering-house-rules`. The Lab builds a throwaway workspace folder and prints its location.

**Step 2.** In Kiro IDE choose File, then Open Folder, and open **that workspace folder** (not the whole repository). If Kiro asks whether you trust the folder, trust it. The prompt's exact wording is not documented (agents-perms-9). Open `LESSON.md` there. For the formatted view, click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. These come from the VS Code editor base of Kiro IDE and are not listed in Kiro's own documentation. If neither works, press `Ctrl+Shift+P` and look for a command with "Markdown" and "Preview" in its name.

**Step 3.** Create the two files from the worked example. Pick one way:
- Ask Kiro: `Create two steering files in .kiro/steering: crypt-always.md and crypt-manual.md, with exactly the content I give you.` Then paste the two blocks from the worked example (without the file-name lines).
- Or create them yourself in the editor.

**Step 4.** Review the changes Kiro shows and accept them. If Kiro offers more than a one-time "Allow", choose the one-time "Allow". Choices that say "Always" are saved for good outside this project (see the last section).

**Step 5.** In the chat, with the default agent, ask: `In one sentence, what is this folder for?` Copy Kiro's whole reply into a new file `evidence/always-reply.txt`. The reply should end with CRYPT-ALWAYS. Replies vary; if the marker is missing, ask once more before changing anything.

**Step 6.** Ask: `#crypt-manual In one sentence, what is this folder for?` (or type `/` and pick `crypt-manual`, then add the question). Copy the reply into `evidence/manual-reply.txt`. It should include CRYPT-MANUAL.

**Step 7.** Type `/` in the chat box and look at the list. You should see `crypt-manual`, and not `crypt-always`, because only manual and auto files become slash commands. This is something to notice; the Lab does not check it.

**Step 8.** Run `lab peek steering`. This is a read-only look at your global steering folder: it lists file names and counts and never prints contents. Any file listed there applies to every project you open. Ignore them for today unless one mentions `CRYPT-`.

> **Stuck?** In the chat, switch to the `tutor` agent by clicking the agent name in the chat box. It gives hints, not answers. Remember: run the marker test itself in the default agent.

## Check yourself

Now see how you did. Run `lab check`. Here is what it looks at:

{{checks}}

Checks marked "the Lab can see this" are read straight from your files. Checks marked "evidence you supply" only prove that your pasted text contains the marker. The Lab cannot tell whether the text really came from Kiro. If one fails, read the hint, fix one thing, and run it again.

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why did the first answer not contain CRYPT-MANUAL?</summary>

The file is in `manual` mode, so Kiro reads it only when you call it with `#crypt-manual` or the `/` list. That is the point of the mode: long or special-purpose advice stays out of the way until needed.
</details>

<details>
<summary>2. Where would a rule have to live to apply to every project you open, and what would that cost you?</summary>

In the global folder `~/.kiro/steering/`. It would then apply in every project on your machine, including ones where it does not fit, and it would also take up context each time if it were an `always` file. It would also stay after `lab clean`, because it lives outside the lab folder, so you would have to remove it by hand.
</details>

<details>
<summary>3. What can steering not do?</summary>

It cannot force Kiro to obey. It is guidance that Kiro reads and usually follows. For rules that must hold every time, later lessons introduce hooks and permissions.
</details>

## Clean up

1. Run `lab clean`. This deletes the lab workspace folder and nothing else. Your progress mark stays.
2. Run `lab check --clean`. It confirms the workspace is gone and looks for leftovers.
3. If you took a snapshot in Step 0, run `lab diff`. A new path under `workspace-roots/` is Kiro's record that you trusted the lab folder. To remove it, run `lab restore` (a dry run that only lists), then `lab restore --apply --only <path>` for that one path.
4. Kiro keeps your chat history in its own storage. The Lab cannot remove it. Delete the conversation from Kiro's chat history yourself if you want it gone.

## Where this touches your Kiro settings

This lesson is scope **P**: it writes only inside the lab folder. Two things outside the folder can still change, both caused by Kiro, not by the Lab:

| What | Where | Undo |
|---|---|---|
| A trust record for the lab folder | `workspace-roots/<hash>/` inside your Kiro home folder | `lab diff`, then `lab restore --apply --only <path>` |
| Chat history | Kiro's own storage | Delete the conversation yourself |

Your Kiro home folder is `~/.kiro` unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:

- Choosing **Always allow** in a permission prompt, then picking "all workspaces". It is saved in `~/.kiro/settings/permissions.yaml`.
- Choosing **Always allow** and then "this workspace". Despite the name, it is saved in your home area, under `~/.kiro/workspace-roots/<hash>/permissions.yaml`, not in the project.
- Choosing "this session" instead is the choice that is not saved.
- Putting a steering file in `~/.kiro/steering/`.
- Trusting a folder: the record lives in `workspace-roots/` as shown above.

The Lab never clicks these for you and this lesson does not need them.

## Sources

Knowledge-base files used (each cites the documentation pages listed):
- `06-steering.md`, sections 1, 2, 4, 4.3, 4.5, 8, 12, 13: https://kiro.dev/docs/steering.md
- `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- `21-config-scopes-and-precedence.md`, section 2: https://kiro.dev/docs/configuration.md

Written against Kiro IDE 1.5.49. The front-matter and slash-list facts were read from that version's shipped code; the rest comes from the documentation.