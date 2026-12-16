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
* `harbour.validation.ignoreWarnings`: compiler warnings that validation does not show, by code (e.g. `["W0001"]`). See [Hiding compiler warnings](#hiding-compiler-warnings).
* `harbour.decorator`: if true enables the feature of decoration of correspondents if/endif, for/next, while/endwhile, etc etc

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

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

