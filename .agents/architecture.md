# Architecture

## Two packages, one VSIX

| Folder | What it is | Entry point |
| :----- | :--------- | :---------- |
| `client/` | The VS Code extension: activation, language client, validation by the compiler, formatter glue, debugger, tasks, screen designer | `client/src/extension.ts` → `client/dist/extension.js` |
| `server/` | The language server (LSP): parsing of the workspace, definition, references, rename, hover, completion, semantic tokens, highlights, unused code | `server/src/main.ts` → `server/dist/hb_server.js` |
| `docs/` | The documentation site (VitePress, 4 languages). Not shipped in the VSIX | `docs/.vitepress/config.mts` |
| `test/` | Harbour sources for manual and end-to-end debugger tests, and `dbg_lib.prg` (the debugger code) | |
| `scripts/` | `build.js` (orchestrator) and `install-subpackages.js` (postinstall) | |

- Each package has its own `node_modules`; the root `npm install` runs `install-subpackages.js`.
  npm workspaces are **not** used on purpose: hoisting would move a native module out of
  `client/` and break the VSIX.
- Bundled with **esbuild** (no webpack). `npm run build` bundles the server, copies `server/dist`
  and `server/package.json` into `client/server/`, copies `test/dbg_lib.prg` to
  `client/extra/dbg_lib.prg` with a version banner, then bundles `client/src/extension.ts` and
  `client/src/debugger.ts` into `client/dist/`. Details in `BUILD.md`.
- The VSIX is made from `client/` (`npm run package`; `vscode:prepublish` builds everything).
  `.vscodeignore` allowlists the native module `@yagisumi/win-output-debug-string` and its
  helpers, which stay external to the bundle.

## Client modules (`client/src`)

| Module | Does |
| :----- | :--- |
| `extension.ts` | Activation: starts the language client, registers validation, formatter, tasks, debugger, designer, commands |
| `validation.ts` + `validation*.ts` | Runs the compiler on open/save and turns its messages into diagnostics (see [validation.md](validation.md)) |
| `diagnosticDocs.ts`, `codeActions.ts`, `quickFixEdits.ts` | Explanation pages of compiler messages (`client/docs/diagnostics/<lang>/<code>.md`) and quick fixes |
| `formatEditor.ts` | The command **Harbour: setup code style** (the formatting itself is in the server) |
| `debugger.ts`, `debugProvider.ts` | Debug adapter (`type: harbour-dbg`) that talks to `dbg_lib.prg` inside the program through a socket (port 6110 by default) |
| `taskProvider.ts` | Task types `Harbour` (one file) and `HBMK2` |
| `decorator.ts` | Highlights the words of the same block (`IF`/`ELSE`/`ENDIF`...) when `harbour.decorator` is on |
| `docCreator.ts` | Documentation comment skeleton for a function |
| `messageBundle.ts` | `localize()`: texts from `package.nls*.json`. Not `vscode.l10n`, because `debugger.ts` runs outside the extension host |
| `designer/` | The screen designer (see [screen-designer.md](screen-designer.md)) |

Contributions (`client/package.json`): 5 commands (`harbour.getDbgCode`, `harbour.setupCodeFormat`,
`harbour.designer.open`, `harbour.designer.newDialog`, `harbour.designer.generateLibrary`), the
custom editor `harbour.rcDesigner`, the debugger `harbour-dbg`, task types `Harbour` and `HBMK2`,
and about 40 settings `harbour.*`. The settings reference of the site is generated from this file,
so a new setting needs its description in the 4 `package.nls*.json`.

## Server modules (`server/src`)

| Module | Does |
| :----- | :--- |
| `main.ts` | LSP connection and every handler (completion, definition, references, hover, rename, symbols, semantic tokens, diagnostics of unused code) |
| `provider.ts` | The parser: reads a source into functions, variables, classes, includes and occurrences |
| `workspaceScan.ts` | Walks the workspace (`harbour.workspaceDepth`), skipping hidden folders, `node_modules` and unreadable entries |
| `sourceIndex.ts`, `classes.ts`, `typeInference.ts` | Classes of the workspace and of `harbour.libraryPaths`, and the class of the object before `:` |
| `commandClauses.ts`, `commandWords.ts` | Clauses of `#xcommand`/`#command` rules for completion, and their fixed words for the formatter |
| `rename.ts`, `highlight.ts` | Scope of a name for rename/references; read or write of an occurrence |
| `unused.ts` | Unused variables and unused `STATIC` routines while typing |
| `formatter.ts` | Document and range formatting |
| `hbdocs.json` | Signatures and help of the Harbour functions |

## CI

- `.github/workflows/ci.yml`: on pull requests and pushes to other branches than `master`, on
  Ubuntu, Windows and macOS, Node 20: install, type-check server and client, test server and
  client, build, package a VSIX and upload it as an artifact (`harbour-extension-<os>`). macOS jobs
  are sometimes cancelled for lack of runners on GitHub; that is not a failure of the code.
- `.github/workflows/release.yml`: on pushes to `master`, packages the VSIX and attaches it to the
  GitHub release `v<version>` of `client/package.json`.
- `.github/workflows/docs.yml`: builds and publishes the site (see [docs-site.md](docs-site.md)).
