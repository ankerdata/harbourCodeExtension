# Harbour & xHarbour (Community)

A Visual Studio Code extension for the **Harbour** and **xHarbour** programming languages, with a
compiler-backed validation, a language server, a formatter, a debugger and a visual screen designer
for FiveWin dialogs.

[![Version](https://vsmarketplacebadges.dev/version-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Installs](https://vsmarketplacebadges.dev/installs-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Ratings](https://vsmarketplacebadges.dev/rating-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Open VSX](https://img.shields.io/open-vsx/v/bruno-ns/harbour-xharbour-community?label=Open%20VSX)](https://open-vsx.org/extension/bruno-ns/harbour-xharbour-community)
[![Release](https://img.shields.io/github/v/release/bruno-ns/harbour-xharbour-community?label=release)](https://github.com/bruno-ns/harbour-xharbour-community/releases)

## Features

*Click a picture to watch its video.*

| | | |
| :---: | :---: | :---: |
| [![Syntax highlighting and snippets](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/syntax.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/syntax.en.mp4) | [![Code completion](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/completion.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/completion.en.mp4) | [![Errors from the compiler](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/validation.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/validation.en.mp4) |
| [![Explanations and quick fixes](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/compiler-messages.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/compiler-messages.en.mp4) | [![Hide the warnings you choose](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/ignore-warnings.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/ignore-warnings.en.mp4) | [![Unused variables while you type](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/unused-variables.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/unused-variables.en.mp4) |
| [![Unused STATIC routines](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/unused-statics.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/unused-statics.en.mp4) | [![Go to definition, references, rename](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/navigation.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/navigation.en.mp4) | [![Formatter](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/formatter.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/formatter.en.mp4) |
| [![Visual screen designer](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/designer.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/designer.en.mp4) | [![Compile with tasks](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/tasks.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/tasks.en.mp4) | [![Debugger](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/debugger.card.jpg)](https://github.com/bruno-ns/harbour-xharbour-community/blob/main/docs/public/motion/debugger.en.mp4) |

### Syntax highlighting and snippets

Colors for `.prg` and `.ch` files, matching `IF` / `ELSE` / `ENDIF` highlighted, and snippets for the usual blocks (FOR, IF, WHILE, CLASS and more), with [Edgard Lorraine Messias](https://github.com/edgardmessias). — [Writing code](https://brunons.is-a.dev/harbour-xharbour-community/guide/editing)

![Syntax highlighting and snippets: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/syntax.en.gif)

### Code completion

Members of the class after `object:`, the clauses of your own `#xcommand`, and the parameters and documentation of each function. — [Writing code](https://brunons.is-a.dev/harbour-xharbour-community/guide/editing)

![Code completion: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/completion.en.gif)

### Errors from the compiler

Save the file and the Harbour compiler checks it: each message is underlined, explained on hover and listed in the Problems panel. — [Checking the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/validation)

![Errors from the compiler: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/validation.en.gif)

### Explanations and quick fixes

Hover a warning to read what it means and why it happens, then apply the fix with `Ctrl+.`. — [Compiler messages](https://brunons.is-a.dev/harbour-xharbour-community/guide/compiler-messages)

![Explanations and quick fixes: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/compiler-messages.en.gif)

### Hide the warnings you choose

`harbour.validation.ignoreWarnings` hides the codes you list, such as `W0001` in legacy code. Errors are never hidden. — [Checking the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/validation)

![Hide the warnings you choose: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/ignore-warnings.en.gif)

### Unused variables while you type

Fades the variables nothing reads, at once, without compiling. — [Unused code](https://brunons.is-a.dev/harbour-xharbour-community/guide/unused-code)

![Unused variables while you type: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/unused-variables.en.gif)

### Unused STATIC routines

Fades the `STATIC FUNCTION` or `PROCEDURE` that nothing in its file calls. — [Unused code](https://brunons.is-a.dev/harbour-xharbour-community/guide/unused-code)

![Unused STATIC routines: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/unused-statics.en.gif)

### Go to definition, references, rename

`F12`, `Shift+F12` and `F2`, across the files of the workspace. — [Finding your way in the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/navigation)

![Go to definition, references, rename: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/navigation.en.gif)

### Formatter

Indentation, case and spacing with the style of your team, on a document or a selection. — [Formatting the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/formatting)

![Formatter: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/formatter.en.gif)

### Visual screen designer

Draw the dialogs of `.rc` files with the mouse; the designer writes the `.rc` and the `.prg`, and knows your own components. — [Screen designer](https://brunons.is-a.dev/harbour-xharbour-community/guide/screen-designer/)

![Visual screen designer: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/designer.en.gif)

### Compile with tasks

Ready-to-use tasks for `harbour` and `hbmk2`, with the errors sent to the Problems panel. — [Compiling with tasks](https://brunons.is-a.dev/harbour-xharbour-community/guide/tasks)

![Compile with tasks: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/tasks.en.gif)

### Debugger

Breakpoints, line-by-line execution, variables and call stack. — [Debugging](https://brunons.is-a.dev/harbour-xharbour-community/guide/debugger)

![Debugger: demonstration](https://raw.githubusercontent.com/bruno-ns/harbour-xharbour-community/main/docs/public/motion/debugger.en.gif)

## Documentation

**[brunons.is-a.dev/harbour-xharbour-community](https://brunons.is-a.dev/harbour-xharbour-community/)** has
the whole documentation: how to install and set up the extension, a page for each feature with
examples, every setting, and how to contribute. It is available in English, Português, Español and
Italiano.

New to Harbour or VS Code? Start with [Getting started](https://brunons.is-a.dev/harbour-xharbour-community/guide/getting-started)
and [Words to know](https://brunons.is-a.dev/harbour-xharbour-community/guide/concepts).

## Install

Three ways, pick one:

- **VS Code Marketplace** — open the Extensions view (`Ctrl+Shift+X`), search
  `Harbour & xHarbour (Community)`, click **Install**. Or [open it in the Marketplace](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community).
- **Open VSX** (VSCodium, Cursor, Gitpod, Theia) — [open it in Open VSX](https://open-vsx.org/extension/bruno-ns/harbour-xharbour-community)
  and click **Install**, or search it from the Extensions view of your editor.
- **VSIX from a GitHub release** — download `harbour-extension.vsix` from
  [the latest release](https://github.com/bruno-ns/harbour-xharbour-community/releases/latest)
  and install it with *Extensions: Install from VSIX…* in the Command Palette.

## Requirements

A Harbour or xHarbour compiler. When it is not in the `PATH`, set `harbour.compilerExecutable` with
its full path. See [Getting started](https://brunons.is-a.dev/harbour-xharbour-community/guide/getting-started).

## Extension settings

Every setting, with its default and examples: [Settings](https://brunons.is-a.dev/harbour-xharbour-community/reference/settings).

## Debugger

Run the command **Harbour: Get debugger code**, save the file in your project (for example
`dbg_lib.prg`) and compile it with your program, or better link it as a library. Compile your
program with debug information (`-b`). Step by step:
[Debugging](https://brunons.is-a.dev/harbour-xharbour-community/guide/debugger).

> **Update `dbg_lib.prg` on every new version of the extension.** The debug protocol evolves with
> the language server.

## About this fork

This extension started as **[APerricone/harbourCodeExtension](https://github.com/APerricone/harbourCodeExtension)**,
built by Antonino Perricone with contributions from the Harbour community. It later lived as
**[ankerdata/harbourCodeExtension](https://github.com/ankerdata/harbourCodeExtension)**, a fork that
kept the extension moving while the original project was quiet.

This repository, **[bruno-ns/harbour-xharbour-community](https://github.com/bruno-ns/harbour-xharbour-community)**,
is the next step: a community-maintained fork published under a new Marketplace identifier
(`bruno-ns.harbour-xharbour-community`) so that it can be installed next to the upstream extension
without conflict, released independently through semantic-release, and documented at
[brunons.is-a.dev/harbour-xharbour-community](https://brunons.is-a.dev/harbour-xharbour-community/).

The fork adds, among other things:

- a visual screen designer for `.rc` files, with libraries of user components;
- diagnostics for unused local variables and unused static routines, with quick fixes;
- explanation pages and quick fixes for the compiler messages;
- a formatter with case preservation and configurable spacing;
- path resolution fixes for `${workspaceFolder}` and relative paths in validation settings;
- a documentation site in English, Portuguese, Spanish and Italian.

The pull requests that shipped these changes are open on the ankerdata repository; the development
continues here.

## Contributing

Issues and pull requests are welcome: see [How to contribute](https://brunons.is-a.dev/harbour-xharbour-community/contributing/).

## Related reading

- [Harbour Wiki — Developing and Debugging Harbour Programs with VSCODE](https://harbour.wiki/index.asp?page=PublicArticles&mode=show&id=190401174818&sig=6893630672) by Eric Lendvai
- [Harbour magazine — Visual Studio Code for Harbour](https://medium.com/harbour-magazine/visual-studio-code-for-harbour-e148f9c1861a) by José Luis Sánchez ([Spanish version](https://medium.com/harbour-magazine/visual-studio-code-para-harbour-85b0646ff312))
- The [wiki](https://github.com/APerricone/harbourCodeExtension/wiki) of the original project

## License

GPL (inherited from the original project).
