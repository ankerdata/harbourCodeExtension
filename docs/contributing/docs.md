# Writing the documentation

This site is built with [VitePress](https://vitepress.dev/) from the Markdown files of the `docs/`
folder, and published on GitHub Pages by the workflow `.github/workflows/docs.yml` every time a
page changes in `master`.

::: tip Publishing the site of a fork
In your fork, turn on GitHub Pages with **Settings → Pages → Source: GitHub Actions**. The site is
published from `master`; to publish another branch (an integration branch such as `staging`), create
the variable `DOCS_SOURCE_BRANCH` with its name in **Settings → Secrets and variables → Actions →
Variables**. The address is `https://<your-user>.github.io/harbourCodeExtension/`.
:::

## See it on your computer

```sh
npm run docs:install   # once: installs VitePress in docs/
npm run docs:dev       # opens a preview at http://localhost:5173
```

The preview reloads as you save a page.

## Where things are

```
docs/
  .vitepress/config.mts   title, menus, languages, search
  index.md                home page
  guide/                  how to use each feature
  reference/              settings and commands
  contributing/           these pages
  changelog.md            shows client/CHANGELOG.md
  public/                 images and files copied as they are
  pt-br/  es/  it/         the same pages in each language
```

## How to write a page

- **For beginners.** Say *why* the feature exists, *what* it does and *how* to use it, step by step.
  Explain a word the first time it appears, or link to [Words to know](../guide/concepts).
- **Short sentences**, examples that can be copied, tables for options.
- **One page per feature**, added to the menu (`sections` in `config.mts`) and to every language
  folder.
- Use the boxes of VitePress for tips and warnings:

  ```md
  ::: tip
  A useful hint.
  :::

  ::: warning
  Something that can go wrong.
  :::
  ```

- A pull request that adds or changes a feature changes its page too, in the same pull request.
