# Your own components (libraries)


The palette always has the controls of Windows and the usual FiveWin commands (SAY, GET, BUTTON,
CHECKBOX, RADIO, COMBOBOX, LISTBOX, XBROWSE, FOLDEREX, METER). Your own commands
(`REDEFINE MYGET ...`) come from a **library**: a JSON file named `*.harbour-designer.json`.

The easiest way is to let the extension build the library from your `.ch` files:

1. Run **Harbour: Generate designer library from .ch** (Command Palette).
2. Choose the `.ch` files with your `#xcommand REDEFINE` / `#xcommand DEFINE` rules.
3. Type the name of the library (shown in the palette) and where to save the JSON.
4. Click **Add to harbour.designer.libraries**: the file is added to the settings of the
   workspace:

   ```json
   {
     "harbour.designer.libraries": ["source\\components\\cs-components.harbour-designer.json"]
   }
   ```

5. Open a screen: your components are in the palette, in a group with the name of the library.

The library lists the `.ch` in `generateFrom`, so the components are rebuilt every time the
designer reads it: a new command or clause in the `.ch` shows up in the palette by itself (open
designers refresh when a `.ch` or the library changes). The JSON keeps only what you change by
hand (labels, sizes, descriptions...). Running the command again over the same file keeps your
changes.

[![Command Palette with the command Harbour: Generate designer library from .ch](/images/designer-library-command.png)](/images/designer-library-command.png)

## What is read from the .ch

| In the `.ch` | In the designer |
| :----------- | :-------------- |
| `#xcommand REDEFINE MYGET ...` | A component of the palette and its `REDEFINE` |
| `#xcommand DEFINE MYDATASET <oDs> ...` | A non-visual component (tray), created before the dialog |
| `#xcommand DEFINE MYDIALOG ...` whose class comes from `TDialog` | A component that opens the screen |
| The class the rule creates (`MyGet():ReDefine()`) and its parents | The Windows class of the control (`FROM TGet` → `Edit`) |
| The optional clauses `[ ... ]` | The clauses of the properties panel |
| Clauses outside `[ ]` | Required clauses (`*`) |
| The prefix of the marker: `<cTable>`, `<cCol,...>`, `<nTop>`, `<lFlag>`, `<oDs>`, `<bAction>` / `<uValue>` | Text, texts, number, `.T.`/`.F.`, object, code |
| `<layout: TOP, LEFT>` | A list of words |
| `<lFlat: FLAT>` | A check box |
| `#define` named after the clause (`TYPE` → `BTN_TYPE_SAVE`) | Suggested values |
| `// designer-image: ..\assets\dataset.png` just above the rule | The image of the component (path relative to the `.ch`) |

The Windows class is found through the classes of the workspace, or of the folders in
`classPaths`.

## Adjust the generated library

`components` holds only the changes, matched by `name`; a field written there replaces the
generated one:

```json
{
  "name": "CS components",
  "generateFrom": ["source\\components\\includes\\*.ch"],
  "classPaths": ["source\\components\\classes"],
  "includes": ["cs.ch"],
  "exclude": ["CSOLDBUTTON"],
  "components": [
    {
      "name": "CSBUTTON",
      "label": "Button (CSBUTTON)",
      "width": 70,
      "height": 20,
      "properties": [
        { "name": "TYPE" },
        { "name": "DATASET", "description": "Dataset saved by the button" },
        { "name": "COLOR", "hidden": true },
        { "name": "FILTER", "excludeValues": ["CSBROWSE_FILTER_LENGTH"] }
      ]
    }
  ]
}
```

Clauses listed in a change come first, in that order (the others follow as generated);
`hidden` hides a clause, `values` replaces its suggestions and `excludeValues` removes some of
them. While you type, VS Code checks the JSON and explains each field.

## Write a library by hand

A library without `generateFrom` lists every component:

```json
{
  "name": "My components",
  "components": [
    {
      "name": "MYGET",
      "label": "Field (MYGET)",
      "className": "Edit",
      "style": "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL",
      "width": 100,
      "height": 12,
      "icon": "symbol-field",
      "redefine": "REDEFINE MYGET {var} VAR {value} ID {id} OF {dialog}",
      "varPrefix": "oGet",
      "valuePrefix": "c",
      "valueInit": "Space( 20 )",
      "properties": [
        { "name": "PICTURE", "kind": "text" },
        { "name": "VALID", "kind": "expression" },
        { "name": "READONLY", "kind": "flag" }
      ]
    }
  ]
}
```

## Reference: the library file

