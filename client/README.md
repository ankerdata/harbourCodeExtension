# Antonino Perricone's extension for visual studio code about Harbour and xHarbour programming languages

[![Donate](https://img.shields.io/badge/Donate-PayPal-green.svg)](https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=LHCBE7ERSSVDJ&source=url)
[![Version](https://vsmarketplacebadges.dev/version-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)
[![Installs](https://vsmarketplacebadges.dev/installs-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)
[![Ratings](https://vsmarketplacebadges.dev/rating-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)

do you like this extension? Help me to make it better with a donation, click the first button.

## Features

- [syntax hightlight](https://github.com/APerricone/harbourCodeExtension/wiki/Syntax-hightlight), with [Edgard Lorraine Messias](https://github.com/edgardmessias)
- [Debug support](https://github.com/APerricone/harbourCodeExtension/wiki/Debugger)
- [Diagnostic infos](https://github.com/APerricone/harbourCodeExtension/wiki/Diagnostics-Lint)
- Symbol Definitions Within a Document provider (access it by pressing <kbd>CTRL</kbd>+<kbd>SHIFT</kbd>+<kbd>O</kbd> or <kbd>CTRL</kbd>+<kbd>P</kbd> then <kbd>@</kbd>)
- Symbol Definitions in workspace provider (access it by pressing <kbd>CTRL</kbd>+<kbd>T</kbd> or <kbd>CTRL</kbd>+<kbd>P</kbd> then <kbd>#</kbd>)
- Rename Symbol — rename a function, procedure, method, class DATA member, local or parameter and have every occurrence updated (access it by pressing <kbd>F2</kbd> on the symbol). Cross-file for workspace-wide symbols; correctly scoped to the current routine for locals/parameters and to the current file for module-static symbols.
- [Completion of class members](#completion-of-class-members) — after `object:`, the members of the class of the object and of its parents; inside a command, its clauses
- [Screen designer](#screen-designer-rc) — a visual editor for the dialogs of `.rc` files, which also writes the `.prg` that opens them

## Documentation links
New to Harbour, VS Code or this extension? Start with the **[beginner's guide](GUIDE.md)**: why the
completion of class members and the screen designer exist, what they do and how to use them, step
by step.

See the [wiki](https://github.com/APerricone/harbourCodeExtension/wiki) for more information.
An introdution for harbour developers can be found in these articles:
- [Harbour Wiki - Developing and Debugging Harbour Programs with VSCODE](https://harbour.wiki/index.asp?page=PublicArticles&mode=show&id=190401174818&sig=6893630672) by Eric Lendvai
- [Harbour magazine - Visual Studio Code for Harbour](https://medium.com/harbour-magazine/visual-studio-code-for-harbour-e148f9c1861a) by José Luis Sánchez ([available in spanish too](https://medium.com/harbour-magazine/visual-studio-code-para-harbour-85b0646ff312))

## Requirements
Validation runs the Harbour compiler, so `harbour.compilerExecutable` must point at it when it is not on the PATH.

## Extension Settings
**[SETTINGS.md](SETTINGS.md)** is the guide of the settings: where they are, how to edit lists and
groups, a `settings.json` for a project and what each setting does. This extension contributes the
following settings:

* `harbour.validating`: enable/disable the validation every open and save of harbour files.
* `harbour.compilerExecutable`: the Harbour compiler used for validation. A bare command name (`harbour`, the default) is looked up on the PATH; otherwise give a path. A relative path is taken from the workspace folder, and `${workspaceFolder}` can be used.
* `harbour.extraIncludePaths`: folders searched for `#include` files (`-I`), to avoid "Can't open #include file" errors. A relative path is taken from the workspace folder, and `${workspaceFolder}` can be used. The folder of the source file itself is always searched by the compiler.
* `harbour.extraOptions`: other options to pass to harbour compiler.
* `harbour.warningLevel`: sets the warning level for validation.
* `harbour.diagnostics.unusedVariables`: `off`, `hint` (default) or `warning`. Reports unused variables while you type, without compiling. See [Unused variables](#unused-variables).
* `harbour.diagnostics.unusedFunctions`: `off`, `hint` (default) or `warning`. Reports `STATIC FUNCTION` / `STATIC PROCEDURE` routines that are never called. See [Unused static routines](#unused-static-routines).
* `harbour.validation.ignoreWarnings`: compiler warnings that validation does not show, by code (e.g. `["W0001"]`). See [Hiding compiler warnings](#hiding-compiler-warnings).
* `harbour.libraryPaths`: folders with the sources of libraries (FiveWin, for example), whose classes and functions are offered by completion. See [Completion of class members](#completion-of-class-members).
* `harbour.designer.libraries`: libraries of components of the screen designer. See [Screen designer](#screen-designer-rc).
* `harbour.designer.openPrgIn`: `tab` (default) or `beside`. Where the designer opens the `.prg` of a screen.
* `harbour.designer.panelSide` / `harbour.designer.panelLayout`: where the panels of the screen designer are (`right`, `left`) and how (`stacked`, `tabs`).
* `harbour.designer.paletteOrder` / `harbour.designer.paletteGroups` / `harbour.designer.propertiesOrder`: order of the **Components** and **Properties** panels (`original`, `ascending`, `descending`) and whether the components stay in groups.
* `harbour.designer.idGroups` / `harbour.designer.idNumbering`: the first ID of each kind of control (input fields from 101, buttons from 501...) and whether the IDs are counted in the whole screen or in each window. See [IDs of new controls](#ids-of-new-controls).
* `harbour.designer.updateRcOnSave`: `ask` (default), `always` or `never`. Brings to the screen the clauses changed in the region of its `.prg` when the `.prg` is saved. See [From the code back to the screen](#from-the-code-back-to-the-screen).
* `harbour.designer.updatePrgOnSave`: `ask` (default), `always` or `never`. Updates the `.prg` of a screen when its `.rc` is saved in the designer. See [The .prg of the screen](#the-prg-of-the-screen).
* `harbour.decorator`: if true enables the feature of decoration of correspondents if/endif, for/next, while/endwhile, etc etc

### Validation example
A project whose sources live in subfolders, with the compiler and its headers next to the project folder:

```jsonc
// .vscode/settings.json
{
  "harbour.validating": true,
  "harbour.compilerExecutable": "../harbour/bin/harbour.exe",
  "harbour.extraIncludePaths": [
    "include",
    "${workspaceFolder}/../harbour/include"
  ],
  "harbour.warningLevel": 3
}
```

Both include paths resolve the same way for `main.prg` at the top of the workspace and for `modules/sales/invoice.prg`. Messages about an include file are shown on that file.

### Hiding compiler warnings
Every compiler message starts with a code: in `W0001  Ambiguous reference: 'cTitle'` the code is `W0001`. It is the first word of the message in the Problems panel and in the hover.

To stop validation from showing a warning, add its code to `harbour.validation.ignoreWarnings`:

```jsonc
// .vscode/settings.json
{
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"]
}
```

- Codes are not case-sensitive, and the setting can be per workspace (`.vscode/settings.json`) or per user.
- In the Settings editor (`Ctrl+,`, search for `ignoreWarnings`), click **Add Item** once per code: `W0001`, then `W0032`. A whole list typed into one item (`["W0001", "W0032"]` or `W0001, W0032`) also works, since every code found in an item is taken.
- The open files are validated again as soon as the setting changes; there is no need to save or reopen them.
- Only warnings can be hidden. Errors are always shown, since a file with an error does not compile.
- `harbour.warningLevel` decides which warnings the compiler produces, by level; it cannot pick one warning. `W0001`, for instance, is produced from level 1 up, so lowering the level does not remove it, while level 0 removes every warning.
- To hide a warning only from the Problems list, keeping it underlined in the editor, type `!W0001` in the Problems panel filter instead.

Common codes:

| Code | Message | Meaning |
| :-- | :-- | :-- |
| `W0001` | Ambiguous reference | An undeclared name that could be a memory variable or a field; declare it with `MEMVAR` / `FIELD`, or write `M->name` |
| `W0003` | Variable declared but not used | A `LOCAL` or parameter that is never used |
| `W0004` | Codeblock parameter declared but not used | A `{|x| ... }` parameter that the block does not use |
| `W0032` | Variable is assigned but not used | The value assigned on the line given in parentheses is never read |

### Unused variables
While you type, the language server marks `LOCAL` and `STATIC` variables and routine parameters that are not used. The declaration is shown faded:

| Message | When |
| :-- | :-- |
| *Local variable 'x' is declared but never used.* | `x` appears only in its declaration |
| *Local variable 'x' is assigned but its value is never read.* | `x` only receives values (`x := ...`, or `LOCAL x := 0` and nothing else) |
| *Parameter 'x' is declared but never used.* | the routine never mentions `x` |

`harbour.diagnostics.unusedVariables` sets how they are shown: `hint` (default, faded with a hint, not listed in the Problems panel), `warning` (also listed in the Problems panel) or `off`.

What is not reported, to avoid false alarms:
- `PRIVATE`, `PUBLIC` and `MEMVAR` variables: another routine, or a macro, can use them.
- A parameter that only receives values: it can be an output parameter passed by reference (`Foo( @x )`).
- Compound assignments (`x += 1`, `x++`), `FOR x := ...` and `DEFAULT x := ...` count as reading `x`, since they use its value.
- Parameters of a method declared inside `CLASS ... ENDCLASS`: the implementation (`METHOD Foo( x ) CLASS ...`) is checked instead.

This check reads the source as written, so it does not see uses that exist only after the preprocessor. With `harbour.validating` on, the compiler checks again on save with its own warnings (`W0003`, `W0032`); a compiler warning for a variable already marked here is not repeated. The compiler also finds cases this check does not, such as a value overwritten before it is read.

### Unused static routines
A `STATIC FUNCTION` or `STATIC PROCEDURE` can only be called from its own file, so the language server can tell, while you type, when it is never called. Its name is shown faded, with *Static function 'x' is never called.* The compiler gives no warning for this.

`harbour.diagnostics.unusedFunctions` sets how they are shown, with the same values as for variables: `hint` (default), `warning` or `off`.

Any mention of the name outside strings and comments counts as a use: a call (`Foo()`), `@Foo()`, a codeblock (`{|| Foo() }`) or a command (`SET KEY K_F2 TO Foo`). A method call (`oObj:Foo()`) does not, and neither does a call from inside the routine itself. Routines that are not `STATIC` can be called from other files and are not checked.

Example: `Valida()` below is shown faded, because the only call is inside a comment and `Recalcula()` only calls itself.

```harbour
FUNCTION Main()
   // ? Valida()
RETURN NIL

STATIC FUNCTION Valida()      // faded: never called
RETURN .T.

STATIC PROCEDURE Recalcula( n ) // faded: only calls itself
   IF n > 0
      Recalcula( n - 1 )
   ENDIF
RETURN
```

### Set up the unused checks

Both checks are on by default, as hints. To change them:

1. Open the settings: <kbd>Ctrl</kbd>+<kbd>,</kbd>, and choose **User** (all your projects) or **Workspace** (this project only).
2. Search for `harbour.diagnostics`.
3. Choose, for **Unused Variables** and **Unused Functions**:
   - `hint`: the name is faded and a hint shows when the mouse is over it (not listed in the Problems panel);
   - `warning`: also listed in the Problems panel (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>), useful to review a whole file;
   - `off`: not reported.

The same in `.vscode/settings.json`:

```json
{
  "harbour.diagnostics.unusedVariables": "warning",
  "harbour.diagnostics.unusedFunctions": "warning"
}
```

The checks run for the `.prg` files that are open, a moment after you stop typing; nothing needs to be compiled or saved.

### Questions about the unused checks

| Question | Answer |
| :------- | :----- |
| A routine is faded but it is used | Check that the call is not inside a comment (`//`, `/* ... */`, `*` at the start of the line) or a string. A call built at run time (`&( "Foo()" )`) is not seen, but Harbour cannot call a `STATIC` routine that way either. |
| A routine is used only by code that was commented out | It is reported: remove it, or keep it and ignore the hint. |
| Nothing is faded | The file must be in the open folder (workspace) and have the `.prg` extension; check that the settings are not `off`. |
| Can I remove the routine at once? | Not by a quick fix: check first that it is not kept on purpose (code for later, a routine called by a `#include`d file). |

### Explanations and quick fixes for compiler messages
Compiler messages found by validation show their code (`W0001`, `W0032`...) in the hover, in the Problems panel and in *View Problem* (`Alt+F8`). For the most common ones there is a page explaining what the message means, why it happens and how to fix it, with an example, in English and Brazilian Portuguese (following the VS Code display language, or the one chosen in `harbour.diagnostics.explanationLanguage`: `auto`, `en`, `pt-br`; each page also links to the other language at the bottom, and the hover has a **Language: English | Português** line at the top that switches it on the spot and keeps the choice in the setting). The page is shown **in the hover of the error or warning**, below the compiler's message (the example message at the top of the page is replaced by the message of that warning, so the names shown are the ones of your code; the cases below it are examples), and also opens from:

- the code, which is a link to the page;
- the line *W0001: what it means and how to fix it* listed under the message in *View Problem* and in the Problems panel;
- the *Explain* quick fix, which opens it already formatted (the links above open the Markdown source; `Ctrl+Shift+V` shows it formatted).

The light bulb (`Ctrl+.`) on the underlined code offers:

| Code | Quick fixes |
| :-- | :-- |
| `W0001`, `W0002` *Ambiguous reference* | Declare `MEMVAR name` in this routine, or for the whole file; write `M->name` |
| `W0003` *Variable declared but not used* | Remove the variable from its `LOCAL` / `STATIC` declaration |
| `W0032` *Variable is assigned but not used* | Remove the initial value (`LOCAL lFound := .F.` → `LOCAL lFound`) |
| `F0029` *Can't open #include file* | Open the `harbour.extraIncludePaths` setting |
| every code with a page | Explain |

Pages are available for `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` and `F0029`.

## Completion of class members

After `object:` the completion offers the members (METHOD, DATA, ACCESS) of the class of that
object and of its parent classes (`CLASS TMyButton FROM TBtnBmp`). When the class cannot be found,
it offers the members of every known class, as before.

### Set it up

Classes of the current file and of the workspace work with no setup. To also complete the
classes of a library whose sources are outside the workspace (FiveWin, for example):

1. Open the settings of the workspace: <kbd>Ctrl</kbd>+<kbd>,</kbd>, tab **Workspace**, search
   for `harbour.libraryPaths` and choose **Edit in settings.json** (or open
   `.vscode/settings.json` directly).
2. Add the folders with the `.prg` sources of the library:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   A relative path starts at the workspace folder: `"..\\compiler\\fwh\\source"`.
3. Wait a few seconds: the folders are read once, in the background, when the extension starts
   or the setting changes. Their public functions and classes are offered by completion too.

To check it: type `oDlg := TDialog():New()` and, on the next line, `oDlg:`. The list should show
`Activate`, `End`, `SetFocus`... with the members of `TWindow` (the parent of `TDialog`) too.

### How the class of an object is found

| Code | Class found |
| :--- | :---------- |
| `oBrw := TCSBrowse():New( oDlg )` or `oBrw := TCSBrowse()` | `TCSBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` |
| `::` and `Self` inside a METHOD; `::Super` | the class of the method; its parent |
| `DEFINE DIALOG oDlg ...` | the class the command creates (`TDialog`), read from the `#xcommand` rules of the includes |
| `oDs := CriaDataSet()` | the class of the object the function gives back with `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | the class each method gives back: `RETURN Self`, a `CONSTRUCTOR`, or a `RETURN oCol` whose class is known |
| `oBrw:oFont:` | the class of the DATA: `AS CLASS TFont`, `INIT TFont():New()` or `::oFont := TFont():New()` in a method |

### Clauses of commands

Inside a command of your includes, <kbd>Ctrl</kbd>+<kbd>Space</kbd> lists its clauses first: in
`REDEFINE CSGET cNome ID 101 OF oDlg |` the list has `MAX_LENGTH`, `VALID`, `PICTURE`,
`READONLY`... Choosing one writes it with a place for each value (`MAX_LENGTH nMaxLength`, the
value selected; <kbd>Tab</kbd> goes to the next one), and clauses with a fixed list of words offer
the list (`LAYOUT TOP|LEFT`). The clauses already written in the command are not offered again,
and the command can continue on the next lines with `;`.

The clauses come from the optional parts `[ ... ]` of the `#xcommand` / `#command` rules of the
includes of the file (and the includes they include), searched like the compiler does: the folder
of the file, the workspace and `harbour.extraIncludePaths`. Nothing needs to be set up, and it works
with the commands of any library (FiveWin, your own components...). A new clause in a `.ch` is
offered as soon as the `.ch` is saved.

### When the list shows the members of every class

The class of the object was not found. Common causes:

- The object comes from a parameter or a `PRIVATE` with no assignment in the file: declare it
  with `AS CLASS` (`LOCAL oBrw AS CLASS TXBrowse`) to tell the class.
- The class is in a library that is not in `harbour.libraryPaths`.
- The command that creates the object is in an include the file does not `#include`.

## Formatting code

The extension formats Harbour code without external tools:

- **Format Document** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>) formats the whole file.
- **Format Selection** (<kbd>Ctrl</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd>) formats only the selected lines.
- **Format on save** formats when the file is saved. With `"editor.formatOnSaveMode": "modifications"`
  only the lines you changed are formatted, so old files do not turn into huge diffs.

Every rule is a setting under `harbour.formatter`, and the command **Harbour: setup code style**
opens a page to change them. Only indentation is on by default; the other rules are off until
you turn them on.

### Set it up step by step

1. Open a `.prg` and press <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>. If VS Code asks which
   formatter to use, choose **Harbour and xHarbour (Ankerdata)**.
2. Choose the rules: run **Harbour: setup code style** (Command Palette,
   <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) and turn on the ones your team uses, or write them
   in `.vscode/settings.json` (example below). Settings of the workspace are shared with the team
   through the repository.
3. To format when saving, turn on **Format On Save** for Harbour files. To format only the lines
   you changed, also set **Format On Save Mode** to `modifications`; VS Code finds the changed lines
   through Git, so the file must be in a Git repository.
4. Try it: change a line of an old file and save. Only that line should change.

| Setting | What it does |
| :------ | :----------- |
| `harbour.formatter.indent.*` | Indentation of function bodies, `IF`, `FOR`, `DO CASE`, `TRY`... Lines that continue a statement (ending with `;`) keep their alignment. |
| `harbour.formatter.case.commands` | `upperCase` or `lowerCase` for keywords (`IF`, `LOCAL`, `RETURN`), `.T.`, `.AND.`, `NIL` and the fixed words of the commands of your includes (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...). |
| `harbour.formatter.case.directives` | `upperCase` or `lowerCase` for `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `Foo(a)` becomes `Foo( a )`, in calls and declarations. `Foo()` and `(a + b)` do not change. |
| `harbour.formatter.spaces.assignment` | `x:=1` becomes `x := 1` (also `+=`, `-=`...). |
| `harbour.formatter.spaces.comma` | `Foo(a,b)` becomes `Foo(a, b)`. |
| `harbour.formatter.blankLine.beforeReturn` | Adds a blank line before the `RETURN` that ends a function, procedure or method. |
| `harbour.formatter.replace.*` | Swaps `.not.` and `!`, and the comment markers `*`, `//`, `&&`. |

Strings, comments and `TEXT ... ENDTEXT` blocks are never changed.

The command words come from the `#command` / `#xcommand` rules of the files the source includes
(and from `std.ch`), searched in the source folder, the workspace and `harbour.extraIncludePaths`.
A word is only changed where it is used as a command word: a variable or a function with the same
name (`data := 1`, `oObj:end()`, `Block( x )`) keeps its case.

Example of `.vscode/settings.json` for a team that writes keywords in upper case:

```json
{
  "[harbour]": {
    "editor.defaultFormatter": "ankerdata.harbour-ankerdata",
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "modifications"
  },
  "harbour.formatter.case.commands": "upperCase",
  "harbour.formatter.spaces.parentheses": true,
  "harbour.formatter.spaces.assignment": true,
  "harbour.formatter.spaces.comma": true,
  "harbour.formatter.blankLine.beforeReturn": true
}
```

Before and after:

```harbour
function soma(nA,nB)
local nTotal:=nA+nB
if nTotal > 10 .and. lLimite
nTotal:=10
endif
return nTotal
```

```harbour
FUNCTION soma( nA, nB )
    LOCAL nTotal := nA+nB
    IF nTotal > 10 .AND. lLimite
        nTotal := 10
    ENDIF

RETURN nTotal
```

### When the formatting does not happen

| Problem | What to check |
| :------ | :------------ |
| Nothing changes on save | `editor.formatOnSave` is on for `[harbour]`, and `editor.defaultFormatter` is `ankerdata.harbour-ankerdata` (another extension may be the default). |
| The whole file changes on save | `editor.formatOnSaveMode` is `file`; use `modifications` (needs Git). |
| A command word keeps its case | The `.ch` with the `#xcommand` is not found: check the `#include` of the file and `harbour.extraIncludePaths`. |
| A variable named like a command changed case | Report it with the line: only command words should change. |
| I want to format an old file at once | Open it and run **Format Document** (<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>). |

## Screen designer (.rc)

The screen designer is a visual editor for the `DIALOG` / `DIALOGEX` resources of `.rc` files:
you drag components to the screen, set their properties, and it writes the `.rc` and the `.prg`
code that opens the screen (`DEFINE DIALOG ... RESOURCE`, `REDEFINE ... ID ... OF oDlg`).

The `.rc` stays a plain resource script, compiled by `brc32` / `rc` as before. Compiled `.res`
files cannot be opened or converted.

### Quick start: your first screen

1. In the Explorer, right-click the folder of the screen and choose **Harbour: New screen (.rc)**
   (also in the Command Palette, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
2. Type the name of the dialog (it is also the name of the file, e.g. `CRD_0771`), the title of
   the screen, and confirm where to save. Answer **Yes** to *Create the .prg of the screen too?*
   then type the name of the function that will open the screen and where to save the `.prg`.
3. The designer opens. Drag a component from the **Components** palette, on the right, to the
   dialog (or double-click it in the palette).
4. With the component selected, fill in its properties: the **Text**, and below, the **REDEFINE
   clauses** (`PICTURE`, `VALID`, `DATASET`...).
5. Save with <kbd>Ctrl</kbd>+<kbd>S</kbd>: the `.rc` is written.
6. Click **Generate / update the .prg** in the toolbar: the `.prg` of the screen gets the
   variables, `DEFINE DIALOG` and one `REDEFINE` per control.
7. Compile the `.rc` and the `.prg` as you always do.

When the screen changes, save and click **Generate / update the .prg** again: only the part the
designer wrote is replaced (see [The .prg of the screen](#the-prg-of-the-screen)).

### Open an existing screen

Right-click a `.rc` file and choose **Harbour: Open in screen designer**, or open the `.rc` and
click the designer button at the top right of the editor. The text editor stays the default for
`.rc` files; both show the same file, so you can switch between them. Undo
(<kbd>Ctrl</kbd>+<kbd>Z</kbd>), redo and save work as in the text editor.

A `.rc` with more than one dialog shows a list of the dialogs in the toolbar.

### The parts of the designer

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

### IDs of new controls

A control added, pasted or duplicated gets the next ID of its group: input fields from `101`,
buttons from `501`, frames and folders from `1001`, labels from `4001`. The next ID is one more than
the highest of the group **in the whole screen**, the dialog and its tabs together: a field added
to the second tab continues after the fields of the first one. An ID already used is skipped; the
IDs that already exist do not change.

The groups, their first IDs and the components of each one are settings
(`harbour.designer.idGroups`), and so is counting each window on its own
(`harbour.designer.idNumbering`: `window`). A library can put its components in a group with
`idGroup`. Step by step in [SETTINGS.md](SETTINGS.md#ids-of-new-controls-screen-designer).

### Mouse and keyboard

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
| Set the tab order | **Tab order** (<kbd>T</kbd>): click the controls in the order you want, or reorder them in the **Tab order** panel; <kbd>Esc</kbd> ends. See [Tab order](#tab-order) |

While a control is moved or resized, red guide lines show when an edge or the center lines up
with another control or with the dialog, and the control sticks to them.

### Measurements

While you move or resize a control, orange lines show **how far it is** from what is around it: on
each side, the distance to the nearest control in the same row (left and right) or column (up and
down), or to the edge of the window when there is nothing in the way. A control inside a group box
measures to the inner edge of the box. With these numbers you can leave the same space between the
fields of a screen without counting grid dots, and see when a field is too close to another or to
the border.

- **The label counts.** The label a component draws next to its control (the `LABEL` of a
  `CSGET`, see [Labels drawn with the control](#labels-drawn-with-the-control)) is part of the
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

### Tab order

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

### Filling in the properties

The top of the panel has the **Text**, **ID**, **Class**, **Alignment**, **Style**, position and
size of the control (of the dialog: name, title, size, font and style). **Alignment** (left,
center, right) is for controls with text: fields (`Edit`: GET, MEMO and components on them),
texts (`Static`: SAY) and push buttons (`Button`). It is written in the style of the control in the
`.rc` (`ES_RIGHT`, `SS_CENTER`, `BS_LEFT`; a `LTEXT` becomes `CTEXT` / `RTEXT`), which is where a
`REDEFINE` takes it from, so it works for the components of any library. *(default)* leaves the
alignment of the class. Below them are the **REDEFINE
clauses** of the component. Under the name of each clause the panel says what it accepts:

| Shown | How to fill it | Example typed | Written in the `.prg` |
| :---- | :------------- | :------------ | :-------------------- |
| *text* | Type the text **without quotes** | `unico.cd_cliente` | `TABLE 'unico.cd_cliente'` |
| *texts, separated by commas* | Texts without quotes, separated by commas | `agencia, conta` | `KEY 'agencia', 'conta'` |
| *number* | A number or a constant | `BTN_TYPE_SAVE` | `TYPE BTN_TYPE_SAVE` |
| *.T. / .F.* | Choose in the list | `.T.` | `REQUIRED .T.` |
| *object (variable)* | The name of a variable | `oDsCliente` | `DATASET oDsCliente` |
| *code block or expression* | Code, as you would write it in the command | `ValidaConta()` | `VALID ValidaConta()` |
| a check box | Check it to write the word | ☑ `FLAT` | `FLAT` |
| a list of words | Choose one | `TOP` | `TOP` |

- In a text field, start with `=` to write a **variable or an expression** instead of a text:
  `=cTabela` gives `TABLE cTabela`, `=rot1 + ' - ' + rot2` gives `TITLE rot1 + ' - ' + rot2`. A
  value that starts with quotes is also written as it is.
- A clause marked with `*` is required by the command. While it is empty, the code gets an empty
  value (`TABLE ""`, `COLUMNS {}`) so the `.prg` compiles; fill it in before using the screen.
- Many fields suggest values when you click them: the constants of the `.ch` (`BTN_TYPE_SAVE`),
  the non-visual components of the tray and their columns, when the library says so (`clauseSuggestions`). You can
  still type any value.
- An empty clause is not written.

**Variable** is the name of the control in the code (`oBtnSalvar`, `oFld1001`). Type another name
to use it. Emptying it:

| Component | Empty Variable |
| :-------- | :------------- |
| The command accepts it without a variable (`REDEFINE CSBTNBMP [<oBtn>]`: `varOptional`, read from the `.ch`) | No variable: `REDEFINE CSBTNBMP TYPE BTN_TYPE_EXIT ID 510 OF oDlg`. The field shows the automatic name as a hint; type it to have the variable back |
| ... and bound by the clauses of `varNotNeededWith` (a button with `DATASET`) | No variable already: the field starts empty, and only a typed name creates one |
| The variable is required (a folder, whose pages are `oFld1001:Aba( 1 )`) | Back to the automatic name; a typed one is used everywhere, pages included |


The values are kept in the `.rc`, in a comment after the control
(`// component: CSGET {"FIELD":"nome"}`), which the resource compiler ignores.

### Tabs (folders)

Folders are the `FOLDEREX` of FiveWin and any component of your libraries whose Windows class is
`TFolderEx` / `TFolder`.

1. Drag the folder to the dialog. It comes with two tabs.
2. With the folder selected, the properties panel has a **Tabs** section:
   - type in a tab to change its text (`&` marks the letter of the shortcut, <kbd>Alt</kbd>+letter);
   - **+ Add tab** adds a tab at the end, with its page. Its text follows the others: `&3-Tab 3`
     when they are numbered like `&1-Data`, `Tab 3` otherwise;
   - **✎** opens the page of the tab, to drop components on it (the same as clicking the tab);
   - **×** removes the tab and its page; when the page has controls, the designer asks first. The
     pages after it are renamed, so their names stay in sequence.
3. Click a tab (or **✎**) to edit its page: drop the components inside the folder. The palette,
   the keys, the guides, the tab order and the properties now work on that page; the **Tabs**
   section stays in the panel.
4. Click outside the folder or press <kbd>Esc</kbd> to go back to the dialog.

**Controls drawn before the folder** (you added the fields and then remembered the tabs) are
moved into a tab like this:

- **Drag them:** select them (<kbd>Shift</kbd>+click or a rectangle), drag and let go with the
  mouse over the open page of the folder. The page is outlined in blue while you drag; the
  controls keep their place on the screen and now belong to that tab. Drag them out of the
  folder, onto the dialog, to take them back. To use another tab, click it first.
- **Or cut and paste:** select them, <kbd>Ctrl</kbd>+<kbd>X</kbd>, click the tab,
  <kbd>Ctrl</kbd>+<kbd>V</kbd>. They come to the same place of the screen, moved to fit in the
  page.

They keep their ID (and so their variable in the `.prg`) unless the page already has a control
with it; then they get the next free one. The folder itself is never moved into a tab this way.

The texts of the tabs are also in the `PROMPT` clause, where they can be typed separated by
commas (`&1-Data, &2-Address, &3-Contacts`).

Each page is a child dialog of the same `.rc`, named by `DIALOGS` or, by default, the name of the
dialog + A, B, C... (`CRD_0001A`, `CRD_0001B`). Missing pages are created when the folder is
dropped or its `PROMPT` changes. In the code, the controls of each page come in a group
(`// Tab 2 - Address`, in the language of VS Code) with `OF oFld:aDialogs[ 2 ]` (or the `pageExpression` of the component,
like `OF oFld:Aba( 2 )`).

A folder can also be dropped inside a tab. Its pages are named after that page (`CRD_0001BA`,
`CRD_0001BB`), and in the code it comes in the group of its page, with `DIALOGS`, before the
controls of its own pages.

Controls of different tabs may have the same ID and text (each page is a dialog of its own). The
variables of the code are unique in the whole screen anyway: the first control keeps the usual
name and the next ones get a number (`c101`, `c101_2`; `oBtnSave`, `oBtnSave2`), so the `.prg`
never declares the same `LOCAL` twice.

### Datasets and other non-visual components

Components without a window (a `CSDATASET`, a search window) go to the **tray** under the dialog:

1. Drag the component to the tray.
2. Click it in the tray and fill in its name (`oDsCliente`) and its clauses (`TABLE`, `KEY`,
   `FIELDS`...).
3. In the controls, type its name in the clause that takes it (`DATASET`, for example). When the
   library has `clauseSuggestions`, that field suggests the components of the tray, and another
   clause can suggest their columns (`FIELD` suggests the `KEY` and `FIELDS` of the chosen
   dataset); see [Reference: the library file](#reference-the-library-file).

The code declares it with the other `LOCAL` lines and creates it right after them, before the
`DEFINE DIALOG` (so the dialog and its controls can use it):

```harbour
LOCAL oDlg
LOCAL oDsCliente

DEFINE CSDATASET oDsCliente ;
    TABLE 'clientes' ;
    KEY 'codigo'

DEFINE DIALOG oDlg RESOURCE "CRD_0771" TITLE "Clientes"
```

A library can prefer a function of its own for a component (`"createIn": "function"`): the code
then gets `LOCAL oDsCliente := CreateDataSetCliente()` and, at the end of the `.prg`, a
`STATIC FUNCTION` with the `DEFINE` (named by `functionName`).

They are kept in the `.rc` as comments inside the dialog
(`// nonvisual: CSDATASET oDsCliente {"TABLE":"clientes"}`).

### The component that opens the screen

With nothing selected, the properties of the dialog have **Screen component**: `DIALOG` of
FiveWin, or a dialog component of your libraries (like `CSDIALOG`), with its own clauses (`TITLE`,
`MODE`...). **Automatic** uses the dialog component of the libraries marked `"default": true`, or
`DIALOG` when there is none. The code uses its `DEFINE` and `ACTIVATE`:

```harbour
DEFINE CSDIALOG oDlg RESOURCE "CRD_0771" TITLE 'Clients' MODE nAcao
...
ACTIVATE CSDIALOG oDlg CENTERED
```

### A search that opens the screen (entry point)

A non-visual component can be the **entry** of the screen: a search whose buttons (New, Edit,
Delete, View) open the record in this same screen. A library turns it on with `entryPoint` in
the component (see the [reference](#reference-the-library-file)). With the `PESQUISAF2` of the
CrediSIS library, for example:

1. Drop the search on the tray and fill in `TABLE`, `COLUMNS`, `HEADERS` and `KEY`.
2. In **ACTIONS**, choose `ExecutaAcaoRetornoPesquisaF2` in **Add...**. The list keeps the
   actions in the order they run: **↑** / **↓** change the order, **×** removes, and the field
   below takes any other item typed (a code block, for example), followed by Enter.
3. Fill in `DATASET` with the dataset of the screen. `KEY` and `DATASET` get a `*`: with that
   action they are required, and the Problems panel says so while they are empty.
4. **Generate / update .prg**. The function of the screen gets the parameters of the entry
   point, the search is created and, when the function is called without them, opened:

```harbour
FUNCTION CRD_0001( nAcao, hDados )

    // designer:begin crd_0001
    ...
    DEFINE PESQUISAF2 oPesqAgencia ;
        TITLE 'Agencies' ;
        TABLE 'unico.cd_agencia' ;
        ...
        KEY 'sql_rowid' ;
        ACTIONS ExecutaAcaoRetornoPesquisaF2 ;
        DATASET oDsAgencia ;
        FORM CRD_0001( nAcao, hDados )

    IF nAcao == NIL
        ACTIVATE PESQUISAF2 oPesqAgencia
        RETURN NIL
    ENDIF

    DEFINE CSDIALOG oDlg RESOURCE "crd_0001" TITLE 'Agencies' MODE nAcao DATASET oDsAgencia RECORD hDados
    ...
```

- `CRD_0001()` opens the search; each button calls `CRD_0001( nAcao, hDados )` again (the
  `FORM`), which opens the screen in that mode.
- Empty clauses are filled by the entry point (here `FORM` with the function of the screen and
  `MODE`, `DATASET`, `RECORD` of the dialog). A value you type is kept.
- A `.prg` made before gets the parameters in its `FUNCTION ...()` line when it is updated;
  a function that already has parameters is left as it is.
- **Insert at the cursor** does not know the function yet: `FORM` is filled at the next update.

### Components made of more than one control

Some components use more than one control of the `.rc` (a period: start date and end date).
Dropping one creates all its controls; clicking any of them shows the clauses of the component,
and the code has a single line: `REDEFINE CSPERIODO oPer101 VAR dInicial, dFinal ID 101, 102 OF oDlg`.

### Labels drawn with the control

Some components create a text next to their control themselves, from their clauses: a field
with `LABEL "Name"` shows "Name" above it, with no `SAY` in the `.rc`. When the library says
so (`attachedLabel`), the designer draws that text where the program will put it, so the screen
keeps room for it:

- **Text**: the clause of the text, plus ` *` when the field is required.
- **Side**: above (default), at the left, at the right or below, from the position clause.
- **Distance** in pixels from the control (default 2 above/below, 6 at the sides).
- **Alignment** of the text of the label, its own clause, apart from the alignment of the
  text of the control. Above and below, the label is as wide as the control, so centered or
  right means "over the control". At the left it ends next to the control and is aligned
  right, unless a fixed width is set (to line up several labels in a column).
- A hidden label is not drawn.

The label is only a drawing: it is not a control of the `.rc`, it cannot be selected, and it
moves with its control. Change it in the clauses of the control. To describe the label of
your component, see `attachedLabel` in the [reference](#reference-the-library-file):

```json
"attachedLabel": {
  "text": "LABEL",
  "position": "LABEL_POSITION",
  "spacing": "LABEL_SPACING",
  "align": "LABEL_ALIGN",
  "width": "LABEL_WIDTH",
  "hidden": "HIDE_LABEL",
  "required": "REQUIRED",
  "positions": { "GET_LABEL_POSITION_TOP": "top", "GET_LABEL_POSITION_LEFT": "left",
                 "GET_LABEL_POSITION_RIGHT": "right", "GET_LABEL_POSITION_BOTTOM": "bottom" },
  "aligns": { "GET_LABEL_ALIGN_LEFT": "left", "GET_LABEL_ALIGN_CENTER": "center",
              "GET_LABEL_ALIGN_RIGHT": "right" }
}
```

### The .prg of the screen

**Generate / update the .prg** writes the function that opens the dialog: the variables, the
`DEFINE DIALOG ... RESOURCE "NAME"`, the creation of the non-visual components and the REDEFINE of
the controls in tab order (and the functions of the non-visual components created in a function of
their own, at the end of the file).

- **Which `.prg`**: the one linked to the dialog (kept in the `.rc` as
  `// designer-prg: crd_0771.prg`). Without a link, the designer looks for the `.prg` that has
  `RESOURCE "NAME"` (and asks when there is more than one), or asks where to create a new one.
- **More than one `.prg` for the same screen**: a screen can be generated in several files (each
  one is a `// designer-prg:` line in the `.rc`). The toolbar then shows a list with them, next to
  **Open the .prg**: the one selected there is the one <kbd>F7</kbd> opens and
  <kbd>Shift</kbd>+<kbd>F7</kbd> generates / updates. The last item of the list,
  **New .prg file...**, creates another one. The choice is kept per screen; a file just created
  becomes the selected one.
- **What is replaced**: only the code between `// designer:begin NAME` and `// designer:end`, and
  the functions of the non-visual components created in a function of their own (by name). A
  `.prg` made by an older version, with a `STATIC FUNCTION` that only creates a non-visual
  component, gets the `DEFINE` in the region and that function removed (a function with any other
  code is never touched). Everything else is kept: the code after
  the marks (`ACTIVATE DIALOG ... ON INIT ...`), other functions, comments.
- **A `.prg` without the marks of the screen** (written by hand, or the file chosen when saving
  already exists): nothing is written before you choose one of these:

  | Choice | What happens |
  | :----- | :----------- |
  | **Add a new function at the end of the file** | The code of the file is kept. At the end comes the function that opens the screen (with the marks), plus the `#include` lines it is missing and the functions of the datasets. The name is asked and cannot be one the file already has. |
  | **Insert at the cursor** | The file opens and the marks with the code go where the cursor is; the functions of the datasets go to the end. |
  | **Replace the whole file** | After a confirmation, all the code of the file is erased and the screen is generated again (<kbd>Ctrl</kbd>+<kbd>Z</kbd> in the editor of the `.prg` undoes it while it is not saved). |
  | **New file...** | Creates another `.prg` for the screen. The `.rc` keeps both, and the list of the toolbar chooses which one is used. |

  A new file gets the function that opens the screen named after the file (`crd_0001_2.prg` →
  `FUNCTION CRD_0001_2()`), with no question after the save dialog; rename it in the code if you
  want.

  Pressing <kbd>Esc</kbd> changes nothing. From then on the file has the marks and is just
  updated.
- **When the `.rc` is saved** (<kbd>Ctrl</kbd>+<kbd>S</kbd> in the designer), the designer asks
  whether to update the `.prg` files of the screen (all the linked ones that have the marks): **Update**, **Always** (updates from then on without
  asking) or **Never update** (stops asking; use the button). This only happens for a dialog that
  is already linked to a `.prg` that has the marks, so a new screen is never written by surprise.
  The choice is the setting `harbour.designer.updatePrgOnSave` (`ask`, `always`, `never`), which
  can be changed at any time. A `.prg` with changes you have not saved yet is updated but left
  unsaved.
- **Open the .prg** (<kbd>F7</kbd>) opens it (the one selected in the list) in a new tab, in the same group as the designer; with
  the setting `harbour.designer.openPrgIn` set to `beside`, it opens in the group beside it.

```harbour
#include "cs.ch"

FUNCTION CRD_0771()

    // designer:begin CRD_0771
    LOCAL oDlg
    LOCAL oDsCliente
    LOCAL lAtivo := .F.

    DEFINE CSDATASET oDsCliente ;
        TABLE 'clientes' ;
        KEY 'codigo'

    DEFINE DIALOG oDlg RESOURCE "CRD_0771" TITLE "Clientes"

    REDEFINE CSGET DATASET oDsCliente FIELD 'nome' ID 101 OF oDlg
    REDEFINE CSCHECKBOX VAR lAtivo ID 102 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED

RETURN NIL
```

#### From the code back to the screen

Clauses can also be changed in the code: write `MAX_LENGTH 40` in a `REDEFINE` of the region, or
change the `TABLE` of the `DEFINE` of a dataset, and save the `.prg`. The designer asks whether to
update the screen (**Update**, **Always**, **Never update**; setting
`harbour.designer.updateRcOnSave`) and puts the clauses in the controls of the `.rc`: the
properties panel then shows them, and the next **Generate / update the .prg** keeps them.

- Each line of the region is matched to its control by the page and the ID (`OF oDlg`,
  `OF oFld:Aba( 2 )` + `ID 101`), to a non-visual component by its variable, and to the dialog by
  its `DEFINE` (the `TITLE`). Only the clauses the component knows are read; texts in quotes become
  the texts of the panel (`TABLE 'clientes'` → `clientes`) and code keeps an `=` (`=cTabela`).
- The designer remembers the region of the last synchronization, so it knows what changed where:
  a clause changed only in the code goes to the screen; changed only in the screen, the code gets
  it at the next update; **changed in both**, it asks which one to keep (*Keep the code* / *Keep
  the screen*).
- Updating the `.prg` from the screen (the button, or saving the `.rc`) first brings to the screen
  the clauses changed only in the code, so nothing written by hand in the region is lost.
- A `REDEFINE` of an ID the screen does not have only gets a warning: add the control in the
  designer, where it gets its place and size. Code that is not a `REDEFINE` or `DEFINE` of the
  screen, and everything outside the region, is never read.

To use only some lines in another `.prg`: select the controls and click **Copy REDEFINE** (the
`LOCAL` line and one `REDEFINE` per control go to the clipboard) or **Insert REDEFINE** (written
at the cursor of the open `.prg`).

### Problems found while you draw

Some mistakes compile but break the screen only when the program opens it. The designer looks for
them every time the screen changes:

| Problem | Why it breaks |
| :------ | :------------ |
| Two controls with the same values of a group of `uniqueClauses` of the library (e.g. two fields with `DATASET oDs FIELD 'name'`) | Both are bound to the same column: they lose their value. Only checked when a library declares the rule (see the [reference](#reference-the-library-file)) |
| Two controls with the same ID in one dialog or page | `REDEFINE ... ID` finds only the first one. Labels with `-1` / `IDC_STATIC` may share |
| A folder whose page is not in the `.rc` | FiveWin has no page to show and stops when the screen opens |
| A clause required by other clauses (`requiredWhen` of the library) left empty, e.g. `KEY` of a search with `ExecutaAcaoRetornoPesquisaF2` | The program has no way to find the record. Also shown on the non-visual components of the tray |

Where they show up:

- **In the drawing**: the control gets a red outline; hover it, or select it, to read the problem
  at the top of the properties panel.
- **In the Problems panel** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>), as errors on the line of the
  control in the `.rc` (also when the `.rc` is open as text).
- **In the `.prg`**: two `REDEFINE` / `@` of one routine with the same values of a
  `uniqueClauses` group are marked as errors, also in code written by hand.
- **Before Generate / update .prg**: the designer lists the problems and asks whether to generate
  anyway.

To turn the `DATASET` + `FIELD` check on for your components, add to the library:

```json
"uniqueClauses": [["DATASET", "FIELD"]]
```

The values are compared without quotes and without telling upper from lower case
(`'AG_NAME'` and `"ag_name"` are the same column).

### What the designer keeps in the .rc

Only the dialog being edited is written back: `#include`, other resources and comments stay as
they are. The information the `.rc` format has no place for goes in comments, which the resource
compiler ignores:

| Comment | Keeps |
| :------ | :---- |
| `// component: CSGET {...}` (after a control) | The component of the control and the values of its clauses |
| `// nonvisual: CSDATASET oDsCliente {...}` | A non-visual component of the tray |
| `// designer-dialog: CSDIALOG {...}` | The component that opens the screen and its clauses |
| `// designer-prg: crd_0771.prg` | A `.prg` linked to the dialog (one line for each, when there are more) |

### Use your own components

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

#### What is read from the .ch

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

#### Adjust the generated library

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

#### Write a library by hand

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

#### Reference: the library file

| Field | Meaning |
| :---- | :------ |
| `name` | Name of the library, also the group of the palette |
| `generateFrom` | `.ch` files (`*` allowed in the file name) whose rules become components |
| `classPaths` | Folders with the classes of the components (default: the whole workspace) |
| `exclude` | Generated components to leave out |
| `includes` | `#include` lines of the `.prg` of a screen (`["cs.ch"]`); default `fivewin.ch` |
| `attachedLabel` (in a component) | The label the component creates next to its control, drawn by the designer ([Labels drawn with the control](#labels-drawn-with-the-control)): `text` (required), `position`, `spacing`, `align`, `width`, `hidden` and `required` name the clauses; `positions` and `aligns` map their values to `top`/`left`/`right`/`bottom` and `left`/`center`/`right`; `requiredMark` (default ` *`), `defaultPosition` (default `top`) and `defaultSpacing` (default `{ "vertical": 2, "horizontal": 6 }`, pixels) |
| `uniqueClauses` | Groups of clauses whose values cannot repeat in two controls of the same screen (the dialog and the pages of its folders): `[["DATASET", "FIELD"]]`. Checked in the drawing, in the Problems of the `.rc` and of the `.prg`, and before generating the `.prg` ([Problems found while you draw](#problems-found-while-you-draw)) |
| `clauseSuggestions` | Values suggested for a clause in every component, by its name: `{ "DATASET": { "nonVisual": true } }` suggests the non-visual components of the tray; `{ "FIELD": { "from": "DATASET", "values": ["KEY", "FIELDS"] } }` suggests the values of `KEY` and `FIELDS` of the component chosen in `DATASET` |
| `components` | The components (or, with `generateFrom`, the changes) |

| Field of a component | Meaning |
| :------------------- | :------ |
| `name` | Unique name, kept in the `.rc` (`// component: NAME`) |
| `label`, `group`, `icon`, `image` | Text, group and picture in the palette (`icon` is a [codicon](https://microsoft.github.io/vscode-codicons/)) |
| `idGroup` | Group of IDs of the component: a `name` of `harbour.designer.idGroups`. A new control continues the IDs of that group ([IDs of new controls](#ids-of-new-controls)) |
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
| `entryPoint` | A non-visual component that opens the screen ([A search that opens the screen](#a-search-that-opens-the-screen-entry-point)): `when` (clause values that turn it on, as in `requiredWhen`), `parameters` of the function of the screen (`nAcao, hDados`; the first one NIL opens the component), `activate` (`ACTIVATE PESQUISAF2 {var}`), `fill` (empty clauses of the component: `{ "FORM": "{function}( nAcao, hDados )" }`) and `dialog` (empty clauses of the dialog: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }`). `{function}` is the function of the screen; `{CLAUSE}` a clause of the component (a value that needs an empty one is left out) |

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

### Troubleshooting

| Problem | What to check |
| :------ | :------------ |
| My components are not in the palette | The path in `harbour.designer.libraries` (relative to the workspace folder). A message *Screen designer library not loaded* says what is wrong with the file. |
| A new clause of the `.ch` is not in the panel | Save the `.ch`; the designer refreshes. If the clause is inside `[ ... ]` with more than one marker, it is not read: add it by hand in `properties`. |
| `E0003 Duplicate variable declaration` in a generated `.prg` | It was generated by an older version, with two controls of different tabs with the same ID. Generate it again: the second variable gets a number (`c101_2`). |
| A field of the screen loses its value or shows the text of the `.rc`; Backspace gives "argument error: LEFT" | Two fields are bound to the same column of the dataset. The Problems panel shows them when the library has `uniqueClauses`. |
| FiveWin stops with "array access" in `AEvalWhen` when the screen opens | A folder has no pages: its `DIALOGS` (or the pages named after the dialog) are missing in the `.rc`. The Problems panel shows which page. |
| The generated `.prg` does not compile | A required clause (`*`) still has the empty value; a text clause has quotes inside the text; a variable was typed in a text clause without `=`. |
| A control of my component gets the wrong Windows class | Set `className` in the library. |
| "Cannot create Dialog Box" when the program opens the screen | The `.rc` uses a Windows class that is not registered yet. FiveWin registers a control under the name of its Harbour class (`::ClassName()`): a class `FROM TFolderEx` registers its own name, not `TFolderEx`. Make the class also register the name the `.rc` uses, or open the screen after a FiveWin screen with that control. |
| The program stops responding when a button of a screen with tabs is clicked | The pages of the folder have `DS_CONTROL` in their `STYLE`: remove it (`STYLE DS_SETFONT \| WS_CHILD`). With it, Windows also searches the hidden pages for the next control and never ends. Pages created by the designer do not have it. |
| Accented letters look wrong | Set `files.encoding` of the workspace to the encoding of your sources (`windows1252`). |

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

