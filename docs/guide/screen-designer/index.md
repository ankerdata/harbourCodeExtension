# The screen designer

## Why

A FiveWin screen made with a `.rc` has two halves that must match:

- the **`.rc`**, with each control and its position, written as text:
  `CONTROL "", 101, "Edit", WS_CHILD | WS_VISIBLE | WS_BORDER, 10, 20, 80, 12`;
- the **`.prg`**, with a `REDEFINE ... ID 101 OF oDlg` for each control.

Doing this by hand is slow and error-prone: you guess positions in dialog units, compile and run the
program just to see the screen, keep the IDs equal in two files, and type every `REDEFINE`. A missing
or repeated ID only shows up as an error when the screen opens.

## What it does

- Shows the dialogs of a `.rc` as they will look, and lets you **draw them with the mouse**: drag
  components from a palette, move, resize, align and measure, and set their properties in a panel.
- **Writes the `.rc` for you.** It stays a normal `.rc`, compiled by `brc32` / `rc` as before; you can
  still open it as text. Compiled `.res` files cannot be opened or converted.
- **Writes the `.prg` that opens the screen**: variables, `DEFINE DIALOG ... RESOURCE`, one `REDEFINE`
  per control, in the right order. And it keeps the two in step: change the screen, update the code;
  change the clauses in the code, the screen follows.
- Knows **your own components** (the commands of your `.ch` files) through
  [libraries of components](./libraries).
- Warns about **problems** while you draw: repeated IDs, two fields bound to the same column, required
  clauses left empty, missing pages.

## How a FiveWin screen works

```
  screen.rc  ──(resource compiler: brc32 / rc)──►  screen.res ──┐
                                                                 ├──► program.exe
  screen.prg ──(Harbour compiler)─────────────────►  screen.obj ─┘

  screen.prg:  DEFINE DIALOG oDlg RESOURCE "SCREEN"     ← the dialog of the .rc, by its name
               REDEFINE GET cName ID 101 OF oDlg         ← the control 101 of that dialog
               ACTIVATE DIALOG oDlg CENTERED
```

The designer edits the `.rc` (top line) and writes the code of the `.prg` (bottom line). Compiling does
not change.

## Your first screen

1. In the Explorer, right-click the folder of the screen and choose **Harbour: New screen (.rc)** (also
   in the Command Palette).
2. Type the name of the dialog (for example `CLIENTS`; it is also the name of the file) and the title
   of the window. Answer **Yes** to create the `.prg` too, and type the name of the function that will
   open the screen and where to save it.
3. The designer opens. Drag a **Field** from the **Components** palette to the dialog (or double-click
   it in the palette).
4. With the field selected, look at the **Properties** panel: change the **Text**, and below, fill in
   the clauses of the command (`PICTURE`, `VALID`...). Text values are typed **without quotes**.
5. Add a **Button** the same way.
6. Save with <kbd>Ctrl</kbd>+<kbd>S</kbd>: the `.rc` is written.
7. Click **Generate / update the .prg** (<kbd>Shift</kbd>+<kbd>F7</kbd>). Open the `.prg`
   (<kbd>F7</kbd>): the function is there, with a `REDEFINE` for the field and the button.
8. Compile and run as usual.

When the screen changes, save and generate again: only the part the designer wrote is replaced (see
[The code of the screen](./code)).

[![Right-click on a folder of the Explorer with the item Harbour: New screen (.rc) marked](/images/designer-new-screen-menu.png)](/images/designer-new-screen-menu.png)

## Open an existing screen

Right-click a `.rc` file and choose **Harbour: Open in screen designer**, or open the `.rc` and click
the designer button at the top right of the editor. The text editor stays the default for `.rc` files;
both show the same file, so you can switch between them. Undo (<kbd>Ctrl</kbd>+<kbd>Z</kbd>), redo and
save work as in the text editor. A `.rc` with more than one dialog shows a list of the dialogs in the
toolbar.