| Field | Meaning |
| :---- | :------ |
| `name` | Name of the library, also the group of the palette |
| `generateFrom` | `.ch` files (`*` allowed in the file name) whose rules become components |
| `classPaths` | Folders with the classes of the components (default: the whole workspace) |
| `exclude` | Generated components to leave out |
| `includes` | `#include` lines of the `.prg` of a screen (`["cs.ch"]`); default `fivewin.ch` |
| `attachedLabel` (in a component) | The label the component creates next to its control, drawn by the designer ([Labels drawn with the control](./properties#labels-drawn-with-the-control)): `text` (required), `position`, `spacing`, `align`, `width`, `hidden` and `required` name the clauses; `positions` and `aligns` map their values to `top`/`left`/`right`/`bottom` and `left`/`center`/`right`; `requiredMark` (default ` *`), `defaultPosition` (default `top`) and `defaultSpacing` (default `{ "vertical": 2, "horizontal": 6 }`, pixels) |
| `uniqueClauses` | Groups of clauses whose values cannot repeat in two controls of the same screen (the dialog and the pages of its folders): `[["DATASET", "FIELD"]]`. Checked in the drawing, in the Problems of the `.rc` and of the `.prg`, and before generating the `.prg` ([Problems found while you draw](./code#problems-found-while-you-draw)) |
| `clauseSuggestions` | Values suggested for a clause in every component, by its name: `{ "DATASET": { "nonVisual": true } }` suggests the non-visual components of the tray; `{ "FIELD": { "from": "DATASET", "values": ["KEY", "FIELDS"] } }` suggests the values of `KEY` and `FIELDS` of the component chosen in `DATASET` |
| `components` | The components (or, with `generateFrom`, the changes) |

| Field of a component | Meaning |
| :------------------- | :------ |
| `name` | Unique name, kept in the `.rc` (`// component: NAME`) |
| `label`, `group`, `icon`, `image` | Text, group and picture in the palette (`icon` is a [codicon](https://microsoft.github.io/vscode-codicons/)) |
| `idGroup` | Group of IDs of the component: a `name` of `harbour.designer.idGroups`. A new control continues the IDs of that group ([IDs of new controls](./drawing#ids-of-new-controls)) |
| `className`, `style`, `exStyle` | Windows class and style written in the `.rc` |
| `width`, `height`, `text` | Size (dialog units) and text of a control just dropped |
| `redefine` | Line of the `.prg`; placeholders below |
| `varPrefix` | Prefix of the control variable (`oGet` → `oGetNome`) |
| `valuePrefix`, `valueInit` | Prefix and initial value of the value variable (`{value}`): `l`, `.F.` → `LOCAL lAtivo := .F.` |
| `defaults` | Values of the clauses of a control just dropped (`{ "VAR": "{value}" }`) |
| `properties` | The clauses (next table) |
| `parts` | Controls of a component made of more than one (`[{ "name": "Inicial" }, { "name": "Final" }]`) |
| `nonVisual`, `define` | Non-visual component and its command |
| `createIn`, `functionName` | Where the command is written: `inline` (default, in the function of the screen, before the dialog) or `function` (a `STATIC FUNCTION` named by `functionName`, default `Create{name}`) |
| `dialog`, `default`, `activate` | Component that opens the screen; the default one; its `ACTIVATE` line |
| `pageExpression`, `pagesByName` | Folders: how a page is written in the code (`{var}:Aba( {n} )`); pages found by the dialog name |
| `skeleton` | `false` leaves the component out of the code (labels, for example) |
| `includes`, `setup` | `#include` lines the component needs besides those of its library (`["dtpicker.ch"]`, also added to a `.prg` made before), and lines written once before the dialog is created (`["LoadLibrary( \"riched20.dll\" )"]`) |
| `varOptional`, `varNotNeededWith` | The command accepts the control without its variable (generated from `[<oX>]` alone in the `.ch`): emptying **Variable** leaves it out. With `varNotNeededWith` (`["DATASET"]`) filled, it is out unless a name is typed |
| `entryPoint` | A non-visual component that opens the screen ([A search that opens the screen](./properties#a-search-that-opens-the-screen-entry-point)): `when` (clause values that turn it on, as in `requiredWhen`), `parameters` of the function of the screen (`nAcao, hDados`; the first one NIL opens the component), `activate` (`ACTIVATE PESQUISAF2 {var}`), `fill` (empty clauses of the component: `{ "FORM": "{function}( nAcao, hDados )" }`) and `dialog` (empty clauses of the dialog: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }`). `{function}` is the function of the screen; `{CLAUSE}` a clause of the component (a value that needs an empty one is left out) |

| Placeholder | Becomes |
| :---------- | :------ |
| `{var}` | The control variable: `varPrefix` + text or id (`oGetNome`) |
| `{value}` | The value variable: `valuePrefix` + text or id (`cNome`), declared with `valueInit` |
| `{id}`, `{text}` | The control id and text |
| `{dialog}` | The dialog variable (or the page of a folder) |
| `{clauses}` | The filled-in clauses (without it, they go before ` ID {id}`) |
| `{id1}`, `{id2}`, `{value1}`, `{value2}` | Ids and values of the parts |

| Field of a clause | Meaning |
| :---------------- | :------ |
| `name` | The clause as written in the command: `TYPE`, `ON CHANGE` |
| `kind` | How it is filled and written: `value`, `text`, `textList`, `textArray`, `expression`, `logical`, `flag`, `choice`, `list`, `raw` (the value alone, without the name of the clause) |
| `valueType` | What the panel says it accepts: `text`, `number`, `date`, `logical`, `object`, `array`, `block`, `any` |
| `values` | Suggested values (any text is still accepted) |
| `required`, `emptyValue` | Required by the command (`*`); the value written while it is empty |
| `notNeededWith` | Needed by the command unless all these clauses have a value; left empty, it gets `emptyValue`. For a control bound to a dataset: `VAR` with `"kind": "raw"`, `"emptyValue": "{value}"` and `"notNeededWith": ["DATASET", "FIELD"]` declares a variable only when the control is not bound (and keeps the one typed in `VAR`), so the value is read from the dataset by the name of the column |
| `requiredWhen` | Required while other clauses have these values (`*` in the panel and a problem of the screen while empty): `{ "ACTIONS": "ExecutaAcaoRetornoPesquisaF2" }`; for a list clause, the item is in the list |
| `requiredWithout` | Required while all these clauses are empty (`*` and a problem of the screen): `TABLE` of a search with `["DATASET"]` |
| `ordered` | A `list` clause edited as an ordered list: add from `values` (**Add...**) or typed, move up/down, remove. Written as the items separated by commas, in order |
| `description` | Help shown over the name of the clause |
| `hidden`, `excludeValues` | In a generated library: hide the clause; remove suggestions |

