# Compiling with tasks

A **task** lets VS Code compile your code for you, and the errors of the compiler go to the
**Problems** panel, with a click to the line.

## Create a task

1. Open the Command Palette (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) and run
   **Tasks: Configure Task**.
2. Choose one of the Harbour tasks, or write it in `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "HBMK2",
      "input": "${file}",
      "debugSymbols": true,
      "label": "Build with hbmk2",
      "group": { "kind": "build", "isDefault": true }
    }
  ]
}
```

3. Run it with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>.

[![Tasks: Configure Task lists the Harbour and HBMK2 tasks of the extension](/images/tasks-configure.png)](/images/tasks-configure.png)

## The two kinds of task

**`Harbour`** calls the Harbour compiler on one file.

| Option | What it is |
| :----- | :--------- |
| `input` | The file to compile (default: the open file, `${file}`) |
| `output` | `portable` (a `.hrb`) or `C code` |
| `c-type` | With C output: `compact`, `normal`, `verbose` or `real C Code` |

**`HBMK2`** calls `hbmk2`, the Harbour make tool, which compiles and links an executable.

| Option | What it is |
| :----- | :--------- |
| `input` | The file or the `.hbp` project to build |
| `output` | The name of the executable |
| `debugSymbols` | `true` adds what the [debugger](./debugger) needs |
| `platform`, `compiler` | Target platform and C compiler, when not the default |
| `extraArgs` | Other arguments for hbmk2 |
| `setupBatch` | A batch or shell script that prepares the environment of hbmk2 before it runs |
