# Drawing the screen

How to add, move, align and measure the controls, number them and set the order of the
<kbd>Tab</kbd> key. To fill in what each control does, see [Properties, tabs and components](./properties).

## IDs of new controls

A control added, pasted or duplicated gets the next ID of its group: input fields from `101`,
buttons from `501`, frames and folders from `1001`, labels from `4001`. The next ID is one more than
the highest of the group **in the whole screen**, the dialog and its tabs together: a field added
to the second tab continues after the fields of the first one. An ID already used is skipped; the
IDs that already exist do not change.

The groups, their first IDs and the components of each one are settings
(`harbour.designer.idGroups`), and so is counting each window on its own
(`harbour.designer.idNumbering`: `window`). A library can put its components in a group with
`idGroup`. Step by step below.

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


## Mouse and keyboard

| To | Do |
| :- | :- |
| Add a component | Drag it from the palette, or double-click it in the palette |
| Select several | <kbd>Shift</kbd>+click, or drag a rectangle on the empty dialog; <kbd>Ctrl</kbd>+<kbd>A</kbd> selects all |
| Move | Drag, or the arrow keys (one unit; with <kbd>Shift</kbd>, one grid step) |
| Resize | Drag a handle, or <kbd>Ctrl</kbd>+arrows (right/left change the width, down/up the height) |
| Move freely, without grid and guides | Hold <kbd>Alt</kbd> while dragging |
| Go to the next / previous control | <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (in tab order) |
| Cut, copy, paste, duplicate | <kbd>Ctrl</kbd>+<kbd>X</kbd>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>. Paste goes to the dialog or tab page being edited |
| Delete | <kbd>Delete</kbd> |
| Clear the selection, leave a tab page | <kbd>Esc</kbd> |
| Align or give the same size | Select the controls, then the toolbar buttons (they follow the first selected) |
| Set the tab order | **Tab order** (<kbd>T</kbd>): click the controls in the order you want, or reorder them in the **Tab order** panel; <kbd>Esc</kbd> ends. See [Tab order](./drawing#tab-order) |

While a control is moved or resized, red guide lines show when an edge or the center lines up
with another control or with the dialog, and the control sticks to them.

## Measurements

While you move or resize a control, orange lines show **how far it is** from what is around it: on
each side, the distance to the nearest control in the same row (left and right) or column (up and
down), or to the edge of the window when there is nothing in the way. A control inside a group box
measures to the inner edge of the box. With these numbers you can leave the same space between the
fields of a screen without counting grid dots, and see when a field is too close to another or to
the border.

[![While a field is dragged, orange lines show its distance to the edges of the dialog and to the other controls](/images/designer-measurements.png)](/images/designer-measurements.png)

- **The label counts.** The label a component draws next to its control (the `LABEL` of a
  `EXGET`, see [Labels drawn with the control](./properties#labels-drawn-with-the-control)) is part of the
  control for the measurements, so a field is not put against the label of the next one.
- **Equal spacing** is shown in pink with `=`: when the control is at the same distance on both
  sides (centered between two controls or edges), or when its gap repeats the next gap on that side
  (three or more controls evenly spaced).
- **The unit** is the button next to the measurements (**px** / **DLU**): **px** are the pixels of
  the window when the program runs (the default); **DLU** are the dialog units written in the `.rc`
  and shown in X, Y, width and height of the properties panel. In the `.rc` a dialog unit is 1.5
  pixels across and about 1.6 pixels down (8 point font), so 10 DLU across are 15 px.

The measurements button of the toolbar (also the key <kbd>M</kbd>) changes **when** they are shown;
each click goes to the next mode:

| Mode (button) | The measurements show |
| :------------ | :-------------------- |
| **Dragging** (default) | While a control is moved or resized |
| **Selection** | Also whenever controls are selected, without dragging (useful with the arrow keys) |
| **Alt** | Also while <kbd>Alt</kbd> is held with controls selected. With the mouse over another control, only the distance between the selection and that control (to the inner edges when that control is a group box around the selection) |
| **Off** | Never |

The mode and the unit are kept for every screen in the settings `harbour.designer.measurements`
(`drag`, `selected`, `alt`, `off`) and `harbour.designer.measurementUnit` (`pixels`, `dialog`).
<kbd>Alt</kbd> while dragging still moves the control freely, without the guides.

**Shortcuts of the designer.** They are keys VS Code does not use in this editor, so nothing
else changes; the letters work while the cursor is not in a field (<kbd>Esc</kbd> leaves a field).
The buttons show their key in the tooltip.

| Key | Does |
| :-- | :--- |
| <kbd>F7</kbd> | Open the `.prg` of the screen |
| <kbd>Shift</kbd>+<kbd>F7</kbd> | Generate / update the `.prg` |
| <kbd>T</kbd> | Tab order on / off |
| <kbd>C</kbd> | Search in Components |
| <kbd>P</kbd> | Search in Properties |
| <kbd>G</kbd> | Grid and guides on / off |
| <kbd>M</kbd> | Next mode of the measurements (dragging, selection, Alt, off) |
| <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom in / out / 100% |

The search boxes of **Components** and **Properties** have a **×** button that clears them.

## Tab order

The order in which <kbd>Tab</kbd> and <kbd>Enter</kbd> move the focus is the order of the
controls of the dialog (or of the page of a tab) in the `.rc`; the `.prg` writes the `REDEFINE`
lines in the same order. To change it, click **Tab order** (<kbd>T</kbd>): each control shows its
number and the **Tab order** panel takes the place of **Components** (in tabs layout, it is a
third tab). Then:

- drag a row of the panel to another place;
- or use the **↑** / **↓** arrows of a row;
- or click the controls on the screen in the order you want (the first one clicked becomes 1).

<kbd>Esc</kbd> or <kbd>T</kbd> ends. In a screen with tabs, open the tab first: each page has its
own order.

[![In tab order mode each control shows its number, and the Tab order panel lists them in that order](/images/designer-tab-order.png)](/images/designer-tab-order.png)

