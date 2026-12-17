# Debugging

## Why

When the program does something you did not expect, reading the code is not always enough. The
debugger runs it **step by step**: it stops on the lines you choose (breakpoints) and shows the
values of the variables at that moment.

## How it works

Your program talks to VS Code through a small Harbour module, the **debugger code**
(`dbg_lib.prg`), compiled into your program. When the program starts, it connects to VS Code on a
port (6110 by default) and from then on VS Code can stop it, run it line by line and read its
variables.

## Set it up, step by step

1. Run **Harbour: Get debugger code** (Command Palette, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
   A new file opens with the code of the debugger; save it in your project (for example
   `dbg_lib.prg`).
2. Compile it with your program, or better, make a library with it and link it.
3. Compile your program **with debug information**: the `-b` option of the Harbour compiler.
4. In VS Code, open **Run and Debug** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>), click
   **create a launch.json file** and choose **Harbour**. Set `program` to your executable:

   ```json
   {
     "type": "harbour-dbg",
     "request": "launch",
     "name": "Run my program",
     "program": "${workspaceFolder}/myprogram.exe",
     "workingDir": "${workspaceFolder}/",
     "sourcePaths": ["${workspaceFolder}"]
   }
   ```

5. Click in the margin of a line to add a breakpoint (a red dot), then press <kbd>F5</kbd>.

::: warning Update the debugger code
Get the debugger code again (step 1) every time the extension is updated: the program and VS Code
must speak the same version.
:::

[![Command Palette with the command Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Run and Debug view with the link create a launch.json file marked, and a breakpoint (red dot) in the margin of a line](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## While the program is stopped

| Key | Does |
| :-- | :--- |
| <kbd>F5</kbd> | Continue |
| <kbd>F10</kbd> | Next line (step over) |
| <kbd>F11</kbd> | Into the function of the line (step into) |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Out of the current function |

The **Variables** view shows locals, privates, publics and statics; **Watch** evaluates expressions;
**Call Stack** shows the functions that led to the current line. A breakpoint can have a condition
(right-click → *Edit Breakpoint*).

## Options of launch.json

| Option | What it is |
| :----- | :--------- |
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
