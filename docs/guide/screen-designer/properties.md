# Properties, tabs and components

What each part of the **Properties** panel does, and how to work with tabs, datasets and the other
components that have no window.

## Filling in the properties

The top of the panel has the **Text**, **ID**, **Class**, **Alignment**, **Style**, position and
size of the control (of the dialog: name, title, size, font and style). **Alignment** (left,
center, right) is for controls with text: fields (`Edit`: GET, MEMO and components on them),
texts (`Static`: SAY) and push buttons (`Button`). It is written in the style of the control in the
`.rc` (`ES_RIGHT`, `SS_CENTER`, `BS_LEFT`; a `LTEXT` becomes `CTEXT` / `RTEXT`), which is where a
`REDEFINE` takes it from, so it works for the components of any library. *(default)* leaves the
alignment of the class. Below them are the **REDEFINE
clauses** of the component. Under the name of each clause the panel says what it accepts:

[![A field selected in the dialog and its clauses DATASET and FIELD filled in the Properties panel](/images/designer-properties.png)](/images/designer-properties.png)

| Shown | How to fill it | Example typed | Written in the `.prg` |
| :---- | :------------- | :------------ | :-------------------- |
| *text* | Type the text **without quotes** | `schema.tabela_cadastro` | `TABLE 'schema.tabela_cadastro'` |
| *texts, separated by commas* | Texts without quotes, separated by commas | `empresa, codigo` | `KEY 'empresa', 'codigo'` |
| *number* | A number or a constant | `BTN_TYPE_SAVE` | `TYPE BTN_TYPE_SAVE` |
| *.T. / .F.* | Choose in the list | `.T.` | `REQUIRED .T.` |
| *object (variable)* | The name of a variable | `oDsCadastro` | `DATASET oDsCadastro` |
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

**Variable** is the name of the control in the code (`oBtnSave`, `oFld1001`). Type another name
to use it. Emptying it:

| Component | Empty Variable |
| :-------- | :------------- |
| The command accepts it without a variable (`REDEFINE EXBTNBMP [<oBtn>]`: `varOptional`, read from the `.ch`) | No variable: `REDEFINE EXBTNBMP TYPE BTN_TYPE_EXIT ID 510 OF oDlg`. The field shows the automatic name as a hint; type it to have the variable back |
| ... and bound by the clauses of `varNotNeededWith` (a button with `DATASET`) | No variable already: the field starts empty, and only a typed name creates one |
| The variable is required (a folder, whose pages are `oFld1001:Aba( 1 )`) | Back to the automatic name; a typed one is used everywhere, pages included |


The values are kept in the `.rc`, in a comment after the control
(`// component: EXGET {"FIELD":"nome"}`), which the resource compiler ignores.

## Tabs (folders)

Folders are the `FOLDEREX` of FiveWin and any component of your libraries whose Windows class is
`TFolderEx` / `TFolder`.

[![A folder with two tabs in the dialog and the Tabs section of the Properties panel](/images/designer-folder-tabs.png)](/images/designer-folder-tabs.png)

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
dialog + A, B, C... (`TELA_CADASTROA`, `TELA_CADASTROB`). Missing pages are created when the folder is
dropped or its `PROMPT` changes. In the code, the controls of each page come in a group
(`// Tab 2 - Address`, in the language of VS Code) with `OF oFld:aDialogs[ 2 ]` (or the `pageExpression` of the component,
like `OF oFld:Aba( 2 )`).

A folder can also be dropped inside a tab. Its pages are named after that page (`TELA_CADASTROBA`,
`TELA_CADASTROBB`), and in the code it comes in the group of its page, with `DIALOGS`, before the
controls of its own pages.

Controls of different tabs may have the same ID and text (each page is a dialog of its own). The
variables of the code are unique in the whole screen anyway: the first control keeps the usual
name and the next ones get a number (`c101`, `c101_2`; `oBtnSave`, `oBtnSave2`), so the `.prg`
never declares the same `LOCAL` twice.

## Datasets and other non-visual components

Components without a window (a `EXDATASET`, a search window) go to the **tray** under the dialog:

1. Drag the component to the tray.
2. Click it in the tray and fill in its name (`oDsCadastro`) and its clauses (`TABLE`, `KEY`,
   `FIELDS`...).
