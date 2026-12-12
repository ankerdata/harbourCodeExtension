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
* `harbour.libraryPaths`: folders with the sources of libraries (FiveWin, for example), whose classes and functions are offered by completion. See [Completion of class members](#completion-of-class-members).
* `harbour.decorator`: if true enables the feature of decoration of correspondents if/endif, for/next, while/endwhile, etc etc

## Completion of class members

After `object:` the completion offers the members (METHOD, DATA, ACCESS) of the class of that
object and of its parent classes (`CLASS TMyButton FROM TBtnBmp`). When the class cannot be found,
it offers the members of every known class, as before.

The class of the object is found from:

| Code | Class found |
| :--- | :---------- |
| `oBrw := TCSBrowse():New( oDlg )` or `oBrw := TCSBrowse()` | `TCSBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` |
| `::` and `Self` inside a METHOD; `::Super` | the class of the method; its parent |
| `DEFINE DIALOG oDlg ...` | the class the command creates (`TDialog`), read from the `#xcommand` rules of the includes |
| `oDs := CriaDataSet()` | the class of the object the function gives back with `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | the class each method gives back: `RETURN Self`, a `CONSTRUCTOR`, or a `RETURN oCol` whose class is known |
| `oBrw:oFont:` | the class of the DATA: `AS CLASS TFont`, `INIT TFont():New()` or `::oFont := TFont():New()` in a method |

Classes are looked up in the current file, in the workspace files and in the folders of
`harbour.libraryPaths`. For FiveWin, point it to its sources:

```json
{
  "harbour.libraryPaths": ["C:\\fwh\\source"]
}
```

Relative paths start at the workspace folder (`"..\\compiler\\fwh\\source"`). The library folders are
read once in the background; their public functions and classes are offered by completion too.

## How to use the debugger<a name="DEBUG"></a>
You can use the command "Harbour: Get debugger code" to get the source of the debbugger, save it to a file naming it as you like, for example dbg_lib-prg. You can include this file in your project or **BETTER** create a library with this file to link in your project.

> NOTE: don't forget to compile harbour file with debug information ***-b***

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Known Issues

