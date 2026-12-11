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
* `harbour.diagnostics.unusedVariables`: `off`, `hint` (default) or `warning`. Reports unused variables while you type, without compiling. See [Unused variables](#unused-variables).
* `harbour.decorator`: if true enables the feature of decoration of correspondents if/endif, for/next, while/endwhile, etc etc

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

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

