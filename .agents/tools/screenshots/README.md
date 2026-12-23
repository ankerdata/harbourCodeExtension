# Screenshots of the documentation

Ready-to-use scripts that take the images of the site (`docs/`) from a real VS Code running the
extension, mark them (red outline, enlarged copy, labels) and place them in the pages of the 4
languages. Use them as they are; add a scene when a page needs a new image.

## What you need

- **Windows** with VS Code installed. The scripts run on Windows or inside WSL (Node calls
  `powershell` to start, resize and stop the test VS Code).
- **Node 20+** and, in this folder, `npm install` (only `puppeteer-core`).
- **A Harbour or xHarbour compiler** (validation images). FiveWin's include folder is optional
  (without it the generated `.prg` of the designer shows a red underline on `fivewin.ch`).
- **A Chrome with a debugging port**, used only to draw the marks. Start it once (it stays in the
  background):

  ```powershell
  Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList '--headless=new','--remote-debugging-port=9333','--user-data-dir=C:\Temp\shots-chrome','about:blank'
  ```

- **The VSIX** to show: `npm run package` at the root of the repository (or set `SHOTS_VSIX`).

## Settings

Environment variables, or `config.local.json` in this folder (copy `config.local.example.json`;
the file is ignored by git):

| Name | Default | What |
| :--- | :------ | :--- |
| `VSCODE_EXE` | (required) | `Code.exe` of VS Code (Windows path) |
| `HARBOUR_EXE` | (required) | The compiler (Windows path) |
| `HARBOUR_INCLUDES` | | Include folders separated by `;` (the compiler's `include`, FiveWin's `include`) |
| `SHOTS_WORK_DIR` | `C:\Temp\harbour-shots` | Working folder: profile, extensions, copy of the sample project. Deleted and recreated by `setup` |
| `SHOTS_VSIX` | `<repo>/harbour-extension.vsix` | VSIX installed in the test VS Code |
| `CHROME_DEBUG_URL` | `http://127.0.0.1:9333` | The Chrome above |
| `VSCODE_DEBUG_PORT` | `9334` | Debugging port of the test VS Code |
| `SHOTS_OUT_DIR` | `./out` | Where the images are written (`out/raw` keeps them without marks) |
| `SHOTS_REPO` | this repository | Repository whose `docs/` receives the images (`insert`) |

## Use

```sh
npm install
node run.mjs all          # everything: about 15 minutes
```

Or step by step:

```sh
node run.mjs setup        # profile + fresh copy of sample-project + install the VSIX
node run.mjs start        # opens the test VS Code (do not use it while the scenes run)
node run.mjs shots                       # every scene
node run.mjs shots completion-members    # only some scenes
node run.mjs diagram      # the Contributing diagram, one SVG per language
node run.mjs insert       # copy to docs/public/images and place in the pages (safe to run again)
node run.mjs stop
```

Then look at every image in `out/` before committing: a scene can "succeed" with a mark in the
wrong place.

## Videos of the features (README and site)

`record.mjs` records one video per feature from the same test VS Code:

```sh
node run.mjs setup && node record.mjs prepare && node run.mjs start
node run.mjs shots designer-new-screen designer-build   # the screen of the designer video
node record.mjs all && node record.mjs publish          # to docs/public/motion
node run.mjs stop
```

A new scene goes in `scenes/motion.mjs` (title, captions in English and Portuguese, `poster()`);
make it fail (`must`) when the feature does not show, then watch the video anyway. The debugger
scene needs `build/main.exe` in the copy of the sample project: the sources compiled with `-b`,
linked with a `dbg_lib.prg` that works with your compiler (see
[known issues](../../known-issues.md)).

## Files

| File | What |
| :--- | :--- |
| `run.mjs` | The command line above |
| `record.mjs`, `scenes/motion.mjs` | The videos of the features |
| `config.mjs` | Settings and Windows ↔ WSL paths |
| `vscode.mjs` | Isolated profile, start/stop/resize of the test VS Code, and the helpers of the scenes (`command`, `openFile`, `textRect`, `hoverText`, `waitRect`, `reset`, `shot`...) |
| `designer.mjs` | Helpers for the screen designer (its page is a webview frame): `openDesigner`, `paletteAdd`, `setProp`, `dRect`... |
| `annotate.mjs` | Draws the marks; `coverNames` puts a neutral name over a real one in an existing image |
| `scenes/editor.mjs`, `scenes/designer.mjs` | One function per scene |
| `images.json` | Where each image goes in the pages (page, section, position) and its alt text in each language |
| `insert-images.mjs` | Places the images listed in `images.json` |
| `diagram-contributing.mjs` | The diagram of the Contributing page |
| `sample-project/` | The project the scenes open: generic names only (`TInvoice`, `CLIENTS`, `mylib.ch`) |

