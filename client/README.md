# Antonino Perricone's extension for visual studio code about Harbour and xHarbour programming languages

[![Donate](https://img.shields.io/badge/Donate-PayPal-green.svg)](https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=LHCBE7ERSSVDJ&source=url)
[![Version](https://vsmarketplacebadges.dev/version-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)
[![Installs](https://vsmarketplacebadges.dev/installs-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)
[![Ratings](https://vsmarketplacebadges.dev/rating-short/aperricone.harbour.svg)](https://marketplace.visualstudio.com/items?itemName=aperricone.harbour)

do you like this extension? Help me to make it better with a donation, click the first button.

## Documentation

**[ankerdata.github.io/harbourCodeExtension](https://ankerdata.github.io/harbourCodeExtension/)** has the whole documentation: how to install
and set up the extension, a page for each feature with examples, every setting, and how to
contribute. It is available in English, Português, Español and Italiano.

New to Harbour or VS Code? Start with [Getting started](https://ankerdata.github.io/harbourCodeExtension/guide/getting-started) and
[Words to know](https://ankerdata.github.io/harbourCodeExtension/guide/concepts).

## Features

- **Syntax highlighting and snippets**, with [Edgard Lorraine Messias](https://github.com/edgardmessias) — [Writing code](https://ankerdata.github.io/harbourCodeExtension/guide/editing)
- **Checking the code while you work** (validation with the Harbour compiler) — [Checking the code](https://ankerdata.github.io/harbourCodeExtension/guide/validation)
- **Go to definition, find references, rename, symbols of the file and of the workspace, highlight of occurrences** — [Finding your way in the code](https://ankerdata.github.io/harbourCodeExtension/guide/navigation)
- **Formatter** with the style of your team — [Formatting the code](https://ankerdata.github.io/harbourCodeExtension/guide/formatting)
- **Debugger**: breakpoints, step by step, variables — [Debugging](https://ankerdata.github.io/harbourCodeExtension/guide/debugger)
- **Tasks** to compile with harbour and hbmk2 — [Compiling with tasks](https://ankerdata.github.io/harbourCodeExtension/guide/tasks)

## Requirements

A Harbour or xHarbour compiler. When it is not in the `PATH`, set `harbour.compilerExecutable` with
its full path. See [Getting started](https://ankerdata.github.io/harbourCodeExtension/guide/getting-started).

## Extension Settings

Every setting, with its default and examples: [Settings](https://ankerdata.github.io/harbourCodeExtension/reference/settings).

## How to use the debugger<a name="DEBUG"></a>
Run the command "Harbour: Get debugger code", save the file in your project (for example
`dbg_lib.prg`) and compile it with your program, or **BETTER** make a library of it to link. Compile
your program with debug information (***-b***). Step by step: [Debugging](https://ankerdata.github.io/harbourCodeExtension/guide/debugger).

### **IT IS STRONGLY RECOMMENDED TO UPDATE THE FILES EVERY EXTENSION VERSION**

## Contributing

Issues and pull requests are welcome: see [How to contribute](https://ankerdata.github.io/harbourCodeExtension/contributing/).

## More about Harbour in VS Code
- [Harbour Wiki - Developing and Debugging Harbour Programs with VSCODE](https://harbour.wiki/index.asp?page=PublicArticles&mode=show&id=190401174818&sig=6893630672) by Eric Lendvai
- [Harbour magazine - Visual Studio Code for Harbour](https://medium.com/harbour-magazine/visual-studio-code-for-harbour-e148f9c1861a) by José Luis Sánchez ([available in spanish too](https://medium.com/harbour-magazine/visual-studio-code-para-harbour-85b0646ff312))
- The [wiki](https://github.com/APerricone/harbourCodeExtension/wiki) of the original project

## Known Issues
