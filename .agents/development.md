# Development: build, run, test

## Commands

```sh
npm install                         # root + client + server (postinstall)
npm run build                       # everything (production bundles)
npm run build:dev                   # unminified bundles
npm --prefix server run typecheck   # tsc --noEmit
npm --prefix client run typecheck
npm --prefix server test            # Jest
npm --prefix client test
npm run package                     # VSIX in the repository root (harbour-extension.vsix)
npm run docs:install && npm run docs:dev   # preview of the site
```

Run one test file: `cd client && npx jest test/designer.test.ts` (or `-t "name of the test"`).

## Run the extension you are changing

Open the repository in VS Code and press <kbd>F5</kbd> (**Run Harbour Extension**, preLaunchTask
`build:dev`): a second window, the Extension Development Host, runs the extension from the
sources. To try a build as a user would, package the VSIX and use **Extensions → ... → Install
from VSIX...**; CI also uploads a VSIX of every push as an artifact.

## Tests

- Jest with `ts-jest`; tests in `client/test/*.test.ts` and `server/test/*.test.ts`, fixtures in
  `server/test/fixtures` and `client/test/fixtures`.
- The server tests parse sources in memory (helpers in `server/test/helpers.ts`); prefer small
  inline sources over new fixture files.
- The designer tests (`client/test/designer.test.ts`, `generatePrg.test.ts`, `prgSync.test.ts`,
  `screenChecks.test.ts`, `idGroups.test.ts`) work on `.rc` text and library objects in memory, with
  no VS Code: the designer modules other than `designerEditor.ts` do not import `vscode`.
- `client/test/dbgLibStack.test.ts` is an end-to-end test of the debugger: it builds a small Harbour
  program with `dbg_lib.prg` and drives it over the socket. It runs only when the environment
  variable `HB_DBG_TEST_HBMK2` names a command that runs `hbmk2`; otherwise it is skipped (also in
  CI). Say so when you report the tests you ran.

## Things that broke before (keep them in mind)

- **CRLF on Windows.** Git on Windows checks out text with CRLF. A test that reads a bundled `.md`
  and searches for `\n` fails only on the Windows runner. Normalise with
  `text.replace(/\r\n/g, "\n")` before matching, and add a test with CRLF input.
- **Derived values in tests.** Many expected values are computed from inputs: the variable of a
  button comes from its text (`&Save` → `oBtnSave`), the function of a dataset from its variable
  and the `functionName` template of its component (`CreateDataSet{name}` + `oDsCustomer` →
  `CreateDataSetCustomer`), the function of a new `.prg` from its file name
  (`customer-form.prg` → `CUSTOMER_FORM`). When you rename something in a test, rename the input and
  the expected value together, then run the whole suite.
- **Native module.** The client bundle keeps `@yagisumi/win-output-debug-string` external. Do not
  add it (or `bindings`, `file-uri-to-path`) to the bundle, and keep it allowlisted in
  `.vscodeignore`.
- **`harbour.workspaceDepth` is 0 by default**: the language server reads only the top folder of
  the workspace. A test project with sources in subfolders needs a higher value, or classes in
  subfolders are not found (completion of members falls back to plain words).

## Trying it by hand in an isolated VS Code

For manual checks (or screenshots) run a separate VS Code with its own profile, so your own
settings and extensions do not interfere:

```sh
code --user-data-dir <dir>/profile --extensions-dir <dir>/extensions --install-extension harbour-extension.vsix
code --user-data-dir <dir>/profile --extensions-dir <dir>/extensions <project folder>
```

The screenshot tools automate this; see [tools/screenshots/README.md](tools/screenshots/README.md).
