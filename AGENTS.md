# AGENTS.md: Harbour and xHarbour extension for VS Code

Support for the Harbour and xHarbour languages in VS Code: syntax, a language server (definition,
references, rename, completion, unused code), validation through the compiler, a formatter, a
debugger, tasks and a visual editor for FiveWin screens (`.rc`).

This file is an **index**. It holds only the rules that always apply and says where each subject
is. **Read only the file of the subject of your task**, when you need it; do not load the whole
`.agents/` folder.

## Rules that always apply

1. **English** in code, comments, tests, commit messages, pull requests, README, CHANGELOG and
   documentation. Texts shown to the user are translated (`package.nls*.json`, 4 languages:
   `en`, `pt-br`, `es`, `it`) and so are the pages of the site (`docs/`, same 4 languages).
2. **Generic**: no name of a company, product, screen, table or person from any real project, in
   code, tests, examples, docs or images. Use the neutral names of
   [.agents/generic-names.md](.agents/generic-names.md).
3. **Every change has tests** (Jest, `client/test` and `server/test`), an entry in
   `client/CHANGELOG.md` (problem, cause, solution) and, when it is visible to the user, its page in
   `docs/` in the 4 languages.
4. **Before saying a change is done**: `npm --prefix server run typecheck`,
   `npm --prefix client run typecheck`, `npm --prefix server test`, `npm --prefix client test`.
   Say what was and what was not tested (the debugger end-to-end test needs a Harbour toolchain).
5. **One branch per change**, from `master`; never commit to `master` directly. Commit only when
   the person you work with asks. See [.agents/fork-workflow.md](.agents/fork-workflow.md).
6. **Learned something another session needs?** Write it in the file of the subject below (or a
   new file, with a line in this table). Keep each file about one subject.

## Where to look

| Subject | File | Read when |
| :------ | :--- | :-------- |
| Layout of the repository, build, packaging, CI | [.agents/architecture.md](.agents/architecture.md) | First task in the repo; build or VSIX problems |
| Build, run, debug and test the extension; testing tricks | [.agents/development.md](.agents/development.md) | Writing or running tests; running the extension |
| Conventions: code, tests, CHANGELOG, translations, commits | [.agents/conventions.md](.agents/conventions.md) | Writing any code or text |
| Neutral names for examples, tests and docs | [.agents/generic-names.md](.agents/generic-names.md) | Writing an example, a test fixture or a doc page |
| Language server: parsing, completion, class inference, clauses, rename, unused code | [.agents/language-server.md](.agents/language-server.md) | Task in `server/` |
| Validation by the compiler, explanation pages, quick fixes | [.agents/validation.md](.agents/validation.md) | Task in `client/src/validation*`, `diagnosticDocs`, `codeActions` |
| Screen designer (`.rc` ↔ `.prg`, libraries of components, webview) | [.agents/screen-designer.md](.agents/screen-designer.md) | Task in `client/src/designer` or `client/designer` |
| Documentation site (VitePress, 4 languages, GitHub Pages, download of the VSIX) | [.agents/docs-site.md](.agents/docs-site.md) | Task in `docs/` or `.github/workflows/docs.yml` |
| Screenshots of the documentation (ready-to-use scripts) | [.agents/tools/screenshots/README.md](.agents/tools/screenshots/README.md) | Adding or refreshing images of the site |
| Branches of a fork with many pull requests, `staging`, conflicts | [.agents/fork-workflow.md](.agents/fork-workflow.md) | Creating a branch, merging, publishing |
| Known problems not fixed yet | [.agents/known-issues.md](.agents/known-issues.md) | Before starting a fix; after finding a new problem |

Human-oriented guides also exist: `BUILD.md` (build and packaging), `GUIDE.md`, `SETTINGS.md`
and the site in `docs/`.
