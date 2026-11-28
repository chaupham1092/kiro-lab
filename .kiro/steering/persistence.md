---
inclusion: always
---
# Persistence rules: nothing permanent
The goal of Kiro Lab is that a learner can try every Kiro feature and leave nothing behind.
- Lesson work happens in `<pack>/.lab/workspace`. That folder is disposable and listed in `.gitignore`.
- The real Kiro home folder (`~/.kiro`, on Windows `%USERPROFILE%\.kiro`) is never written. Reads of it are limited to `lab peek`.
- Anything that needs global scope is taught in a sandbox home: set `KIRO_HOME` to `<pack>/.lab/sandbox/kiro-home`.
- A lesson that must change a setting says so in its Clean up section and `lab clean` undoes it.
- `lab snap` and `lab diff` prove the real Kiro home did not change. `lab restore` only restores with `--apply`.
- Do not edit `~/.kiro/hooks`, `~/.kiro/steering`, `~/.kiro/settings` or `~/.kiro/agents` from this repo, by hand or by tool.
- The `guard-global-kiro` hook blocks tool inputs that name the real Kiro home. It is a safety net. Do not rely on it alone.
- Experiments go in `%TEMP%\kiro-lab-build-<topic>` and are deleted when done.