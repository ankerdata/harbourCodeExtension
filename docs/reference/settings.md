# Settings

Settings are changed in **File → Preferences → Settings** (<kbd>Ctrl</kbd>+<kbd>,</kbd>): search for
`harbour` to see all of them. Choose the **Workspace** tab for the settings of a project (saved in
`.vscode/settings.json` and shared with the team) and the **User** tab for your own.

## Checking the code

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.validating` | `true` | Checks each Harbour file with the compiler when it is opened or saved. See [Checking the code](../guide/validation). |
| `harbour.compilerExecutable` | `harbour` | The Harbour compiler: its name when it is in the `PATH`, or its full path. |
| `harbour.extraIncludePaths` | (none) | Folders where the `#include` files are, one per item. |
| `harbour.warningLevel` | `1` | Warning level of the checks, from `0` to `3`. |
| `harbour.extraOptions` | `""` | Other options for the compiler, separated by spaces. |

## Editor and code reading

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.decorator` | `true` | Highlights the other words of a block (`IF` / `ELSE` / `ENDIF`...) when the cursor is on one of them. |
| `harbour.workspaceDepth` | `0` | How many levels of subfolders of the workspace the language server reads looking for sources. |

## Formatting

See [Formatting the code](../guide/formatting) for what each one does. They are also chosen in the
page of **Harbour: setup code style**.

| Setting | Default | Values |
| :------ | :------ | :----- |
| `harbour.formatter.indent.funcBody` | `true` | `true`, `false` |
| `harbour.formatter.indent.variables` | `true` | `true`, `false` |
| `harbour.formatter.indent.logical` | `true` | `true`, `false` |
| `harbour.formatter.indent.cycle` | `true` | `true`, `false` |
| `harbour.formatter.indent.switch` | `true` | `true`, `false` |
| `harbour.formatter.indent.case` | `true` | `true`, `false` |
| `harbour.formatter.replace.not` | `use !` | `ignore`, `use .not.`, `use !` |
| `harbour.formatter.replace.asterisk` | `use //` | `ignore`, `use //`, `use *`, `use &&` |
| `harbour.formatter.replace.amp` | `use //` | `ignore`, `use //`, `use &&` |

## A settings.json for a project

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include"],
  "harbour.warningLevel": 2,
  "[harbour]": {
    "editor.formatOnSave": true
  }
}
```
