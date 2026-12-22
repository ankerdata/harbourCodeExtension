# Harbour & xHarbour (Community)

A Visual Studio Code extension for the **Harbour** and **xHarbour** programming languages, with a
compiler-backed validation, a language server, a formatter, a debugger and a visual screen designer
for FiveWin dialogs.

[![Version](https://vsmarketplacebadges.dev/version-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Installs](https://vsmarketplacebadges.dev/installs-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Ratings](https://vsmarketplacebadges.dev/rating-short/bruno-ns.harbour-xharbour-community.svg)](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community)
[![Open VSX](https://img.shields.io/open-vsx/v/bruno-ns/harbour-xharbour-community?label=Open%20VSX)](https://open-vsx.org/extension/bruno-ns/harbour-xharbour-community)
[![Release](https://img.shields.io/github/v/release/bruno-ns/harbour-xharbour-community?label=release)](https://github.com/bruno-ns/harbour-xharbour-community/releases)

[![Overview — syntax highlighting, completion, validation, screen designer and more](https://brunons.is-a.dev/harbour-xharbour-community/motion/presentation.en.gif)](https://brunons.is-a.dev/harbour-xharbour-community/motion/presentation.en.mp4)

*Click the demo to play the full MP4.*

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

## Features

### Syntax highlighting and snippets
Colors for `.prg` and `.ch` files, and snippets for the usual blocks (FOR, IF, WHILE, CLASS and more), with [Edgard Lorraine Messias](https://github.com/edgardmessias). — [Writing code](https://brunons.is-a.dev/harbour-xharbour-community/guide/editing)

![Syntax highlighting and snippets](https://brunons.is-a.dev/harbour-xharbour-community/motion/syntax.en.gif)

### Completion of class members
After `object:` only the members of its class and of its parents, and the clauses of the commands of your includes. — [Completion of class members](https://brunons.is-a.dev/harbour-xharbour-community/guide/completion)

![Completion of class members](https://brunons.is-a.dev/harbour-xharbour-community/motion/completion.en.gif)

### Checking the code while you work
Validation with the Harbour compiler and a language server, with diagnostics in the editor and in the Problems panel. — [Checking the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/validation)

![Validation diagnostics in the editor](https://brunons.is-a.dev/harbour-xharbour-community/motion/unused-vars.en.gif)

### Unused variables and static routines while you type
Fades the ones nothing uses, in real time, without a compile pass. — [Unused code while you type](https://brunons.is-a.dev/harbour-xharbour-community/guide/unused-code)

![Unused static routine diagnostic](https://brunons.is-a.dev/harbour-xharbour-community/motion/unused-statics.en.gif)

### Go to definition, find references, rename
And symbols of the file and of the workspace, and highlight of occurrences. — [Finding your way in the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/navigation)

![Go to definition in action](https://brunons.is-a.dev/harbour-xharbour-community/motion/goto-definition.en.gif)

### Formatter with the style of your team
Indentation, case preservation and spacing, applied to a document or a selection. — [Formatting the code](https://brunons.is-a.dev/harbour-xharbour-community/guide/formatting)

![Formatter running on a document](https://brunons.is-a.dev/harbour-xharbour-community/motion/formatter.en.gif)

### Explanations and quick fixes of compiler messages
Click the warning code (for example `W0001`) to open an explanation page, or apply the quick fix the language server offers. — [Explanations of compiler messages](https://brunons.is-a.dev/harbour-xharbour-community/guide/compiler-messages)

![Explanation page opening from the editor](https://brunons.is-a.dev/harbour-xharbour-community/motion/explanation-page.en.gif)

### Screen designer
Draw the dialogs of `.rc` files with the mouse, with guides and measurements; the designer writes the `.rc` and the `.prg` that opens the screen, and knows your own components through a library. — [Screen designer](https://brunons.is-a.dev/harbour-xharbour-community/guide/screen-designer/)

![Screen designer dropping an EXGET component](https://brunons.is-a.dev/harbour-xharbour-community/motion/designer.en.gif)

### And also
- **Debugger**: breakpoints, step by step, variables — [Debugging](https://brunons.is-a.dev/harbour-xharbour-community/guide/debugger)
- **Tasks** to compile with harbour and hbmk2 — [Compiling with tasks](https://brunons.is-a.dev/harbour-xharbour-community/guide/tasks)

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
