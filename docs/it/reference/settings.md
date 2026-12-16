# Impostazioni

Le impostazioni si cambiano in **File → Preferenze → Impostazioni** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
cerca `harbour` per vederle tutte. Scegli la scheda **Workspace** per le impostazioni di un progetto
(salvate in `.vscode/settings.json` e condivise con il team) e la scheda **Utente** per le tue.

## Controllo del codice

| Impostazione | Predefinito | Cosa fa |
| :----------- | :---------- | :------ |
| `harbour.validating` | `true` | Controlla ogni file Harbour con il compilatore quando viene aperto o salvato. Vedi [Controllare il codice](../guide/validation). |
| `harbour.compilerExecutable` | `harbour` | Il compilatore Harbour: il suo nome, se è nel `PATH`, o il percorso completo. |
| `harbour.extraIncludePaths` | (nessuno) | Cartelle dove si trovano i file di `#include`, una per elemento. |
| `harbour.warningLevel` | `1` | Livello di avviso del controllo, da `0` a `3`. |
| `harbour.extraOptions` | `""` | Altre opzioni per il compilatore, separate da spazi. |

## Editor e lettura del codice

| Impostazione | Predefinito | Cosa fa |
| :----------- | :---------- | :------ |
| `harbour.decorator` | `true` | Evidenzia le altre parole di un blocco (`IF` / `ELSE` / `ENDIF`...) quando il cursore è su una di esse. |
| `harbour.workspaceDepth` | `0` | Quanti livelli di sottocartelle del workspace il language server legge cercando i sorgenti. |

## Formattazione

Vedi [Formattare il codice](../guide/formatting) per cosa fa ciascuna. Si scelgono anche nella pagina
di **Harbour: setup code style**.

| Impostazione | Predefinito | Valori |
| :----------- | :---------- | :----- |
| `harbour.formatter.indent.funcBody` | `true` | `true`, `false` |
| `harbour.formatter.indent.variables` | `true` | `true`, `false` |
| `harbour.formatter.indent.logical` | `true` | `true`, `false` |
| `harbour.formatter.indent.cycle` | `true` | `true`, `false` |
| `harbour.formatter.indent.switch` | `true` | `true`, `false` |
| `harbour.formatter.indent.case` | `true` | `true`, `false` |
| `harbour.formatter.replace.not` | `use !` | `ignore`, `use .not.`, `use !` |
| `harbour.formatter.replace.asterisk` | `use //` | `ignore`, `use //`, `use *`, `use &&` |
| `harbour.formatter.replace.amp` | `use //` | `ignore`, `use //`, `use &&` |

## Un settings.json per un progetto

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
