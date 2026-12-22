# Documentation site (`docs/`)

VitePress site in 4 languages, published on GitHub Pages by `.github/workflows/docs.yml`.

## Layout

| Path | What |
| :--- | :--- |
| `docs/index.md`, `docs/guide/`, `docs/reference/`, `docs/contributing/`, `docs/changelog.md` | English (root locale) |
| `docs/pt-br/`, `docs/es/`, `docs/it/` | The same pages translated, same file names, same sections in the same order |
| `docs/.vitepress/config.mts` | Locales, menus, sidebars, search texts, edit links. `DOCS_BASE` (base path), `GITHUB_REPOSITORY` and `DOCS_BRANCH` come from the environment |
| `docs/.vitepress/settings.data.ts` + `theme/SettingsTable.vue` | The settings reference, generated at build time from `client/package.json` and `client/package.nls*.json` (`<SettingsTable lang="..."/>`) |
| `docs/.vitepress/version.data.ts` + `theme/DownloadVsix.vue` | The **download button** of the VSIX (`<DownloadVsix />` in *Getting started*, section `#install`; the home page links to it): version from `client/package.json`, branch from `DOCS_BRANCH` |
| `docs/public/` | Files served as they are: `harbourIcon.png`, `images/*.png|svg` |

Commands: `npm run docs:install`, `npm run docs:dev` (preview at `/`),
`DOCS_BASE=/harbourCodeExtension/ npm run docs:build` then
`npx --prefix docs vitepress preview docs` to check the published paths.

## Publishing (`docs.yml`)

- Runs on every push (not only `docs/**`, because the site also serves the VSIX built from the same
  code) and by hand. Builds only when the branch is the repository variable `DOCS_SOURCE_BRANCH`
  (default `master`); other branches are skipped.
- Steps: `npm install` (extension), `vsce package` into `docs/public/downloads/harbour-extension.vsix`
  (ignored by git through `*.vsix`), install VitePress, build with
  `DOCS_BASE=/<repository>/`, upload and deploy to Pages.
- A fork must set Pages → Source: **GitHub Actions**, the variable `DOCS_SOURCE_BRANCH` (for example
  `staging`) and allow that branch in **Environments → github-pages → Deployment branches** (Pages
  creates the environment allowing only the default branch).

## Writing pages

- Same sections in the same order in the 4 languages: tools place images by section number.
- Links between pages are relative and without `.md`; the build fails on dead links.
- A link to a downloadable file must not be a plain Markdown link the router turns into a page: use a
  component with an `<a>` (as `DownloadVsix.vue`) or a link to a file in `public/` with an extension
  VitePress treats as an asset (`.png`, `.svg`).
- Examples use the neutral names of [generic-names.md](generic-names.md).

## Images

- Files in `docs/public/images/`, referenced as `/images/<name>.png` (VitePress adds the base path).
  One image serves the 4 languages (VS Code in English); a diagram with text has one file per
  language (`contributing-path-<lang>.svg`).
- Each image is a link to itself, so a click opens it full size:
  `[![alt text](/images/x.png)](/images/x.png)`. The alt text is translated in each language.
- A blank line before and after the image line (an image glued to a table breaks the table).
- Style of screenshots: VS Code 1280×800, dark theme, the point of the instruction outlined in red,
  and an enlarged copy when it is small. Generate them with
  [tools/screenshots](tools/screenshots/README.md), which also inserts them in the pages.
