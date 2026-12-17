# Validation by the compiler, explanations and quick fixes

User-facing behaviour: `docs/guide/validation.md` and `docs/guide/compiler-messages.md`.

## Validation (`client/src/validation.ts`)

- On open and on save of a Harbour file (and again on every open file when a validation setting
  changes), the extension spawns the compiler only to check the file: `harbour -s -q0 -m -n0 -w<level>
  <file>`, plus one include option per `harbour.extraIncludePaths` item and `harbour.extraOptions`,
  with the folder of the file as working directory. `-s` checks the syntax only: no `.c` or `.obj`
  is written.
- `validationPaths.ts`: `harbour.compilerExecutable` (a bare name is looked up on the `PATH`; a
  relative path starts at the workspace folder; `${workspaceFolder}` is expanded) and
  `harbour.extraIncludePaths` (the same rules). The folder of the file is always searched.
- Each message becomes a diagnostic on its line. `validationMatch.ts` finds the exact name in the
  statement (for the underline) and recognises warnings about names that exist only after the
  preprocessor (the `Self` of a block made by `ON INIT`, codeblock parameters of generated code):
  those cannot be fixed in the source and are dropped.
- `validationFilter.ts`: `harbour.validation.ignoreWarnings` hides warnings by code (`W0001`), not
  case-sensitive, one code or a comma list per item. Errors are never hidden.
- `validationDedup.ts`: when the language server already reports an unused variable (its own
  diagnostic), the compiler's W0003/W0032 for the same name and line is not repeated.
- `harbour.warningLevel` 0–3 (default 1); levels 2 and 3 add the unused-variable warnings.

## Explanation pages (`client/src/diagnosticDocs.ts`)

- One Markdown page per message code in `client/docs/diagnostics/<lang>/<code>.md` (`en`, `pt-br`);
  pages exist for W0001, W0002, W0003, W0004, W0032, W0033, F0029.
- The hover of a diagnostic shows the explanation below the compiler message, with the real names of
  the user's code put into the example (`withActualMessage`), and a **Language** line that switches
  between English and Portuguese on the spot. Language: `harbour.diagnostics.explanationLanguage`
  (`auto` follows VS Code).
- The code of the message is a link to the page (hover, Problems panel, View Problem).
- The pages are read from the extension folder at run time, so on Windows they may have CRLF:
  normalise line endings before matching text in them.

## Quick fixes (`client/src/codeActions.ts`, `quickFixEdits.ts`)

| Code | Fixes |
| :--- | :---- |
| W0001, W0002 | Declare `MEMVAR name` in the routine or for the whole file; write `M->name` |
| W0003 | Remove the variable from its `LOCAL` / `STATIC` declaration |
| W0032 | Remove the initial value (`LOCAL lFound := .F.` → `LOCAL lFound`) |
| F0029 | Open the setting `harbour.extraIncludePaths` |
| Every code with a page | **Explain**: open the page |

The edits are pure functions in `quickFixEdits.ts` (tested in `client/test/quickFixEdits.test.ts`).
