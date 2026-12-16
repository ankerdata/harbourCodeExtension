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

## Documentation links
See the [wiki](https://github.com/APerricone/harbourCodeExtension/wiki) for more information.
An introdution for harbour developers can be found in these articles:
- [Harbour Wiki - Developing and Debugging Harbour Programs with VSCODE](https://harbour.wiki/index.asp?page=PublicArticles&mode=show&id=190401174818&sig=6893630672) by Eric Lendvai
- [Harbour magazine - Visual Studio Code for Harbour](https://medium.com/harbour-magazine/visual-studio-code-for-harbour-e148f9c1861a) by José Luis Sánchez ([available in spanish too](https://medium.com/harbour-magazine/visual-studio-code-para-harbour-85b0646ff312))

## Requirements
Sometime is necessary to set `harbour.compilerExecutable` with complete path.

## Extension Settings
This extension contributes the following settings:

* `harbour.validating`: enable/disable the validation every open and save of harbour files.
* `harbour.compilerExecutable`: sometime is necessary to set the path of the harbour executable to make validation works.
* `harbour.extraIncludePaths`: add path where found the includes to avoid "file not found" error.
* `harbour.extraOptions`: other options to pass to harbour compiler.
* `harbour.warningLevel`: sets the warning level for validation.
* `harbour.decorator`: if true enables the feature of decoration of correspondents if/endif, for/next, while/endwhile, etc etc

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

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

