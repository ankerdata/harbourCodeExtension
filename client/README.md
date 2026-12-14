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

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

