# Primi passi

Questa pagina ti porta da zero a un progetto Harbour aperto in VS Code, con il codice controllato
mentre scrivi. Ci vogliono una decina di minuti.

## Cosa ti serve

- **Visual Studio Code** (VS Code), l'editor: [code.visualstudio.com](https://code.visualstudio.com/).
- **Un compilatore Harbour o xHarbour** installato sul computer. L'estensione lo chiama per controllare
  il codice (validazione) e i task lo chiamano per compilare. Si può scrivere codice senza, ma senza i
  controlli.
- **Il tuo progetto**: una cartella con i file `.prg` (il codice sorgente) e `.ch` (gli include).

## 1. Installa l'estensione {#install}

1. Apri VS Code.
2. Apri la vista **Estensioni**: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>.
3. Cerca **Harbour** e fai clic su **Install** in *Harbour and xHarbour*.

::: tip Installare da un file
Una versione di prova arriva come file `.vsix`. Nella vista **Estensioni**, apri il menu **...** in
alto, scegli **Install from VSIX...** e seleziona il file.

<DownloadVsix />
:::

[![Vista Estensioni con il menu ... aperto e la voce Install from VSIX... evidenziata](/images/install-from-vsix.png)](/images/install-from-vsix.png)

## 2. Apri il tuo progetto

Usa **File → Apri cartella...** e scegli la cartella del progetto, non un singolo file. Molte funzioni
(andare alla definizione di una funzione di un altro file, l'elenco dei simboli del progetto) hanno
bisogno della cartella, perché leggono tutti i suoi sorgenti.

Apri un `.prg`: il codice si colora e l'angolo in basso a destra della finestra mostra **Harbour**
come linguaggio.

## 3. Indica all'estensione dov'è il compilatore

Se `harbour` (o `harbour.exe`) è nel `PATH` del computer, non c'è niente da fare. Altrimenti:

1. Apri le impostazioni: <kbd>Ctrl</kbd>+<kbd>,</kbd>.
2. Scegli la scheda **Workspace**, così l'impostazione appartiene a questo progetto.
3. Cerca `harbour.compilerExecutable` e scrivi il percorso completo del compilatore, per esempio
   `C:\harbour\bin\harbour.exe`.

Se i tuoi include sono in altre cartelle, aggiungile in `harbour.extraIncludePaths` (un elemento per
cartella). Vedi [Controllare il codice](./validation).

## 4. Guardalo funzionare

1. Apri un `.prg` e scrivi una riga con un errore, come `x := ` senza niente dopo.
2. Salva (<kbd>Ctrl</kbd>+<kbd>S</kbd>).
3. La riga viene sottolineata in rosso e il pannello **Problemi** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>)
   mostra il messaggio del compilatore.

[![Una riga con un errore viene sottolineata in rosso e il pannello Problems mostra il messaggio del compilatore](/images/problems-error.png)](/images/problems-error.png)

## Prossimi passi

- Le parole usate qui (include, simbolo, workspace) sono nuove? Leggi [Parole da conoscere](./concepts).
- [Muoversi nel codice](./navigation): andare alla definizione, trovare i riferimenti, rinominare.
- [Debug](./debugger): eseguire il programma passo passo.
- Tutte le impostazioni sono in [Impostazioni](../reference/settings).
