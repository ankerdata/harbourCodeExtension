# Unreleased
 - **Language server** fix: the server stopped answering (hover, completion, go to definition and formatting stayed "Loading...") with the cursor on the first word of a file that starts with code, such as `FUNCTION Main()` on line 1. The search for the word under the cursor widened its window while the word touched the edge of it, and the start of the document is an edge that never moves. The start and the end of the document are no longer treated as a cut; the search moved to `server/src/wordAt.ts`, with tests.
 - **Docs** the README shown by the Marketplace starts with a picture of each feature, linked to its video, followed by one demonstration per feature. The videos were recorded again, because several did not show what their caption said, and are now files of the repository instead of pages of the site.
 - **Docs** fix: the site was not being published (the home pages repeated the base path in the video addresses, so the build could not find the files).
- **Debugger** fix: the debugger code did not compile with xHarbour 1.2.3 (`syntax error at 'STATIC'`, then an unresolved external at link time). It used `THREAD STATIC`, `hbthread.h` and an `HB_FUNC` that xHarbour registers even inside `#ifdef`; these are now left out of xHarbour builds.
- **Debugger** fix: the program never ended when the editor was closed during a session: with Harbour and xHarbour a closed connection stays "ready" and reads nothing, so the loop that reads commands never reached the disconnect check.
- **Docs** the debugging page is a step by step guide with ready files to download: build script for xHarbour, `launch.json`, `tasks.json` and a practice program.

## [1.6.7](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.6...v1.6.7) (2026-12-22)


### Documentation

