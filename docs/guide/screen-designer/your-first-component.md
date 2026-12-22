# Your first component, end to end

A step-by-step tutorial: write a small Harbour class, write the `.ch` command that creates a
control for it, generate the designer library, and draw a screen with your new component in the
designer. At the end you will know every piece that connects a `#xcommand` to the palette.

> This page is a tutorial. For the full reference of library fields and clauses, see
> [Your own components (libraries)](./libraries).

## What you will build

A field component called `EXGET` that behaves like a FiveWin `GET` with two extras:

- a **label** shown above the field (written once, no extra `SAY`);
- an optional **REQUIRED** flag that marks the field with a red asterisk.

At the end, the designer will show `EXGET` in the palette; dragging it onto the canvas will write
both the `.rc` line and the matching `REDEFINE` in the `.prg`.

![Palette, canvas and panels of the designer with the new EXGET component](/images/first-component-overview.png)

## What you need

- VS Code with the extension installed. See [Getting started](../getting-started).
- A Harbour or xHarbour compiler on the `PATH`, or `harbour.compilerExecutable` set.
- FiveWin headers (`fivewin.ch`) in `harbour.extraIncludePaths`. The designer writes a `.prg` that
  includes `fivewin.ch`; without it the generated `.prg` still works, but the validator will
  underline the include.
- An empty VS Code workspace for the tutorial (or a fresh folder). Create one with:

  ```sh
  mkdir my-ex-components
  code my-ex-components
  ```

## Step 1 — Write the Harbour class

Create `source/components/classes/texget.prg`. A small class that inherits from FiveWin's `TGet`
and adds a label with an optional required mark.

```xbase
#include "fivewin.ch"

CLASS TExGet FROM TGet

   DATA cLabel     AS CHARACTER INIT ""
   DATA lRequired  AS LOGICAL   INIT .F.
   DATA oLabel     AS OBJECT

   METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired )

ENDCLASS

METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired ) CLASS TExGet

   LOCAL cSuffix := iif( lRequired, " *", "" )

   DEFAULT cLabel    := ""
   DEFAULT lRequired := .F.

   ::Super:ReDefine( nId, bVar,,,,,,,,,, oDlg )

   ::cLabel    := cLabel
   ::lRequired := lRequired

   IF !Empty( cLabel )
      ::oLabel := TSay():ReDefine( nId - 1, { || cLabel + cSuffix }, oDlg )
   ENDIF

RETURN Self
```

Two things to notice:

- `TExGet` is a plain xHarbour class. The designer never calls it — it only needs the **name of
  the class** and the **classes it inherits from**, so it can find out which Windows control it
  maps to (`TExGet` → `TGet` → `Edit`).
- `ReDefine()` is a constructor method. The designer writes a call to it from the `#xcommand`
  below, with one argument per clause.

## Step 2 — Write the `#xcommand` in a `.ch`

Create `source/components/includes/ex.ch` with the command that becomes a palette item:

```xbase
#ifndef _EX_CH
#define _EX_CH

// designer-image: ..\assets\exget.png
#xcommand REDEFINE EXGET [<oGet>] ;
                   [LABEL <cLabel>] ;
                   [<lReq: REQUIRED>] ;
                   [VALID <uValid>] ;
                   ID <nId> OF <oDlg> ;
    => [<oGet> :=] TExGet():ReDefine( <nId>, <oDlg>,, <cLabel>, <.lReq.> )

#endif
```

The pieces matter:

- `REDEFINE EXGET` — the first word after `REDEFINE` becomes the **name** of the component
  (`EXGET`) and shows up in the palette.
- `[<oGet>]` — the optional **variable** of the control. Marked optional (`[...]`), so emptying
  *Variable* in the designer leaves it out.
- `[LABEL <cLabel>]` — an **optional text clause**. The `c` prefix on `<cLabel>` tells the
  designer this is text (so the properties panel shows a text field, not a number).
- `[<lReq: REQUIRED>]` — an **optional flag**: the clause is just the keyword `REQUIRED`
  (no value). In the designer it becomes a checkbox labelled *REQUIRED*. The `l` prefix on
  `<lReq>` makes it a boolean.
- `[VALID <uValid>]` — an **optional expression clause** (`u` prefix accepts any expression).
- `ID <nId> OF <oDlg>` — **required clauses** (outside `[ ]`). The designer marks them with `*`
  and reports a problem if left empty.
- `// designer-image:` just above the rule tells the designer which picture to show in the
  palette (optional, path is relative to the `.ch`).

Prefixes you can use for the markers:

| Prefix | Means | Properties panel |
| :----- | :---- | :--------------- |
| `<c...>` | Text | Text field |
| `<n...>` | Number | Number input |
| `<l...>` | Flag (`.T.` / `.F.`) | Check box |
| `<o...>` | Object | List of objects of the matching type (datasets, images, fonts) |
| `<b...>` or `<u...>` | Expression / code block | Expression editor |
| `<x: A, B>` | List of words | Drop-down with the suggestions |

For every marker there is a reference row in [libraries — What is read from the .ch](./libraries#what-is-read-from-the-ch).

![The .ch file open in VS Code with the EXGET command highlighted](/images/first-component-ch.png)

## Step 3 — Generate the designer library

Now that the class and the `.ch` are in place, ask the extension to build the library from the
`.ch`:

1. Open the Command Palette (`Ctrl+Shift+P`).
2. Type **Harbour: Generate designer library from .ch** and press `Enter`.

   ![Command Palette with the command Harbour: Generate designer library from .ch](/images/designer-library-command.png)

3. In the file picker, choose `source/components/includes/ex.ch`.
4. Type the **library name** that will appear in the palette: `EX components`.
5. Save the JSON as `source/components/ex-components.harbour-designer.json`.
6. Click **Add to harbour.designer.libraries** on the notification that appears. The extension
   writes it to the workspace settings:

   ```json
   {
     "harbour.designer.libraries": [
       "source/components/ex-components.harbour-designer.json"
     ]
   }
   ```

Open the file that was created. You will see something like:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": []
}
```

The components are **not** written in the JSON. `generateFrom` tells the designer to read the
`.ch` every time; `components` holds only the changes you make by hand (labels, sizes...). This
means a new command or clause in the `.ch` shows up in the palette without touching the JSON.

## Step 4 — Draw with your component

Create a screen to try it. In the Explorer, right-click the folder you want and choose
**Harbour: New screen (.rc)**, or open any existing `.rc` and the custom editor opens.

![Palette with the EX components group and the EXGET component highlighted](/images/first-component-palette.png)

In the palette on the right, you will see the **EX components** group with `EXGET`. Two ways to
place it:

- **Double-click** the component in the palette, and it lands at the current cursor position;
- **Drag** it onto the canvas.

![Canvas with one EXGET dropped and its Properties panel](/images/first-component-drop.png)

Click the control you just dropped and look at the Properties panel:

- **ID** — a number the designer chose; you can change it.
- **Variable** — `oGetNome` (prefix + control text). Empty it to leave the variable out of the
  `.prg`.
- **LABEL** — a text field. Type `Name:` and the designer draws the label above the control.
- **REQUIRED** — a check box. Turn it on and the drawing shows ` *` after the label.
- **VALID** — opens a small expression editor.
- **ID** and **OF** carry a red asterisk (`*`), because they are required by the command. If you
  clear one, the designer shows a problem in the screen and in the Problems panel.

Save the `.rc` with `Ctrl+S`. The designer asks whether to create a `.prg` linked to the dialog —
answer **Yes**.

## Step 5 — Read what was written

### The `.rc`

Open the `.rc` as text (right-click on the tab → **Reopen Editor With… → Text Editor**). The
designer added a comment after the control:

```c
DIALOG TELA_CADASTRO 10, 10, 200, 120
STYLE WS_CAPTION | WS_SYSMENU
CAPTION "My first screen"
FONT 8, "MS Sans Serif"
{
    LTEXT          "Name: *",  -1, 10, 10, 60,  8
    CONTROL        "",        101, "Edit",
                   WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP,
                   10, 20, 100, 12
    // component: EXGET {"VAR":"oGetNome","LABEL":"Name:","REQUIRED":true}
}
```

The `// component: EXGET {...}` line is how the designer knows that control is an `EXGET` next
time the `.rc` is opened. The resource compiler (`brc32`, `rc`) ignores the comment.

### The `.prg`

Open `tela_cadastro.prg`. The designer writes a region between two markers; everything inside is
regenerated by it, everything outside stays as you wrote it:

```xbase
#include "fivewin.ch"
#include "ex.ch"

FUNCTION tela_cadastro()

   // designer:begin TELA_CADASTRO
   LOCAL oDlg
   LOCAL oGetNome
   LOCAL cNome := Space( 60 )

   DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

   REDEFINE EXGET oGetNome LABEL "Name:" REQUIRED ID 101 OF oDlg

   ACTIVATE DIALOG oDlg CENTERED
   // designer:end

RETURN NIL
```

Notice:

- The `REDEFINE` of the control mirrors the `#xcommand` of the `.ch`, with only the clauses that
  were filled in.
- `cNome := Space( 60 )` was written by `valuePrefix: "c"` + `valueInit: "Space( 60 )"` on the
  generated component. Both come from the prefix of the clause marker.
