# Controllare il codice (validazione)

## Perché

Un errore trovato mentre scrivi costa secondi; lo stesso errore trovato con il programma in esecuzione
costa molto di più. L'estensione chiede al compilatore Harbour di controllare ogni file quando lo apri
e quando lo salvi, e mostra errori e avvisi direttamente sulle righe.

## Come funziona

1. Apri o salvi un `.prg`.
2. L'estensione esegue il compilatore su quel file solo per controllarlo (`harbour -s`: nessun `.c` o
   `.obj` viene scritto), con il livello di avviso e le cartelle di include delle tue impostazioni.
3. Ogni messaggio del compilatore diventa una sottolineatura sulla sua riga e una voce nel pannello
   **Problemi** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Errori in rosso, avvisi in giallo. Una
   variabile mai usata appare sbiadita.

## Configuralo

| Impostazione | Cosa mettere |
| :----------- | :----------- |
| `harbour.validating` | `true` (predefinito) controlla i file; `false` disattiva il controllo. |
| `harbour.compilerExecutable` | Il compilatore: `harbour` quando è nel `PATH`, o il percorso completo (`C:\harbour\bin\harbour.exe`). |
| `harbour.extraIncludePaths` | Le cartelle dei tuoi `.ch`, un elemento per cartella (`C:\fwh\include`). Senza di esse, le righe `#include` danno errori *Cannot open ...*. |
| `harbour.warningLevel` | Da `0` (nessun avviso) a `3` (tutti gli avvisi); predefinito `1`. I livelli `2` e `3` avvisano delle variabili dichiarate e mai usate. |
| `harbour.extraOptions` | Altre opzioni per il compilatore, separate da spazi (`-DDEBUG -ge1`). |

Mettile nelle impostazioni del **Workspace**, così tutto il team controlla il codice allo stesso modo.
Un `.vscode/settings.json` potrebbe essere così:

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include", "C:\\fwh\\include"],
  "harbour.warningLevel": 2
}
```

## Quando non funziona

- **Nessuna sottolineatura**: verifica che `harbour.validating` sia attivo e che il compilatore si
  avvii: apri un terminale (<kbd>Ctrl</kbd>+<kbd>'</kbd>) e scrivi il percorso di
  `harbour.compilerExecutable` seguito da `-build`. Se il terminale non lo trova, correggi il percorso
  nell'impostazione.
- **"Cannot open include file"**: aggiungi la cartella di quel `.ch` a `harbour.extraIncludePaths`.
- **Troppi avvisi nel codice vecchio**: abbassa `harbour.warningLevel`.
