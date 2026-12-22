# Proprietà, schede e componenti

Cosa fa ogni parte del pannello **Proprietà**, e come lavorare con schede, dataset e gli altri componenti
che non hanno una finestra.

## Compilare le proprietà

La parte alta del pannello ha **Testo**, **ID**, **Classe**, **Allineamento**, **Stile**, posizione e
dimensione del controllo (del dialogo: nome, titolo, dimensione, carattere e stile). **Allineamento**
(sinistra, centro, destra) è per i controlli con testo: campi (`Edit`: GET, MEMO e componenti basati su di
essi), testi (`Static`: SAY) e pulsanti (`Button`). Viene scritto nello stile del controllo nel `.rc`
(`ES_RIGHT`, `SS_CENTER`, `BS_LEFT`; un `LTEXT` diventa `CTEXT` / `RTEXT`), da dove il `REDEFINE` lo legge,
quindi funziona con i componenti di qualsiasi libreria. *(predefinito)* lascia l'allineamento della classe.

[![Un campo selezionato nel dialogo e le sue clausole DATASET e FIELD compilate nel pannello Properties](/images/designer-properties.png)](/images/designer-properties.png)

Sotto ci sono le **clausole del REDEFINE** del componente. Sotto il nome di ogni clausola il pannello dice
cosa accetta:

| Mostrato | Come compilarla | Esempio scritto | Scritto nel `.prg` |
| :------- | :-------------- | :-------------- | :----------------- |
| *testo* | Scrivi il testo **senza virgolette** | `schema.tabela_cadastro` | `TABLE 'schema.tabela_cadastro'` |
| *testi, separati da virgole* | Testi senza virgolette, separati da virgole | `empresa, codigo` | `KEY 'empresa', 'codigo'` |
| *numero* | Un numero o una costante | `BTN_TYPE_SAVE` | `TYPE BTN_TYPE_SAVE` |
| *.T. / .F.* | Scegli nell'elenco | `.T.` | `REQUIRED .T.` |
| *oggetto (variabile)* | Il nome di una variabile | `oDsCadastro` | `DATASET oDsCadastro` |
| *codeblock o espressione* | Codice, come lo scriveresti nel comando | `ValidaConto()` | `VALID ValidaConto()` |
| una casella di controllo | Spuntala per scrivere la parola | ☑ `FLAT` | `FLAT` |
| un elenco di parole | Scegline una | `TOP` | `TOP` |

- In un campo di testo, inizia con `=` per scrivere una **variabile o un'espressione** invece di un testo:
  `=cTabella` dà `TABLE cTabella`. Un valore che inizia con le virgolette viene scritto così com'è.
- Una clausola segnata con `*` è obbligatoria nel comando. Finché è vuota, il codice riceve un valore vuoto
  (`TABLE ""`, `COLUMNS {}`) perché il `.prg` compili; compilala prima di usare la schermata.
- Molti campi suggeriscono valori al clic: le costanti del `.ch` (`BTN_TYPE_SAVE`), i componenti del
  vassoio e le loro colonne, quando la libreria lo dice (`clauseSuggestions`). Puoi scrivere qualsiasi valore.
- Una clausola vuota non viene scritta.

**Variabile** è il nome del controllo nel codice (`oBtnSalva`, `oFld1001`). Scrivi un altro nome per usarlo.
Svuotandola:

| Componente | Variabile vuota |
| :--------- | :-------------- |
| Il comando lo accetta senza variabile (`REDEFINE EXBTNBMP [<oBtn>]`: `varOptional`, letto dal `.ch`) | Senza variabile: `REDEFINE EXBTNBMP TYPE BTN_TYPE_EXIT ID 510 OF oDlg`. Il campo mostra il nome automatico come suggerimento; scrivilo per riavere la variabile |
| ... e legato dalle clausole di `varNotNeededWith` (un pulsante con `DATASET`) | Già senza variabile: il campo parte vuoto, e solo un nome scritto ne crea una |
| La variabile è obbligatoria (una cartella, le cui pagine sono `oFld1001:Aba( 1 )`) | Torna al nome automatico; un nome scritto viene usato ovunque, pagine incluse |

