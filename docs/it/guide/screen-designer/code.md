# Il codice della schermata

Come il designer scrive il `.prg` che apre la schermata, tiene allineati schermata e codice e avvisa dei
problemi prima che il programma giri.

## Il .prg della schermata

**Generate / update the .prg** scrive la funzione che apre il dialogo: le variabili, il
`DEFINE DIALOG ... RESOURCE "NOME"`, la creazione dei componenti senza finestra e i `REDEFINE` dei controlli
nell'ordine di tabulazione.

[![Il pulsante Generate / update the .prg nella barra degli strumenti dell'editor, ingrandito](/images/designer-generate-prg.png)](/images/designer-generate-prg.png)

[![Il .prg generato: tra // designer:begin e // designer:end, le variabili, il DEFINE del dataset e del dialogo e un REDEFINE per controllo](/images/designer-prg-code.png)](/images/designer-prg-code.png)

- **Quale `.prg`**: quello collegato al dialogo (salvato nel `.rc` come `// designer-prg: tela_cadastro.prg`).
  Senza collegamento, il designer cerca il `.prg` che ha `RESOURCE "NOME"` (e chiede se ce n'è più di uno),
  o chiede dove crearne uno nuovo.
- **Più `.prg` per la stessa schermata**: ognuno è una riga `// designer-prg:` nel `.rc`. La barra mostra un
  elenco accanto a **Open the .prg**: quello selezionato è quello che <kbd>F7</kbd> apre e
  <kbd>Shift</kbd>+<kbd>F7</kbd> genera. L'ultima voce, **New .prg file...**, ne crea un altro.
- **Cosa viene sostituito**: solo il codice tra `// designer:begin NOME` e `// designer:end`. Tutto il resto
  resta: il codice dopo i segni (`ACTIVATE DIALOG ... ON INIT ...`), altre funzioni, commenti.
- **Un `.prg` senza i segni della schermata** (scritto a mano, o un file che esiste già): non viene scritto
  niente prima della tua scelta:

  | Scelta | Cosa succede |
  | :----- | :----------- |
  | **Add a new function at the end of the file** | Il codice del file resta. In fondo arriva la funzione che apre la schermata (con i segni), più gli `#include` mancanti. |
  | **Insert at the cursor** | Il file si apre e i segni con il codice vanno dov'è il cursore. |
  | **Replace the whole file** | Dopo una conferma, tutto il codice del file viene cancellato e la schermata rigenerata (<kbd>Ctrl</kbd>+<kbd>Z</kbd> annulla finché non salvi). |
  | **New file...** | Crea un altro `.prg` per la schermata. |

  <kbd>Esc</kbd> non cambia niente. Da quel momento il file ha i segni e viene solo aggiornato.
- **Quando salvi il `.rc`** (<kbd>Ctrl</kbd>+<kbd>S</kbd> nel designer), chiede se aggiornare i `.prg` della
  schermata: **Update**, **Always** o **Never update**. Succede solo per un dialogo già collegato a un `.prg`
  con i segni, quindi una schermata nuova non viene mai scritta a sorpresa. La scelta è l'impostazione
  `harbour.designer.updatePrgOnSave` (`ask`, `always`, `never`).

```harbour
FUNCTION Clienti()

    // designer:begin TELA_CADASTRO
    LOCAL oDlg
    LOCAL oDsCadastro
    LOCAL lAttivo := .F.

    DEFINE EXDATASET oDsCadastro ;
        TABLE 'clienti' ;
        KEY 'codice'

    DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clienti"

    REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg
    REDEFINE EXCHECKBOX VAR lAttivo ID 102 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED

RETURN NIL
```

## Dal codice di nuovo alla schermata

Le clausole si possono cambiare anche nel codice: scrivi `MAX_LENGTH 40` in un `REDEFINE` della regione, o
cambia la `TABLE` del `DEFINE` di un dataset, e salva il `.prg`. Il designer chiede se aggiornare la
schermata (impostazione `harbour.designer.updateRcOnSave`) e mette le clausole nei controlli del `.rc`.

- Ogni riga della regione viene collegata al suo controllo tramite la pagina e l'ID (`OF oDlg`,
  `OF oFld:Aba( 2 )` + `ID 101`), a un componente senza finestra tramite la variabile, e al dialogo tramite
  il suo `DEFINE`.
- Il designer ricorda la regione dell'ultima sincronizzazione: una clausola cambiata solo nel codice va nella
  schermata; cambiata solo nella schermata, il codice la riceve al prossimo aggiornamento; **cambiata in
  entrambi**, chiede quale tenere (*Keep the code* / *Keep the screen*).
- Un `REDEFINE` di un ID che la schermata non ha riceve solo un avviso. Il codice fuori dalla regione non
  viene mai letto.

Per usare solo alcune righe in un altro `.prg`: seleziona i controlli e fai clic su **Copy REDEFINE** o
**Insert REDEFINE**.

## Problemi trovati mentre disegni

Alcuni errori compilano ma rompono la schermata solo quando il programma la apre. Il designer li cerca a
ogni modifica:

| Problema | Perché rompe |
| :------- | :----------- |
| Due controlli con gli stessi valori di un gruppo di `uniqueClauses` (es.: due campi con `DATASET oDs FIELD 'nome'`) | Entrambi sono legati alla stessa colonna: perdono il valore. Controllato solo quando la libreria dichiara la regola |
| Due controlli con lo stesso ID in un dialogo o pagina | `REDEFINE ... ID` trova solo il primo |
| Una cartella la cui pagina non è nel `.rc` | FiveWin non ha una pagina da mostrare e si ferma all'apertura della schermata |
| Una clausola richiesta da altre (`requiredWhen`) lasciata vuota | Il programma non ha modo di trovare il record |

Compaiono **nel disegno** (bordo rosso; passa il mouse o seleziona per leggere il problema), **nel pannello
Problemi** (come errori sulla riga del controllo nel `.rc`), **nel `.prg`** (due `REDEFINE` con gli stessi
valori di un gruppo `uniqueClauses`) e **prima di generare il `.prg`** (il designer li elenca e chiede se
generare comunque).

## Cosa il designer salva nel .rc

Viene riscritto solo il dialogo che si sta modificando: `#include`, altre risorse e commenti restano come
sono. Ciò che il formato `.rc` non può contenere va in commenti, che il compilatore di risorse ignora:

| Commento | Salva |
| :------- | :---- |
| `// component: EXGET {...}` (dopo un controllo) | Il componente del controllo e i valori delle sue clausole |
| `// nonvisual: EXDATASET oDsCadastro {...}` | Un componente senza finestra del vassoio |
| `// designer-dialog: EXDIALOG {...}` | Il componente che apre la schermata e le sue clausole |
| `// designer-prg: tela_cadastro.prg` | Un `.prg` collegato al dialogo (una riga per ciascuno) |

## Problemi e soluzioni

| Problema | Cosa controllare |
| :------- | :--------------- |
| I miei componenti non sono nella tavolozza | Il percorso in `harbour.designer.libraries` (relativo alla cartella del workspace). Il messaggio *Screen designer library not loaded* dice cosa non va nel file. |
| Una nuova clausola del `.ch` non compare nel pannello | Salva il `.ch`. Se la clausola è dentro `[ ... ]` con più di un marcatore, non viene letta: aggiungila a mano in `properties`. |
| `E0003 Duplicate variable declaration` in un `.prg` generato | È stato generato da una versione vecchia; generalo di nuovo. |
| Un campo perde il valore; il Backspace dà "argument error: LEFT" | Due campi sono legati alla stessa colonna del dataset. |
| FiveWin si ferma con "array access" in `AEvalWhen` all'apertura della schermata | Una cartella non ha pagine nel `.rc`. Il pannello Problemi mostra quale. |
| Il `.prg` generato non compila | Una clausola obbligatoria (`*`) è ancora vuota; una clausola di testo ha virgolette dentro; una variabile è stata scritta in una clausola di testo senza `=`. |
| "Cannot create Dialog Box" all'apertura della schermata | Il `.rc` usa una classe di finestra non ancora registrata: una classe `FROM TFolderEx` registra il proprio nome, non `TFolderEx`. Fai registrare anche il nome che usa il `.rc`. |
| Il programma smette di rispondere premendo un pulsante di una schermata con schede | Le pagine hanno `DS_CONTROL` nello `STYLE`: toglilo (`STYLE DS_SETFONT \| WS_CHILD`). |
| Le lettere accentate si vedono male | Imposta `files.encoding` del workspace sulla codifica dei tuoi sorgenti (`windows1252`). |
