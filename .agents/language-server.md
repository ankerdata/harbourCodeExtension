# Language server (`server/src`)

User-facing behaviour is described in the site: `docs/guide/navigation.md`, `completion.md`,
`unused-code.md`, `formatting.md`. This file is about how it works inside.

## Reading the workspace

- `workspaceScan.ts` walks the workspace folders up to `harbour.workspaceDepth` levels of
  subfolders (**default 0: only the top folder**). It skips hidden folders (`.git`, `.vscode`),
  `node_modules` and entries it cannot `stat` (a single unreadable symlink used to crash the server).
- `provider.ts` parses each source (read as latin1) into routines, variables, classes, includes and
  the occurrences of every name. Includes found by `#include` are read from the folder of the file
  and the include paths.
- Files generated from Harbour (`.c` with markers of `genc.c`) are recognised and not treated as
  sources.

## Completion (`connection.onCompletion` in `main.ts`)

In order:

1. `#include "...` → file names (`completionFiles`).
2. `alias->` → fields of the known databases.
3. `object:` → `classMembersAt(...)`: the members of the class of the object and of its parents.
   If the class is not found, completion continues with the generic list (every member of every
   class). The class is found by `typeInference.ts`:
   - `o := TClass():New()` / `TClass()`, `LOCAL o AS CLASS TClass`, `::` / `Self` / `::Super`;
   - the object a `#xcommand` creates (`DEFINE DIALOG oDlg` → the class in the rule);
   - the class a function returns (`RETURN TClass():New()`), the class each method returns
     (`RETURN Self`, `CONSTRUCTOR`), the class of a `DATA ... AS CLASS` or of the object created in it.
   Classes come from the workspace and from `harbour.libraryPaths` (read once, in the background).
4. Inside a command of the includes (`REDEFINE GET ... |`) → the optional clauses of that command
   first (`commandClauses.ts`, from the `#xcommand` rule), as snippets with a placeholder per value;
   a clause with fixed words offers them as a choice; clauses already written are not offered again.
5. Otherwise: functions, variables, keywords, snippets.

## Rename and references (`rename.ts`)

The scope of a name decides where it is renamed: `LOCAL` / parameter → its routine; file
`STATIC` and `STATIC FUNCTION` → its file; public functions, classes, methods and `DATA` → the whole
workspace. Keywords and functions of Harbour itself (`hbdocs.json`) cannot be renamed; the new name
must be a valid identifier.

## Unused code (`unused.ts`)

Diagnostics of the server itself (not of the compiler), shown while typing:

- unused `LOCAL` / `STATIC` / parameters: declared and never used, or only assigned. Not reported:
  `PRIVATE`, `PUBLIC`, `MEMVAR` (a macro or another routine can use them), parameters only assigned
  (they can be output parameters by reference), parameters of methods inside `CLASS ... ENDCLASS`.
  `x += 1`, `x++`, `FOR x :=` and `DEFAULT x :=` count as reads.
- `STATIC FUNCTION` / `STATIC PROCEDURE` never called in its file. Any mention outside strings and
  comments counts (`@Foo()`, a codeblock, `SET KEY ... TO Foo`), except a method call and a call
  from inside itself.
- Settings `harbour.diagnostics.unusedVariables` / `unusedFunctions`: `off`, `hint` (default:
  faded, not in the Problems panel) or `warning`.
- The compiler-based validator also reports some of these (W0003, W0032);
  `client/src/validationDedup.ts` keeps the same problem from appearing twice.

## Formatter (`formatter.ts`, `commandWords.ts`)

Document and range formatting with the rules `harbour.formatter.*` (indentation, case of keywords
and directives, spaces after commas / around assignments / inside parentheses, blank line before
`RETURN`, swaps of `.not.`/`!` and comment markers). Strings, comments and `TEXT ... ENDTEXT` are
never changed. The fixed words of `#command` rules of the includes are treated as keywords
(`commandWords.ts`). With `editor.formatOnSaveMode: "modifications"` VS Code asks only for the
changed ranges (found through Git).

## Hover and signatures

`hbdocs.json` holds the Harbour functions; `hbdocs.missing` lists the ones without documentation.
Hover on a workspace function shows its declaration and its doc comment.
