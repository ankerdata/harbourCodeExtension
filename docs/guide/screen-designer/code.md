# The code of the screen

How the designer writes the `.prg` that opens the screen, keeps the screen and the code in step, and
warns about problems before the program runs.

## The .prg of the screen

**Generate / update the .prg** writes the function that opens the dialog: the variables, the
`DEFINE DIALOG ... RESOURCE "NAME"`, the creation of the non-visual components and the REDEFINE of
the controls in tab order (and the functions of the non-visual components created in a function of
their own, at the end of the file).

[![The button Generate / update the .prg in the toolbar of the designer, shown enlarged](/images/designer-generate-prg.png)](/images/designer-generate-prg.png)

[![The generated .prg: between // designer:begin and // designer:end, the variables, the DEFINE of the dataset and of the dialog, and one REDEFINE per control](/images/designer-prg-code.png)](/images/designer-prg-code.png)

- **Which `.prg`**: the one linked to the dialog (kept in the `.rc` as
  `// designer-prg: tela_cadastro.prg`). Without a link, the designer looks for the `.prg` that has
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

  A new file gets the function that opens the screen named after the file (`tela_cadastro_2.prg` →
  `FUNCTION TELA_CADASTRO_2()`), with no question after the save dialog; rename it in the code if you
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
#include "ex.ch"

FUNCTION TELA_CADASTRO()

    // designer:begin TELA_CADASTRO
    LOCAL oDlg
    LOCAL oDsCadastro
    LOCAL lAtivo := .F.

    DEFINE EXDATASET oDsCadastro ;
        TABLE 'clientes' ;
        KEY 'codigo'

    DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"

    REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg
    REDEFINE EXCHECKBOX VAR lAtivo ID 102 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED

RETURN NIL
```

## From the code back to the screen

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

## Problems found while you draw

Some mistakes compile but break the screen only when the program opens it. The designer looks for
them every time the screen changes:

| Problem | Why it breaks |
| :------ | :------------ |
| Two controls with the same values of a group of `uniqueClauses` of the library (e.g. two fields with `DATASET oDs FIELD 'name'`) | Both are bound to the same column: they lose their value. Only checked when a library declares the rule (see the [reference](./libraries#reference-the-library-file)) |
| Two controls with the same ID in one dialog or page | `REDEFINE ... ID` finds only the first one. Labels with `-1` / `IDC_STATIC` may share |
| A folder whose page is not in the `.rc` | FiveWin has no page to show and stops when the screen opens |
| A clause required by other clauses (`requiredWhen` of the library) left empty, e.g. `KEY` of a search with `fAcaoDaTelaListagem` | The program has no way to find the record. Also shown on the non-visual components of the tray |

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
(`'CAD_NAME'` and `"cad_name"` are the same column).

## What the designer keeps in the .rc

Only the dialog being edited is written back: `#include`, other resources and comments stay as
they are. The information the `.rc` format has no place for goes in comments, which the resource
compiler ignores:

| Comment | Keeps |
| :------ | :---- |
| `// component: EXGET {...}` (after a control) | The component of the control and the values of its clauses |
| `// nonvisual: EXDATASET oDsCadastro {...}` | A non-visual component of the tray |
| `// designer-dialog: EXDIALOG {...}` | The component that opens the screen and its clauses |
| `// designer-prg: tela_cadastro.prg` | A `.prg` linked to the dialog (one line for each, when there are more) |

## Troubleshooting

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

