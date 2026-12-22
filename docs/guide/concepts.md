# Words to know

You do not need to learn all of this at once. Come back here when a word in the documentation is
new to you.

## The language

| Word | What it means |
| :--- | :------------ |
| **Harbour / xHarbour** | A programming language compatible with Clipper. Harbour and xHarbour are two compilers of it; the extension works with both. |
| **`.prg` file** | A source file: your functions, procedures and classes. |
| **`.ch` file** | An *include* file, brought into a `.prg` with `#include "name.ch"`. It holds constants (`#define`) and commands. |
| **Preprocessor** | The step before the compiler that replaces constants and commands by plain code. |
| **`#command` / `#xcommand`** | A rule of the preprocessor that creates a command: `DEFINE DIALOG oDlg ...` becomes a call to a function or a class. Libraries such as FiveWin are full of them. |
| **Function, procedure** | A named block of code. `FUNCTION` returns a value; `PROCEDURE` does not. `STATIC FUNCTION` is only visible in its own file. |
| **Class, object, member** | A class (`TDialog`) describes a kind of object; an object (`oDlg`) is one of them; its members are its `DATA` (values) and its `METHOD`s (actions), used with `:` (`oDlg:End()`). |
| **Warning, error** | Messages of the compiler. An error stops the compilation; a warning (such as a variable that is never used) does not, but usually points to a problem. |

## The editor

| Word | What it means |
| :--- | :------------ |
| **Workspace** | The folder (or folders) open in VS Code. The extension reads the sources of the workspace to find functions and classes in other files. |
| **Settings** | The options of VS Code and of the extensions (<kbd>Ctrl</kbd>+<kbd>,</kbd>). **User** settings are yours, in every project; **Workspace** settings belong to the project and are saved in `.vscode/settings.json`, so the whole team shares them. |
| **Command Palette** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>: type part of the name of any command and run it. The commands of this extension start with **Harbour:**. |
| **Problems panel** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>: the list of errors and warnings of the open files. A click goes to the line. |
| **Symbol** | Anything with a name in the code: a function, a class, a method, a variable. |
| **Language server** | The part of the extension that reads your code and answers the editor (where is this function, what are its parameters). It runs in the background. |
| **Task** | A command that VS Code runs for you, such as compiling, with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>. |
| **Debugger** | A tool that runs your program step by step and shows the values of the variables. |
