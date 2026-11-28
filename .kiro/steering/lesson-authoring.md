---
inclusion: fileMatch
fileMatchPattern: ["apps/**/lessons/**", "apps/**/cases/**"]
---
# Writing a lesson or a case
This file loads when a lesson or case file is in context. If it does not load, type `#lesson-authoring` in chat. Whether fileMatch loads on every such read is not confirmed.
## Section order (lint enforces it)
Lessons use exactly the sections listed in `unitTypes.lesson` of the app's `pack.json`, in that order: Why this matters, The idea, Worked example, Your turn, Check yourself, Clean up, Where this touches your Kiro settings, Sources. Teach before test: never put a check before the concept it tests.
## Rules
- Every fact about Kiro carries a source in the Sources section. Use the labels `[DOCS]`, `[VERIFIED]`, `[VERIFIED-bundle]` or `[VERIFIED-run]`.
- Never state a `[UNCERTAIN]` item from `.kiro/reference/kiro-knowledge/facts-to-recheck.md` as fact. Say it is not settled and show the learner how to test it.
- No text that says who or what wrote the lesson. Lint rejects such phrases.
- Do not paste long passages from the knowledge base. Explain in your own words, short sentences.
- English only. Plain words. Address the learner as "you".
- Any step that touches settings has a Clean up step and works in the sandbox home.
- Run `npm run lab -- lint` from the app folder before you finish.