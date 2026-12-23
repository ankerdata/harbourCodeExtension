<script setup>
import { withBase } from 'vitepress'
</script>

# Debugging

## Why

When the program does something you did not expect, reading the code is not always enough. The
debugger runs it **step by step**: it stops on the lines you choose (breakpoints) and shows the
values of the variables at that moment. You do not need to fill the code with `?` and `MsgInfo()`.

## How it works

Your program talks to VS Code through a small Harbour module, the **debugger code**
(`dbg_lib.prg`), compiled into your program. When the program starts, it connects to VS Code on a
port (6110 by default) and from then on VS Code can stop it, run it line by line and read its
variables. So there are always three things to do: **add the debugger code**, **compile with debug
information** and **start the program from VS Code**.

## Set it up, step by step

Check that you have:

- VS Code with this extension;
- a compiler: **Harbour** (with `hbmk2`), or **xHarbour** with **Borland C++** (`bcc32`) on Windows;
- your project folder open in VS Code (*File* → *Open Folder*).

### 1. Get the debugger code

Run **Harbour: Get debugger code** (Command Palette, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
A new file opens with the code of the debugger; save it in your project folder as `dbg_lib.prg`.

::: warning Update the debugger code
Get the debugger code again every time the extension is updated: the program and VS Code must speak
the same version.
:::

### 2. Compile with debug information

Use the tab of your compiler. The result, in both cases, is `program.exe` in the project folder.

#### Harbour

`-b` adds the debug information. In the terminal, in the project folder:

```sh
hbmk2 *.prg -b -oprogram
```

Using your own `.hbp` project file? Add `dbg_lib.prg` and `-b` to it.

#### xHarbour + Borland C++

Save this file in the project folder as `build_xharbour.bat`. Change `HB_PATH` and `BCC_PATH` if
your compilers are in other folders, then run it. It compiles every `.prg` of the folder, the
debugger code without `-b` and all the others with it.

<a :href="withBase('/debug/build_xharbour.bat')" download="build_xharbour.bat">Download build_xharbour.bat</a>

<<< @/public/debug/build_xharbour.bat{bat}

Does your project already have a build script? Change three things in a **copy** of it: compile
your `.prg` files with `-b`, compile `dbg_lib.prg` without `-b`, and link `debug.lib`.

### 3. Tell VS Code which program to run

Create the folder `.vscode` in the project and, inside it, the file `launch.json`:

<a :href="withBase('/debug/launch.json')" download="launch.json">Download launch.json</a>

<<< @/public/debug/launch.json{json}

Change `program` if your executable has another name or folder.

### 4. Optional: compile from VS Code

Save one of these as `.vscode/tasks.json`. Then <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd> compiles,
without leaving the editor.

#### Harbour

<a :href="withBase('/debug/tasks-harbour.json')" download="tasks.json">Download tasks.json</a>

<<< @/public/debug/tasks-harbour.json{json}

#### xHarbour + Borland C++

<a :href="withBase('/debug/tasks-xharbour.json')" download="tasks.json">Download tasks.json</a>

<<< @/public/debug/tasks-xharbour.json{json}

### 5. Debug

Click in the margin of a line to add a breakpoint (a red dot), then press <kbd>F5</kbd>.

[![Command Palette with the command Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Run and Debug view with the link create a launch.json file marked, and a breakpoint (red dot) in the margin of a line](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Practise with a ready example

Learn the keys before using them on a big project. The example needs no database.

1. Make an empty folder and open it in VS Code.
2. Save there [the example](#practice-prg) as `practice.prg` and get the debugger code (step 1).
3. Compile (step 2) and create `launch.json` (step 3).
4. Click the margin of the line `nTotal := AddPrice( nTotal, aPrices[ i ] )` and press <kbd>F5</kbd>.
5. The line turns yellow: the program is waiting for you, and that line has **not** run yet. Look at
   **Variables**: `nTotal` is `0`.
6. Press <kbd>F11</kbd> to go into `AddPrice`, <kbd>F10</kbd> twice to run its lines, and
   <kbd>Shift</kbd>+<kbd>F11</kbd> to come back.
7. Press <kbd>F5</kbd>: the program runs to the next turn of the `FOR`.

### The example {#practice-prg}

<a :href="withBase('/debug/practice.prg')" download="practice.prg">Download practice.prg</a>

<<< @/public/debug/practice.prg{harbour}

## While the program is stopped

[![VS Code stopped on a line, with the values in the Variables view and the Call Stack](/images/debugger-stopped.png)](/images/debugger-stopped.png)

| Key | Does |
| :-- | :--- |
| <kbd>F5</kbd> | Continue |
| <kbd>F10</kbd> | Next line (step over) |
| <kbd>F11</kbd> | Into the function of the line (step into) |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Out of the current function |
| <kbd>Shift</kbd>+<kbd>F5</kbd> | Stop debugging |

The **Variables** view shows locals, privates, publics and statics; **Watch** evaluates expressions;
**Call Stack** shows the functions that led to the current line. A breakpoint can have a condition
(right-click → *Edit Breakpoint*), such as `i = 3`, so it stops only when the condition is true.

## Options of launch.json

| Option | What it is |
| :-- | :--- |
| `program` | Full path of the executable |
| `workingDir` | Folder where the program runs |
| `arguments` | Arguments passed to the program |
| `sourcePaths` | Folders where the sources are searched, to show the line where the program stopped |
| `stopOnEntry` | `true` stops at the first line |
| `terminalType` | `none`, `integrated` or `external`: where a console program shows its output |
| `port` | Port of the debugger; must be the same as `DBG_PORT` in the debugger code |
| `env` | Environment variables for the program |
| `trace` | `true` writes a log of the session in the temp folder, to report a problem |

To debug a program that is already running, use a configuration with `"request": "attach"` and the
`program` or `process` to attach to.

## When it does not work

| What you see | What to do |
| :-- | :--- |
| The program runs and never stops | Was it compiled with `-b` and with `dbg_lib.prg`? Is `program` in `launch.json` the file you just compiled? |
| The breakpoint turns gray | The line runs no code (comment, blank line, declaration without value), or the program is older than the source: compile again. |
| VS Code does not show the line | Add the folder of the `.prg` to `sourcePaths`. |
| `syntax error at 'STATIC'` in `dbg_lib.prg` | The file came from an older version: update the extension and get the debugger code again. |
| `Unresolved external` with `HB_DBG` | Link `debug.lib` (xHarbour). |
| The port is in use | Close other debug sessions, or set another `port` and compile `dbg_lib.prg` with the same `DBG_PORT`. |

## Limits with xHarbour

Breakpoints (with conditions), line by line, variables, watch and call stack work. Two things are
available only with Harbour: stopping by itself **when a runtime error happens**, and debugging more
than one **thread**. To investigate an error with xHarbour, put a breakpoint before the failing line.

Tested with xHarbour 1.2.3 and Borland C++ 7.3 on Windows.
