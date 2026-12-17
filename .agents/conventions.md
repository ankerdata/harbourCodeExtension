# Conventions

## Code

- TypeScript, strict. Small functions with a doc comment (`/** ... */`) that says what and why, in
  plain English. Comments explain the reason, not the obvious.
- Keep the modules of the designer that hold logic free of `vscode` imports (only
  `designerEditor.ts` talks to VS Code), so they can be tested with plain Jest.
- No dead code, no commented-out code.
- Generic names only ([generic-names.md](generic-names.md)).

## Texts shown to the user

- Every text goes through `localize()` (`client/src/messageBundle.ts`) with a key of
  `client/package.nls.json`, and the key exists in the 4 files: `package.nls.json` (English),
  `package.nls.pt-br.json`, `package.nls.es.json`, `package.nls.it.json`. Translate them; do not leave
  English in the other files. No test checks that a key exists in all 4 files: check it yourself
  (`client/test/localize.test.ts` only tests `localize()`).
- Settings: title and description of each `harbour.*` setting also come from `package.nls*.json`
  (`%key%` in `client/package.json`). The site generates its settings table from them.
- The designer page (webview) receives its texts from the extension (keys
  `harbour.designer.ui.*`), it does not translate by itself.
- Explanation pages of compiler messages: `client/docs/diagnostics/en/<code>.md` and `pt-br/`.

## CHANGELOG

`client/CHANGELOG.md`, newest version on top (`# 1.5.4`). One bullet per change, starting with the
area in bold: `- **Language server** ...`, `- **Designer** ...`, `- **Tests** ...`. Say the problem,
its cause and the solution. Several open pull requests may each add a heading for the same version;
when merging them into an integration branch, keep every bullet under one heading.

## Documentation

- A feature visible to the user gets a page (or a section) in `docs/guide/...` in English and the
  same page in `docs/pt-br`, `docs/es`, `docs/it`, with the same sections in the same order (tools
  that place images rely on it).
- Written for someone who is starting: what it is, why it exists, how to use it step by step, and
  what to do when it does not work.
- Images: see [docs-site.md](docs-site.md) and [tools/screenshots/README.md](tools/screenshots/README.md).

## Commits and pull requests

- Commit messages in English, in the imperative, saying what changes:
  *Skip unreadable workspace entries instead of crashing*. A body explains why when it is not
  obvious.
- One subject per pull request; link the issue (`Closes #80`).
- Never mention AI tools in code, commits or pull requests.
