# Controllare il codice (validazione)

## Perché

Un errore trovato mentre scrivi costa secondi; lo stesso errore trovato con il programma in esecuzione
costa molto di più. L'estensione chiede al compilatore Harbour di controllare ogni file quando lo apri e
quando lo salvi, e mostra errori e avvisi direttamente sulle righe.

## Come funziona

1. Apri o salvi un `.prg`.
2. L'estensione esegue il compilatore su quel file solo per controllarlo (`harbour -s`: nessun `.c` o
   `.obj` viene scritto), con il livello di avviso e le cartelle di include delle tue impostazioni.
3. Ogni messaggio del compilatore diventa una sottolineatura sulla sua riga e una voce nel pannello
   **Problemi** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Errori in rosso, avvisi in giallo. Una
   variabile mai usata appare sbiadita. Un messaggio su un file di include viene mostrato su quel file.
4. Quando cambi un'impostazione della validazione, i file aperti vengono ricontrollati subito.

[![Un avviso del compilatore sottolineato in giallo nell'editor e gli stessi avvisi nel pannello Problems](/images/validation-warnings.png)](/images/validation-warnings.png)

## Configuralo

| Impostazione | Cosa mettere |
| :----------- | :----------- |
| `harbour.validating` | `true` (predefinito) controlla i file; `false` disattiva il controllo. |
| `harbour.compilerExecutable` | Il compilatore. Un nome semplice (`harbour`, il predefinito) viene cercato nel `PATH`; altrimenti un percorso. Un percorso relativo parte dalla cartella del workspace, e si può usare `${workspaceFolder}`. |
| `harbour.extraIncludePaths` | Le cartelle dei tuoi `.ch`, un elemento per cartella. Un percorso relativo parte dalla cartella del workspace, e si può usare `${workspaceFolder}`. La cartella del file stesso viene sempre cercata. |
| `harbour.warningLevel` | Da `0` (nessun avviso) a `3` (tutti gli avvisi); predefinito `1`. I livelli `2` e `3` avvisano delle variabili dichiarate e mai usate. |
| `harbour.extraOptions` | Altre opzioni per il compilatore, separate da spazi (`-DDEBUG -ge1`). |
| `harbour.validation.ignoreWarnings` | Avvisi che non vengono mostrati, per codice: `["W0001"]`. Vedi sotto. |

[![Editor delle impostazioni nella scheda Workspace, cercando harbour.compilerExecutable, con l'impostazione evidenziata](/images/validation-settings.png)](/images/validation-settings.png)

Un progetto con i sorgenti in sottocartelle e il compilatore accanto alla cartella del progetto:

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

## Nascondere un tipo di avviso

Il codice vecchio ha spesso centinaia di un avviso che ora non puoi correggere, e nascondono gli avvisi
importanti. Ogni messaggio del compilatore inizia con un codice: in `W0001  Ambiguous reference: 'cTitle'`
il codice è `W0001`. Per non mostrarlo, aggiungi il codice a `harbour.validation.ignoreWarnings`:

```jsonc
{
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"]
}
```

- Nell'editor delle impostazioni, fai clic su **Add Item** una volta per codice (`W0001`, poi `W0032`).
  Anche un elenco intero scritto in un solo elemento (`W0001, W0032`) funziona.
- I codici non distinguono maiuscole e minuscole. Si possono nascondere solo gli avvisi; gli errori sono
  sempre mostrati, perché un file con un errore non compila.
- `harbour.warningLevel` sceglie gli avvisi per livello e non può sceglierne uno solo: `W0001` compare dal
  livello 1, quindi abbassare il livello non lo toglie, e il livello `0` toglie tutti gli avvisi.
- Per nascondere un avviso solo dall'elenco del pannello Problemi, mantenendo la sottolineatura, scrivi
  `!W0001` nel filtro del pannello.

| Codice | Messaggio | Significato |
| :----- | :-------- | :---------- |
| `W0001` | Ambiguous reference | Un nome non dichiarato che può essere una variabile di memoria o un campo; dichiaralo con `MEMVAR` / `FIELD`, o scrivi `M->nome` |
| `W0003` | Variable declared but not used | Un `LOCAL` o un parametro mai usato |
| `W0004` | Codeblock parameter declared but not used | Un parametro di `{|x| ... }` che il blocco non usa |
| `W0032` | Variable is assigned but not used | Il valore assegnato alla riga tra parentesi non viene mai letto |

Ognuno ha una spiegazione e correzioni rapide: vedi [Spiegazione dei messaggi del compilatore](./compiler-messages).

## Avvisi su codice che non hai scritto

Alcuni comandi creano codice per te (il preprocessore), e quel codice può avere un parametro che non usa,
come il `Self` del blocco che crea l'`ON INIT` di FiveWin. Un avviso su un nome che esiste solo dopo il
preprocessore non si può correggere nel tuo sorgente, quindi non viene mostrato.

## Quando non funziona

- **Nessuna sottolineatura**: verifica che `harbour.validating` sia attivo e che il compilatore si avvii:
  apri un terminale (<kbd>Ctrl</kbd>+<kbd>'</kbd>) e scrivi il percorso di `harbour.compilerExecutable`
  seguito da `-build`. Se il terminale non lo trova, correggi il percorso nell'impostazione.
- **"Cannot open include file"**: aggiungi la cartella di quel `.ch` a `harbour.extraIncludePaths`.
- **Troppi avvisi nel codice vecchio**: nascondi il codice più rumoroso con `harbour.validation.ignoreWarnings`.
