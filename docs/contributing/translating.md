# Translating

The extension speaks English, Portuguese (Brazil), Spanish and Italian. There are two things to
translate: the texts of the extension and the pages of this site.

## Texts of the extension

They are in `client/package.nls.json` (English) and one file per language:
`package.nls.pt-br.json`, `package.nls.es.json`, `package.nls.it.json`. Each line is a key and its
text:

```json
"harbour.validating": "Every time a file is opened or saved the executable is called to validate the code (Lint)",
```

- Every key of the English file must be in the other files, with the same name.
- Keep the Markdown (`**bold**`, `` `code` ``) and the placeholders (`{0}`) as they are.
- To try it, change the language of VS Code (**Configure Display Language**) and run the extension
  ([Development setup](./development)).

## Pages of this site

Each language has a folder in `docs/` with the same files as the English pages (which are in the
root of `docs/`): `docs/pt-br/`, `docs/es/`, `docs/it/`. The names of the menus are in
`docs/.vitepress/config.mts`, in the `labels` of each language.

- Translate the text; keep the code blocks, the names of settings and commands, and the links (only
  the language folder changes: `/pt-br/guide/...`).
- A new page in English needs its file in every language folder (a copy in English is better than a
  missing page, until someone translates it).
