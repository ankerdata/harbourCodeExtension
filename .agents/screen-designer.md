# Screen designer (`.rc` ↔ `.prg`)

A visual editor for the dialogs of a `.rc` (FiveWin screens) that also writes the `.prg` that opens
them. User-facing pages: `docs/guide/screen-designer/` (`index`, `drawing`, `properties`, `code`,
`libraries`). This file is about how it works inside.

> The designer and the member completion arrive with the pull request of the branch
> `feature/completion-class-members`; until it is merged, they exist only in that branch and in
> `staging` (see [fork-workflow.md](fork-workflow.md)).

## Pieces

| File | Role |
| :--- | :--- |
| `client/src/designer/designerEditor.ts` | The custom editor `harbour.rcDesigner` (the only module that imports `vscode`): opens the webview, loads libraries, answers its messages, writes the `.rc` and the `.prg`, commands *Open in screen designer*, *New screen (.rc)*, *Generate designer library from .ch* |
| `client/designer/designer.js` + `designer.css` | The page inside the webview: canvas, palette, properties, tray, measurements, tab order, keyboard. Plain JS, no framework |
| `rcModel.ts` | Parses and writes `DIALOG` / `DIALOGEX` resources (`parseRc`, controls, options, the designer comments) |
| `library.ts` | Libraries of components: types, the built-in library (Windows / FiveWin), validation, the code of each control (`redefineLine`, `nonVisualDefine`, `dialogCode`, variable names) |
| `chLibrary.ts` | Builds components from `#xcommand REDEFINE/DEFINE` rules of `.ch` files (`generateFrom`) |
| `prgCode.ts` | The `.prg` of a screen: `newPrg`, `updatePrg`, `addScreenFunction`, the region between the marks |
| `prgSync.ts` | The way back: clauses written by hand in the region of the `.prg` go back to the screen |
| `screenChecks.ts`, `prgChecks.ts`, `screenDiagnostics.ts` | Problems of a screen (duplicated ids, a column bound twice, required clauses left empty...) shown in the drawing, in the Problems panel and before generating |
| `idGroups.ts` | First id of each kind of control (`harbour.designer.idGroups`, `idNumbering`) |
| `client/designer/library.schema.json` | JSON schema of `*.harbour-designer.json` (help and checks while editing a library) |

## What the designer keeps in the `.rc`

The `.rc` stays a normal resource script; the designer adds comments the resource compiler ignores:

| Comment | Meaning |
| :------ | :------ |
| `// component: EXGET {"FIELD":"cad_nome"}` after a control | Its component and the values of its clauses |
| `// nonvisual: EXDATASET oDsCadastro {"TABLE":"..."}` inside the dialog | A component without a window (tray) |
| `// designer-dialog: EXDIALOG {...}` | The component that opens the screen and its clauses |
| `// designer-prg: tela_cadastro.prg` | A `.prg` linked to the dialog (one line each) |

In the `.prg`, only the code between `// designer:begin NAME` and `// designer:end` is rewritten.

## Libraries of components

- The built-in library holds the Windows controls and the usual FiveWin commands (SAY, GET, BUTTON,
  CHECKBOX, RADIO, COMBOBOX, LISTBOX, XBROWSE, FOLDEREX, METER...). Their labels in the palette come
  from `package.nls*.json` (`harbour.designer.builtin.*`).
- User libraries: JSON files `*.harbour-designer.json` listed in `harbour.designer.libraries`. With
  `generateFrom` (globs of `.ch`), the components are rebuilt from the rules every time the library
  is read; `components` then holds only overrides by `name` (`mergeGenerated`).
- `chLibrary.ts` rules:
  - `#xcommand REDEFINE X ...` → a visual component; its optional clauses `[ ... ]` become
    properties (kind from the marker prefix: `<c...>` text, `<n...>` number, `<l...>` flag,
    `<o...>` object, `<b...>`/`<u...>` code; `<x: A, B>` a list of words).
  - `#xcommand DEFINE X <oObj> ...` → a non-visual component (tray), or the dialog component when its
    class comes from `TDialog`.
  - The Windows class is found through the Harbour class the rule creates and its parents (classes
    of the workspace or of `classPaths`).
  - A generated visual component without `className`, `width`, `height` is reported as a problem
    ("library not loaded") until the JSON fills them in.
- Known gap: required clauses of a `REDEFINE` rule (outside `[ ]`) do not become properties; see
  [known-issues.md](known-issues.md).

## The webview

- `designerEditor.ts` posts `{ type: "model", libraries, dialogs, strings, layout, ... }`; the page
  answers with messages such as `update` (a dialog changed), `updateMany`, `ready`, `prg`,
  `openPrg`, `copyRedefine`, `insertRedefine`, `openSettings`, `setLayout`, `setOrder`,
  `setMeasurements`, `ensurePages`, `removeTab`.
- Components are added by **double-click** in the palette (or drag). Non-visual ones go to the tray.
- The panels (Components, Properties) can be at the right or left, as tabs or stacked
  (`harbour.designer.panelSide`, `panelLayout`); order of palette and properties
  (`paletteOrder`, `paletteGroups`, `propertiesOrder`); measurements (`measurements`,
  `measurementUnit`: px or DLU).
- The page has no access to the file system: everything goes through messages.

## Flows worth knowing

- **New screen** (`harbour.designer.newDialog`): asks the dialog name and title (input boxes), then
  where to save with `showSaveDialog` (native dialog), writes the `.rc`, opens the designer and
  asks in a notification whether to create the `.prg` too. To automate it, set
  `files.simpleDialog.enable: true` (the save dialog becomes an input box) and
  `window.dialogStyle: custom`.
- **Saving the `.rc`** may ask to update the linked `.prg` files (**Update**, **Always**, **Never**;
  `harbour.designer.updatePrgOnSave`). **Generate / update the .prg** is <kbd>Shift</kbd>+<kbd>F7</kbd>;
  **Open the .prg** is <kbd>F7</kbd>.
- **Editing the region of the `.prg` by hand** and saving brings the changed clauses back to the
  screen (`prgSync.ts`, `harbour.designer.updateRcOnSave`).
- *File: Revert File* does not undo changes made inside the designer; closing the tab asks to save.

## Testing

Everything but `designerEditor.ts` and `designer.js` is tested with plain Jest on text in memory
(`client/test/designer.test.ts`, `generatePrg.test.ts`, `prgSync.test.ts`, `screenChecks.test.ts`,
`idGroups.test.ts`, `attachedLabel.test.ts`). The page itself is checked by hand or with the
screenshot tools (which drive it through the debugging port; see
[tools/screenshots/README.md](tools/screenshots/README.md)).
