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
   that is never used appears faded.

## Set it up

| Setting | What to put |
| :------ | :---------- |
| `harbour.validating` | `true` (default) checks the files; `false` turns the checks off. |
| `harbour.compilerExecutable` | The compiler: `harbour` when it is in the `PATH`, or the full path (`C:\harbour\bin\harbour.exe`). |
| `harbour.extraIncludePaths` | The folders of your `.ch` files, one item per folder (`C:\fwh\include`). Without them, `#include` lines give *Cannot open ...* errors. |
| `harbour.warningLevel` | From `0` (no warnings) to `3` (every warning); default `1`. Level `2` and `3` warn about variables that are declared and never used. |
| `harbour.extraOptions` | Other options for the compiler, separated by spaces (`-DDEBUG -ge1`). |

Put them in the **Workspace** settings, so the whole team checks the code the same way. A
`.vscode/settings.json` could look like this:

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include", "C:\\fwh\\include"],
  "harbour.warningLevel": 2
}
```

## When it does not work

- **No underline at all**: check that `harbour.validating` is on and that the compiler runs: open a
  terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) and type the path of `harbour.compilerExecutable` followed
  by `-build`. If the terminal does not find it, fix the path in the setting.
- **"Cannot open include file"**: add the folder of that `.ch` to `harbour.extraIncludePaths`.
- **Too many warnings in old code**: lower `harbour.warningLevel`.