3. In the controls, type its name in the clause that takes it (`DATASET`, for example). When the
   library has `clauseSuggestions`, that field suggests the components of the tray, and another
   clause can suggest their columns (`FIELD` suggests the `KEY` and `FIELDS` of the chosen
   dataset); see [Reference: the library file](./libraries#reference-the-library-file).

[![A dataset selected in the tray under the dialog, with its clauses TABLE and KEY in the Properties panel](/images/designer-tray-dataset.png)](/images/designer-tray-dataset.png)

The code declares it with the other `LOCAL` lines and creates it right after them, before the
`DEFINE DIALOG` (so the dialog and its controls can use it):

```harbour
LOCAL oDlg
LOCAL oDsCadastro

DEFINE EXDATASET oDsCadastro ;
    TABLE 'clientes' ;
    KEY 'codigo'

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"
```

A library can prefer a function of its own for a component (`"createIn": "function"`): the code
then gets `LOCAL oDsCadastro := CreateDataSetCadastro()` and, at the end of the `.prg`, a
`STATIC FUNCTION` with the `DEFINE` (named by `functionName`).

They are kept in the `.rc` as comments inside the dialog
(`// nonvisual: EXDATASET oDsCadastro {"TABLE":"clientes"}`).

## The component that opens the screen

With nothing selected, the properties of the dialog have **Screen component**: `DIALOG` of
FiveWin, or a dialog component of your libraries (like `EXDIALOG`), with its own clauses (`TITLE`,
`MODE`...). **Automatic** uses the dialog component of the libraries marked `"default": true`, or
`DIALOG` when there is none. The code uses its `DEFINE` and `ACTIVATE`:

```harbour
DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE 'Clients' MODE nAcao
...
ACTIVATE EXDIALOG oDlg CENTERED
```

## A search that opens the screen (entry point)

A non-visual component can be the **entry** of the screen: a search whose buttons (New, Edit,
Delete, View) open the record in this same screen. A library turns it on with `entryPoint` in
the component (see the [reference](./libraries#reference-the-library-file)). With a search component of a
library (here named `TELALISTAGEM`), for example:

1. Drop the search on the tray and fill in `TABLE`, `COLUMNS`, `HEADERS` and `KEY`.
2. In **ACTIONS**, choose `fAcaoDaTelaListagem` in **Add...**. The list keeps the
   actions in the order they run: **↑** / **↓** change the order, **×** removes, and the field
   below takes any other item typed (a code block, for example), followed by Enter.
3. Fill in `DATASET` with the dataset of the screen. `KEY` and `DATASET` get a `*`: with that
   action they are required, and the Problems panel says so while they are empty.
4. **Generate / update .prg**. The function of the screen gets the parameters of the entry
   point, the search is created and, when the function is called without them, opened:

```harbour
FUNCTION TELA_CADASTRO( nAcao, hDados )

    // designer:begin tela_cadastro
    ...
    DEFINE TELALISTAGEM oTelaListagem ;
        TITLE 'Records' ;
        TABLE 'schema.tabela_cadastro' ;
        ...
        KEY 'sql_rowid' ;
        ACTIONS fAcaoDaTelaListagem ;
        DATASET oDsCadastro ;
        FORM TELA_CADASTRO( nAcao, hDados )

    IF nAcao == NIL
        ACTIVATE TELALISTAGEM oTelaListagem
        RETURN NIL
    ENDIF

    DEFINE EXDIALOG oDlg RESOURCE "tela_cadastro" TITLE 'Records' MODE nAcao DATASET oDsCadastro RECORD hDados
    ...
```

- `TELA_CADASTRO()` opens the search; each button calls `TELA_CADASTRO( nAcao, hDados )` again (the
  `FORM`), which opens the screen in that mode.
- Empty clauses are filled by the entry point (here `FORM` with the function of the screen and
  `MODE`, `DATASET`, `RECORD` of the dialog). A value you type is kept.
- A `.prg` made before gets the parameters in its `FUNCTION ...()` line when it is updated;
  a function that already has parameters is left as it is.
- **Insert at the cursor** does not know the function yet: `FORM` is filled at the next update.

## Components made of more than one control

Some components use more than one control of the `.rc` (a period: start date and end date).
Dropping one creates all its controls; clicking any of them shows the clauses of the component,
and the code has a single line: `REDEFINE EXPERIODO oPer101 VAR dInicial, dFinal ID 101, 102 OF oDlg`.

## Labels drawn with the control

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
your component, see `attachedLabel` in the [reference](./libraries#reference-the-library-file):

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