I valori sono salvati nel `.rc`, in un commento dopo il controllo (`// component: EXGET {"FIELD":"nome"}`),
che il compilatore di risorse ignora.

## Schede (cartelle)

Le cartelle sono il `FOLDEREX` di FiveWin e qualsiasi componente delle tue librerie la cui classe di
finestra sia `TFolderEx` / `TFolder`.

[![Un folder con due schede nel dialogo e la sezione Tabs del pannello Properties](/images/designer-folder-tabs.png)](/images/designer-folder-tabs.png)

1. Trascina la cartella nel dialogo. Arriva con due schede.
2. Con la cartella selezionata, il pannello ha una sezione **Tabs**:
   - scrivi in una scheda per cambiarne il testo (`&` segna la lettera della scorciatoia, <kbd>Alt</kbd>+lettera);
   - **+ Add tab** aggiunge una scheda in fondo, con la sua pagina;
   - **✎** apre la pagina della scheda, per rilasciarvi componenti (come fare clic sulla scheda);
   - **×** toglie la scheda e la sua pagina; se la pagina ha controlli, il designer chiede prima.
3. Fai clic su una scheda (o su **✎**) per modificarne la pagina: rilascia i componenti dentro la cartella.
   Tavolozza, tasti, guide, ordine di tabulazione e proprietà passano a quella pagina.
4. Fai clic fuori dalla cartella o premi <kbd>Esc</kbd> per tornare al dialogo.

**Controlli disegnati prima della cartella** passano in una scheda così:

- **Trascinali:** selezionali, trascina e rilascia con il mouse sulla pagina aperta della cartella (si
  evidenzia in blu). Mantengono il loro posto sullo schermo e diventano di quella scheda. Trascinali fuori
  dalla cartella, sul dialogo, per riportarli indietro.
- **Oppure taglia e incolla:** selezionali, <kbd>Ctrl</kbd>+<kbd>X</kbd>, fai clic sulla scheda, <kbd>Ctrl</kbd>+<kbd>V</kbd>.

Mantengono il loro ID (e la variabile nel `.prg`), a meno che la pagina non abbia già un controllo con
quell'ID; allora ricevono il prossimo libero.

I testi delle schede sono anche nella clausola `PROMPT`, dove si possono scrivere separati da virgole. Ogni
pagina è un dialogo figlio dello stesso `.rc`, con il nome di `DIALOGS` o, di default, il nome del dialogo +
A, B, C... (`TELA_CADASTROA`, `TELA_CADASTROB`). Nel codice, i controlli di ogni pagina sono in un gruppo
(`// Tab 2 - Indirizzo`) con `OF oFld:aDialogs[ 2 ]` (o il `pageExpression` del componente). Una cartella si
può anche rilasciare dentro una scheda: le sue pagine prendono il nome di quella pagina (`TELA_CADASTROBA`). Le
variabili del codice sono uniche in tutta la schermata (`c101`, `c101_2`).

## Dataset e altri componenti senza finestra

I componenti senza finestra (un `EXDATASET`, una finestra di ricerca) vanno nel **vassoio** sotto il dialogo:

1. Trascina il componente nel vassoio.
2. Fai clic su di esso nel vassoio e compila il nome (`oDsCadastro`) e le clausole (`TABLE`, `KEY`, `FIELDS`...).
3. Nei controlli, scrivi il suo nome nella clausola che lo riceve (`DATASET`). Con `clauseSuggestions`, quel
   campo suggerisce i componenti del vassoio, e un'altra clausola può suggerirne le colonne.

[![Un dataset selezionato nel vassoio sotto il dialogo, con le sue clausole TABLE e KEY nel pannello Properties](/images/designer-tray-dataset.png)](/images/designer-tray-dataset.png)

