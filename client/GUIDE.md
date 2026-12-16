# Beginner's guide: class completion and the screen designer

This guide is for you if you are starting with Harbour, VS Code or this extension. It explains,
step by step, two features of the extension:

1. **[Completion of class members](#2-completion-of-class-members)**: after `oObject:` the editor
   lists only what that object really has.
2. **[The screen designer](#3-the-screen-designer)**: you draw the windows (dialogs) of a `.rc` file
   with the mouse, and the extension writes the `.rc` and the code that opens them.

For each part you will find **why it exists** (the problem it solves), **what it does**, and **how to
use it**. The [README](README.md) has the full reference and [SETTINGS.md](SETTINGS.md) every
setting; this guide is the place to start.

**Contents**

- [1. A few words first](#1-a-few-words-first)
- [2. Completion of class members](#2-completion-of-class-members)
- [3. The screen designer](#3-the-screen-designer)
- [4. Settings you may want to change](#4-settings-you-may-want-to-change)
- [5. Questions and problems](#5-questions-and-problems)

---

## 1. A few words first

You do not need to know all of this by heart; come back here when a word is new.

| Word | What it means |
| :--- | :------------ |
| **Harbour / xHarbour** | The programming language (a modern Clipper). Source files end in `.prg`. |
| **`.ch` file** | An include file. It has `#define` constants and `#xcommand` / `#command` rules: they create *commands* such as `DEFINE DIALOG oDlg ...`, which the compiler turns into normal code. |
| **Class, object, member** | A class (`TDialog`) describes a kind of object. An object (`oDlg`) is one of them. Its **members** are its `DATA` (values) and `METHOD`s (actions): `oDlg:End()`. |
| **Parent class** | `CLASS TMyButton FROM TButton`: `TMyButton` has everything `TButton` has, plus its own members. |
| **FiveWin** | A popular library of windows, buttons, fields and grids for Harbour. Many examples here use it, but the extension works with any library. |
| **`.rc` file** | A *resource script*: a text file that describes the windows of the program (each window is a **dialog**, each field or button inside it a **control**). |
| **`.res` file** | The `.rc` compiled by a resource compiler (`brc32`, `rc`). It goes inside the `.exe`. |
| **ID** | The number of a control in the `.rc` (`101`). The code finds the control by it. |
| **`REDEFINE`** | The FiveWin way to use a control drawn in the `.rc`: `REDEFINE GET cName ID 101 OF oDlg` connects the control `101` to the variable `cName`. |
| **Dialog units (DLU)** | The unit of the positions and sizes in a `.rc`. They grow with the font of the window, so the screen looks the same on every computer. |
| **Command Palette** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> in VS Code: type part of the name of any command. |
| **Settings** | <kbd>Ctrl</kbd>+<kbd>,</kbd>. **User** settings are yours, for every project; **Workspace** settings belong to the project folder (`.vscode/settings.json`) and are shared with your team. See [SETTINGS.md](SETTINGS.md). |

---

## 2. Completion of class members

### Why it exists

When you type `oBrw:` the editor shows a list of what you can write next. Before this feature, that
list had **every** method and data of **every** class of the project: hundreds of names, most of
them from other classes. It was easy to pick a name the object does not have, and you only found
out when the program stopped with *"Message not found"*.

### What it does

After `oObject:` the list has only the members of the class of that object **and of its parent
classes**. If the class cannot be found, the list is the old one (every member), so you never lose
anything.

Inside a command (`REDEFINE GET ... |`), <kbd>Ctrl</kbd>+<kbd>Space</kbd> lists the **clauses** of
that command first (`PICTURE`, `VALID`, `WHEN`...), read from its `#xcommand` rule.

### Try it in two minutes

1. Open a `.prg` of your project.
2. Write:

   ```harbour
   LOCAL oFont := TFont():New( "Tahoma", 0, -11 )
   oFont:
   ```

3. After the `:` the list opens by itself (or press <kbd>Ctrl</kbd>+<kbd>Space</kbd>). It shows the
   members of `TFont` only.

Classes written in your project work without any setup.

### Classes of a library (FiveWin, for example)

The sources of a library are usually outside your project folder, so the extension does not know
them. Tell it where they are:

1. <kbd>Ctrl</kbd>+<kbd>,</kbd> → tab **Workspace** → search `harbour.libraryPaths` →
   **Edit in settings.json**.
2. Add the folder with the `.prg` files of the library:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   A path that does not start with a drive starts at the project folder (`"..\\fwh\\source"`).
3. Wait a few seconds: the folder is read once, in the background.

Now `oDlg:` after `DEFINE DIALOG oDlg` shows the members of `TDialog` and of `TWindow`, its parent.

### How the extension knows the class of an object

It reads your code the way you would:

| You wrote | The class is |
| :-------- | :----------- |
| `oBrw := TXBrowse():New( oDlg )` | `TXBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` (useful when the object comes from a parameter) |
| `::` or `Self` inside a `METHOD` | the class of that method (`::Super`: its parent) |
| `DEFINE DIALOG oDlg ...` | the class the command creates, read from its `#xcommand` rule |
| `oDs := CreateDataSet()` | the class of the object that function returns |
| `oBrw:oFont:` | the class of the `DATA oFont` (`AS CLASS TFont`, or the object created in it) |

### Clauses of commands

Commands have many optional parts, and nobody remembers all of them. With the cursor inside a
command, press <kbd>Ctrl</kbd>+<kbd>Space</kbd>:

1. The clauses of that command come first in the list.
2. Choose one: it is written with a place for each value (`PICTURE cPicture`), already selected.
   Type the value and press <kbd>Tab</kbd> to go to the next one.
3. Clauses you already wrote in the command are not offered again.

They come from the `.ch` files your `.prg` includes, so they work with your own commands too. A new
clause in a `.ch` appears as soon as you save the `.ch`.

### When the list still shows every member

The class was not found. Check, in this order:

1. Is the object created in the same file? If it comes from a parameter or from another function,
   declare it: `LOCAL oBrw AS CLASS TXBrowse`.
2. Is the class in a library? Add its folder to `harbour.libraryPaths`.
3. Is the object created by a command? The `.ch` of that command must be `#include`d in the file.

---

## 3. The screen designer

### Why it exists

A FiveWin screen made with a `.rc` has two halves that must match:

- the **`.rc`**, with each control and its position, written as text:
  `CONTROL "", 101, "Edit", WS_CHILD | WS_VISIBLE | WS_BORDER, 10, 20, 80, 12`;
- the **`.prg`**, with a `REDEFINE ... ID 101 OF oDlg` for each control.

Doing this by hand is slow and error-prone: you guess positions in dialog units, compile and run
the program just to see the screen, keep IDs equal in two files, and type every `REDEFINE`. A
missing or repeated ID only shows up as an error when the screen opens.

### What it does

- Shows the dialogs of a `.rc` as they will look, and lets you **draw them with the mouse**: drag
  components from a palette, move, resize, align, and set their properties in a panel.
- **Writes the `.rc` for you**. The file stays a normal `.rc`, compiled as before; you can still
  open it as text.
- **Writes the `.prg` that opens the screen**: variables, `DEFINE DIALOG ... RESOURCE`, one
  `REDEFINE` per control, in the right order. And it keeps the two in step: change the screen,
  update the code.
- Knows **your own components** (your `.ch` commands) through *libraries of components*.
- Warns about **problems** while you draw: repeated IDs, two fields bound to the same column,
  required clauses left empty.

### How a FiveWin screen works (the big picture)

```
  screen.rc  ──(resource compiler: brc32 / rc)──►  screen.res ──┐
                                                                 ├──► program.exe
  screen.prg ──(Harbour compiler)─────────────────►  screen.obj ─┘

  screen.prg:  DEFINE DIALOG oDlg RESOURCE "SCREEN"     ← the dialog of the .rc, by its name
               REDEFINE GET cName ID 101 OF oDlg         ← the control 101 of that dialog
               ACTIVATE DIALOG oDlg CENTERED
```

The designer edits the `.rc` (top line) and writes the code of the `.prg` (bottom line). Compiling
does not change: you still compile the `.rc` and the `.prg` as you always did.

### Your first screen

1. In the Explorer, right-click the folder where the screen will be and choose
   **Harbour: New screen (.rc)**.
2. Type the name of the dialog (for example `CLIENTS`; it is also the name of the file) and the
   title of the window. Answer **Yes** to create the `.prg` too, and type the name of the function
   that will open the screen.
3. The designer opens. On the right is the **Components** palette. Drag a **Field** to the dialog
   (or double-click it in the palette).
4. With the field selected, look at the **Properties** panel: change the **Text**, and below, fill
   in the clauses of the command (`PICTURE`, `VALID`...). Clause values are typed **without quotes**
   (see [Filling in the properties](README.md#filling-in-the-properties)).
5. Add a **Button** the same way.
6. Save with <kbd>Ctrl</kbd>+<kbd>S</kbd>. The `.rc` is written.
7. Click **Generate / update the .prg** in the toolbar (<kbd>Shift</kbd>+<kbd>F7</kbd>). Open the
   `.prg` (<kbd>F7</kbd>): the function is there, with a `REDEFINE` for the field and the button.
8. Compile and run as usual.

To open a screen that already exists: right-click the `.rc` → **Harbour: Open in screen designer**.
Undo (<kbd>Ctrl</kbd>+<kbd>Z</kbd>) and redo work as in any editor.

### A tour of the designer

| Part | What it is for |
| :--- | :------------- |
| **Toolbar** (top) | The dialog of the file, **Go to...**, align and same size, grid, **Tab order**, **measurements** and their unit, zoom, **Copy / Insert REDEFINE**, **Generate / update the .prg**, **Open the .prg**. Hover a button to see its name and key. |
| **Dialog** (center) | The screen. Click a control to select it; click the empty dialog to select the dialog itself. |
| **Tray** (under the dialog) | Components that have no window: datasets, search windows. |
| **Components** (right) | The palette, in groups, with a search box (key <kbd>C</kbd>). |
| **Properties** (right) | Everything about the selected control, with a search box (key <kbd>P</kbd>). |

The two panels can go to the left (**⇤** / **⇥**), become tabs (**❐**), and be sorted A → Z
(**⇅**). Your choice is kept for every screen.

**Go to...** finds a control in a big screen: type part of its ID, component, name or text and pick
it. Each item reads `108 (GET) - cName - 2-Address`: ID, component, name, and the tab it is in.

### Placing controls

| To | Do |
| :- | :- |
| Add | Drag from the palette, or double-click the component |
| Select several | <kbd>Shift</kbd>+click, or drag a rectangle on the empty dialog |
| Move | Drag, or the arrow keys (with <kbd>Shift</kbd>, one grid step) |
| Resize | Drag a small square at the border, or <kbd>Ctrl</kbd>+arrows |
| Align / same size | Select the controls, then the toolbar buttons (they follow the first one selected) |
| Move freely | Hold <kbd>Alt</kbd> while dragging (no grid, no guides) |
| Copy, paste, duplicate, delete | <kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>, <kbd>Delete</kbd> |

**Guides.** While you drag, red lines appear when an edge or the center of the control lines up
with another control or with the dialog, and the control "sticks" there. That is how you line up a
column of fields.

### Measurements

**Why.** A screen looks tidy when the spaces are the same: the same gap between every field, the
same margin on every side. Counting grid dots to get that is slow, and the label of a field is easy
to forget.

**What.** Orange lines with a number show the distance from the selected control to what is
nearest on each side: another control in the same row or column, the inner edge of a group box, or
the edge of the window. When two distances are equal, they turn pink with `=`, so you know at a
glance that a field is centered, or that three fields are evenly spaced. The label a component
draws next to its field (a `LABEL` clause) counts as part of the field.

**How.**

1. Drag a control: the measurements appear while you move it and disappear when you let go.
2. The toolbar button **Measurements** (key <kbd>M</kbd>) changes when they appear. Each click goes
   to the next mode:

   | Mode | When you see them |
   | :--- | :---------------- |
   | **Dragging** (default) | While moving or resizing |
   | **Selection** | Also while a control is selected: good with the arrow keys, one step at a time |
   | **Alt** | Also while you hold <kbd>Alt</kbd>. Hold <kbd>Alt</kbd> and point at another control to see only the distance between the two |
   | **Off** | Never |

3. The button next to it switches the unit: **px** (pixels of the window when the program runs;
   the default) or **DLU** (the dialog units of the `.rc`, the same numbers as X, Y, width and
   height in the properties). Use **px** to talk about what the user sees, **DLU** to type exact
   positions in the properties.

### Tab order

The order in which <kbd>Tab</kbd> and <kbd>Enter</kbd> move between fields is the order of the
controls in the `.rc`. Click **Tab order** (<kbd>T</kbd>): each control shows its number. Click the
controls in the order you want, or drag the rows of the **Tab order** panel. <kbd>Esc</kbd> ends.
The `.prg` writes the `REDEFINE` lines in this order too.

### IDs: why the numbers follow groups

Every new control gets the next free ID of its **group**: input fields from `101`, buttons from
`501`, frames and folders from `1001`, labels from `4001`. Looking at an ID you know what kind of
control it is, and the IDs of a screen do not mix. The groups are a setting
(`harbour.designer.idGroups`); see [SETTINGS.md](SETTINGS.md#ids-of-new-controls-screen-designer).

### Tabs (folders)

1. Drag a **Folder** to the dialog.
2. In its properties, the **Tabs** section changes the text of each tab, adds (**+ Add tab**) and
   removes (**×**) tabs.
3. Click a tab to edit its page, and drop components on it. <kbd>Esc</kbd> goes back to the dialog.

Each page is a small dialog of its own in the `.rc` (named after the screen + A, B, C...). Fields
drawn before the folder can be dragged onto the open page.

### Datasets and other components without a window

Some components are objects with no window (a dataset that loads and saves a record, a search
window). They go to the **tray** under the dialog: drag one there, give it a name (`oDsClient`) and
fill in its clauses. Then, in a field, type that name in the clause that uses it (`DATASET`). The
`.prg` creates it before the dialog.

### The .prg of the screen

**Generate / update the .prg** writes the function that opens the screen between two marks:

```harbour
FUNCTION Clients()

    // designer:begin CLIENTS
    LOCAL oDlg
    LOCAL cName := Space( 20 )
    DEFINE DIALOG oDlg RESOURCE "CLIENTS" TITLE "Clients"
    REDEFINE GET cName ID 101 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED      // your code: never touched

RETURN NIL
```

- **Only the code between the marks is replaced** when you update. Everything else (your
  `ACTIVATE`, other functions, comments) is kept.
- **Both ways.** Saving the `.rc` can update the `.prg`, and saving the `.prg` brings the clauses you
  changed between the marks back to the screen. Both ask first; the settings
  `harbour.designer.updatePrgOnSave` and `harbour.designer.updateRcOnSave` change that.
- A `.prg` written by hand (without the marks) is never overwritten by surprise: the designer asks
  whether to add a function at the end, insert at the cursor, replace the file or create a new one.

### Problems found while you draw

Some mistakes would only show up when the program opens the screen. The designer finds them
earlier, outlines the control in red and lists them in the **Problems** panel of VS Code:

- two controls with the same ID in the same window;
- two fields bound to the same column of the same dataset (they would lose their value), when
  the library of the components declares that rule;
- a clause that another clause needs, left empty (also declared by the library);
- a folder whose pages are missing from the `.rc`.

### Your own components (libraries)

The palette knows the controls of Windows and FiveWin. To draw **your** components (the commands of
your `.ch` files), the person who sets up the project creates a *library of components*: a
`*.harbour-designer.json` file, listed in the setting `harbour.designer.libraries`. It can be
generated from the `.ch` files (`generateFrom`): every `#xcommand REDEFINE` rule becomes a
component, with its clauses. See [Use your own components](README.md#use-your-own-components).

---

## 4. Settings you may want to change

All of them are explained in [SETTINGS.md](SETTINGS.md). The ones a beginner usually touches:

| Setting | What it changes |
| :------ | :-------------- |
| `harbour.libraryPaths` | Folders of library sources (FiveWin) for the completion |
| `harbour.designer.libraries` | Your libraries of components for the designer |
| `harbour.designer.measurements` | When the measurements appear: `drag`, `selected`, `alt`, `off` (also the toolbar button) |
| `harbour.designer.measurementUnit` | `pixels` or `dialog` units (also the toolbar button) |
| `harbour.designer.updatePrgOnSave` | Update the `.prg` when the `.rc` is saved: `ask`, `always`, `never` |
| `harbour.designer.openPrgIn` | Open the `.prg` in a new tab (`tab`) or beside the designer (`beside`) |

---

## 5. Questions and problems

**The completion lists every member.** The class was not found: see
[When the list still shows every member](#when-the-list-still-shows-every-member).

**I don't see my components in the palette.** The library is not in `harbour.designer.libraries`, or
the path is wrong (it starts at the project folder). The button **Libraries...** of the designer
opens that setting.

**The designer opened, but the dialog is empty / not there.** The `.rc` may have more than one
dialog: choose it in the first list of the toolbar.

**I changed the `.prg` by hand and lost my code.** Only the code between `// designer:begin` and
`// designer:end` is replaced. Keep your own code outside the marks.

**The screen shows an error when the program opens it.** Look at the **Problems** panel of VS Code
with the `.rc` open: repeated IDs and missing pages are listed there. Also compile the `.rc` again:
the program uses the `.res`, not the `.rc`.

**The measurements do not appear.** Check the mode of the **Measurements** button (it may be
**Off**, or **Dragging** while you are not dragging). In the **Alt** mode, click the drawing first so
it has the focus, then hold <kbd>Alt</kbd>.

**Pressing Alt moves the focus to the menu of VS Code.** This depends on the VS Code settings of your
computer (`window.customMenuBarAltFocus`). Use the **Selection** mode instead, or turn that setting
off.
