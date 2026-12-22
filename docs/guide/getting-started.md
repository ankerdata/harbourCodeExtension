# Getting started

This page takes you from nothing to a Harbour project open in VS Code, with the code checked
while you type. It takes about ten minutes.

## What you need

- **Visual Studio Code** (VS Code), the editor: [code.visualstudio.com](https://code.visualstudio.com/).
- **A Harbour or xHarbour compiler** installed on the computer. The extension calls it to check your
  code (validation) and the tasks call it to compile. You can write code without it, but you lose
  the checks.
- **Your project**: a folder with `.prg` files (the source code) and `.ch` files (the includes).

## 1. Install the extension {#install}

1. Open VS Code.
2. Open the **Extensions** view: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>.
3. Search for **Harbour** and click **Install** on *Harbour and xHarbour*.

::: tip Installing from a file
A test version comes as a `.vsix` file. In the **Extensions** view, open the **...** menu at the top
and choose **Install from VSIX...**, then pick the file.

<DownloadVsix />
:::

[![Extensions view with the ... menu open and the item Install from VSIX... marked](/images/install-from-vsix.png)](/images/install-from-vsix.png)

## 2. Open your project

Use **File → Open Folder...** and choose the folder of your project, not a single file. Many features
(going to the definition of a function in another file, the list of the symbols of the project) need
the folder, because they read every source in it.

Open a `.prg` file: the code gets colors, and the bottom right corner of the window shows
**Harbour** as the language.

## 3. Tell the extension where the compiler is

If `harbour` (or `harbour.exe`) is in the `PATH` of the computer, there is nothing to do. Otherwise:

1. Open the settings: <kbd>Ctrl</kbd>+<kbd>,</kbd>.
2. Choose the **Workspace** tab, so the setting belongs to this project.
3. Search for `harbour.compilerExecutable` and type the full path of the compiler, for example
   `C:\harbour\bin\harbour.exe`.

If your includes are in other folders, add them to `harbour.extraIncludePaths` (one item per
folder). See [Checking the code](./validation).

## 4. See it working

1. Open a `.prg` and write a line with a mistake, such as `x := ` with nothing after it.
2. Save (<kbd>Ctrl</kbd>+<kbd>S</kbd>).
3. The line gets a red underline, and the **Problems** panel (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>)
   shows the message of the compiler.

[![A line with a mistake gets a red underline, and the Problems panel shows the message of the compiler](/images/problems-error.png)](/images/problems-error.png)

## Next steps

- New to the words used here (include, symbol, workspace)? Read [Words to know](./concepts).
- [Finding your way in the code](./navigation): go to definition, find references, rename.
- [Debugging](./debugger): run the program step by step.
- Every setting is in [Settings](../reference/settings).
