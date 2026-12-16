# Impostazioni

Le impostazioni si cambiano in **File → Preferenze → Impostazioni** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
cerca `harbour` per vederle tutte. Scegli la scheda **Workspace** per le impostazioni di un progetto
(salvate in `.vscode/settings.json` e condivise con il team) e la scheda **Utente** per le tue.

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

## Tutte le impostazioni

Questo elenco è generato dal codice dell'estensione (`client/package.json`), quindi corrisponde sempre alla versione installata. Le pagine della guida spiegano ogni funzione con esempi: [Controllare il codice](../guide/validation), [Formattare il codice](../guide/formatting).

<SettingsTable lang="it" />
