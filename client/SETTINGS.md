# Settings of the Harbour extension

How to change the behaviour of the extension: where the settings are, how to edit each kind of
setting, and what every setting does, with examples. The [README](README.md) shows the features;
this guide is the place to look when something has to be configured.

## Contents

- [Where the settings are](#where-the-settings-are)
- [Editing each kind of setting](#editing-each-kind-of-setting)
- [A settings.json for a project](#a-settingsjson-for-a-project)
- [Validation (the compiler)](#validation-the-compiler)
- [Diagnostics while you type](#diagnostics-while-you-type)
- [Completion and navigation](#completion-and-navigation)
- [Formatter](#formatter)
- [Screen designer](#screen-designer)
- [IDs of new controls (screen designer)](#ids-of-new-controls-screen-designer)
- [Troubleshooting](#troubleshooting)

## Where the settings are

Every setting of the extension starts with `harbour.`. There are two places to change them:

- **Settings editor**: `File > Preferences > Settings` (`Ctrl+,`). Type `harbour` in the search
  box to see only the settings of the extension, or a part of the name (`includePaths`,
  `idGroups`) to find one.
- **settings.json**: the same settings as text. In the Settings editor, the **Open Settings
  (JSON)** button at the top right opens it; a setting that the editor cannot show (a list of
  objects, such as `harbour.designer.idGroups`) has an **Edit in settings.json** link.

Each setting can be kept in more than one level. The lowest one wins:

| Level | Where | Use it for |
| :---- | :---- | :--------- |
| User | The **User** tab of the Settings editor | Your own taste, for every project: the side of the designer panels, the order of the panels |
| Workspace | The **Workspace** tab, saved in `.vscode/settings.json` of the project | What the whole team of a project shares: include folders, warning level, groups of IDs. Commit this file with the project |

> **Profiles.** If VS Code uses a profile (the name shows in the gear at the bottom left), the
> **User** settings belong to that profile. A setting changed in another profile does not apply.

The extension reads the settings again as soon as they change: there is no need to reload VS
Code. Validation runs again on the open files when one of its settings changes.

## Editing each kind of setting

| Kind | In the Settings editor | In settings.json |
| :--- | :--------------------- | :--------------- |
| On / off | A check box | `"harbour.validating": true` |
| A choice | A list | `"harbour.designer.idNumbering": "screen"` |
| A number or a text | A field | `"harbour.warningLevel": 3` |
| A list of texts | One line per item. **Add Item** adds a line: type **one** value and press **OK** | `"harbour.extraIncludePaths": ["include", "C:\\fwh\\include"]` |
| A list of objects | Only **Edit in settings.json** | See [IDs of new controls](#ids-of-new-controls-screen-designer) |

Two mistakes are common:

- **A whole list in one item.** In a list of texts, each **Add Item** is one value. Typing
  `["include", "C:\\fwh\\include"]` in a single item makes one value with that whole text. Add
  `include`, then add `C:\fwh\include`. (`harbour.validation.ignoreWarnings`
  accepts this mistake and reads every code, but the other lists do not.)
- **Backslashes in settings.json.** A Windows path needs `\\` in JSON: `"C:\\fwh\\include"`. In
  the Settings editor type the path normally (`C:\fwh\include`): the editor doubles them.

## A settings.json for a project

A `.vscode/settings.json` for a project that uses FiveWin and its own components. Copy it and
change the folders:

```jsonc
{
  // validation: the compiler, with the folders of the includes
  "harbour.validating": true,
  "harbour.compilerExecutable": "C:\\xharbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["include", "C:\\fwh\\include"],
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"],

  // completion: the classes of FiveWin
  "harbour.libraryPaths": ["C:\\fwh\\source"],

  // screen designer: the components of the project and the IDs of new controls
  "harbour.designer.libraries": ["components\\my-components.harbour-designer.json"],
  "harbour.designer.idNumbering": "screen"
}
```

## Validation (the compiler)

Validation runs the Harbour compiler on a file when it is opened or saved and shows its errors
and warnings in the **Problems** panel and underlined in the code.

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.validating` | `true` | Turns validation on or off. Off clears what was reported |
| `harbour.compilerExecutable` | `harbour` | The compiler. Write the whole path when it is not in the `PATH`: `C:\\xharbour\\bin\\harbour.exe` |
| `harbour.extraIncludePaths` | none | Folders of the `#include` files (the `-I` of the compiler). Without them, the compiler stops at the first include it cannot find (`Can't open #include file`) |
| `harbour.extraOptions` | empty | Other options of the compiler, separated by spaces: `-DDEBUG -ko` |
| `harbour.warningLevel` | `1` | Level of warnings (`-w`): `0` none, `1` the basic ones, `2` and `3` also unused variables |
| `harbour.validation.ignoreWarnings` | `[]` | Warnings that are not shown, by code: `["W0001", "W0032"]` |

**Paths of the include folders.** A relative path (`include`) and `${workspaceFolder}` are taken
from the folder of the workspace that holds the file.

**Hiding one kind of warning.** Every message of the compiler starts with a code: in
`W0001  Ambiguous reference: 'cTitle'` the code is `W0001`. To stop seeing it:

1. Open the Settings editor and search for `ignoreWarnings`.
2. Click **Add Item**, type `W0001` and press **OK**. Repeat for each code (`W0032`...).
3. The open files are validated again and the warning disappears.

Only warnings can be hidden; errors always show, since a file with an error does not compile.
`harbour.warningLevel` does not replace this: it chooses by level, and `W0001` comes from level 1
up. To hide a warning only from the Problems list (keeping it underlined), type `!W0001` in the
filter of the Problems panel instead.

## Diagnostics while you type

These checks do not need the compiler: they run on the text, as you type.

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.diagnostics.unusedVariables` | `hint` | `LOCAL` and `STATIC` variables and parameters never used, or only assigned. `hint` shows them faded; `warning` also lists them in Problems; `off` turns it off |
| `harbour.diagnostics.unusedFunctions` | `hint` | `STATIC FUNCTION` / `STATIC PROCEDURE` never called in their file. Same values |
| `harbour.diagnostics.explanationLanguage` | `auto` | Language of the pages that explain a compiler message (hover and **Explain**): `auto` (the language of VS Code), `en` or `pt-br` |

## Completion and navigation

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.libraryPaths` | `[]` | Folders with the sources of libraries (FiveWin's `source`, for example). Their classes and functions are offered by completion, including the members after `object:` |
| `harbour.workspaceDepth` | `0` | How many levels of sub-folders of the workspace are read for sources. `0` reads only the files of the workspace folder itself |
| `harbour.decorator` | `true` | Highlights the pair of a structure (`IF` / `ENDIF`, `FOR` / `NEXT`...) when the cursor is on one of them |

## Formatter

The formatter runs with **Format Document** (`Shift+Alt+F`), on a selection
(**Format Selection**) and on save (`editor.formatOnSave`; with `editor.formatOnSaveMode` set to
`modifications`, only the lines changed).

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.formatter.indent.funcBody` | `true` | Indents the body of functions and procedures |
| `harbour.formatter.indent.variables` | `true` | Indents `LOCAL`, `PRIVATE`... inside the function |
| `harbour.formatter.indent.logical` | `true` | Indents inside `IF` |
| `harbour.formatter.indent.cycle` | `true` | Indents inside `FOR` and `WHILE` |
| `harbour.formatter.indent.switch` | `true` | Indents inside `SWITCH` and `DO CASE` |
| `harbour.formatter.indent.case` | `true` | Indents the body of each `CASE` |
| `harbour.formatter.replace.not` | `use !` | `.NOT.` and `!`: `use !`, `use .not.` or `ignore` (leave as written) |
| `harbour.formatter.replace.asterisk` | `use //` | Line comments (`*`, `//`, `&&` at the start of a line): `use //`, `use *`, `use &&` or `ignore` |
| `harbour.formatter.replace.amp` | `use //` | Comments after code (`&&` or `//`): `use //`, `use &&` or `ignore` |
| `harbour.formatter.case.commands` | `ignore` | Case of the keywords and of the words of the commands of the included files (`REDEFINE`, `DEFINE DIALOG`): `upperCase`, `lowerCase` or `ignore` |
| `harbour.formatter.case.directives` | `ignore` | Case of `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `false` | Space inside the parentheses of calls: `Foo( x )` |
| `harbour.formatter.spaces.assignment` | `false` | Spaces around `:=`, `+=`... |
| `harbour.formatter.spaces.comma` | `false` | Space after a comma |
| `harbour.formatter.blankLine.beforeReturn` | `false` | A blank line before the `RETURN` that ends a routine |

## Screen designer

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.designer.libraries` | `[]` | Libraries of components: `*.harbour-designer.json` files, with a relative path from the workspace. The **Libraries...** button of the designer opens this setting |
| `harbour.designer.openPrgIn` | `tab` | Where the `.prg` of a screen opens (**F7**): `tab` (in place of the designer) or `beside` (next to it) |
| `harbour.designer.panelSide` | `right` | Side of the **Components** and **Properties** panels. Also changed by the buttons at the top of the panels |
| `harbour.designer.panelLayout` | `stacked` | `stacked` (one below the other) or `tabs`. Also changed by the buttons at the top of the panels |
| `harbour.designer.paletteOrder` | `original` | Order of the **Components** panel: `original` (the order of the libraries), `ascending` (A → Z) or `descending` (Z → A). Also changed by the button **⇅** at the top of the panels |
| `harbour.designer.paletteGroups` | `true` | Keeps the **Components** panel divided in groups when sorted; `false` shows one list. Also changed by the button **⇅** at the top of the panels |
| `harbour.designer.propertiesOrder` | `original` | Order of the clauses in the **Properties** panel; the fixed fields (component, text, ID, position, variable) stay at the top. Also changed by the button **⇅** at the top of the panels |
| `harbour.designer.measurements` | `drag` | When the distances to the nearest controls and edges are shown: `drag` (while moving or resizing), `selected` (also while controls are selected), `alt` (also while <kbd>Alt</kbd> is held; with the mouse over another control, the distance to it) or `off`. Also changed by the measurements button of the toolbar (key <kbd>M</kbd>) |
| `harbour.designer.measurementUnit` | `pixels` | Unit of the measurements: `pixels` (of the window when the program runs) or `dialog` (dialog units of the `.rc`, the numbers of the properties panel). Also changed by the **px** / **DLU** button of the toolbar |
| `harbour.designer.updateRcOnSave` | `ask` | When the `.prg` of a screen is saved, bring the clauses changed in its region back to the `.rc`: `ask`, `always` or `never` |
| `harbour.designer.updatePrgOnSave` | `ask` | When the `.rc` is saved in the designer, update the `.prg` of its screens: `ask`, `always` or `never` |
| `harbour.designer.idNumbering` | `screen` | How the ID of a new control is counted. See below |
| `harbour.designer.idGroups` | 5 groups | The first ID of each kind of control. See below |

The order of the panels, their place and the measurements are chosen with the buttons of the
designer and kept in the **User** settings, so they are the same for every screen.

## IDs of new controls (screen designer)

Every control of a `.rc` has an ID (`101`, `501`...), used by the `REDEFINE ... ID` of the code.
When a control is added, pasted, duplicated or moved to a window where its ID is taken, the
designer gives it the next ID of its **group**:

| Group (default) | First ID | Components | Window classes |
| :-------------- | :------- | :--------- | :------------- |
| `01 Input fields` | `101` | GET, MULTIGET, CHECKBOX, RADIO, COMBOBOX, LISTBOX, DTPICKER, RICHEDIT | `Edit`, `ComboBox`, `ListBox`, `SysDateTimePick32`, `RichEdit20A` |
| `02 Lists and grids` | follows `01` | XBROWSE, TREEVIEW | `TxBrowse`, `SysTreeView32`, `SysListView32` |
| `03 Static and containers` | `1001` | GROUP, FOLDEREX, IMAGE, BITMAP, METER | `TFolderex`, `TFolder`, `TImage`, `TBitmap`, `msctls_progress32` |
| `04 Buttons` | `501` | BUTTON, BTNBMP | `Button`, `TBtnBmp` |
| `05 Labels` | `4001` | SAY | `Static` |

The components of the default groups are the ones of the **Windows / FiveWin** group of the
palette. The components of a library go to a group by their `idGroup` (see
[The group in a library of components](#the-group-in-a-library-of-components)), by being listed in
`components`, or by their window class; the [example below](#changing-the-groups) lists some.

The next ID is **one more than the highest ID of the group**: with fields `101` to `129` the next
field is `130`, even in another tab. An ID already used by any control (of any group) is skipped.
IDs that already exist are never changed.

### Whole screen or each window

`harbour.designer.idNumbering`:

- `screen` (default): the dialog and the pages of its tabs count together. A field added to the
  second tab continues after the fields of the first one, and an ID never repeats in the screen.
- `window`: each window counts alone (the dialog, and each page of a tab). The second tab starts
  again at `101`. FiveWin accepts the same ID in two pages, since each page is its own dialog.

### Changing the groups

The groups are a list of objects, so they are edited in settings.json:

1. Open the Settings editor, search for `idGroups` and click **Edit in settings.json**. VS Code
   writes the current list there; change it.
2. Save. The next control added in the designer already follows the new groups.

Each group has:

| Field | Meaning |
| :---- | :------ |
| `name` | Name of the group. Used by `follows` and by `idGroup` of a library. Required |
| `start` | First ID of the group's controls. Without `start` (and without `follows`): `101` |
| `follows` | Name of another group: this group continues the sequence of that one (the browses after the fields: `101`, `102`, browse `103`, field `104`...). `start` is then ignored |
| `components` | Names of the components of the group (`GET`, `BUTTON`), as shown in the tooltip of the palette |
| `classes` | Window classes of the group (`Edit`, `Button`), as in the **Class** property. Used for a component that no group lists by name |

How a control finds its group, in this order:

1. the `idGroup` of its component in the library (see below);
2. the group that lists the component in `components`;
3. the group that lists its window class in `classes`;
4. otherwise, the **first** group of the list.

An example: labels without their own number range, and the buttons of a company library starting
at `901`:

```jsonc
"harbour.designer.idGroups": [
  { "name": "Fields", "start": 101, "classes": ["Edit", "ComboBox", "ListBox", "Static"] },
  { "name": "Grids", "follows": "Fields", "components": ["XBROWSE", "MYGRID"] },
  { "name": "Frames", "start": 1001, "components": ["GROUP", "FOLDEREX"] },
  { "name": "Buttons", "start": 901, "components": ["MYBUTTON"], "classes": ["Button"] }
]
```

To go back to the default groups, remove `harbour.designer.idGroups` from settings.json (or use
**Reset Setting** in the gear of the setting). An **empty** list (`[]`) numbers as the first
versions of the designer: labels (`Static`) from `4001`, every other control from `101`.

### The group in a library of components

A library (`*.harbour-designer.json`) can say the group of a component with `idGroup`, so the
project does not have to list it in the settings:

```json
{ "name": "MYGRID", "className": "TxBrowse", "idGroup": "02 Lists and grids", "redefine": "..." }
```

`idGroup` must be the `name` of a group of the settings; a name that no group has is ignored.

## Troubleshooting

| What happens | Why, and what to do |
| :----------- | :------------------ |
| A setting changed but nothing changed | It is in another level or profile: see in the Settings editor whether the **Workspace** tab has the same setting (it wins over **User**), and check the profile |
| A list of texts does not work | Each item must be one value: see [Editing each kind of setting](#editing-each-kind-of-setting) |
| `Can't open #include file` in every file | `harbour.extraIncludePaths` is missing the folder of the includes, or `harbour.compilerExecutable` points to another compiler |
| The settings.json shows a red squiggle | The value does not have the expected form (a number in quotes, a text where a list is expected). Hover it to read what is expected |
| A new control got an unexpected ID | Its component is in another group: hover the component in the palette to see its name and class, and add it to the right group in `harbour.designer.idGroups` |
| The groups in settings.json are not used | A group without `name` is skipped, and so is a second group with a name already used. `follows` must be the exact `name` of another group |
