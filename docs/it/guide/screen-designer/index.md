# Il designer di schermate

## Perché

Una schermata FiveWin fatta con un `.rc` ha due metà che devono combaciare:

- il **`.rc`**, con ogni controllo e la sua posizione, scritto come testo:
  `CONTROL "", 101, "Edit", WS_CHILD | WS_VISIBLE | WS_BORDER, 10, 20, 80, 12`;
- il **`.prg`**, con un `REDEFINE ... ID 101 OF oDlg` per ogni controllo.

Farlo a mano è lento e soggetto a errori: indovini le posizioni in unità di dialogo, compili ed esegui il
programma solo per vedere la schermata, mantieni gli ID uguali in due file e scrivi ogni `REDEFINE`. Un ID
mancante o ripetuto compare come errore solo quando la schermata si apre.

## Cosa fa

- Mostra i dialoghi di un `.rc` come saranno, e ti lascia **disegnarli con il mouse**: trascinare
  componenti da una tavolozza, spostare, ridimensionare, allineare e misurare, e compilare le proprietà in
  un pannello.
- **Scrive il `.rc` per te.** Resta un normale `.rc`, compilato da `brc32` / `rc` come prima; si può aprire
  come testo. I file `.res` compilati non si possono aprire né convertire.
- **Scrive il `.prg` che apre la schermata**: variabili, `DEFINE DIALOG ... RESOURCE`, un `REDEFINE` per
  controllo, nell'ordine giusto. E tiene i due allineati: cambi la schermata, il codice si aggiorna; cambi le
  clausole nel codice, la schermata le segue.
- Conosce **i tuoi componenti** (i comandi dei tuoi `.ch`) tramite le
  [librerie di componenti](./libraries).
- Avvisa dei **problemi** mentre disegni: ID ripetuti, due campi legati alla stessa colonna, clausole
  obbligatorie vuote, pagine mancanti.

## Come funziona una schermata FiveWin

```
  schermata.rc  ──(compilatore di risorse: brc32 / rc)──►  schermata.res ──┐
                                                                            ├──► programma.exe
  schermata.prg ──(compilatore Harbour)─────────────────►  schermata.obj ──┘

  schermata.prg:  DEFINE DIALOG oDlg RESOURCE "SCHERMATA"   ← il dialogo del .rc, per nome
                  REDEFINE GET cNome ID 101 OF oDlg          ← il controllo 101 di quel dialogo
                  ACTIVATE DIALOG oDlg CENTERED
```

Il designer modifica il `.rc` (riga in alto) e scrive il codice del `.prg` (riga in basso). La
compilazione non cambia.

## La tua prima schermata

1. Nell'Esplora risorse, fai clic destro sulla cartella della schermata e scegli
   **Harbour: New screen (.rc)** (anche nel riquadro comandi).
2. Scrivi il nome del dialogo (per esempio `CLIENTI`; è anche il nome del file) e il titolo della finestra.
   Rispondi **Sì** per creare anche il `.prg`, e scrivi il nome della funzione che aprirà la schermata e
   dove salvarla.
3. Il designer si apre. Trascina un **Campo** dalla tavolozza **Componenti** al dialogo (o fai doppio clic
   su di esso nella tavolozza).
4. Con il campo selezionato, guarda il pannello **Proprietà**: cambia il **Testo** e, sotto, compila le
   clausole del comando (`PICTURE`, `VALID`...). I valori di testo si scrivono **senza virgolette**.
5. Aggiungi un **Pulsante** allo stesso modo.
6. Salva con <kbd>Ctrl</kbd>+<kbd>S</kbd>: il `.rc` viene scritto.
7. Fai clic su **Generate / update the .prg** (<kbd>Shift</kbd>+<kbd>F7</kbd>). Apri il `.prg`
   (<kbd>F7</kbd>): la funzione c'è, con un `REDEFINE` per il campo e uno per il pulsante.
8. Compila ed esegui come al solito.

Quando la schermata cambia, salva e genera di nuovo: viene sostituita solo la parte scritta dal designer
(vedi [Il codice della schermata](./code)).

[![Clic destro su una cartella di Esplora risorse, con la voce Harbour: New screen (.rc) evidenziata](/images/designer-new-screen-menu.png)](/images/designer-new-screen-menu.png)

## Aprire una schermata esistente

