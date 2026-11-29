# Say hello (example unit)
About 5 minutes. This unit is a template. Replace the text, the checks and the files with your own.
## Why this matters
A unit teaches one idea and proves it with a check the learner can run. This example is deliberately tiny so you can see every part of a unit once.
## The idea
A unit has four parts: `lesson.md` (this text), `lesson.json` (scope, checks, ledger), `starter/` (what the learner begins with) and `solution/` (the finished result that the tests use). Teaching comes before testing, so the checklist sits in the section after the learner has done the work.
## Worked example
Here is the finished file for this unit:
```markdown
notes/hello.md
Hello, Pip
```
(The first line of the block is only the file name.)
## Your turn
To read this lesson as formatted text, open `LESSON.md` and click the Open Preview button at the top right of the editor, or press `Ctrl+Shift+V`. Then create `notes/hello.md` in this folder and put the words `Hello, Pip` in it. Then run `lab check`.
{{checks}}
## Check yourself
<details>
<summary>Why does the checklist come after the exercise?</summary>
So the learner has been taught and has tried before being tested.
</details>
<details>
<summary>Which file holds the checks?</summary>
`lesson.json`, in the `checks` list.
</details>
## Clean up
Run `lab clean`. It deletes the lab workspace and nothing else. Then run `lab check --clean` to confirm.
## Where this touches your Kiro settings
Nowhere. This unit has scope P: it writes only inside the lab workspace, so no Kiro setting changes.
## Sources
- `06-steering.md` in the knowledge base (where project files live).
