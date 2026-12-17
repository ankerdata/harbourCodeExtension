# Checking the code (validation)

## Why

A mistake found while you write costs seconds; the same mistake found when the program runs costs
much more. The extension asks the Harbour compiler to check each file when you open it and when you
save it, and shows the errors and warnings right on the lines.

## How it works

1. You open or save a `.prg`.
2. The extension runs the compiler on that file only to check it (`harbour -s`: no `.c` or `.obj` is
   written), with the warning level and the include folders of your settings.
3. Each message of the compiler becomes an underline on its line and an item in the **Problems**
   panel (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Errors are red, warnings yellow. A variable
   that is never used appears faded. A message about an include file is shown on that file.
4. When you change a validation setting, the open files are checked again at once.

[![A warning of the compiler underlined in yellow in the editor, and the same warnings in the Problems panel](/images/validation-warnings.png)](/images/validation-warnings.png)

## Set it up

| Setting | What to put |
| :------ | :---------- |
| `harbour.validating` | `true` (default) checks the files; `false` turns the checks off. |
| `harbour.compilerExecutable` | The compiler. A bare name (`harbour`, the default) is looked up on the `PATH`; otherwise a path. A relative path starts at the workspace folder, and `${workspaceFolder}` can be used. |
| `harbour.extraIncludePaths` | The folders of your `.ch` files, one item per folder. A relative path starts at the workspace folder, and `${workspaceFolder}` can be used. The folder of the file itself is always searched. |
| `harbour.warningLevel` | From `0` (no warnings) to `3` (every warning); default `1`. Levels `2` and `3` warn about variables that are declared and never used. |
| `harbour.extraOptions` | Other options for the compiler, separated by spaces (`-DDEBUG -ge1`). |
| `harbour.validation.ignoreWarnings` | Warnings that are not shown, by code: `["W0001"]`. See below. |

[![Settings editor on the Workspace tab, searching harbour.compilerExecutable, with the setting marked](/images/validation-settings.png)](/images/validation-settings.png)

A project whose sources live in subfolders, with the compiler next to the project folder:

```jsonc
// .vscode/settings.json
{
  "harbour.validating": true,
  "harbour.compilerExecutable": "../harbour/bin/harbour.exe",
  "harbour.extraIncludePaths": [
    "include",
    "${workspaceFolder}/../harbour/include"
  ],
  "harbour.warningLevel": 3
}
```

Both include paths work the same for `main.prg` at the top of the workspace and for
`modules/sales/invoice.prg` in a subfolder.

## Hiding one kind of warning

Old code often has hundreds of one warning you cannot fix now, and they hide the warnings that matter.
Every compiler message starts with a code: in `W0001  Ambiguous reference: 'cTitle'` the code is
`W0001`. To stop showing it, add the code to `harbour.validation.ignoreWarnings`:

```jsonc
{
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"]
}
```

- In the Settings editor, click **Add Item** once per code (`W0001`, then `W0032`). A whole list typed
  in one item (`W0001, W0032`) also works.
- Codes are not case-sensitive. Only warnings can be hidden; errors are always shown, since a file
  with an error does not compile.
- `harbour.warningLevel` chooses warnings by level and cannot pick one: `W0001` comes from level 1 up,
  so lowering the level does not remove it, and level `0` removes every warning.
- To hide a warning only from the Problems list, keeping the underline, type `!W0001` in the filter of
  the Problems panel.

| Code | Message | Meaning |
| :--- | :------ | :------ |
| `W0001` | Ambiguous reference | An undeclared name that could be a memory variable or a field; declare it with `MEMVAR` / `FIELD`, or write `M->name` |
| `W0003` | Variable declared but not used | A `LOCAL` or parameter that is never used |
| `W0004` | Codeblock parameter declared but not used | A `{|x| ... }` parameter that the block does not use |
| `W0032` | Variable is assigned but not used | The value assigned on the line in parentheses is never read |

Each of them has an explanation and quick fixes: see [Explanations of compiler messages](./compiler-messages).

## Warnings about code you did not write

Some commands create code for you (the preprocessor), and that code may have a parameter it does not
use, such as the `Self` of the block that a FiveWin `ON INIT` creates. A warning about a name that only
exists after the preprocessor cannot be fixed in your source, so it is not shown.

## When it does not work

- **No underline at all**: check that `harbour.validating` is on and that the compiler runs: open a
  terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) and type the path of `harbour.compilerExecutable` followed
  by `-build`. If the terminal does not find it, fix the path in the setting.
- **"Cannot open include file"**: add the folder of that `.ch` to `harbour.extraIncludePaths`.
- **Too many warnings in old code**: hide the noisiest code with `harbour.validation.ignoreWarnings`.