Fai clic destro su un `.rc` e scegli **Harbour: Open in screen designer**, oppure apri il `.rc` e fai clic
sul pulsante del designer in alto a destra. L'editor di testo resta il predefinito per i `.rc`; entrambi
mostrano lo stesso file, quindi puoi passare dall'uno all'altro. Annulla (<kbd>Ctrl</kbd>+<kbd>Z</kbd>),
ripeti e salva funzionano come nell'editor di testo. Un `.rc` con più dialoghi mostra il loro elenco nella
barra.

[![Clic destro su un file .rc, con la voce Harbour: Open in screen designer evidenziata](/images/designer-open-existing-menu.png)](/images/designer-open-existing-menu.png)

## Le parti del designer


[![L'editor delle schermate con le parti evidenziate: barra degli strumenti (Toolbar), dialogo (Dialog), Components, Properties e componenti non visuali](/images/designer-parts.png)](/images/designer-parts.png)

| Parte | A cosa serve |
| :---- | :----------- |
| Barra (in alto) | Il dialogo del file, **Go to...** (scrivi parte dell'ID, componente, nome o testo e scegli: il controllo viene selezionato, nella sua scheda, e mostrato; ogni voce è `ID (COMPONENTE) - nome`), pulsanti per allineare e dare la stessa dimensione, griglia, **Tab order**, **misure** e la loro unità (**px** / **DLU**), zoom, **Copy REDEFINE** / **Insert REDEFINE**, **Generate / update the .prg**, **Open the .prg**, la variabile del dialogo nel codice (`oDlg`) e **Libraries...** (apre l'impostazione delle librerie). |
| Dialogo (centro) | La schermata. Fai clic su un controllo per selezionarlo; fai clic sul dialogo vuoto per selezionare il dialogo. |
| Vassoio (sotto il dialogo) | Componenti senza finestra: dataset, finestre di ricerca... |
| Componenti | La tavolozza, in gruppi, con una casella di ricerca. |
| Proprietà | Le proprietà del controllo selezionato, del componente del vassoio o del dialogo quando niente è selezionato, con una casella di ricerca: scrivi parte di un nome (`max`) per vedere solo le proprietà, le clausole e le schede che corrispondono. |

Il gruppo **Windows / FiveWin** della tavolozza c'è sempre, con i nomi nella lingua di VS Code (il comando
resta nel nome, quindi cercare `GROUP` funziona):

| Componente | Comando scritto | Nota |
| :--------- | :-------------- | :--- |
| Testo, Campo, Memo | `SAY`, `GET`, `GET ... MEMO` | |
| Pulsante, Casella di controllo, Pulsante di opzione | `BUTTON`, `CHECKBOX`, `RADIO` | |
| Riquadro di gruppo | (nessuno: è solo una cornice del `.rc`) | |
| Elenco a discesa, Elenco | `COMBOBOX`, `LISTBOX` | |
| Griglia, Cartella, Barra di avanzamento | `XBROWSE`, `FOLDEREX`, `METER` | |
| Pulsante con immagine | `BTNBMP` (`RESOURCE`, `FILE`, `ACTION`, `LAYOUT`...) | La variabile si può svuotare |
| Immagine, Bitmap | `IMAGE`, `BITMAP` (`FILE`, `RESOURCE`, `ADJUST`...) | La variabile si può svuotare |
| Selettore di data | `DTPICKER` | Aggiunge `#include "dtpicker.ch"` |
| Albero | `TREEVIEW` | |
| Testo formattato | `RICHEDIT` | Aggiunge `#include "richedit.ch"` e `LoadLibrary( "riched20.dll" )` prima del dialogo: senza, il dialogo non si apre |

I pannelli **Componenti** e **Proprietà** stanno a destra, uno sotto l'altro. I pulsanti in alto li
spostano dall'altro lato (**⇤** / **⇥**) e li mostrano in schede (**❐**) o di nuovo uno sotto l'altro
(**☰**). Il pulsante **⇅** sceglie l'ordine dei pannelli: **Ordine originale**, **A → Z** o **Z → A**, e
**Dividi in gruppi**. Le scelte valgono per tutte le schermate.

## Per saperne di più

- [Disegnare la schermata](./drawing): mouse e tastiera, guide, misure, ID, ordine di tabulazione.
- [Proprietà, schede e componenti](./properties): le clausole, le schede, i dataset, il componente che apre
  la schermata.
- [Il codice della schermata](./code): il `.prg`, il ritorno dal codice alla schermata, i problemi trovati.
- [I tuoi componenti](./libraries): librerie di componenti per i comandi dei tuoi `.ch`.