- `#include "ex.ch"` was added by the library's `includes` field (if you had it in the JSON).
- The region `// designer:begin ... // designer:end` is the only part the designer rewrites. Any
  other function in the `.prg` stays untouched: it is yours.

## Round trip: edit the code, see the screen follow

Everything you change in the clauses between `// designer:begin` and `// designer:end` is read
back when you open the designer. Try this:

1. In `tela_cadastro.prg`, change the `REDEFINE` line to:

   ```xbase
   REDEFINE EXGET oGetNome LABEL "Full name:" ID 101 OF oDlg
   ```

   (dropped `REQUIRED`, changed the label.)

2. Save, then open the designer on the same `.rc`.

The control now shows "Full name:" without the required mark. The two sides are in step: the
designer writes what you draw, and reads back what you type.

## Add a non-visual component: a dataset in the tray

Visual controls are only half of the story. Datasets, searches and fonts are **non-visual**
components: they have no window. The designer keeps them in a tray below the canvas.

Add a dataset command to the same `ex.ch`:

```xbase
#xcommand DEFINE EXDATASET <oDs> ;
                 TABLE <cTable> ;
                 [KEY <cKey>] ;
                 [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TExDataSet():New( <cTable>, <cKey>, <.lAuto.> )
```

And the matching class in `source/components/classes/texdataset.prg`:

```xbase
CLASS TExDataSet
   DATA cTable AS CHARACTER
   DATA cKey   AS CHARACTER
   DATA lAuto  AS LOGICAL

   METHOD New( cTable, cKey, lAuto )

ENDCLASS

METHOD New( cTable, cKey, lAuto ) CLASS TExDataSet
   ::cTable := cTable
   ::cKey   := cKey
   ::lAuto  := lAuto
RETURN Self
```

Save the `.ch`. Open the designer again: the palette now has **EXDATASET**. Double-click it; it
lands in the tray at the bottom with the name `oDsCadastro`. The `TABLE` property is required
(marked `*`) because it is outside the `[ ]`.

In the generated `.prg`, the dataset is written **before** the dialog:

```xbase
// designer:begin TELA_CADASTRO
LOCAL oDlg, oGetNome
LOCAL oDsCadastro
LOCAL cNome := Space( 60 )

DEFINE EXDATASET oDsCadastro TABLE "clients"

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

REDEFINE EXGET oGetNome LABEL "Full name:" ID 101 OF oDlg

ACTIVATE DIALOG oDlg CENTERED
// designer:end
```

## Hiding or renaming a clause in the library

You might want the clause **VAR** to be auto-generated and not shown to the user. Open
`source/components/ex-components.harbour-designer.json` and add one component override — the
library keeps only the changes:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": [
    {
      "name": "EXGET",
      "label": "Field with label (EXGET)",
      "width": 120,
      "height": 14,
      "properties": [
        { "name": "LABEL", "description": "Text shown above the field" },
        { "name": "VALID", "hidden": true }
      ]
    }
  ]
}
```

Save the JSON. The open designer refreshes by itself: the component in the palette is now
"Field with label (EXGET)", the field is 120×14 by default, and the VALID row is hidden in the
Properties panel.

The generated base is still read from the `.ch`; your overrides are matched by `name` and
merged on top. Delete a component from the `.ch` and it disappears from the palette; the overrides
you kept for it are ignored.

## Where to go next

- The complete reference of library fields, clause kinds and placeholders:
  [Your own components (libraries)](./libraries).
- Drawing, selecting, aligning, measuring: [Drawing the screen](./drawing).
- How a screen is laid out across tabs, non-visual components and labels:
  [Properties, tabs and components](./properties).
- How the designer keeps `.rc` and `.prg` in step: [The code of the screen](./code).

## Troubleshooting

**The component is not in the palette.**
- Check `harbour.designer.libraries` in the workspace settings; the path must be relative to the
  workspace folder.
- Make sure the `.ch` listed in `generateFrom` is reachable from the workspace.
- Look at the Output panel → *Harbour designer* for any JSON or parse error.

**The component shows up with "library not loaded".**
- The designer could not find the Windows class. It reads the Harbour class (`TExGet`), climbs to
  its parents (`TGet`, ...) and looks for a `className` such as `Edit`, `Static`, `Button`. The
  class source has to be in the workspace or in a folder listed in `classPaths`:

  ```json
  { "classPaths": ["source/components/classes"] }
  ```

**A clause is missing from the properties panel.**
- Required clauses written outside `[ ]` are shown with `*`. Optional clauses are shown without
  the asterisk. Add the clause as `[CLAUSE <value>]` in the `.ch`.

**The label of the clause is wrong.**
- Add an override in `components[name=...]/properties` of the JSON with the fields you want
  (`label`, `description`, `values`, `kind`...). See
  [Adjust the generated library](./libraries#adjust-the-generated-library).
