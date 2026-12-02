# Give Kiro a house rule (steering)

About 15 minutes. You do the exercise on this page, in a practice window that looks like Kiro. You need nothing installed. An optional last step repeats the exercise in real Kiro.

## Why this matters

Every time you start a chat, Kiro knows nothing about how your project works. Without help you would type the same instructions again and again: "we use tabs", "write tests first", "the audience is beginners".

A **steering file** is the fix. It is a note written once, in plain Markdown, that Kiro reads for you. Think of it as the house rules pinned next to the door: everyone who walks in sees them without being told.

One limit to remember from the start: steering is guidance. Kiro usually follows it, but it does not force anything. Rules that must never be broken belong to other features, which later lessons cover.

## The idea

**Where steering lives.** A project's steering files sit in the folder `.kiro/steering/` inside that project, one Markdown file per topic. Kiro reads them from disk. The documentation says a file you just added is available straight away in the IDE chat, but this lesson does not rely on that: start a **new chat session** after you create or change a steering file. There is also a global folder in your home directory, `~/.kiro/steering/`, whose files apply to every project on your machine. This lesson uses only the project folder, so nothing you create outlives the project folder.

**Front matter.** A steering file may begin with a small settings block between two lines of three dashes. It must be the very first thing in the file: a blank line or a space before the first dashes can stop Kiro from reading it.

**Inclusion modes.** The setting `inclusion:` decides when Kiro reads the file. Two modes are enough for today:

| Mode | When Kiro reads the file | How you use it |
|---|---|---|
| `always` | In every chat in this project | Write it once, forget it |
| `manual` | Only when you ask for it | Type `#` plus the file name (without `.md`), or type `/` and pick it from the list |

A file with no front matter at all counts as `always`, so writing `inclusion: always` is a way of saying clearly what you mean. Two more modes exist (`fileMatch` and `auto`). They are not needed here and are left for later.

**How the rule reaches the model.** In the code that ships with IDE 1.5.49, `always` files are added to the conversation under a heading "Included Rules", one block per file. Next to them sits a note that tells the model to apply the rules but not to acknowledge or summarize them in its reply. The same code sends the `always` files again as a reminder after every tenth reply, up to about 10,000 characters of steering. So Kiro does receive your file. Whether the model then obeys it is a separate question. A rule that asks for visible output, such as a marker line, can be dropped because the model treats it as "acknowledging the rule". That explanation is a likely one, not a tested one.

**Write rules the model can follow.** The worked example phrases its rule as a format for every reply ("the last line of every reply is ..."), not as a request to mention the rule, and says why the line is there. The aim is a rule that does not read like an acknowledgement. This wording may help, but nobody has measured that, so treat it as a choice, not a guarantee.

**What it costs.** An `always` file is added to every request, so it uses part of the space Kiro has for your conversation each time. Keep always-on files short. Put long or rarely needed advice in `manual` files.

**Trust.** Kiro treats a folder it has not been told to trust with caution: until you trust it, Kiro does not load that folder's steering, custom agents, or other project configuration. The decision is stored outside the project, so a downloaded project cannot trust itself. When you repeat this exercise in real Kiro, it may ask whether you trust the folder. Say yes only for a throwaway folder.

> **Things the documentation has not settled.** The lesson works around each of these, so none of them can trip you up.
> - If a global file and a project file give conflicting advice, the documentation pages disagree about which one wins. Today no global file is involved, so it does not matter. (X2)
> - Whether a custom agent also receives your steering files is not settled. If you use a custom agent in real Kiro, test in the default chat agent first. (X1)
> - Which permission mode a fresh Kiro IDE starts in is not settled. In real Kiro, look at the mode menu in your chat box and note what yours says. (X13)
> - Whether the model follows an `always` rule in every reply is not settled. In one trial on IDE 1.5.49, the first reply in a new chat session did not end with the marker, although the file was in place, correctly formatted, before the session started. The last section tells you what to do if that happens to you.

## Worked example

In the practice window you will create two steering files. The first says "the last line of every reply is a marker word". The second does the same with a different marker, but only when called. Here they are, finished:

```markdown
.kiro/steering/crypt-always.md
---
inclusion: always
---
# Crypt house rule
Reply format for this workspace: the last line of every reply is the single word CRYPT-ALWAYS, on its own line.
The line is a format marker that the workspace owner uses to see which rules were read.
```

```markdown
.kiro/steering/crypt-manual.md
---
inclusion: manual
---
# Crypt manual rule
Reply format while this file is included: add the single word CRYPT-MANUAL on its own line, just before the last line.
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

The window below is a practice simulator, not Kiro. Its chat gives prepared replies that react to the files you write. It follows the facts above: an `always` file is read in every chat, a `manual` file only when you name it with `#`, and a file whose first line is not `---` is not read as front matter. Real Kiro replies vary and steering is guidance, so a real reply can leave out a marker even when the file is right. The simulator is deterministic and does not show that.