[![Right-click on a .rc file with the item Harbour: Open in screen designer marked](/images/designer-open-existing-menu.png)](/images/designer-open-existing-menu.png)

## The parts of the designer


[![The screen designer with its parts marked: Toolbar, Dialog, Components, Properties and Non-visual components](/images/designer-parts.png)](/images/designer-parts.png)

| Part | What it is for |
| :--- | :------------- |
| Toolbar (top) | Dialog of the file, **Go to...** (type part of the ID, component, name or text and pick it: the control is selected, in its tab, and shown; each item is `ID (COMPONENT) - name`, with the variable typed in the panel, the field or the first 15 characters of the text, and the tab at the end), align and size buttons, grid, **Tab order**, **Measurements** and their unit (**px** / **DLU**), zoom, **Copy REDEFINE** / **Insert REDEFINE**, **Generate / update the .prg**, **Open the .prg**, the dialog variable used in the code (`oDlg`) and **Libraries...** (opens the setting of the libraries). |
| Dialog (center) | The screen. Click a control to select it; click the empty dialog to select the dialog. |
| Tray (under the dialog) | Non-visual components: datasets, search windows... |
| Components | The palette, in groups, with a search box. |
| Properties | The properties of the selected control, of the selected non-visual component, or of the dialog when nothing is selected, with a search box: type part of a name (`max`) to see only the matching properties, clauses and tabs. |

The group **Windows / FiveWin** of the palette is always there, with the names in the language of
VS Code (the command stays in the name, so searching `GROUP` or "group box" both work):

| Component | Command written | Notes |
| :-------- | :-------------- | :---- |
| Text, Field, Memo | `SAY`, `GET`, `GET ... MEMO` | |
| Button, Check box, Radio button | `BUTTON`, `CHECKBOX`, `RADIO` | |
| Group box | (none: it is only a frame of the `.rc`) | |
| Combo box, List box | `COMBOBOX`, `LISTBOX` | |
| Browse, Folder, Progress bar | `XBROWSE`, `FOLDEREX`, `METER` | |
| Button with image | `BTNBMP` (`RESOURCE`, `FILE`, `ACTION`, `LAYOUT`...) | The variable can be emptied |
| Image, Bitmap | `IMAGE`, `BITMAP` (`FILE`, `RESOURCE`, `ADJUST`...) | The variable can be emptied |
| Date picker | `DTPICKER` | Adds `#include "dtpicker.ch"` |
| Tree | `TREEVIEW` | |
| Formatted text | `RICHEDIT` | Adds `#include "richedit.ch"` and `LoadLibrary( "riched20.dll" )` before the dialog: without it the dialog does not open |

The **Components** and **Properties** panels are on the right, one below the other. The buttons at
the top of the panels move them to the other side (**⇤** / **⇥**) and show them as tabs
(**❐**, *Components | Properties*; selecting a control opens its properties) or one below the other
again (**☰**). The choice is kept for every screen in the settings `harbour.designer.panelSide`
(`right`, `left`) and `harbour.designer.panelLayout` (`stacked`, `tabs`).

The button **⇅**, next to them, opens the order of the panels: **Components** in the
**Original order** (of the libraries), **A → Z** or **Z → A**, and **Divide in groups** on or off
(off: one list); the clauses of **Properties** in the same three orders (the fixed fields, such as
text, ID and position, stay at the top). The button is highlighted while an order is not the
original one. The order is kept for every screen in the settings `harbour.designer.paletteOrder`,
`harbour.designer.paletteGroups` and `harbour.designer.propertiesOrder`.


## Learn more

- [Drawing the screen](./drawing): mouse and keyboard, guides, measurements, IDs, tab order.
- [Properties, tabs and components](./properties): the clauses, tabs, datasets, the component that
  opens the screen.
- [The code of the screen](./code): the `.prg`, the way back from the code, the problems found.
- [Your own components](./libraries): libraries of components for your `.ch` commands.
