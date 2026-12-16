# Architettura

Il repository ha due pacchetti npm e alcune cartelle intorno.

```
client/   l'estensione di VS Code: avvia il language server, validazione, formattatore,
          adattatore del debugger, task, decoratore, pagine delle impostazioni
server/   il language server: legge i sorgenti Harbour e risponde all'editor
test/     sorgenti Harbour usati dai test e il modulo del debugger (dbg_lib.prg)
scripts/  la build (esbuild) e l'installazione dei due pacchetti
docs/     questo sito (VitePress)
```

## Client (`client/src`)

| File | Fa |
| :--- | :- |
| `extension.ts` | Punto di ingresso: avvia tutto quello qui sotto quando si apre un file Harbour |
| `validation.ts` | Esegue il compilatore all'apertura / al salvataggio e trasforma i messaggi in diagnostiche |
| `formatEditor.ts` | La pagina di **Harbour: setup code style** |
| `decorator.ts` | Evidenzia le parole del blocco sotto il cursore |
| `taskProvider.ts` | I task `Harbour` e `HBMK2` |
| `debugger.ts`, `debugProvider.ts` | L'adattatore di debug: parla con `dbg_lib.prg` dentro il programma tramite un socket |
| `docCreator.ts` | Scrive commenti di documentazione |
| `messageBundle.ts` | Testi tradotti dell'estensione (`package.nls*.json`) |

## Server (`server/src`)

| File | Fa |
| :--- | :- |
| `main.ts` | La connessione del Language Server Protocol: simboli, definizione, riferimenti, rinomina, evidenziazione, hover, aiuto firma, completamento, compressione dei blocchi, token semantici, formattazione |
| `provider.ts` | Il parser: legge un `.prg` / `.ch` e conserva funzioni, classi, variabili e i punti in cui i nomi sono usati |
| `rename.ts`, `highlight.ts` | Ambito di un nome (locale, file, workspace) e le sue occorrenze |
| `workspaceScan.ts` | Percorre le cartelle del workspace cercando i sorgenti |

## Come si risponde a una domanda

```
editor ──(richiesta LSP: "definizione alla riga 10, colonna 5")──► server/main.ts
                                                                   │ trova la parola
                                                                   │ la cerca nei file letti (provider.ts)
editor ◄──(posizione: file, riga, colonna)─────────────────────────┘
```

Il server legge tutti i file del workspace una volta, in background, e rilegge solo il file che è
cambiato.
