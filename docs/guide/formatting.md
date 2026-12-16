# Formatting the code

## Why

Code read by many people is easier to follow when everybody indents it the same way. The formatter
does it for you, following the rules of your team.

## Format a file

- **Format Document**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> (or right-click → *Format Document*).
- To format every time you save, turn on the VS Code setting `editor.formatOnSave` for Harbour files.

## Choose the style

Run **Harbour: setup code style** (Command Palette, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>): a
page shows the options next to an example that changes as you choose. The choices are saved in the
settings below.

| Setting | Default | What it does |
| :------ | :------ | :----------- |
| `harbour.formatter.indent.funcBody` | `true` | Indents the body of functions and procedures |
| `harbour.formatter.indent.variables` | `true` | Indents `LOCAL`, `PRIVATE`... inside the function |
| `harbour.formatter.indent.logical` | `true` | Indents inside `IF` |
| `harbour.formatter.indent.cycle` | `true` | Indents inside `FOR` and `WHILE` |
| `harbour.formatter.indent.switch` | `true` | Indents inside `SWITCH` and `DO CASE` |
| `harbour.formatter.indent.case` | `true` | Indents the body of each `CASE` |
| `harbour.formatter.replace.not` | `use !` | `.NOT.` written as `!` (`use !`), the other way (`use .not.`), or left alone (`ignore`) |
| `harbour.formatter.replace.asterisk` | `use //` | A comment line starting with `*` becomes `//`, `*` or `&&`, or is left alone |
| `harbour.formatter.replace.amp` | `use //` | A comment with `&&` becomes `//`, or is left alone |
