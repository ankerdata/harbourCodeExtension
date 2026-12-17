# Compilare con i task

Un **task** fa compilare il codice a VS Code, e gli errori del compilatore vanno nel pannello
**Problemi**, con un clic fino alla riga.

## Crea un task

1. Apri il riquadro comandi (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>) ed esegui
   **Tasks: Configure Task**.
2. Scegli uno dei task Harbour, o scrivilo in `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "HBMK2",
      "input": "${file}",
      "debugSymbols": true,
      "label": "Compila con hbmk2",
      "group": { "kind": "build", "isDefault": true }
    }
  ]
}
```

3. Eseguilo con <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>.

[![Tasks: Configure Task elenca i task Harbour e HBMK2 dell'estensione](/images/tasks-configure.png)](/images/tasks-configure.png)

## I due tipi di task

**`Harbour`** chiama il compilatore Harbour su un file.

| Opzione | Cos'è |
| :------ | :---- |
| `input` | Il file da compilare (predefinito: il file aperto, `${file}`) |
| `output` | `portable` (un `.hrb`) o `C code` |
| `c-type` | Con output in C: `compact`, `normal`, `verbose` o `real C Code` |

**`HBMK2`** chiama `hbmk2`, lo strumento di build di Harbour, che compila e collega un eseguibile.

| Opzione | Cos'è |
| :------ | :---- |
| `input` | Il file o il progetto `.hbp` da costruire |
| `output` | Il nome dell'eseguibile |
| `debugSymbols` | `true` aggiunge ciò che serve al [debugger](./debugger) |
| `platform`, `compiler` | Piattaforma di destinazione e compilatore C, quando non sono i predefiniti |
| `extraArgs` | Altri argomenti per hbmk2 |
| `setupBatch` | Un batch o uno script di shell che prepara l'ambiente di hbmk2 prima che parta |
