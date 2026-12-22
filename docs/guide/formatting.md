# Formatting the code

## Why

Code read by many people is easier to follow when everybody writes it the same way: the same
indentation, keywords in the same case, the same spaces. The formatter does it for you, following the
rules of your team, without external tools.

## Format the code

| To | Do |
| :- | :- |
| Format the whole file | **Format Document**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> |
| Format only the selected lines | **Format Selection**: <kbd>Ctrl</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd> |
| Format when saving | Turn on `editor.formatOnSave` for Harbour files |
| Format only the lines you changed when saving | Also set `editor.formatOnSaveMode` to `modifications` |

::: tip Old files
Formatting a whole old file on save turns a one-line change into a huge diff that nobody can review.
With `modifications`, only the lines you changed are formatted; VS Code finds them through Git, so the
file must be in a Git repository.
:::

## Set it up step by step

1. Open a `.prg` and press <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>. If VS Code asks which
   formatter to use, choose this extension.
2. Choose the rules: run **Harbour: setup code style** (Command Palette) and turn on the ones your
   team uses, or write them in `.vscode/settings.json`. Only indentation is on by default.
3. Turn on **Format On Save** and set **Format On Save Mode** to `modifications`.
4. Change a line of an old file and save: only that line should change.

[![Command Palette with the command Harbour: setup code style](/images/formatting-setup-code-style.png)](/images/formatting-setup-code-style.png)

```json
{
  "[harbour]": {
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

## The rules

| Setting | What it does |
| :------ | :----------- |
| `harbour.formatter.indent.*` | Indentation of function bodies, `IF`, `FOR`, `DO CASE`, `TRY`... Lines that continue a statement (ending with `;`) keep their alignment. |
| `harbour.formatter.case.commands` | `upperCase` or `lowerCase` for keywords (`IF`, `LOCAL`, `RETURN`), `.T.`, `.AND.`, `NIL` and the words of the commands of your includes (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...). |
| `harbour.formatter.case.directives` | `upperCase` or `lowerCase` for `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `Foo(a)` becomes `Foo( a )`, in calls and declarations. `Foo()` and `(a + b)` do not change. |
| `harbour.formatter.spaces.assignment` | `x:=1` becomes `x := 1` (also `+=`, `-=`...). |
| `harbour.formatter.spaces.comma` | `Foo(a,b)` becomes `Foo(a, b)`. |
| `harbour.formatter.blankLine.beforeReturn` | A blank line before the `RETURN` that ends a function. |
| `harbour.formatter.replace.*` | Swaps `.not.` and `!`, and the comment markers `*`, `//`, `&&`. |

Strings, comments and `TEXT ... ENDTEXT` blocks are never changed. The words of commands come from the
`#command` / `#xcommand` rules of the includes of the file; a variable or a function with the same name
as a command word (`data := 1`, `oObj:end()`) keeps its case.

**Before**

```harbour
function soma(nA,nB)
local nTotal:=nA+nB
if nTotal > 10 .and. lLimite
nTotal:=10
endif
return nTotal
```

**After**

```harbour
FUNCTION soma( nA, nB )
    LOCAL nTotal := nA+nB
    IF nTotal > 10 .AND. lLimite
        nTotal := 10
    ENDIF

RETURN nTotal
```

## When the formatting does not happen

| Problem | What to check |
| :------ | :------------ |
| Nothing changes on save | `editor.formatOnSave` is on for `[harbour]`, and this extension is the default formatter (`editor.defaultFormatter`). |
| The whole file changes on save | `editor.formatOnSaveMode` is `file`; use `modifications` (needs Git). |
| A command word keeps its case | The `.ch` with its `#xcommand` is not found: check the `#include` of the file and `harbour.extraIncludePaths`. |