## Add an image

1. Write a scene in `scenes/editor.mjs` or `scenes/designer.mjs`:
   `async 'my-image'({ page, save }) { ...; await save('my-image', [box1, box2], zoom); }`.
   A box is `{ x, y, w, h, label? }` in window pixels; `zoom` (optional) is
   `{ x, y, w, h, scale, left, top }` for small details. Leave the project as you found it
   (`File: Revert File`, undo, or save the original back).
2. Add it to `images.json`: `page` (from the language root, without `.md`), `section` (index of the
   `## ` heading, `-1` before the first), `position` (`start`, `end`, `after-block-N`) and `alt` in
   the 4 languages.
3. `node run.mjs shots my-image && node run.mjs insert my-image`, look at the image and at the page
   (`npm run docs:dev` at the root).

## Traps found while building this (do not rediscover them)

- **Native windows are invisible** to the screenshots and to the scripts: context menus, the save
  dialog and message boxes. The profile turns on `window.menuStyle: custom`,
  `window.dialogStyle: custom` and `files.simpleDialog.enable: true` so VS Code draws them itself.
- **Do not emulate the window size** through the debugging protocol (`Emulation.*`): the layout gets
  scrollbars. The window is resized by Windows (`resize.ps1`, only the window of this profile).
- **Clipped screenshots add scrollbars**: `shot()` uses `Page.captureScreenshot` without a clip.
- **A mark that goes past the edge** made the drawing page scroll and show scrollbars:
  `annotate` hides the overflow.
- **`offsetParent` is null for fixed widgets** (suggestions, hover, quick fix): `waitRect` checks the
  box and the style instead.
- **Pick commands by their exact label**: pressing Enter on the first result of the palette runs
  another command when the search is fuzzy (`View: Close Panel` once opened the terminal). Some
  labels have no category: the command is `Remove All Breakpoints`, not `Debug: ...`. It only exists
  while there are breakpoints (the "not found" message in `reset` is then normal).
- **Focus**: typing a command while the Settings editor has the focus types into its search box;
  close it with <kbd>Ctrl</kbd>+<kbd>F4</kbd>.
- **`harbour.workspaceDepth` is 0 by default**: without a higher value, classes in `src/` are not
  found and member completion shows plain words. The profile sets 3.
- **Tasks appear late** in *Tasks: Configure Task*: wait for the `Harbour`/`HBMK2` rows.
- **The designer is a webview**: its elements are in a nested frame (`fake.html`). Old frames of
  closed webviews never answer `evaluate`, hence the timeout in `designerFrame`. Coordinates inside
  the frame must be shifted by the frame offset (`frameOffset`) before using the mouse.
- **Palette items out of view** receive no click: scroll them into view first (`paletteAdd` does it).
  Dragging from the palette uses HTML drag and drop, which the mouse of puppeteer does not trigger:
  add components with a double-click and place them with the `Left` / `Top` properties.
- **Required clauses show `*`** in their label (`TABLE *`): `propRow` ignores it.
- **The designer keeps its changes in memory**: `File: Revert File` does not undo them; closing asks
  to save (`reset` answers *Don't Save*). Saving the `.rc` asks whether to update the `.prg`.
- **A generated library needs completing**: visual components generated from a `.ch` must get
  `className`, `width`, `height` in the JSON, or the library is not loaded (warning). The sample
  library is already complete.
- **No real names** in images: the sample project uses neutral names. To fix an existing image, use
  `coverNames` from `annotate.mjs` (yellow label with a neutral name over the real one).

Each caption lasts as long as it takes to read it: after recording, `pacing.mjs` cuts the time the
screen stays still and holds a caption that is too short (`node pacing.check.mjs` checks it). After
changing those rules, `node record.mjs pace all` applies them to the recordings in `out/motion`,
then `join` and `publish`. Change the caption with `say()` when what happens on screen changes, and
call `end()` before a cleanup that must not be seen.