* **README:** swap completion scene for Problems panel, fix syntax caption ([6689090](https://github.com/bruno-ns/harbour-xharbour-community/commit/66890907b51af1371eccc32f6259a10266ea0060))

## [1.6.6](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.5...v1.6.6) (2026-12-22)


### Documentation

* **README:** illustrate each feature with a short GIF demo ([0c955d7](https://github.com/bruno-ns/harbour-xharbour-community/commit/0c955d78b2bef2d9beffc59acc124d5438a67910))

## [1.6.5](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.4...v1.6.5) (2026-12-22)


### Documentation

* **README:** add Portuguese demo video to pt-br home ([aecb32c](https://github.com/bruno-ns/harbour-xharbour-community/commit/aecb32c385911173f47e032a367f38e634393dd9))

## [1.6.4](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.3...v1.6.4) (2026-12-22)


### Documentation

* **README:** add demo video to README and site home pages ([f958ab2](https://github.com/bruno-ns/harbour-xharbour-community/commit/f958ab256e09e0f8fa5981001b744e34954f1cb9))
* **screen-designer:** translate libraries page to pt-br, es and it ([c5843e2](https://github.com/bruno-ns/harbour-xharbour-community/commit/c5843e2a94052778d5f3b60ce2e6629cfb88e7e8))

## [1.6.3](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.2...v1.6.3) (2026-12-22)


### Documentation

* **CHANGELOG:** expand v1.6.0 entry with full post-fork summary ([c81ef96](https://github.com/bruno-ns/harbour-xharbour-community/commit/c81ef96a454ef2452f236399f52cefba84acc4e2))

## [1.6.2](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.1...v1.6.2) (2026-12-22)


### Documentation

* **README:** add Install section with Marketplace, Open VSX and VSIX ([f7cb9b8](https://github.com/bruno-ns/harbour-xharbour-community/commit/f7cb9b8cf001d26b910dbcdd88d803e8a0db8d65))

## [1.6.1](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.6.0...v1.6.1) (2026-12-22)


### Documentation

* **README:** rebrand as Harbour & xHarbour (Community) and add your-first-component tutorial ([db0c9c9](https://github.com/bruno-ns/harbour-xharbour-community/commit/db0c9c9efb4e0f8ac4cd173c02bc45351a77b86e))

## [1.6.0](https://github.com/bruno-ns/harbour-xharbour-community/compare/v1.5.4...v1.6.0) (2026-12-22)

First release of the community-maintained fork. Credit to [APerricone](https://github.com/APerricone) for the original extension and to the ankerdata fork for the groundwork this release built on.

### Fork identity

* **New Marketplace identifier** `bruno-ns.harbour-xharbour-community` — published on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=bruno-ns.harbour-xharbour-community) and on [Open VSX](https://open-vsx.org/extension/bruno-ns/harbour-xharbour-community). The previous publisher's listing is unchanged; this one carries forward every feature plus the ones listed below.
* **New icon** the sailboat of the Harbour logo on a rounded dark blue tile, visible on dark and light themes, with a small VS Code badge in the corner. Also at 256×256 for sharp display on high-density screens.
* **Rebranded as *Harbour & xHarbour (Community)*** so users can tell the community fork apart from the original.

### New documentation site

A full documentation site at **[brunons.is-a.dev/harbour-xharbour-community](https://brunons.is-a.dev/harbour-xharbour-community/)** replaces the README-only reference, in **English, Português, Español and Italiano**. A page per feature (Getting started, Validation, Debugger, Screen designer, Completion, Formatter, Tasks, Unused code), every setting, how to contribute, and a changelog. Live versioned — each release publishes a snapshot — so what the site shows matches what you have installed.

Highlights for the screen designer:

* **Overview, Drawing, Properties, Code and Libraries** — one page per concept, from first screen to writing `.rc` ↔ `.prg` round-trips.
* **Your first component (tutorial)** — end-to-end: writing the Harbour class, the `#xcommand REDEFINE`, generating the library, drawing with the new component and reading the generated `.rc`/`.prg`.

### Features (merged from PRs pending on the ankerdata fork)

The six technical PRs that had been waiting upstream are in since v1.6.0. The sections below are condensed; the earlier `# 1.5.5` and `# 1.5.4` entries still carry the full commit-level write-up of each one.

* **Unused variables while you type** (language server) — `LOCAL`, `STATIC` and parameters declared but never used, plus `LOCAL`/`STATIC` only ever assigned, faded on the declaration, 300 ms after the last edit, without compiling. New `harbour.diagnostics.unusedVariables`: `off`, `hint` (default), `warning`. Safe defaults for `PRIVATE`/`PUBLIC`/`MEMVAR`, output parameters (`Foo( @x )`) and class declarations. Previously only reported by the compiler on save, with `harbour.validating` and `harbour.warningLevel` 2+.
* **Unused static routines while you type** (language server) — a `STATIC FUNCTION`/`PROCEDURE` never called in its file is shown faded on its name. New `harbour.diagnostics.unusedFunctions`, same values. The xHarbour compiler does not warn about these at any level; until now they could only be found by hand.
* **`harbour.validation.ignoreWarnings`** — a list of compiler warning codes (`["W0001"]`) the validator should suppress. Legacy code produces hundreds of `W0001 Ambiguous reference` at `-w1`/`-w2`; before this, the only way out was `warningLevel: 0`, which also silenced the useful `W0003`/`W0032` at `-w2`/`-w3`. Only warnings can be hidden — never errors.
* **Explanation pages and quick fixes for compiler messages** — `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` and `F0029` now link to a short page: what the message really means, why it happens, how to fix it, an example, in **English and Brazilian Portuguese**. The page is visible both in the hover and in *View Problem* (`Alt+F8`). Quick fixes apply the right fix (e.g. `MEMVAR` instead of the obvious-but-wrong `PRIVATE` for `W0001`). The compiler's wording is terse and, in places, misleading — `W0032` is reported for a variable that *is* used later, because it refers to one value being overwritten; the page explains both.
* **Validator paths resolved from the workspace folder** — `${workspaceFolder}` in `harbour.extraIncludePaths` and `harbour.compilerExecutable` now expands to the workspace folder (not the folder of the file being validated), and relative paths are resolved from there too. Before, both only worked for sources at the top of the workspace. A bare command name (`harbour`) is still looked up on `PATH`, absolute paths unchanged. Compiler messages about an include file reached through a relative `-I` (`..\inc\file.ch(3)`) are now mapped to the real file instead of a broken path, so clicking the problem opens the right include.
* **Drop unused warnings for preprocessor-expanded identifiers** — `W0003`/`W0004`/`W0032` for an identifier that is not actually in the source (FiveWin's `ON INIT` / `ACTION` expanding to `{|Self| ... }`) is no longer shown. Before, the validator fell back to greying out the whole line as dead code; the code is fine and the programmer cannot change the expansion. Codeblock parameter warnings (`W0004`) now check whether the name belongs to a codeblock *written in the source* before silencing a nearby variable with the same name.

### Release pipeline

* **Automated releases** via [semantic-release](https://github.com/semantic-release/semantic-release) + [Conventional Commits](https://www.conventionalcommits.org/) — every push to `main` with a releasable commit cuts a version, writes this changelog entry, tags the commit, uploads the VSIX to GitHub Releases, and publishes to the VS Code Marketplace and Open VSX.
* **Pre-release channel** — commits merged to the `staging` branch publish `-rc` builds to the Marketplace's pre-release channel, so volunteers can try a change before it reaches `main`.
* **Tests and type-checking enforced on every release** — server and client type-check and tests must pass before the VSIX is cut.

# Change Log
All notable changes to the "Harbour and xHarbour" extension will be documented in this file.

# 1.5.5
 - **Language server** new diagnostics for **unused static routines while typing**: a `STATIC FUNCTION` or `STATIC PROCEDURE` that is never called in its file is shown faded on its name, with *Static function 'X' is never called.* The xHarbour compiler does not warn about these at any warning level, so until now they could only be found by searching by hand.

   A `STATIC` routine is visible only in its own file (not from other files, nor through a macro), so every call is in the occurrences the parser already collects for Find All References, with strings and comments skipped. Any occurrence of the name counts as a use: a call, `@Foo()`, a codeblock, or the bare name in a command (`SET KEY ... TO Foo`); method calls (`oObj:Foo()`) do not. Calls from inside the routine itself (recursion) do not count, since nothing else reaches it. Routines that are not `STATIC` are never reported. Checked against a large real-world xHarbour code base (about 8,500 static routines in 6,000 files): every routine reported has no call outside comments and strings.
 - **Settings** new `harbour.diagnostics.unusedFunctions`, with the same values as `harbour.diagnostics.unusedVariables`: `off`, `hint` (default) or `warning`.
 - **Fix** the parser skipped the occurrences on the line right after a preprocessor line without `=>` (`#define`, `#include`, `#ifdef`...): it checked whether the *previous* statement started with `#`, because the current line was only stored afterwards. Find All References, Rename and Document Highlight missed those occurrences, and the new check reported a routine called there as unused. It now checks the statement being read, including the lines it continues.
 - **Docs** README sections *Unused static routines* (with an example), *Set up the unused checks* (step by step, in the Settings editor and in `settings.json`) and *Questions about the unused checks*.
 - **Tests** 11 language-server tests over a new `unused-functions.prg` fixture: never called, only recursive, mentioned only in strings, comments or method calls, abbreviated declarations, calls by `@`, in codeblocks, in commands and from routines below, routines that are not `STATIC`, the call right after a `#define`, and the diagnostic format.

# 1.5.4
 - **Icon** new icon: the sailboat of the Harbour logo with cleaner shapes on a rounded dark blue tile, so it stays visible on dark and light themes, with a small VS Code badge in the corner. Also provided at 256x256 for sharp display on high-density screens.
 - **Validation** `${workspaceFolder}` in `harbour.extraIncludePaths` now means the workspace folder. It was replaced with the folder of the file being validated, so `${workspaceFolder}\include` pointed at a different directory for every source in a subfolder, and the includes were not found (`F0029 Can't open #include file`).
 - **Validation** relative paths in `harbour.extraIncludePaths` and `harbour.compilerExecutable` are now taken from the workspace folder, the base VS Code uses for its own settings. They were resolved from the folder of the file being validated (the compiler's working directory), so a setting such as `..\compiler\bin\harbour.exe` only worked for sources at the top of the workspace. A bare command name (`harbour`) is still looked up on the PATH, and absolute paths behave as before. `${workspaceFolder}` is also accepted in `harbour.compilerExecutable` now.

   Behaviour change for relative include paths: one written relative to each source file's own folder now resolves from the workspace folder instead. The compiler still searches the source file's folder for `#include "file.ch"` by itself, so the common case of an include next to the source keeps working.
 - **Validation** messages about an include file are reported on that file. The compiler names a file the way it reached it, so an include found through a relative `-I` came back as `..\inc\file.ch`; the validator passed that name straight to `Uri.file()`, which does not point at the file, and looked the line number up in the document being validated. When the include's line was past the end of that document, `lineAt()` threw inside the output reader and the remaining messages of that run were lost. The name is now resolved from the compiler's working directory, the message goes to the include file on its own line, and messages for the document itself are kept within its line count.
 - **Docs** the README describes how `harbour.compilerExecutable` and `harbour.extraIncludePaths` are resolved, with a validation example for a project with sources in subfolders.
 - **Tests** 14 tests for the new path helpers in `validationPaths.ts` (`${workspaceFolder}` expansion, relative and absolute paths, the PATH lookup of a bare command, the file names the compiler reports and case-insensitive comparison on Windows), run with both `path.win32` and `path.posix` so either platform is covered from any machine.
 - **Validation** an "unused" warning about an identifier that exists only in a preprocessor expansion is no longer shown. Commands defined with `#command` / `#xcommand` can expand to codeblocks whose parameters are not in the source, FiveWin's `ON INIT` and `ACTION` clauses being the common case (`{|Self| ... }`), and the compiler then reports `W0004 Codeblock parameter: 'SELF' declared but not used`. The validator looks for the identifier in the statement to underline it, found nothing, and fell back to marking the **whole line** — with the `Unnecessary` tag, so the line was greyed out as dead code, on lines that are perfectly fine and that the programmer has no way to change. An unused message whose identifier appears nowhere in the statement (the reported line plus the lines before it continued with `;`) is now dropped; every other message is unchanged, including unused messages for identifiers that are in the source.
 - **Validation** for a codeblock parameter message (`W0004`) only a declaration inside the parameter list of a codeblock written in the source (`{|a, b| ... }`) counts as the identifier being in the source. A command can generate a codeblock whose parameter has the same name as a variable of the same statement: `DEFINE SEARCH oSearch ... ON ACTION <expr>` expanding to `{|nAction, hData, oSearch| <expr> }`. The warning is about the generated parameter, but a plain name search found the variable in `DEFINE SEARCH oSearch` and underlined it, greyed out as unused, while it is in use.
 - **Validation** the matching of compiler messages to the source moved to `validationMatch.ts`, free of the `vscode` module so it can be unit tested. Behaviour is otherwise unchanged.
 - **Tests** 15 tests: whole-word and case-insensitive matching, statements continued over several lines with `;`, stopping at the first line that does not continue, regular-expression characters in the identifier, which messages are dropped — only unused ones whose identifier is missing from the source — and codeblock parameter messages: a same-named variable of the statement is ignored, a parameter of a codeblock written in the source is kept, and other messages are not filtered.
 - **Validation** new `harbour.validation.ignoreWarnings` setting: a list of compiler warning codes (`["W0001"]`) that validation does not show. There was no way to hide one kind of warning: `harbour.warningLevel` selects warnings by level, and the noisiest one in legacy code, `W0001 Ambiguous reference`, is produced from level 1 up, so the only way to silence it was level 0, which silences every warning, including the useful unused-variable ones from level 2 and 3. The Problems panel filter (`!W0001`) only hides the list entry, not the squiggle in the editor. Codes are matched without regard to case; only warnings can be hidden, never errors, since a file with an error does not compile. The default is an empty list, so nothing changes for existing users. Every code found in an item is taken, so a whole list typed into a single item of the Settings editor (`["W0001", "W0032"]`, `W0001, W0032`) still works instead of silently hiding nothing; a plain string instead of a list is read the same way. Changing a validation setting (this one, `harbour.warningLevel`, `harbour.validating`, include paths, extra options) validates the open files again at once; before, the old warnings stayed until each file was saved or reopened, so a newly hidden code looked as if it did not work.
 - **Docs** the README explains how to hide a compiler warning, how that differs from `harbour.warningLevel` and from the Problems filter, and lists the most common warning codes with what they mean.
 - **Tests** 10 tests for `validationFilter.ts`: reading the code from a message, normalising the setting (trimming, case, non-string and empty entries, a value that is not an array) and which messages are hidden — listed warnings only, never errors, nothing with an empty list.
 - **Language server** new diagnostics for **unused variables while typing**, without compiling: `LOCAL` and `STATIC` variables and routine parameters that are declared but never used, and `LOCAL`/`STATIC` variables that are only ever assigned. Until now unused variables were only reported by the compiler-based validator, on save, and only with `harbour.validating` and `harbour.warningLevel` 2 or 3. The diagnostic sits on the declaration's name, tagged `Unnecessary` (faded), and is recomputed 300 ms after the last edit, for the edited document only.
   The check is built on what the parser already collects for Find All References, Rename and Document Highlight: the declarations with their enclosing routine, and every occurrence of each name, with strings and comments already skipped. A routine-level symbol only counts occurrences inside its routine; a file-level `STATIC` counts the whole file except routines that declare their own variable with the same name. An occurrence is a write only when a plain `:=` follows it; compound assignments, `x++`, `FOR x := ...` and `DEFAULT x := ...` also read the value and count as uses. `LOCAL x := value` with no other use is reported as assigned but never read, matching the compiler's `W0032`.
   Not reported, to avoid false alarms: `PRIVATE`, `PUBLIC` and `MEMVAR` (dynamically scoped, so another routine or a macro can use them); a parameter that is only assigned, since it can be an output parameter passed by reference (`Foo( @x )`), which is not visible from inside the routine; and the parameters of a method declaration inside `CLASS ... ENDCLASS`, which belong to the implementation further down. Checked against the compiler's `-w3` output on a sample of files from a large real-world xHarbour code base: every variable reported here was also reported by the compiler.
 - **Settings** new `harbour.diagnostics.unusedVariables`: `off`, `hint` (default: faded, not listed in the Problems panel) or `warning`.
 - **Validation** a compiler warning for an unused variable (`W0003`, `W0032`, ...) is not repeated when the language server already reports the same identifier on the same line. Warnings only the compiler can produce, such as an initial value overwritten before it is read, are kept.
 - **Docs** README section *Unused variables*: the three messages, the setting, what is deliberately not reported and how the check relates to the compiler's warnings.
 - **Tests** 23 language-server tests over a new `unused.prg` fixture (unused and never-read locals, parameters, file and routine statics, strings and comments, compound assignment, `FOR`, `FOR EACH`, `DEFAULT`, `@`, codeblocks, shadowing, class declarations, output parameters, `PRIVATE`/`PUBLIC`, the setting and the diagnostic format) and 5 client tests for the duplicate filter. Also smoke-tested end to end over stdio: `initialize`, the setting through `didChangeConfiguration`, `didOpen`, and the published diagnostics for `hint`, `warning` and `off`.
 - **Validation** compiler diagnostics now carry their code (`W0001`, `W0032`, ...). For `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` and `F0029` the diagnostic links to an explanation page bundled with the extension — through the code (a file link, shown in the hover, the Problems panel and View Problem) and through a related-information entry, *W0001: what it means and how to fix it*, listed under the message in View Problem (`Alt+F8`) and the Problems panel. Both are plain file links because VS Code does not run `command:` links from diagnostics. The page itself is also shown **in the hover** of the diagnostic, below the compiler's message (a `HoverProvider` that looks up the diagnostics under the cursor; headings demoted to fit the box, relative links between pages resolved through `MarkdownString.baseUri`). The page: what the message means, why it happens, how to fix it and an example, in English and Brazilian Portuguese (picked from the VS Code display language, falling back to English). The compiler's own wording is terse and, in places, misleading: `W0032 Variable 'X' is assigned but not used` is reported for a variable that *is* used later, because it refers to one value — the one assigned on the line in parentheses — being overwritten before it is read; `W0001 Ambiguous reference` is often "fixed" by declaring the variable `PRIVATE` again, which does not help, since `PRIVATE` is a run-time statement and only `MEMVAR` (or `M->`) tells the compiler. The pages explain both, with the cases checked against the xHarbour compiler.
 - **Quick fixes** (`CodeActionProvider`, light bulb / `Ctrl+.`) for compiler diagnostics: `W0001`/`W0002` declare `MEMVAR name` at the start of the enclosing routine (after a header continued with `;`) or before the first routine of the file, or rewrite the occurrence as `M->name`; `W0003` removes the variable from a one-line `LOCAL`/`STATIC` list, with its initial value, keeping commas inside arrays, calls and strings, or deletes the line when it was the only one; `W0032` removes the initial value when the warning points at the declaration; `F0029` opens the `harbour.extraIncludePaths` setting; every documented code gets *Explain*. Parameters are never removed, since that changes the routine's signature. Partly addresses #41.
 - **Localization** `package.nls.pt-br.json` added with the quick-fix titles and the explanation link; other strings fall back to English until a full translation.
 - **Docs** README section *Explanations and quick fixes for compiler messages*.
 - **Tests** 25 tests: the explanation page lookup (language fallback, unknown codes, every documented code having a page in every language), the hover adaptation and the quick-fix edits (routine headers and abbreviations, MEMVAR placement in routines and files, removing a declaration from lists with nested commas and comments, removing an initial value, and the cases left untouched).
 - **Settings** new `harbour.diagnostics.explanationLanguage`: `auto` (default, the VS Code display language), `en` or `pt-br`, for the explanation pages in the hover, in *Explain* and in the link of the code. Each page also links, at the bottom, to the same page in the other language.
 - **Validation** the hover of a compiler diagnostic starts with *Language: English | Português*: clicking the other language keeps it in `harbour.diagnostics.explanationLanguage` and shows the hover again in that language at the same place (VS Code shows a hover at the cursor, so the cursor moves there). Only that command is trusted in the hover.
 - **Formatter** new rules, all off by default: `harbour.formatter.case.commands` writes keywords (`IF`, `LOCAL`, `RETURN`...), `.T.`, `.AND.`, `NIL` and the fixed words of the `#command` / `#xcommand` rules of the included files (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...) in upper or lower case; `harbour.formatter.case.directives` does the same for `#include`, `#define`...; `harbour.formatter.spaces.parentheses`, `.assignment` and `.comma` add the missing spaces in `Foo( a, b )` and `x := 1`; `harbour.formatter.blankLine.beforeReturn` adds a blank line before the `RETURN` that ends a routine. The `case` settings already had labels in the translations but were never implemented.
   A word only changes case where it is used as a keyword: the first word of a statement, or a clause word inside a statement that starts with it (`TO`/`STEP` in a `FOR`, `ID`/`OF` in a `REDEFINE`). Words used as a variable, a function, a method or a field (`data := 1`, `oObj:end()`, `Block( x )`, `alias->next`) keep their case. Command words are read from the includes of the document and from `std.ch`, searched in the document folder, the workspace folders and `harbour.extraIncludePaths`; files are cached until their date changes. `#translate` rules are not read, because they match anywhere in a line.
 - **Formatter** added **Format Selection**. It is also what `"editor.formatOnSaveMode": "modifications"` needs to format, on save, only the lines changed since the last commit, so formatting legacy files does not produce huge diffs.
 - **Formatter** indentation: lines that continue a statement (`;` at the end of the line above) keep their alignment relative to the first line instead of all being moved to one extra level. `OTHERWISE` is indented like `CASE`. A comment right above a `CASE`/`ELSE` takes the indentation of that branch. Methods declared inside `CLASS ... ENDCLASS` no longer indent the lines below them. A `RETURN` written in more than one line is still recognized as the end of the routine. Blocks of commands that end with `END<word>` defined in the includes (`MENU ... ENDMENU` of FiveWin) are indented. Preprocessor lines keep their indentation.
 - **Formatter** strings, comments and the content of `TEXT ... ENDTEXT` are never changed. Every changed line is sent as a single edit, so the rules can no longer produce overlapping edits.
 - **Formatter** fixed: `replace.not` = `use .not.` turned `!=` into `.not.=`; `.NOT.` in upper case was not replaced by `!`; `replace.amp` used the value of `replace.asterisk`; a `!` or `.not.` at the first column was skipped. The `replace.*` rules change the code text and not only its layout, so their default is now `ignore` (it was `use !` and `use //`): formatting no longer rewrites comments and negations unless asked.
 - **Language server** an inline `IF( condition, a, b )` at the start of a line is no longer read as an `IF` block. The unclosed block swallowed the following `END`/`ENDIF`, which broke folding, the formatter indentation and the matching-keyword decoration of the rest of the routine. `FINALLY` is now a branch of `TRY` and `ALWAYS` a branch of `BEGIN SEQUENCE`.
 - **Tests** 37 tests: the line mask (strings, comments, `[...]` strings), each rule on and off, words that must keep their case, command words from multi-line `#xcommand` rules and nested includes, indentation of continuation lines, inline `IF()`, `TRY`/`FINALLY`, `OTHERWISE`, class bodies, `MENU`/`ENDMENU`, `TEXT`/`ENDTEXT`, and formatting a range.
 - **Docs** README guide *Formatting code*: the rules, an example `settings.json`, *Set it up step by step* (formatter, rules, format on save of the changed lines only) and *When the formatting does not happen*.
 - **Completion** after `object:` only the members of the class of the object and of its parents are offered, when that class can be found; otherwise the members of every class are offered, as before. Until now every METHOD and DATA of every class in the workspace was offered after any `:`, which made the list long and mostly wrong.
   The class is found from the assignment (`oBrw := TBrowse():New()`, `TBrowse()`), from `AS CLASS` in the declaration, from `Self` / `::` / `::Super` inside a method, from commands that create objects (`DEFINE DIALOG oDlg`: the `#xcommand` rules of the includes say which class they create), from the `RETURN` of a function (`oDs := CriaDataSet()`), and along chains (`oBrw:AddColumn():Header( 'x' ):`) using what each method gives back (`RETURN Self`, `CONSTRUCTOR`, `RETURN oCol` with a known class) and the class of each DATA (`AS CLASS`, `INIT TFoo():New()`, or `::oFoo := TFoo():New()` in a method). Parents come from `CLASS ... FROM` / `INHERIT`, with more than one parent allowed.
 - **Completion** new setting `harbour.libraryPaths`: folders with the sources of libraries, such as FiveWin's `source`. They are read once in the background; their classes are used for the members above (a project class `FROM TBtnBmp` gets the FiveWin members), and their public functions and classes are offered by completion.
 - **Screen designer** a visual editor for the `DIALOG` / `DIALOGEX` resources of `.rc` files (**Harbour: Open in screen designer**, also on the right-click menu of `.rc` files and at the top of their editor). Components are dragged from a palette on the right, moved, resized, aligned, copied and deleted; a properties panel edits text, ID, class, style, position and size; the tab order is set by clicking the controls in order. Only the edited dialog is written back to the `.rc` (as `CONTROL` statements, or the same shortcut statement it had), so `#include`, other resources, comments and unknown values (style expressions, `#define` ids) are kept; undo, redo and save are the ones of the text editor. The output compiles with `brc32` as before.
 - **Screen designer** **Copy REDEFINE** / **Insert REDEFINE** write the `LOCAL` line and the `REDEFINE ... ID ... OF oDlg` lines of the controls, in tab order. **Harbour: New screen (.rc)** creates a `.rc` with an empty `DIALOGEX` where the user chooses.
 - **Screen designer** libraries of components (`harbour.designer.libraries`): JSON files with the Windows class, style, default size, icon and REDEFINE of each component, validated by a JSON schema (`*.harbour-designer.json`). Windows controls and the usual FiveWin commands are built in. **Harbour: Generate designer library from .ch** builds a library from the `#xcommand REDEFINE` rules of `.ch` files, finding the Windows class through the class each rule creates and its parents in the workspace. The component of each control is kept in a `// component: NAME` comment in the `.rc`. Library files are written with `\u` escapes, so they read the same in workspaces that use `windows1252`.
 - **Screen designer** alignment guides: while a control is moved or resized, red lines show when its edges or center line up with another control or with the dialog, and it sticks to them (Alt moves freely).
 - **Screen designer** the properties panel edits the REDEFINE clauses of the component (`TYPE`, `DATASET`, `PICTURE`, `VALID`, `FLAT`...), listed in `properties` of the library: flags are check boxes, logical values `.T.`/`.F.`, and the other fields suggest the known values but accept any text. The values are kept as JSON in the `// component:` comment of the control and written in the REDEFINE (at `{clauses}`, or before ` ID {id}`). The generator fills `properties` from the optional clauses of all the rules of a command, with the choices of restricted markers and the values of the `#define` named after the clause (`TYPE` → `BTN_TYPE_SAVE`...). The built-in FiveWin components have their usual clauses.
 - **Screen designer** libraries can be generated automatically: `generateFrom` lists the `.ch` files (a `*` is allowed in the file name) and `classPaths` the folders of the classes; the components are built from the `#xcommand REDEFINE` rules every time the library is read, and `components` only holds the changes made by hand (fields replace the generated ones; clauses merge by name, with `hidden`, `values` and `excludeValues`; `exclude` leaves components out). Open designers refresh when a `.ch` or a library changes. **Harbour: Generate designer library from .ch** writes such a library (a `*.ch` pattern when all the files are in one folder) and keeps the changes when it runs over an existing one.
 - **Screen designer** keyboard: arrows move the selected controls, Ctrl+arrows resize them (right/left the width, down/up the height); with Shift the step is the grid. Tab / Shift+Tab select the next / previous control in tab order.
 - **Screen designer** non-visual components (datasets, search windows): the `#xcommand DEFINE <NAME> <oObj>` rules of the `.ch` become components dropped on a tray under the dialog, kept in the `.rc` as `// nonvisual: NAME var {...}` comments. The properties panel edits their name and the clauses of their `DEFINE`; the controls suggest them in `DATASET`, and `FIELD` suggests the columns of the chosen dataset. The code gets `LOCAL oDs := CriaDataSet...()` and, at the end of the `.prg`, a `STATIC FUNCTION` with the `DEFINE` (name from `functionName`). Clauses the `DEFINE` cannot do without (outside `[ ]`, such as `TABLE`, `COLUMNS` and `HEADERS` of a search) are marked with `*` and are always written; left empty, they get `emptyValue` (`""`, `{}` or `NIL`, from the prefix of the marker), so the generated `.prg` compiles.
 - **Screen designer** text clauses are typed without quotes. The kind of each clause comes from the prefix of its marker in the `.ch`: `<cTabela>` is `text` (`clientes` is written `'clientes'`), `<cCampo,...>` is `textList` (`id, nome` → `'id', 'nome'`), and a library can mark an array of texts as `textArray` (`{ 'id', 'nome' }`). A value that starts with `=` is code (`=cTabela`), and one that starts with quotes is kept as it is, so the values of screens made before are not quoted twice; the panel shows them without the quotes. Under each clause the panel says what it accepts (text, number, date, object, code block...), from the new `valueType`. The `TITLE` of the dialog follows the same rule. Until now the quotes had to be typed, and a missing one only showed up when compiling the `.prg`.
 - **Screen designer** images of the components: a `// designer-image: file` line just above the `#xcommand` in the `.ch`, or `image` in the library; otherwise the codicon of `icon` or a universal component image.
 - **Screen designer** **Generate / update .prg**: writes the `.prg` of the screen, with the function that opens the dialog (`DEFINE DIALOG ... RESOURCE`, variables, datasets, REDEFINE) between `// designer:begin` / `// designer:end` marks and the functions of the datasets. The `.prg` is found by the `RESOURCE "NAME"` of its `DEFINE DIALOG` or created, and the link is kept in the `.rc` (`// designer-prg:`); running it again rewrites only the marked part and the dataset functions, keeping the rest of the code. **New screen** offers to create the `.prg` too. Libraries can list the `includes` their components need.
 - **Screen designer** `{value}` in a REDEFINE is the variable of the value of the control (`VAR lAtivo`), declared in the code as `LOCAL lAtivo := .F.` (`valuePrefix`, `valueInit`; generated from the marker of `VAR <lVar>`), so the generated code compiles without "ambiguous reference" warnings.
 - **Screen designer** tabs: a FOLDEREX/EXFOLDER shows the tabs of its `PROMPT`; clicking a tab edits its page (a child dialog of the same `.rc`, named by `DIALOGS` or the dialog name + A, B, C...) inside the folder, with the palette, mouse, keys, guides, tab order and properties working on that page. Missing pages are created in the `.rc`; a second folder gets its own `DIALOGS`. The code redefines the controls of each page in a group, `OF oFld:aDialogs[ n ]` or the `pageExpression` of the component; FOLDEREX gets its `DIALOGS`, components with `pagesByName` do not need it.
 - **Screen designer** a folder inside a tab (a FOLDEREX dropped on the page of another folder) gets its own pages in the `.rc`, named after that page (`SCREENEA`, `SCREENEB`...), and the code redefines it in its page with `DIALOGS`, followed by the controls of its pages. Until now its pages were not created and the `REDEFINE FOLDEREX` had no `DIALOGS`, so FiveWin stopped when opening the screen (`array access` in `TDialog:AEvalWhen()`).
 - **Screen designer** the variables of the generated code are unique in the whole screen: controls of different tabs with the same ID or text got the same `LOCAL` (`E0003 Duplicate variable declaration: 'C101'`). The first keeps the usual name and the next ones get a number (`c101_2`, `oBtnSave2`); the `REDEFINE`, the pages of folders and **Copy REDEFINE** use the same names. Variables typed in raw clauses are never taken by generated names.
 - **Screen designer** problems found while drawing: `uniqueClauses` in a library lists groups of clauses whose values cannot repeat in one screen (`[["DATASET", "FIELD"]]`: two fields bound to the same column of a dataset lose their value). Repeated values, repeated IDs in one dialog and folders whose pages are missing in the `.rc` are errors in the Problems panel (on the line of the control), red outlines in the drawing with the message in the properties panel, and a question before **Generate / update .prg**. In the `.prg`, two `REDEFINE` / `@` of one routine with the same values of a `uniqueClauses` group are errors too, also in code written by hand. Messages in English, Portuguese, Spanish and Italian.
 - **Screen designer** labels drawn with the control: `attachedLabel` in a component of a library describes a text the component creates next to its control from its clauses (`LABEL "Name"`), with the clauses of its side, distance, alignment (its own, apart from the alignment of the text of the control), fixed width, hidden flag and required mark. The designer draws it where the program puts it, so the screen keeps room for it.
 - **Screen designer** a library with a dialog component (a `DEFINE` whose class comes from `TDialog`, such as `EXDIALOG`) was refused with *"className" is missing*: the dialog of the screen has no Windows class, like the non-visual components.
 - **Screen designer** the properties panel keeps the focus: after Enter the field being edited keeps it, and Tab / Shift+Tab save the value and go to the next / previous field. The panel is built again on every change (and when the extension sends the model back), which threw the focus out of the panel; a value being typed when the model comes back is kept too.
 - **Screen designer** controls go into a tab and out of it: dragged and dropped on the open page of a folder they move to that page (outlined in blue while dragging), and dragged onto the dialog they leave it, keeping their place on the screen. **Ctrl+X** cuts, and **Ctrl+V** pastes in the window being edited (the open page or the dialog) at the same place of the screen, moved to fit in it, and a second paste no longer covers the first. A cut control keeps its ID, so its variable in the `.prg`, when the window does not use it yet. Both dialogs of the `.rc` are written in one change (one undo). Until now a control dragged over a folder stayed in the dialog, under the page, there was no cut, and controls pasted in a tab kept the position they had in the dialog, often outside the page.
 - **Screen designer** **Generate / update .prg** on a `.prg` without the region of the screen (written by hand, or an existing file chosen in the save dialog) no longer writes anything before a choice: **Add a new function at the end of the file** (keeps the code; adds the function that opens the screen, the missing `#include` lines and the dataset functions, with a name that cannot repeat one of the file), **Insert at the cursor** (as before), **Replace the whole file** (after a confirmation) or **New file...**. A screen can now be linked to several `.prg` files: each is a `// designer-prg:` line in the `.rc`, the toolbar lists them (with **New .prg file...** at the end) and the selected one is the file F7 opens and Shift+F7 generates / updates; saving the `.rc` updates all the linked files that have the region. Until now an existing file chosen in the save dialog was overwritten.
 - **Screen designer** **New .prg file...** in the list of the toolbar did nothing after the save dialog: the name of the function was asked in a box that opened without the focus (the focus went back to the list), so it looked like nothing happened. A new `.prg` now takes the name of the file as the name of its function (`tela_cadastro_2.prg` → `TELA_CADASTRO_2`), with no question after the save dialog, and the list gives the focus back to the drawing before it starts. An error in an action of the designer is now shown instead of being lost.
 - **Screen designer** clause field `notNeededWith`: a clause the command needs unless all the listed clauses have a value, written with its `emptyValue` only then. With `VAR` (`raw`, `emptyValue` `{value}`, `notNeededWith` `["DATASET", "FIELD"]`), a control bound to a dataset gets no variable (its value is read from the dataset by the name of the column), one that is not bound gets one, and a variable typed in `VAR` is kept.
 - **Screen designer** a search can open the screen: `entryPoint` in a non-visual component of a library (with `when`, `parameters`, `activate`, `fill`, `dialog`). With its `when` matched, the function of the screen gets the parameters (`FUNCTION TELA_CADASTRO( nAcao, hDados )`, also added to the `FUNCTION ...()` line of a `.prg` made before), the region opens the component and returns when the first one is NIL, and empty clauses are filled: `FORM TELA_CADASTRO( nAcao, hDados )` in the search and `MODE nAcao DATASET oDs RECORD hDados` in the dialog. A value typed by the user is kept.
 - **Screen designer** clause fields `ordered` (a `list` clause edited as an ordered list in the properties panel: **Add...** from `values` or typed, ↑/↓ to reorder, × to remove; written in order, separated by commas) and `requiredWhen` (required while other clauses have these values: `*` in the panel and a problem of the screen, in the drawing, in the Problems panel and before generating the `.prg`). Problems are now also shown on the non-visual components of the tray and on their line of the `.rc`.
 - **Screen designer** the **Variable** of a control can be typed: the name is used in the `LOCAL`, the `REDEFINE` and the pages of a folder. A command that accepts the control without its variable (`REDEFINE EXBTNBMP [<oBtn>]`, detected in the `.ch` as `varOptional`) goes without it when the field is emptied, and `varNotNeededWith` (`["DATASET"]`) leaves it out by default while those clauses are filled: buttons bound to a dataset no longer get an unused variable (and the `W0032` warning). A required variable goes back to the automatic name when emptied. Until now the field was read-only.
 - **Screen designer** the clauses of a non-visual component of the tray now get the suggestions of `clauseSuggestions` too: the `DATASET` of a search lists the datasets of the tray (never the component itself). Until now only the controls of the dialog had them. Their problems (a required clause empty) are now listed at the top of their properties too, as for the controls.
 - **Screen designer** more FiveWin components in the palette: **Button with image** (`BTNBMP`), **Image** (`IMAGE`), **Bitmap** (`BITMAP`), **Date picker** (`DTPICKER`), **Tree** (`TREEVIEW`) and **Formatted text** (`RICHEDIT`), with their clauses, drawn like the Windows controls they look like. The names of the Windows / FiveWin components are shown in the language of VS Code (with the command, so the search finds both). Component fields `includes` (`#include` lines of its own, written with those of the libraries and added to a `.prg` made before) and `setup` (lines written once before the dialog is created: `LoadLibrary( "riched20.dll" )` for the RICHEDIT, whose class must exist when the dialog is created). The includes now also count the controls of the tabs.
 - **Screen designer** clause field `requiredWithout`: required while all the listed clauses are empty (`*` and a problem of the screen). The `TABLE` of a search with a `DATASET` is no longer required.
 - **Screen designer** component of the screen: the properties of the dialog choose `DIALOG` or a dialog component of the libraries (`"dialog": true`, such as a `DEFINE EXDIALOG` whose class comes from `TDialog`), with its clauses; the `"default"` one is used when none is chosen. Kept in the `.rc` as `// designer-dialog:`; the code uses its `define` and `activate`.
 - **Screen designer** clause kinds `choice` (one of the words of a restricted marker, written alone, e.g. `LEFT`) and `raw` (the value alone, e.g. the variable of `REDEFINE EXGET cNome`, declared in the code); `defaults` for controls just dropped; `{value}` in clause values.
 - **Screen designer** components made of more than one control (`parts`, such as a period with a start and an end date): dropping one creates a control per part, kept together by internal values in the `.rc` comment (`_group`, `_part`); the clauses are edited on the first part and the REDEFINE is written once, with `{id1}`, `{id2}`, `{value1}`, `{value2}`... and the LOCAL of each value variable.
 - **Screen designer** the generator reads a restricted marker whose name is one of its words (`<readonly: READONLY, NO MODIFY>`) as a flag with synonyms, not as a choice.
 - **Tests** 32 tests over the `.rc` reader and writer (shortcut statements, statements in many lines, comments, other resources kept, new ids), the component of a control, variable names, the REDEFINE skeleton and the library built from `.ch` rules.
 - **Tests** 13 tests over the class reader (parents, DATA lists and options, ACCESS, INLINE methods, CONSTRUCTOR, `RETURN Self`, multi-line statements, comments) and over the inference (assignments, `AS CLASS`, `Self`, `::`, `::Super`, chains, functions, commands, inherited members).
 - **Screen designer** the pages of a folder are created with `STYLE DS_SETFONT | WS_CHILD`, the style of FiveWin pages. They had `DS_CONTROL` too, which gives them `WS_EX_CONTROLPARENT`: the Windows dialog manager then searched the hidden pages for the next control, found none that could take the focus and never stopped, so the program stopped responding when a button was clicked.
 - **Screen designer** a **Tabs** section in the properties of a folder: change the text of a tab, open its page (**✎**), **+ Add tab** (the text follows the other tabs: `&3-Tab 3` when they are `&1-...`, `Tab 3` otherwise; a folder with `DIALOGS` gets the name of the new page too) and remove a tab (**×**), which deletes its page from the `.rc` (asking first when the page has controls) and renames the next pages, so `NAME + A, B, C...` stays in sequence. Until now a tab could only be added by typing in the `PROMPT` clause, which was not easy to find. After a tab is removed the folder stays selected and the properties panel keeps its scroll position, so several tabs can be removed in a row; giving up at the confirmation also keeps the folder selected.
 - **Screen designer** the ID of a new, pasted or duplicated control follows **groups of IDs**: input fields from `101`, lists and grids continuing the fields, frames and folders from `1001`, buttons from `501`, labels from `4001` (new settings `harbour.designer.idGroups` and `harbour.designer.idNumbering`). The ID was the highest of the window being edited plus one, and each page of a tab is a window of its own in the `.rc`: the first field of the second tab started again at `101` (or followed a frame at `1001`, which then pushed every field of the tab to `1002`, `1003`...). Now the next ID is one more than the highest of the control's group in the **whole screen** (the dialog and its tabs), and an ID already used by any control is skipped; `idNumbering: "window"` keeps one count per window. Each group has a `name`, a `start` or `follows` (shares the sequence of another group), and the `components` and window `classes` that belong to it; a library component can name its group with the new `idGroup` field. An empty list numbers as before. The IDs that already exist are not changed.
 - **Screen designer** **Go to...** field in the toolbar: lists the dialog, its controls, the controls of every tab (with the name of the tab) and the non-visual components as `ID (COMPONENT) - name`, where name is the variable typed in the panel, else the field, else the text of the control cut at 15 characters (`108 (EXGET) - cli_telefone - 2-Contacts`, `4001 (SAY) - Fields bound to ...`); automatic variable names are left out, so the list shows what tells the controls apart; picking one opens its tab, selects it and scrolls the drawing to it. In a large screen there was no way to find a control but to look for it in the drawing.
 - **Screen designer** the **Components** and **Properties** panels can be sorted by the button **⇅** at the top of the panels, next to the buttons that move them: **Original order**, **A → Z** or **Z → A**. The palette can also be shown as one list instead of in groups; in the properties only the clauses are sorted, the fixed fields (component, text, ID, position, variable) stay at the top. The choice is kept in the new user settings `harbour.designer.paletteOrder`, `harbour.designer.paletteGroups` and `harbour.designer.propertiesOrder`.
 - **Documentation** new `SETTINGS.md`: where the settings are (user, workspace, profiles), how to edit each kind (lists one value per item, objects in `settings.json`), a `settings.json` for a project, every setting of the extension with its default, and the groups of IDs of the designer step by step.
 - **Screen designer** the `DEFINE` of a non-visual component (a dataset) is written in the function that opens the screen, after the `LOCAL` lines and before the `DEFINE` of the dialog, instead of in a `STATIC FUNCTION` of its own. A library can keep the function with `"createIn": "function"`. When a `.prg` made by the older way is updated, the generated function is removed, but only when it has exactly the shape the designer writes.
 - **Screen designer** nothing of one library is built in any more: folders are found by the Windows class of the FiveWin folders (`TFolder`, `TFolderEx`) used by any component built on them; the comment above the controls of each tab is translated (`// Tab 2 - Address`); the default name of the function of a non-visual component is `Create{name}`; and the suggestions of clauses like `DATASET` and `FIELD` come from the new `clauseSuggestions` of the library file.
 - **Screen designer** new setting `harbour.designer.updatePrgOnSave` (`ask`, `always`, `never`): when a `.rc` is saved in the designer, the `.prg` of each dialog already linked to one (and that still has the region of the designer) can be updated. With `ask` (default) the question offers **Update**, **Always** and **Never update**; the last two change the setting.
 - **Completion** inside a command of the includes (`REDEFINE EXGET ... |`), the clauses of that command come first, as snippets with a place for each value (`MAX_LENGTH ${1:nMaxLength}`, a list for `<layout: TOP, LEFT>`), without the clauses already written and following the lines continued with `;`. They are read from the optional `[ ... ]` parts of the `#xcommand` / `#command` rules of the includes of the file and the includes they include, cached by file and read again when a `.ch` changes. Until now the completion did not know the clauses of commands: only words already used in the file were offered.
 - **Screen designer** a search box in the **Properties** panel shows only the properties, clauses and tabs whose name has the typed text. The **Components** and **Properties** panels can be on the right or on the left, one below the other or as tabs (selecting a control opens its properties), by the buttons at the top of the panels or the new settings `harbour.designer.panelSide` and `harbour.designer.panelLayout`.
 - **Screen designer** the way back, from the code to the screen: saving a `.prg` with the region of the designer brings the clauses changed there to the controls of the linked `.rc` (matched by page and ID, a non-visual component by its variable, the dialog by its `DEFINE`), asking first (new setting `harbour.designer.updateRcOnSave`: `ask`, `always`, `never`). The region of the last synchronization is kept (workspace state), so each clause is compared three ways: changed only in the code it goes to the screen, changed only in the screen the code gets it at the next update, changed in both the user chooses which to keep. Updating the `.prg` from the screen first brings the clauses changed only in the code, so they are not lost. A `REDEFINE` of an ID the screen does not have gets a warning. Until now what was changed by hand in the region was lost at the next update.
 - **Screen designer** a **Tab order** panel: while the tab order mode is on, it lists the controls in the order of <kbd>Tab</kbd> / <kbd>Enter</kbd> and the order changes by dragging a row or with the arrows of each row (clicking the controls on the screen still works). It takes the place of Components, or is a third tab in tabs layout.
 - **Screen designer** an **Alignment** property (left, center, right) for controls with text: it changes the style of the control in the `.rc` by its Windows class (`ES_` for `Edit`, `SS_` for `Static`, `BS_` for push buttons; `LTEXT` / `CTEXT` / `RTEXT` for those statements), which is where a `REDEFINE` takes the alignment from, and the drawing follows it.
 - **Screen designer** keyboard shortcuts that do not clash with VS Code: <kbd>F7</kbd> opens the `.prg`, <kbd>Shift</kbd>+<kbd>F7</kbd> generates / updates it, and, outside fields, <kbd>T</kbd> tab order, <kbd>C</kbd> / <kbd>P</kbd> search in Components / Properties, <kbd>G</kbd> grid, <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> zoom. The tooltips of the buttons show them. The search boxes have a button that clears them.
 - **Screen designer** the `.prg` of a screen opens in a new tab of the group of the designer; the new setting `harbour.designer.openPrgIn` (`tab`, `beside`) brings back the side by side.
 - **Screen designer** measurements: while a control is moved or resized, lines show its distance to the nearest control on each side (in the same row or column), to the inner edge of a group box around it, or to the edge of the window, so the spaces between the fields can be made equal without counting grid dots. The label a component draws next to its control (`attachedLabel`) counts as part of it. Equal spacings are highlighted with `=`: the same distance on both sides, or a gap that repeats the next one (three or more controls evenly spaced). A toolbar button (key **M**) goes through the modes `drag` (the default), `selected` (also while controls are selected), `alt` (also while Alt is held; with the mouse over another control, the distance between the selection and it) and `off`; another one switches the unit between pixels of the running program (the default) and dialog units of the `.rc`. New settings `harbour.designer.measurements` and `harbour.designer.measurementUnit`, kept for every screen.
 - **Docs** new `GUIDE.md`, a beginner's guide (linked at the top of the README) to the completion of class members and the screen designer: the words a newcomer needs (`.rc`, dialog, ID, `REDEFINE`, dialog units), why each feature exists, what it does and how to use it step by step, the settings a beginner changes and the usual problems.
 - **Docs** README guides for the completion of class members (setup, how the class is found, what to do when every member is listed) and for the screen designer: a quick start for the first screen, the parts of the designer, mouse and keyboard, how to fill in each kind of clause, tabs, datasets, the component that opens the screen, the `.prg` of the screen, the comments kept in the `.rc`, how to build and adjust a library of components, a reference of the library file and a troubleshooting table.
 - **Validation** the message at the top of each explanation page is labelled *Example of the message*, and in the hover it is replaced by the message of the diagnostic itself (`W0032  Variable 'DINICIAL' ... 'INVOICE(11)'`). Until now the hover showed the example (`'LFOUND'`, `LOAD(1010)`) right below the real message, as if it were about the user's code. The example code of W0032 no longer refers to the line of the example message.
 - **Fix** in a checkout on Windows (`core.autocrlf`) the explanation pages have CRLF line endings, and the hover showed the example message instead of the message of the diagnostic: the block was searched with `\n` only. Line endings are now normalized first; a test covers a page with CRLF.

# 1.5.3
 - **Debugger** `dbg_lib.prg` compiles again with `-w3 -es2`. `AddModule()` declared a local it never used, and that warning (W0032) is a compile error under `-es2`. Closes #80.

# 1.5.2
 - **Debugger** no longer shows the wrong source file and wrong variable names after a function has been left through a BREAK (`BEGIN SEQUENCE` / `RECOVER`, or an error block that calls `Break()`). The VM does tell the debugger when such a function ends, but while the BREAK is still pending, which aborts `dbg_lib`'s PRG hook before it can pop the function's frame. The leftover frames then shadowed later calls at the same depth: the stack showed the right line in the dead function's PRG, and the Variables view put that function's local names (and count) over the live values, so some variables were missing. `dbg_lib` now trims its call stack by eval-stack level, so frames are dropped however the function was left. This was also present in the original extension. Closes #75.
 - **Tests** an end-to-end suite that builds a small multi-module Harbour program against `dbg_lib.prg`, drives it over the debug socket and checks the reported stack and locals. It needs a Harbour toolchain, so it runs only when `HB_DBG_TEST_HBMK2` names a command that runs `hbmk2`, and is skipped otherwise (including in CI).

# 1.5.1
 - **Language server** no longer crashes when the workspace contains an entry it cannot stat. The workspace scan called `fs.statSync` on every directory entry from inside an async `readdir` callback, so a single EACCES or ENOENT went uncaught and killed the server; after five restarts VS Code gave up on it. The reported case was a Linux Python venv on Windows, whose WSL `lib64` symlink is unreadable there, and a dangling symlink or junction does the same. Unreadable entries are now skipped. The include-file lookups and include-path completion had the same unguarded calls and are fixed too: one ran inside a `.then()`, so it would also have brought the server down. Closes #73.
 - **Language server** the workspace scan no longer descends into hidden directories (`.git`, `.vscode`, `.venv-*`, …) or `node_modules`. They hold tooling state and third-party trees rather than Harbour sources, and they are where unreadable symlinks and large file counts tend to be.
 - **Tests** 10 tests over the new scan helpers: injected EACCES for both stat and readdir, a directory where one entry fails while the rest are kept, a real dangling junction on disk, and the directory skip rules.

# 1.5.0
 - **Language server** added **Document Highlight** support — placing the cursor on an identifier now highlights every occurrence of it in the current file, distinguishing writes from reads. Works for functions, procedures, methods, class members, locals, parameters and statics, honouring the same scoping as Find All References: a routine-local stays inside its routine, a module-static inside its file. Closes #40.

   The occurrence collection is the engine already behind Find All References and Rename (`resolveScope` / `collectLocations`), asked for an empty workspace map so it never walks other files. That matters more here than elsewhere: an editor issues this request on every caret movement, and highlights only ever render in the visible document, so scanning the workspace for them would be wasted on every keystroke.

   Read versus write is derived from the source line, not from the parser. The `reference` records carry no access mode — `howWrite` holds the identifier's original casing, not how it was used — so an occurrence counts as a write when it is the declaration itself, when an assignment follows (`:=`, `+=`, `-=`, `*=`, `/=`, `%=`, `^=`, `**=`), or when it is incremented or decremented on either side (`nTotal++`, `--nTotal`). A bare `=` is treated as a read, since Harbour compares with it and marking every `IF nTotal = 3` as a write would be worse than useless.
 - **Tests** 13 tests. Nine pin the read/write classifier, including the cases most likely to regress it — bare `=`, the comparison operators `==` `<=` `>=` `!=` `<>`, and `cust->name`, where `->` must not read as `-=`. Four more mirror what the request handler assembles over a fixture: every occurrence of a local found, writes and reads separated line by line, a parameter's declaration marked write against its use as a read, and the result staying inside the current document when other files are present.

# 1.4.4
 - **Build** development dependencies brought up to date: `jest` and `@types/jest` 29 → 30, `esbuild` 0.24 → 0.28, `@vscode/codicons` 0.0.32 → 0.0.45, `@types/node` 18 → 20. `ts-jest` and `@vscode/vsce` needed no manifest change — their existing ranges already covered the newer releases, which is what CI resolves anyway. Closes #20.

   The runtime dependencies the issue named were already current: `vscode-uri` (3.1.0) and `vscode-languageserver-textdocument` (1.0.12) are at their newest published versions, their caret ranges having kept pace on their own.

   `@types/node` is pinned to the 20 line rather than the current 26 deliberately. Types describe what the code may call, and both CI and the VS Code extension host run Node 20 — typing against 26 would let code compile against APIs that are absent where it actually runs.

   `npm-check-updates` removed from the server's dev dependencies. Nothing referenced it — no script, no documentation — and `npx npm-check-updates` works without it being installed.
 - **Build** `true-case-path` stays at 2.2.1 with its local type shim. It is still the newest published version and still ships no types, so the shim in `server/src/types/` cannot be retired yet; swapping the library across its nine call sites to delete three lines is not a good trade.
 - **Build** TypeScript stays on 6.0.3, already the newest 6.x. TypeScript 7 type-checks this codebase cleanly, but it ships as a native binary with no JavaScript compiler API — `transpileModule`, `createProgram` and `createLanguageService` are all absent — and ts-jest is built entirely on that API. Adopting 7 therefore means replacing the test transformer, which is its own piece of work.

# 1.4.3
 - **Language server** fixed `alias->field` completion going silent for a database once one of its fields shares the alias's own name. `findDBReferences` guarded against re-recording a field by testing `fields[dbCmd]` — the *alias* name — instead of `fields[cmpName]`, the field being added. Normally the alias never matches a field name, the guard is always false and every field is recorded, which is why this went unnoticed. But a reference like `ord->ord` puts a key named `ord` into that database's field map, the guard turns true from then on, and **every subsequent field of that alias is dropped from the index**. Confirmed against a live server: with `ord->ord`, `ord->total` and `ord->status` in one file, completion after `ord->` offered only `ord`; it now offers all three. Closes #17.

   The guard's other effect was inverted too — because it never fired, a field seen twice in different casing kept the *last* casing rather than the first. It now keeps the first, which is what a "don't re-record" check is for.
 - **Tests** two tests over a new `dbFieldClash.prg` fixture: fields keep being indexed past one matching the alias name, and a repeated field keeps its first-seen casing. Both fail against the previous code.

# 1.4.2
 - **Localization** `vscode-nls`, which is in maintenance mode, replaced by `@vscode/l10n`. It was only ever doing the `{0}` placeholder substitution here — the message lookup was already hand-rolled against `package.nls*.json` — so `@vscode/l10n.t()` drops straight into its place. Closes #11.

   The call sites deliberately do **not** move to `vscode.l10n.t()`, for two independent reasons. `debugger.ts` bundles this module and runs as a standalone adapter process where `vscode` does not exist, and `@vscode/l10n` exists precisely for that case. Separately, the formatter webview localizes by *computed* key — it renders the extension's own configuration schema and passes the manifest's `%key%` strings through verbatim — which a literal-message API cannot express. `package.nls*.json` also has to stay regardless, since 46 of its 76 keys localize the manifest itself. Moving the remaining runtime strings into `l10n/bundle.l10n.*.json` would mean two message stores and duplicated translations for no user-visible gain; it only becomes worth revisiting if the webview stops deriving its labels from the manifest (#12).

   The debug adapter bundle shrinks from 59.0 KB to 53.6 KB.
 - **Localization** `myLocalize.ts` renamed to `messageBundle.ts`, which says what it is: the loader and resolver for the `package.nls*.json` message bundles.
 - **Tests** 10 tests for the message bundle, which previously had none — key resolution, `%key%` trimming, unknown-key reporting, placeholder substitution, locale selection, and both fallback paths (unknown locale, and a key missing from an otherwise-present locale).
 - **Build** `isolatedModules` set in both test `tsconfig.json` files. ts-jest warns on every run that hybrid module kinds require it, which started with the move to `node16` in 1.4.1.

# 1.4.1
 - **Language server** `vscode-languageclient` and `vscode-languageserver` upgraded from v8 to **v10.1.0**, moving the wire protocol from LSP 3.17 to 3.18. v10 requires VS Code `^1.91.0`, which the `^1.125.0` floor set in 1.4.0 already clears — the issue asked for v9, but v9 is itself two majors behind, and nothing about the intermediate step was needed. Closes #10.

   One call site needed adapting. v10 tightened `GenericRequestHandler` so a handler's return type no longer admits `undefined`, which broke the `harbour/docSnippet` request — its three no-result paths returned `undefined`. They now return `null`, and the client's `sendRequest` type annotation was corrected from `string | undefined` to `string | null` to match. This is a type-level fix only: JSON-RPC has no representation for `undefined`, so the client had always received `null` over the wire regardless of what the handler returned.

   The client bundle grows from 371 KB to 461 KB — v10 of the client library is simply larger.
 - **Tests** `client/test/tsconfig.json` and `server/test/tsconfig.json` moved from `module`/`moduleResolution` `commonjs`/`node` to `node16`, matching the `src` configs they had silently diverged from. v10 publishes its entrypoints through an `exports` map with no physical `node.js` beside the package root, and classic node10 resolution cannot see subpaths declared that way — so `vscode-languageserver/node` became unresolvable under the test config while `tsc --noEmit` (already on `node16`) resolved it fine. Only the server tests actually failed, because ts-jest compiles on demand and no client test imports the modules that reach `vscode-languageclient/node`; the client config was corrected too, since that exposure is one import away.
 - **Tests** the upgrade was smoke-tested against both transports the extension supports, driving a real server process end to end: stdio (what Neovim and other external clients use) and IPC (what VS Code uses). Each ran `initialize` through to `shutdown`/`exit` over a sample `.prg`, checking the advertised capabilities, `documentSymbol`, `definition`, `hover` and the `harbour/docSnippet` path that changed.

# 1.4.0
 - **Manifest** `engines.vscode` raised from `^1.40.0` (late 2019) to `^1.125.0`, with `@types/vscode` pinned to `~1.125.0` to match. **VS Code 1.125 or newer is now required to install the extension.** The declared floor was the only thing that was stale — `@types/vscode: ^1.40.0` already resolved to 1.118.0, so the code has been compiling against modern API types for some time; nothing needed changing to build against 1.125. The types range is a tilde rather than a caret because lockfiles are not committed here, so a caret would silently float above the declared engine on the next `@types/vscode` release and `vsce package` rejects types newer than `engines.vscode`. Closes #9.
 - **Manifest** three of the five `activationEvents` removed. `onLanguage:harbour` and `onCommand:harbour.setupCodeFormat` are generated automatically from the `contributes` declarations since VS Code 1.74, and became redundant the moment the engine floor cleared that version. `onCommand:harbour.getdbgcode` was dead either way — the contributed command and its `registerCommand` call are both `harbour.getDbgCode`, and command ids are case-sensitive, so the lowercase entry had never matched anything. Auto-generation covers that command correctly, which is why nothing was visibly broken. `workspaceContains:**/*.prg` and `onDebugResolve:harbour-dbg` stay: neither is auto-generated.

# 1.3.1
 - **Build** `@yagisumi/win-output-debug-string` is now an `optionalDependency`. It is a native addon built through node-gyp, and the `windows-latest` runner rolled forward to a Visual Studio layout node-gyp doesn't recognise, so `npm install` failed outright — and because the root `postinstall` installs both subpackages, one failed native build skipped every downstream CI step. As an optional dependency npm reports the failed build and carries on. The addon was already treated as optional everywhere else: the `require` is guarded, every call site uses `?.`, and esbuild marks it external. Reproduced locally both ways — as a regular dependency `npm install` exits 1 on the same node-gyp error, as an optional one it exits 0. Closes #39.

   Worth knowing: this addon has never actually shipped. The compiled `.node` is absent from the VSIX (the release is built on `ubuntu-latest`, where it cannot build), so `OutputDebugString` monitoring has always degraded to disabled at runtime. This change makes the install honest about that rather than enabling the feature.

# 1.3.0
 - **Debugger** the adapter no longer assumes a Harbour thread's handshake arrives in a single `data` event. TCP is a byte stream, and the handshake (`<exeName>\r\n<pid>\r\n`) can be split — likeliest when several worker threads connect at once. A short first fragment was rejected with `NO` and `socket.end()`, but `end()` only half-closes: the readable side stayed open and the handshake handler stayed attached, so a following fragment could parse on its own and the adapter would send `HELLO`, allocate a thread id, and adopt a socket it had already closed. When the FIN landed it reported a live thread as exited. Bytes are now buffered until the second CRLF, every reject path detaches the data listener before closing, a non-numeric pid is rejected instead of flowing into `setProcess(NaN)` (which drops it silently, leaving the session with no pid to poll), and anything past the handshake is handed to the connected thread's handler instead of being discarded. Part of #50.
 - **Debugger** a connection arriving after the main thread's socket closed is no longer adopted into the main-thread slot. "Is this the first connection?" was derived from `mainThread.socket`, which goes null again on close — so the next thread to connect was treated as main, and the main path sends no `ERRORTYPE`, no breakpoint replay and no auto-`GO`. That runtime thread was left parked in `CheckSocket` waiting for a command that never came. Observed live in a 7-thread session: a socket accepted 1 ms after main's closed received only `HELLO` and nothing else. Part of #50.
 - **Debugger** new `env` launch attribute — environment variables for the debugged program, merged over the adapter's own and honoured for `terminalType` `none`, `external` and `integrated`. There was previously no way to set one: the adapter inherits its environment from an extension host that is usually already running, so exporting a variable in a shell afterwards never reaches the program.
 - **Debugger** new `trace` launch attribute, turning on the adapter's diagnostic log (`harbour-dbg-crash-<pid>.log` in the system temp directory) without depending on `HARBOUR_DBG_TRACE` reaching the extension host. The log now records the socket lifecycle: handshake accept/reject with reason, thread binding, peer address, byte counts, and whether a close followed a peer FIN or came from this side — enough to tell a Harbour thread that ended from a connection the adapter dropped.
 - **Debugger (dbg_lib)** only a genuine lost connection (`CLOSEDCONN` / `CLOSEDSOCKET` / `BUFFOVERRUN`) counts as a disconnect. `CheckSocket` treated any code that was not OK or TIMEOUT as one, including raw OS/WSA codes such as `WSAEWOULDBLOCK`, which detaches a perfectly healthy thread from the debugger. Latent — not observed firing. Closes #53.
 - **Debugger (dbg_lib)** the wrapper that stands in for the application's error block while debugging is now a `FUNCTION` and returns the value of the application's own block. As a `PROCEDURE` it discarded that value and always yielded NIL, which can turn an error the application handles into an unhandled one — and in a worker thread that terminates the thread. Closes #54.
 - **Debugger (dbg_lib)** opt-in per-thread socket diagnostics, enabled at runtime with `HB_DBG_SOCKLOG=1` (pair it with the new `env` launch attribute). Writes `DBGSOCK_<hb_threadID()>.LOG` beside the executable — one file per thread, never a shared one, because `fSeek(FS_END)+fWrite` is not atomic and threads sharing a handle overwrite each other. Logs connect, teardown (with the error code), disconnect, and a periodic heartbeat; events are never dropped, only heartbeats are capped.

   **Users shipping their own compiled `dbg_lib` need to rebuild it** (run "Harbour: Get debugger code" to fetch the updated `extra/dbg_lib.prg`).
 - **Tests** added 12 tests for the handshake: single-segment, split mid-pid, split before the first CRLF, byte-at-a-time, a command pipelined into the handshake packet, pid / program-name / non-numeric-pid rejection, a peer that never completes, and the two #50 regressions — not adopting an already-rejected socket, and not re-adopting a later connection as main. Seven fail against the previous code.

# 1.2.1
 - **Debugger (dbg_lib)** fixed a breakpoint on the **first executable line of a function** never firing. A thread parks on that line while it performs the debug-server handshake, and the client sends the breakpoint set followed by `GO` while it sits there; `CheckSocket` honoured the `GO` and returned *before* reaching its `inBreakpoint()` test, so the parked line was consumed without ever being compared against the breakpoints that had just been installed on it. `CheckSocket` now tests the parked line once, on the call that completed the handshake, before honouring the `GO`. Breakpoints on the `FUNCTION`/`PROCEDURE` header line are fixed too, since those resolve forward onto the first executable line. This affected **both worker threads and the main thread**:
   - `hb_threadStart( @thFunc() )` workers ran straight past a breakpoint set at the top of `thFunc` — a worker *always* parks on its thread function's first executable line, so such a breakpoint could never be hit.
   - Single-threaded programs were affected whenever no `LOCAL` declaration preceded the breakpoint. A `LOCAL` is itself a stop line, so `main()` usually parks on *it* and the breakpoint below is safely downstream — which is why the failure looked intermittent ("sometimes it stops, sometimes it doesn't") and why inserting an `AltD()` before the line appeared to fix it: it merely gives `main()` an earlier line to park on. No `AltD()` is needed any more.

   **Users shipping their own compiled `dbg_lib` need to rebuild it** (run "Harbour: Get debugger code" to fetch the updated `extra/dbg_lib.prg`). Part of #46.
 - **Debugger** fixed the adapter recording a breakpoint's acknowledgement *on top of* the breakpoint itself, which silently broke two things. `breakpoints[src][line]` holds that breakpoint's wire command, and `processBreak` overwrote the slot with the number `1` once the runtime ACKed it — but every other reader of that slot assumes it stays a string:
   - **Breakpoints never fired in any non-main thread.** `currentBreakpointsMessage()` (the replay `acceptThreadSocket` sends to a newly-connected worker) skips non-string entries. Main ACKs its breakpoints within milliseconds of launch, long before any worker spawns, so the replay was **empty in every real session** and workers ran with no breakpoints at all. This means the replay-on-connect added in 1.1.3 never actually worked; its tests exercised the pre-ACK state and so passed.
   - **Removing a breakpoint didn't remove it.** `setBreakPointsRequest`'s tombstone loop also only marks string-valued slots, so an ACKed breakpoint could never be marked for removal, the `-:src:line` command was never sent, and a breakpoint deleted in the editor kept firing in the runtime.

   Ack state now lives beside the wire command in a separate `ackedLines` map rather than on top of it, and `number` is gone from `BreakpointSource`'s value union so the overloading can't return. Closes #46.
 - **Debugger (dbg_lib)** fixed **editing a breakpoint's condition permanently disabling that breakpoint**. `setBreakpoint` *appended* a re-sent line's condition / hit-count / logpoint extras instead of replacing them, and `inBreakpoint()` requires **every** `?` extra to hold. The client re-sends `+` for a line whenever its breakpoint changes — that is how a condition is edited or cleared — so changing a condition from `a` to `b` left both in force, and since they are typically mutually exclusive the breakpoint could never fire again. Clearing a condition likewise left the old one installed, so the breakpoint stayed silently conditional. Re-setting a line now truncates its extras first, which also resets hit counters (what a re-set should do anyway). This is the "conditional breakpoints do not seem to work, at least not all the time" report — setting a condition *once* always worked, which is why it looked intermittent. Closes #47.
 - **Tests** added 12 tests. Breakpoint state across the runtime's ACK: replay to a late-connecting worker (including its condition and hit count), un-setting an ACKed breakpoint, keeping unchanged breakpoints across a re-set, not replaying a removal that's still in flight, and broadcasting the un-set to every live thread — six of these fail against the previous code. Plus conditional / hit-count / logpoint wire encoding: colon escaping, re-send on condition edit, re-send plain on condition clear, and no re-send when unchanged.

# 1.2.0
 - **Language server** added **Rename Symbol** support (<kbd>F2</kbd>) — `renameProvider` with `prepareProvider`, implementing `textDocument/prepareRename` and `textDocument/rename`. Renaming a function, procedure, method, class `DATA` member, local or parameter rewrites every occurrence in one edit. Scope is honoured: workspace-wide functions/procedures/methods/data members rename across every file; module-static functions (`STATIC FUNCTION`) and routine `LOCAL`/`PARAM`/`STATIC` variables stay confined to their own file and routine. `prepareRename` refuses keywords and Harbour built-ins / stdlib functions (whose definitions live outside the workspace and so can't be consistently rewritten), and `rename` rejects new names that aren't valid Harbour identifiers. Implements APerricone/harbourCodeExtension's long-standing rename feature request.
 - **Language server** fixed *Find All References* (and therefore the new rename) silently returning nothing for a **same-file procedure**: occurrences are bucketed by reference type (`function`/`variable`/`data`/`method`/`field`), but the old code compared them against the raw symbol kind, so a `PROCEDURE Foo` defined in the same file (kind `procedure`) never matched its own `Foo()` call sites (type `function`). A new `kindToRefType` mapping bridges symbol kinds to reference buckets.
 - **Language server** the parser now recognises `THREAD STATIC` / `THREAD LOCAL` declarations by stripping the leading `thread` qualifier, so the symbol is recorded and scoped like a plain `STATIC`/`LOCAL`. Previously the `thread` keyword hid the declaration entirely, which made the variable look global — rename leaked it across the whole workspace, and definition/hover/references missed it too. Benefits every symbol feature, not just rename.
 - **Language server** rename now resolves a symbol's scope against a full re-parse of the live buffer instead of the cached workspace-scan provider. The scan stores light-mode providers that can lag the editor until an unrelated edit triggers a full re-parse, which made a freshly-opened file's `STATIC PROCEDURE` intermittently report "The element can't be renamed" (its own definition wasn't resolvable, so `prepareRename` refused) and then start working after any edit.
 - **Language server** fixed a `GetWord` off-by-window bug where the computed symbol offset was shifted left for identifiers near the very start of a file (`pos - delta` instead of `Math.max(pos - delta, 0)`). This made `prepareRename` hand VS Code a range that didn't cover the cursor, so renaming e.g. a `STATIC PROCEDURE` declared on the first lines failed with "The element can't be renamed."
 - **Internal** extracted the shared scope-resolution / occurrence-collection engine into `server/src/rename.ts` (pure, no dependency on the live document set) so References and Rename can't drift apart, and added `server/test/rename.test.ts` (17 tests) covering function/procedure/method/data/local/param and file-static (incl. `THREAD STATIC`) scoping, cross-file collection, case-insensitive rewriting, and built-in rejection.

# 1.1.3
 - **Debugger** fixed multi-threaded debugging UX where hitting a breakpoint on a non-main thread silently paused the main thread "wherever it happens to be," stepping the breakpoint thread also stepped main, and VS Code's focus ricocheted between threads. Two adapter-side bugs made MT debugging feel like an all-stop debugger even though the runtime was per-thread since 1.1.0: `StoppedEvent.allThreadsStopped` was never set (VS Code's UI fell into all-stop semantics) and `ContinueResponse.body.allThreadsContinued` was unset (DAP-spec default `true` told VS Code every thread continued, so it re-snapshotted unrelated threads on the next stop). Now every `StoppedEvent` carries `allThreadsStopped: false` and every `ContinueResponse` carries `allThreadsContinued: false`. Part of #34.
 - **Debugger** main and every worker thread no longer halts on their first executed line. The adapter sends an auto-`GO` and arms a one-shot swallow on every newly-connected non-main thread (in `acceptThreadSocket`) and on main (in `configurationDoneRequest`), so dbg_lib's `CheckSocket` sleep+`STOP:step` race — which surfaces as a phantom "stopped on first line" pause — is silently absorbed. Threads now run silently until they hit a breakpoint or a runtime error, matching what users expect from VS Code's MT debugging UX. The `stopOnEntry` launch.json flag is a deprecated no-op for the same reason. Set a breakpoint at the start of `main()` if you want the old pause-on-entry behaviour. Part of #34.
 - **Debugger** `configurationDoneRequest`'s `ContinuedEvent` now carries `allThreadsContinued: false` (was implicitly `true`). Workers that connect concurrently with main were being misclassified as "running" by the client and re-snapshotted on their first stop, contributing to the stop/continue UX confusion fixed elsewhere in this release.
 - **Debugger** unexpected non-main thread socket close is now surfaced as a stderr `OutputEvent` ("Thread N (name) exited (socket closed)") so users get a visible signal when a worker dies mid-debug instead of silent hangs. Part of #34.
 - **Debugger** stopped emitting a synthetic `invalidated` event after every `StoppedEvent`. Per the DAP spec, "debug adapters do not have to emit this event for runtime changes like stopped or thread events because in that case the client refetches the new state anyway." The redundant event triggered "No event handler" warnings in clients that don't support invalidated (notably nvim-dap) and was implicated in adapter-exit timeouts when those clients silently dropped subsequent requests. VS Code already refreshes panes on `stopped`, so behaviour there is unchanged.
 - **Debugger** breakpoints and exception filters now reach every live worker thread, not just main. The runtime stores `aBreaks` / `errorType` per-thread (HB_TSD_NEW since 1.1.0), but the adapter was sending `BREAKPOINT` / `ERRORTYPE` only to `currentThread` (== mainThread by default), so workers ran with empty `aBreaks` and breakpoints set in the editor silently never fired in any non-main thread. Fixed in two ways: `setBreakPointsRequest` and `setExceptionBreakPointsRequest` now broadcast the delta to every live thread; `acceptThreadSocket` replays the full current breakpoint set + last-broadcast `ERRORTYPE` to a newly-connected worker before its auto-`GO` so it can't run past a breakpoint that was set before it spawned. Part of #34.
 - **Debugger (dbg_lib)** fixed module-level statics being invisible from non-main threads' debug evaluation context (Watch panel returned "Variable does not exist," Statics panel was missing entries). Root cause: the 1.1.0 `HB_TSD_NEW` change moved `t_oDebugInfo` to per-thread storage, which inadvertently scoped `aModules` (the module-name → line-bitmap + module-static-metadata table) per-thread too — even though `_INITSTATICS` / `_INITLINES` only run in main at startup, so worker threads' `aModules` stayed empty forever. `aModules` is now backed by a process-wide `s_pSharedModules` `PHB_ITEM` exposed via a new `__DBG_SHAREDMODULES()` C function, restoring cross-thread visibility without giving up per-thread isolation for the rest of the debug state. **Users shipping their own compiled `dbg_lib` need to rebuild it** (run "Harbour: Get debugger code" to fetch the updated `extra/dbg_lib.prg`). Closes #34.
 - **Tests** added 3 tests pinning the corrected `StoppedEvent` / `ContinueResponse` shape; added auto-GO + race-window swallow tests for the new worker-thread bootstrap path

# 1.1.2
 - **Debugger** completed multi-threaded debugging by routing variable inspection per-thread. `scopesRequest`, `evaluateRequest`, and `variablesRequest` don't carry `args.threadId` — they identify their target via the opaque `frameId` / `variablesReference` returned by previous requests. Those ids now encode the owning thread: `sendStack` allocates a global frame id per emitted frame and stores `{thread, localFrameIdx}` in a session registry; `sendScope` and `getVarReference` do the same for variables references. The variable-inspection handlers look up the registry, pivot dispatch onto the originating thread's socket, and use that thread's `currentStack` — so the Variables panel for a stopped non-main thread now shows that thread's locals/statics, and `Evaluate` from a non-main frame uses that thread's stack. Closes #29.
 - **Tests** added 9 round-trip tests asserting frame ids and variable refs allocated on a non-main thread route back to that thread (and never bleed into the main thread)

# 1.1.1
 - **Debugger** fixed F5 silently failing to launch the debug adapter on win32-arm64. VS Code's default resolution of the `runtime: node` declared in the `debuggers` contribution silently fails to find `node` in the debug-adapter spawn environment on that platform, producing no status-bar change, no spawn, and no error. The extension now registers an explicit `DebugAdapterDescriptorFactory` that returns `process.execPath` (Code.exe, which Electron runs in node mode for this entrypoint) so the adapter spawn no longer depends on PATH lookup. Also wires up `debugProvider.activate()` (the file was added in 1.0.11 but never activated), passes the user's launch config through `resolveDebugConfiguration` unchanged instead of overwriting it with a stub, and adds `onDebugResolve:harbour-dbg` as an activation event. Closes #31.

# 1.1.0
 - **Debugger** multi-threaded debugging support — each Harbour thread of an MT program now appears as its own thread in VS Code's Call Stack panel with independent stop/continue/step control. `dbg_lib.prg` makes `__DEBUGITEM()` per-thread via `HB_TSD_NEW` (Harbour 3.2+; xHarbour and pre-3.2 fall back to the original single-thread global). The client accepts multiple Harbour socket connections, allocates a `ThreadState` per connection, and emits `ThreadEvent('started'/'exited')` on connect/disconnect. Control requests (`continue`/`next`/`stepIn`/`stepOut`/`pause`/`stackTrace`) route by `args.threadId`. Variable inspection (scopes/evaluate/variables) still routes to the main thread — see follow-up issue for per-thread variable routing.
 - **Tests** added integration coverage for two-thread handshake, per-thread stop events, ThreadEvent lifecycle, and pid-mismatch rejection
 - **Internal** `harbourDebugSession` mutable state extracted into a per-thread `ThreadState` class with `Map<number, ThreadState>` keyed by harbour thread id

# 1.0.11
 - **Client** migrated to TypeScript with `strictNullChecks` for stronger compile-time safety; esbuild compiles `.ts` directly so the shipped bundle is byte-equivalent
 - **Tests** added a Jest test suite under `client/test/` covering the debugger expression evaluator — `processExpression` line parsing, `getVariableFormat` for each Harbour type (`A`/`H`/`O`/scalars/`E`/`B`/`P`), and `evaluateName` construction including regression coverage for the colon-string and nested-array fixes shipped in 1.0.8
 - **CI** client typecheck and tests now run on every push and PR across Linux and Windows

# 1.0.10
 - **Server** fixed go-to-definition and hover landing in the `.c` files emitted by the Harbour→C compiler instead of the original `.prg` source; the workspace scan now detects generated artefacts via the `Generated C source from` header comment and `HB_INIT_SYMBOLS_BEGIN` / `HB_FUNC_INITSTATICS` / `HB_FUNC_INITLINES` macros and skips them. Hand-written companion `.c` files and `#pragma BEGINDUMP` blocks are still indexed, preserving go-to-definition for symbols that are only defined in C.
 - **Tests** added unit tests and fixtures for the new `workspaceScan` predicate covering generated, hand-written, and edge-case inputs

# 1.0.9
 - **Server** migrated to TypeScript with `strictNullChecks` for stronger compile-time safety; esbuild compiles `.ts` directly so the shipped bundle is byte-equivalent
 - **Server** fixed duplicate references and definitions when an LSP client sends a different URI form than the server synthesizes (surfaced on Windows + Neovim, where the client used `file:///C:/foo` while the server used `file:///c%3A/foo`); all URIs are now canonicalized at every entry point
 - **Tests** added a Jest test suite under `server/test/` covering parser output for representative `.prg` fixtures, definition lookup, hover data, and semantic-token computation
 - **CI** server tests now run on every push and PR across Linux and Windows
 - **Tests** removed the broken `server/test_parse.js` one-off harness in favour of the new suite

# 1.0.8
 - **Server** auto-detect LSP transport (IPC for VSCode, stdio for Neovim and other clients) so the same server binary works in both editors
 - **Server** parse the workspace on `initialized` when no `didChangeConfiguration` arrives, so go-to-definition works under clients that do not push configuration (e.g. Neovim)
 - **Server** richer hover for functions, procedures, methods, classes, locals and standard-library symbols, including parameter lists and `$DOC$` documentation
 - **Server** `onDidChangeConfiguration` is now defensive against partial settings payloads
 - **Server** `SemanticTokensRequest` returns the spec-compliant `{ data: [] }` instead of `[]` for unknown documents
 - **Debugger** support `invalidatedEvent` from the runtime
 - **Debugger** fix nested-array evaluation in watches and locals
 - **Debugger** fix string evaluation when the value contains a colon
 - **Debugger** fix locals/watch errors when values are nil

# 1.0.7
 - **Server** fixed completion on trigger character
 - **Debugger** fixed start on non-windows system [#87](https://github.com/APerricone/harbourCodeExtension/issues/86)


# 1.0.6
 - **Server** better classData, classVar, classMethod support
 - **Syntax** better classData, classVar, classMethod support
 - **Debugger** better handshake

# 1.0.5
 - **Server** Added classData, classVar, classMethod support [#86](https://github.com/APerricone/harbourCodeExtension/issues/86)
 - **Syntax** Added classData, classVar, classMethod support
 - **Validation** Better Ambiguous reference support [#85](https://github.com/APerricone/harbourCodeExtension/issues/85)

# 1.0.4
 - **Debugger** Added messages in case of early exit [#84](https://github.com/APerricone/harbourCodeExtension/issues/84)
 - **Debugger** Added wapi_OutputDebugString/hb_OutDebug support on windows using [@yagisumi/win-output-debug-string](https://github.com/yagisumi/node-win-output-debug-string)
 - **Sever** Added some documented in not-standard way functions and procedures

# 1.0.3
 - **Server** fixed some formatter behaviour
 - **Debugger** better completition

# 1.0.2
  - **Debugger** Added workareas
  - **Server** first version of formatter
  - **Client** added code style configurator

# 1.0.1
 - **server** fixed table name reader [#73](https://github.com/APerricone/harbourCodeExtension/issues/73)
 - **server** better go to declarection [#74](https://github.com/APerricone/harbourCodeExtension/issues/74)

# 1.0.0
 - **server** fixed crash [#70](https://github.com/APerricone/harbourCodeExtension/issues/70)

# 0.9.16
 - **server** fixed crash on space before -> [#69](https://github.com/APerricone/harbourCodeExtension/issues/69)

# 0.9.15
 - **server** fixed freeze looking for references last word of the file
 - **server** even better performance on long splitted line [#68](https://github.com/APerricone/harbourCodeExtension/issues/68) (the sample file come from 1.7sec to 0.17 on my PC)

# 0.9.14
 - **server** better performance on long splitted line [#68](https://github.com/APerricone/harbourCodeExtension/issues/68)
 - **server** first support for [semantic token](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide)
 - **server** first support for "[find all references](https://code.visualstudio.com/api/language-extensions/programmatic-language-features#find-all-references-to-a-symbol)"
 - **validation** hightlight of unused symbol
 - **syntax** added shared keyword [#64](https://github.com/APerricone/harbourCodeExtension/issues/64)

# 0.9.13
 - **debugger** better stability

# 0.9.12
 - **debugger** better stability
 - **task** better stability
 - **task** correct management of batch option

# 0.9.11
 - **server** fixes case of unfound parent [#57](https://github.com/APerricone/harbourCodeExtension/issues/57)
 - **syntax** fixes [memvar aliasing syntax highlighting #58](https://github.com/APerricone/harbourCodeExtension/issues/58),
    [Multiline "inline" class methods syntax highlighting #59](https://github.com/APerricone/harbourCodeExtension/issues/59),
    [Try catch syntax highlighting #60](https://github.com/APerricone/harbourCodeExtension/issues/60) by [Edgard Lorraine Messias](https://github.com/edgardmessias)
 - **debugger** better step out and step next support
 - **server** better code folding see [#56](https://github.com/APerricone/harbourCodeExtension/issues/56)
 - **task** added temporary variable solver waiting for [VSCode #81007](https://github.com/microsoft/vscode/issues/81007)

 Many thanks to [Seth Hovestol](https://github.com/Hovestar) for bug reporting

# 0.9.10
 - **debugger** added process list on attach, attach by process Id
 - **task** added Harbour and HBMK2 tasks, BETA
 - **server** added completition and go to definition on #pragma include [#45](https://github.com/APerricone/harbourCodeExtension/issues/45)
 - **syntax** better operator and keyworld list
 - **debugger** better filename uppercase/lowercase check using external library
 - **general** updated used libraries

# 0.9.9
 - **server** fixed error message "cannot read property" [#43](https://github.com/APerricone/harbourCodeExtension/issues/43)
 - **server** restored define "go to definition"
 - **validation** trying to solve problem of wrong file name

# 0.9.8
 - fix crash

# 0.9.7
 - missing files

# 0.9.6
 - **server** [better outline and breadcump](https://github.com/APerricone/harbourCodeExtension/raw/master/images/0_9_6.png)
 - **debugger** fixed compilation with xHarbour, see #38
 - **server** better group nearest support
 - **syntax** fixed classdata syntax highlight
 - **server** better define support
 - **server** better "case" folding
 - **decorator** use of editorBracketMatch colors

# 0.9.5
 - **debugger** resolved breakpoint invalid on far source, fix ([#35](https://github.com/APerricone/harbourCodeExtension/issues/35))
 - **debugger** resolved file not found on relative path, fix ([#36](https://github.com/APerricone/harbourCodeExtension/issues/36))

# 0.9.4
 - **server** added Folder provider
 - **decorator** use of server
 - **server** better performance, stability + some fixes ([#32](https://github.com/APerricone/harbourCodeExtension/issues/32))
 - **syntax** minor fixes
 - **server** Added harbourDoc support
 - **client** Added auto harbourDoc generation on **/&ast; $DOC$**

# 0.9.3
 - **server** fixed wordBasedSuggestions for methods and fields
 - **debugger** added ATTACH support
 - **debugger** better stack format
 - **debugger** better management of eval error

# 0.9.2
 - **server** speed-up completition
 - **server** use of editor.wordBasedSuggestions setting
 - **syntax** Fixed multiline string on screen (aka TEXT/ENDTEXT)

# 0.9.1
 - **server** Fix error pressing CTRL on empty space [#28](https://github.com/APerricone/harbourCodeExtension/issues/28)
 - **syntax** Fixed multiline string on screen (aka TEXT/ENDTEXT)

# 0.9.0
 - **server** add hover for defines
 - **syntax** a lot of fixes by [Edgard Lorraine Messias](https://github.com/edgardmessias)
 - **server** added information about class during completition

# 0.8.12
 - **debugger** Added options for error management
 - **server** Fix some crash
 - **syntax** use of [Edgard Lorraine Messias](https://github.com/edgardmessias) syntax
 - **server** Fixed deletion of wrong fields

# 0.8.10 - 0.8.11
  - restored files

# 0.8.9
 - **server** Fix some crash

# 0.8.8
 - **server** New incude file management
 - **server** Added word based suggestions [#16](https://github.com/APerricone/harbourCodeExtension/issues/16)
 - **server** Added keyword suggestions
 - **debugger** Added support for multiline string
 - **debugger** Added terminalType option
 - **debugger** Added handshake
 - **server** Added define on complettion and definition
 - **server** Added public and data in go to workspace symbol
 - **debugger** fix statics in some conditions

# 0.8.7
 - **server** Added check if C file is a compiled prg [#12](https://github.com/APerricone/harbourCodeExtension/issues/12)
 - **server** Removed unused code to avoid performance issues
 - **validation** correct working dir

# 0.8.6
 - **server** added workspaceDepth to fix [#11](https://github.com/APerricone/harbourCodeExtension/issues/11)
 - **server** changed behaviour of search inside symbols, to match VSCode behaviour.
 - **server** fix name of member all lowercase
 - **server** better field management on completition
 - **server** better word match
 - **server** better database management
 - **validation** Better support for relative include path

## 0.8.5
  - **decorator**  restored correct behaviour
  - **server** use of DocumentSymbol
  - **server** removed current word from completition
  - **debugger** fixed crash on expression with colon

## 0.8.4
  - **Server** fixed crash on completition

## 0.8.3
 - **Server** added completition and goto definition on include
 - **Server** fixed crash on completition on beginning of file
 - **Server** removed duplicated completitionItem
 - **Server** fixed static management on completition
 - **Server** fixed link show on onDefinition for files

## 0.8.2
 - **Code** added some snippets
 - **Icon** changed icon
 - **Server** fix crash in case of file outside a workspace

## 0.8.1
 - **server** Added missing file

## 0.8.0
 - **syntax hightlight**: [management of command/translate directive](https://github.com/APerricone/harbourCodeExtension/raw/master/images/command.png)
 - **syntax hightlight**: added abbreviations for local, public, private, etc
 - **server** Added field management
 - **server** Added completition support
 - **server** on workspace symbol you can search a object method adding colon.

## 0.7.9
 - **Server**: [Added multi workspace support](https://github.com/APerricone/harbourCodeExtension/issues/9)
 - **Debugger**: Added completition support (beta)
 - **Server**: better support on no-workspace environment.
 - **Server**: Fixed gotoDefinition for long names
 - **Debugger**: fixed management of access/assign class data.

## 0.7.8
 - **Server**: show comment before function declaration as help
 - **Debugger**: [Added support for copy expression, copy value and add to watch](https://github.com/APerricone/harbourCodeExtension/wiki/Debugger#copy-expression).
 - **Debugger**: Changed view of date and time value on xHarbour to use a valid xHarbour format.

## 0.7.7
 - **Debugger**: Added beta xHarbour support
 - **Debugger**: Fixed case when the module name contains colon
 - **Debugger**: Fixed Log message without carriage return
 - **syntax hightlight**: simplified datetime regex
 - **syntax hightlight**: better 'for' support
 - **syntax hightlight**: added keywords

## 0.7.6
 - **syntax hightlight**: fix for datetime constant
 - **syntax hightlight**: allow min #pragma and macro for inline multiline string
 - **validation**: added validation of opened file
 - **syntax hightlight**: added __streaminclude syntax and fix __stream syntax
 - **decorator**: removed harbour decorator in not-harbour files.

## 0.7.5
 - Added **localization**: English, Italian and Spanish (thanks to José Luis Sánchez for review)

## 0.7.4
 - **Debugger**: added sourcePaths in debugger, to allow to specify more than one directory with code.

## 0.7.3
 - **Fix**: Get debugger code on linux and mac

## 0.7.2
 - **Syntax**: fixed text/endtext

## 0.7.1
 - **Debugger**: Better support for conditional breakpoint and hit count breakoint
 - **Syntax**: Added TEXT/ENDTEXT

## 0.7.0
 - **Debugger**: [beta] added interception of error
 - **Debugger**: Better support for statics.

## 0.6.9
 - **Debugger**: fixed crash adding/removing breakpoints when the program running
 - **Debugger**: fixed freeze starting debug program without debugger
 - **Validator**: fixed "invalid filename" error in validation

## 0.6.8
 - **Added command**: "Harbour: Get debugger code"
 - **Debugger**: fixed startOnEntry = false
 - **Debugger**: Added support for conditional breakpoint, hit count breakoint and LogPoint


## 0.6.7
 - added setting to disable the decorator
 - better decorator code

## 0.6.6
 - enabled **decorator** (marks correspondent if, else, endif, for, next ect ect), BETA.
 - **Fix**ed stall on signature request

## 0.6.5
 - **Server**: parse c file searching harbour function
 - **Fix**: crash on signature for static proc/func

## 0.6.4
 - **Fix**: arguments counting when lone bracket are presents inside string

## 0.6.3
 - **Fix**ed debugger

## 0.6.2
 - **Fix**ed server

## 0.6.1
 -  **Fix**ed arguments counting when commas are presents inside string or inside curly or squared brackets
 - Added message when unable to start the executable on **debug**ging

## 0.6.0
 - Added signature for 342 standard procedure
 - Manage of special case of New
 - Fixed debugger.js on new node/code versions
 - Better validator support for executables

## 0.5.11
- Fixed debugger expression managing
- Added problem matcher for harbour

## 0.5.10
- Fixed crash on server in particular case

## 0.5.9
- Fixed signature help on method and on multiline declaration
- Added looking on sub folder for workspace symbol

## 0.5.8
- Added support for Signature help

## 0.5.7
- Fixed public and private hash and array watch (Thanks to Lailton Fernando Mariano for found the bug)
- Added support for non string hash keys
- removed "Globals" and "Externals" scope until they are not supported.

**need recompile the library from test\dbg_lib.prg**

## 0.5.6
- minor fixes on syntax

## 0.5.5
- added support for multiline text using #pragma

## 0.5.4
- added debugger initial configuration to allow creation of launch.json with harbour
- minor fixes on tmlanguage.

## 0.5.3
- **validation**: added harbour.extraOptions to send extra options to harbour compiler.

## 0.5.2
- **debugger**: better support for object expression, need recompile the library from test\dbg_lib.prg

## 0.5.1
- minimal optimization on debugger

## 0.5.0
- restored version counter

## 0.4.7
- fixed debugger

## 0.4.6
- removed decorator (i don't like if)
- fixed square brace preceded by an upper case character (it is not string)

## 0.4.5
- added data and parameter kind of symbols provider
- added "do case" in decorator

## 0.4.4
- Show matches on 'if-else-endif', 'for-exit-loop-next' (in test)
- Added "go to definition" that works only on current workspace.

## 0.4.3
 - fixed some windows issues

## 0.4.1
 - send symbol kind in the correct way to have icons

## 0.4.0
 - added Language server
 - Added workspace symbol provider

## 0.3.5
- fixed crashes in debugger (need recompile the library too)

## 0.3.4
- fixed double callstack with new VSCode

## 0.3.3
- Fixed expression evaluation
- better validation message when the error contains a regEx character

## 0.3.2
- removed refused debug prints

## 0.3.1
- Added missing method on debugger... still not working
- better validation message when the correct line is inside the message
- recognization of method procedure and method function

## 0.3.0
- New Debug library, it is totally rewritten without C code, it allows new features like:
	- pause support
	- add/remove breakpoint during running
	- step out
	- error catch
	- other bugfixes
- validation only on problem if it is only a word

## 0.2.3
- fix validation when diagnostic is in another file.
- fix typo on debugger

## 0.2.1
- minor fixes

## 0.2.0
- first version of symbol provider.

## 0.1.5
- Removed server code and use of harbour executable to provide diagnostic informations.

## 0.1.0
- semi complete debugging support (see [README](README.md#DEBUG) to know how integrate.)

## 0.0.9
- first version of debugger

## 0.0.3
- better syntax support

## 0.0.2
- custom icon creation

## 0.0.1
- Initial release
- first version of harbour syntax
