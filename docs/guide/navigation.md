# Finding your way in the code

In a project with hundreds of files, finding where a function is written, or every place that calls
it, by searching text is slow and misses cases. The language server of the extension reads the
sources of the workspace and answers these questions directly.

| To | Do |
| :- | :- |
| Go to where a function, class or variable is declared | <kbd>F12</kbd>, or <kbd>Ctrl</kbd>+click on the name |
| See every place that uses it | <kbd>Shift</kbd>+<kbd>F12</kbd> (Find All References) |
| Rename it in every place | <kbd>F2</kbd> on the name, type the new name, <kbd>Enter</kbd> |
| List the functions and classes of the file | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> (or <kbd>Ctrl</kbd>+<kbd>P</kbd> and `@`) |
| Find a function or class of the whole project | <kbd>Ctrl</kbd>+<kbd>T</kbd> (or <kbd>Ctrl</kbd>+<kbd>P</kbd> and `#`) |
| Highlight every use of a name in the file | Place the cursor on it: reads and writes are marked |
| See the declaration and the parameters | Hover the name; inside `( )` of a call the parameters are shown |

[![Shift+F12 on a function opens the references in place, with the list of files on the right](/images/navigation-references.png)](/images/navigation-references.png)

## Rename

Rename (<kbd>F2</kbd>) knows the scope of each name:

- a `LOCAL` or a parameter is renamed only inside its function;
- a `STATIC` of a file only in that file;
- a public function, a class, a method or a `DATA` in every file of the workspace.

Before applying, VS Code can show a preview of every change (<kbd>Shift</kbd>+<kbd>Enter</kbd>).

[![F2 on the name of a function opens the box to type the new name](/images/navigation-rename.png)](/images/navigation-rename.png)

## Which files are read

The language server reads the files of the open folder and its subfolders, and the includes it
finds. `harbour.workspaceDepth` limits how many levels of subfolders are read in large workspaces.
Hidden folders (`.git`, `.vscode`) and `node_modules` are skipped.