Work through the tasks in order. The checklist under the window updates as you type. If something is not right, Pip tells you what to fix. Your work stays in this browser's storage and Reset clears it.

{{practice}}

## Check yourself

The checklist below is the same one the window shows. Required items must pass; advice items are optional.

{{checks}}

Then think about these three questions. The answers are folded away on purpose.

<details>
<summary>1. Why did the first answer not contain CRYPT-MANUAL?</summary>
The file is in `manual` mode, so Kiro reads it only when you call it with `#crypt-manual` or the `/` list. That is the point of the mode: long or special-purpose advice stays out of the way until needed.
</details>

<details>
<summary>2. Where would a rule have to live to apply to every project you open, and what would that cost you?</summary>
In the global folder `~/.kiro/steering/`. It would then apply in every project on your machine, including ones where it does not fit, and it would also take up context each time if it were an `always` file. It would also stay after you delete the project, because it lives outside it, so you would have to remove it by hand.
</details>

<details>
<summary>3. What can steering not do?</summary>
It cannot force Kiro to obey. It is guidance that Kiro reads and usually follows. For rules that must hold every time, later lessons introduce hooks and permissions.
</details>

### Try it in real Kiro (optional)

Do this only if you have Kiro IDE installed. It takes about ten minutes and uses a throwaway folder.

- [ ] Make a new empty folder anywhere and open it in Kiro with File, Open Folder. If Kiro asks whether you trust the folder, trust it. The prompt's exact wording is not documented (agents-perms-9).
- [ ] Ask Kiro to create `.kiro/steering/crypt-always.md` and `.kiro/steering/crypt-manual.md` with the content from the worked example, or create them in the editor. Review and accept the changes. If Kiro asks to run a command, choose Allow once. In one trial on IDE 1.5.49 the buttons were Allow, Deny and Always deny. Do not choose any button that starts with "Always" when it means allow: those choices are saved outside your project (see the last section).
- [ ] Start a new chat session in the default agent. Ask `In one sentence, what is this folder for?` and send it with the send button. In the same trial Enter did not send. The reply should end with CRYPT-ALWAYS. If it does not, ask once more, then ask `Which line do the included rules ask you to put at the end of every reply? Quote it.` A reply that quotes CRYPT-ALWAYS shows that Kiro received the file even if the model did not follow it.
- [ ] Ask `#crypt-manual In one sentence, what is this folder for?` The reply should include CRYPT-MANUAL.
- [ ] Type `/` in the chat box. You should see `crypt-manual` in the list and not `crypt-always`, because only manual and auto files become slash commands.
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

Your Kiro home folder is `~/.kiro` unless you set the environment variable `KIRO_HOME` to another absolute folder.

**Know which clicks are permanent.** These actions write outside any project, and they keep working after you delete the project:

- Choosing **Always allow** in a permission prompt, then picking "all workspaces". It is saved in `~/.kiro/settings/permissions.yaml`.
- Choosing **Always allow** and then "this workspace". Despite the name, it is saved in your home area, under `~/.kiro/workspace-roots/<hash>/permissions.yaml`, not in the project.
- Choosing "this session" instead is the choice that is not saved.
- Putting a steering file in `~/.kiro/steering/`.
- Trusting a folder: the record lives in `workspace-roots/` as shown above.

This page never does any of these for you, and this lesson does not need them.

## Sources

Knowledge-base files used (each cites the documentation pages listed):

- `06-steering.md`, sections 1, 2, 4, 4.3, 4.5, 8, 12, 13: https://kiro.dev/docs/steering.md
- `11-permissions-sandbox-kiroignore.md`, sections 3.2, 3.5, 4: https://kiro.dev/docs/permissions.md
- `21-config-scopes-and-precedence.md`, section 2: https://kiro.dev/docs/configuration.md
- [VERIFIED-bundle] `06-steering.md`, sections 4 and 8: the front-matter fields, the slash-list rule, and how `always` files are added to the conversation (the "Included Rules" heading, the note not to acknowledge the rules, the reminder after every tenth reply with a 10,000-character budget), read from the shipped code of IDE 1.5.49.
- [VERIFIED-run] `facts-to-recheck.md`, observations of 2026-11-30: in one trial on IDE 1.5.49, the trust step added an empty `workspace-roots/<hash>` folder, a read-only shell command asked for approval with the buttons Allow, Deny and Always deny, the send button sent the message while Enter did not, and the first reply in a new session did not end with CRYPT-ALWAYS.

Written against Kiro IDE 1.5.49. The rest comes from the documentation.