Il codice lo dichiara con le altre righe `LOCAL` e lo crea subito dopo, prima del `DEFINE DIALOG`:

```harbour
LOCAL oDlg
LOCAL oDsCadastro

DEFINE EXDATASET oDsCadastro ;
    TABLE 'clienti' ;
    KEY 'codice'

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clienti"
```

Sono salvati nel `.rc` come commenti dentro il dialogo (`// nonvisual: EXDATASET oDsCadastro {...}`).

## Il componente che apre la schermata

Senza niente di selezionato, le proprietà del dialogo hanno **Screen component**: `DIALOG` di FiveWin, o un
componente di dialogo delle tue librerie (come `EXDIALOG`), con le sue clausole (`TITLE`, `MODE`...).
**Automatic** usa il componente di dialogo segnato con `"default": true`, o `DIALOG` se non ce n'è nessuno.
Il codice usa il suo `DEFINE` e il suo `ACTIVATE`:

```harbour
DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE 'Clienti' MODE nAzione
...
ACTIVATE EXDIALOG oDlg CENTERED
```

## Una ricerca che apre la schermata (punto di ingresso)

Un componente senza finestra può essere l'**ingresso** della schermata: una ricerca i cui pulsanti (Nuovo,
Modifica, Elimina, Visualizza) aprono il record in questa stessa schermata. Una libreria lo attiva con
`entryPoint` (vedi il [riferimento](./libraries#reference-the-library-file)). Con `TELALISTAGEM`, per esempio:

1. Rilascia la ricerca nel vassoio e compila `TABLE`, `COLUMNS`, `HEADERS` e `KEY`.
2. In **ACTIONS**, scegli `fAcaoDaTelaListagem` in **Add...**.
3. Compila `DATASET` con il dataset della schermata. `KEY` e `DATASET` diventano obbligatorie (`*`).
4. **Generate / update .prg**. La funzione della schermata riceve i parametri del punto di ingresso;
   chiamata senza, apre la ricerca:

```harbour
FUNCTION TELA_CADASTRO( nAcao, hDados )
    ...
    DEFINE TELALISTAGEM oTelaListagem ;
        ...
        KEY 'sql_rowid' ;
        ACTIONS fAcaoDaTelaListagem ;
        DATASET oDsCadastro ;
        FORM TELA_CADASTRO( nAcao, hDados )

    IF nAcao == NIL
        ACTIVATE TELALISTAGEM oTelaListagem
        RETURN NIL
    ENDIF

    DEFINE EXDIALOG oDlg RESOURCE "tela_cadastro" TITLE 'Registri' MODE nAcao DATASET oDsCadastro RECORD hDados
    ...
```

## Componenti fatti di più controlli

Alcuni componenti usano più di un controllo del `.rc` (un periodo: data iniziale e data finale).
Rilasciarne uno crea tutti i suoi controlli; facendo clic su uno qualsiasi si vedono le clausole del
componente, e il codice ha una sola riga: `REDEFINE EXPERIODO oPer101 VAR dInizio, dFine ID 101, 102 OF oDlg`.

## Etichette disegnate con il controllo

Alcuni componenti creano da soli un testo accanto al controllo, dalle sue clausole: un campo con
`LABEL "Nome"` mostra "Nome" sopra di sé, senza `SAY` nel `.rc`. Quando la libreria lo dice
(`attachedLabel`), il designer disegna quel testo dove il programma lo metterà, così la schermata lascia
spazio: il testo (con ` *` se il campo è obbligatorio), il lato (sopra di default, sinistra, destra o sotto),
la distanza in pixel e l'allineamento. L'etichetta è solo un disegno: non è un controllo del `.rc`, non si
può selezionare e si sposta con il suo controllo. Il formato di `attachedLabel` è nel
[riferimento](./libraries#reference-the-library-file).
