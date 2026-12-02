# The web practice window format (`sim.json`)

A unit that has a `sim.json` gets a practice window on its page. A unit without one is read-only on the site. The browser validator is `skeleton/web/pack.mjs`; the engine is browser-safe and has no Node imports.

## Top-level fields

| Field | Required | Meaning |
|---|---|---|
| `format` | yes | Must be `1` |
| `panels` | yes | Non-empty list from `explorer`, `steering`, `hooks`, `specs`, `footprint` |
| `files` | yes | Object of project path to text. Paths are relative, no `..` |
| `home` | no | Object of fake-Kiro-home path to text. The page shows it read-only unless `homeWritable` is `true` |
| `homeWritable` | no | `true` only for the lesson that teaches a writable practice home |
| `open` | yes | Files to open in editor tabs. Each must exist in `files` |
| `tasks` | yes | Non-empty list of `{ id, text }` shown under the window |
| `checks` | yes | Non-empty list of checks, same types as the CLI (`file-exists`, `file-absent`, `file-matches`, `front-matter`, `json-valid`, `json-equals`, `hook-schema`, `tasks-format`, `home-unchanged`) plus `say` and `hint` on every check |
| `footprint.saveTo` | no | Evidence paths for the Footprint view's save buttons |
| `chat` | no | The prepared chat (below) |
| `voice` | no | Pip's `start` and `pass` lines. `pack.json` voice is merged in by the site builder |

## `chat`

| Field | Meaning |
|---|---|
| `fallback` | Reply when no rule matches |
| `markers` | Regular expression used to pull marker words out of included steering files |
| `startMarkers` | Markers that go above the answer instead of below it |
| `rules` | List of `{ match, say, edit?, run?, draft?, noMarkers? }`. First match wins |
| `rules[].edit` | `{ path, content, needsExisting?, missing? }`. If the file is missing and `needsExisting` is true, the reply becomes `missing` and no edit is offered |
| `rules[].run` | `{ command, output }` shown as a command approval prompt |
| `rules[].draft` | `{ label, files }` adds a button that creates files |
| `modes` | Shows the permission mode menu used by lesson 01 |
| `commandEffects` | Map of command text to `{ append: { path, text } }`; `{{file}}` in the text is replaced by the file the event happened on. Nothing is executed |
| `saveTo` | List of `{ path, whenReferenced? }`; decides which evidence file the "Save reply" button writes |

## Rules a sim must satisfy

- The starting state must not already pass every required check.
- Every check needs a hint, and every `path` check needs a path.
- Every referenced panel must be listed in `panels`.
- The page's task text must be doable through the engine: use `skeleton/test/web-playthrough.test.mjs` to add a playthrough for a new unit.
- The chat may not claim to be a real AI, and the page banner says the replies are prepared.
- Nothing in the sim may write outside the virtual tree, and the fake home is read-only unless `homeWritable` is `true`.

## Building and testing

```powershell
npm test
npm run build-site
```

`npm test` validates every `sim.json`, runs the start and end states, and runs the playthrough audit. `npm run build-site` writes `docs/`, including a copy of `sim.json` and `skeleton/web/`.
