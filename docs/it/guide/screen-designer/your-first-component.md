# Il tuo primo componente, da capo a fine

Un tutorial passo passo: scrivere una piccola classe Harbour, scrivere il comando del `.ch` che
crea un controllo per essa, generare la libreria del designer e disegnare una schermata con il
componente nuovo nell'editor. Alla fine conosci ogni pezzo che collega un `#xcommand` alla
tavolozza.

> Questa pagina è un tutorial. Il riferimento completo dei campi di libreria e clausole è in
> [I tuoi componenti (librerie)](./libraries).

## Cosa costruirai

Un componente di campo chiamato `EXGET` che si comporta come un `GET` di FiveWin con due extra:

- un'**etichetta** (label) sopra al campo (scritta una volta, senza `SAY` a parte);
- un flag **REQUIRED** opzionale che marca il campo con un asterisco rosso.

Alla fine, il designer mostra `EXGET` nella tavolozza; trascinarlo sul canvas scrive sia la riga
del `.rc` sia il `REDEFINE` corrispondente nel `.prg`.

![Tavolozza, canvas e pannelli del designer con il nuovo componente EXGET](/images/first-component-overview.png)

## Cosa ti serve

- VS Code con l'estensione installata. Vedi [Primi passi](../getting-started).
- Un compilatore Harbour o xHarbour nel `PATH`, o `harbour.compilerExecutable` configurato.
- Header di FiveWin (`fivewin.ch`) in `harbour.extraIncludePaths`. Il designer scrive un `.prg`
  che include `fivewin.ch`; senza di esso il `.prg` generato funziona lo stesso, ma il validator
  sottolinea l'include.
- Una cartella di lavoro vuota in VS Code per il tutorial (o crea una nuova):

  ```sh
  mkdir my-ex-components
  code my-ex-components
  ```

## Passo 1 — Scrivere la classe Harbour

Crea `source/components/classes/texget.prg`. Una classe piccola che eredita da `TGet` di FiveWin
e aggiunge un'etichetta con marca di obbligatorio opzionale.

```xbase
#include "fivewin.ch"

CLASS TExGet FROM TGet

   DATA cLabel     AS CHARACTER INIT ""
   DATA lRequired  AS LOGICAL   INIT .F.
   DATA oLabel     AS OBJECT

   METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired )

ENDCLASS

METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired ) CLASS TExGet

   LOCAL cSuffix := iif( lRequired, " *", "" )

   DEFAULT cLabel    := ""
   DEFAULT lRequired := .F.

   ::Super:ReDefine( nId, bVar,,,,,,,,,, oDlg )

   ::cLabel    := cLabel
   ::lRequired := lRequired

   IF !Empty( cLabel )
      ::oLabel := TSay():ReDefine( nId - 1, { || cLabel + cSuffix }, oDlg )
   ENDIF

RETURN Self
```

Due cose da notare:

- `TExGet` è una normale classe xHarbour. Il designer non la chiama mai direttamente — gli serve
  solo il **nome della classe** e le **classi da cui eredita**, per scoprire quale controllo
  Windows le corrisponde (`TExGet` → `TGet` → `Edit`).
- `ReDefine()` è un metodo costruttore. Il designer scrive una chiamata ad esso a partire dal
  `#xcommand` qui sotto, con un argomento per clausola.

## Passo 2 — Scrivere il `#xcommand` in un `.ch`

Crea `source/components/includes/ex.ch` con il comando che diventa un elemento della tavolozza:

```xbase
#ifndef _EX_CH
#define _EX_CH

// designer-image: ..\assets\exget.png
#xcommand REDEFINE EXGET [<oGet>] ;
                   [LABEL <cLabel>] ;
                   [<lReq: REQUIRED>] ;
                   [VALID <uValid>] ;
                   ID <nId> OF <oDlg> ;
    => [<oGet> :=] TExGet():ReDefine( <nId>, <oDlg>,, <cLabel>, <.lReq.> )

#endif
```

Ogni pezzo conta:

- `REDEFINE EXGET` — la prima parola dopo `REDEFINE` diventa il **nome** del componente
  (`EXGET`) e appare nella tavolozza.
- `[<oGet>]` — la **variabile** del controllo, opzionale. Marcata come opzionale (`[...]`),
  quindi svuotare *Variable* nel designer la lascia fuori.
- `[LABEL <cLabel>]` — una **clausola di testo opzionale**. Il prefisso `c` in `<cLabel>` dice
  al designer che è testo (così il pannello proprietà mostra un campo di testo, non un numero).
- `[<lReq: REQUIRED>]` — un **flag opzionale**: la clausola è solo la parola chiave `REQUIRED`
  (senza valore). Nel designer diventa una casella di spunta con etichetta *REQUIRED*. Il prefisso
  `l` in `<lReq>` la rende booleana.
- `[VALID <uValid>]` — una **clausola di espressione opzionale** (il prefisso `u` accetta
  qualsiasi espressione).
- `ID <nId> OF <oDlg>` — **clausole obbligatorie** (fuori dai `[ ]`). Il designer le marca con
  `*` e segnala un problema se restano vuote.
- `// designer-image:` sopra alla regola dice al designer quale immagine usare nella tavolozza
  (opzionale, percorso relativo al `.ch`).

Prefissi che puoi usare nei marker:

| Prefisso | Significa | Pannello proprietà |
| :------- | :-------- | :----------------- |
| `<c...>` | Testo | Campo di testo |
| `<n...>` | Numero | Input numerico |
| `<l...>` | Flag (`.T.` / `.F.`) | Casella di spunta |
| `<o...>` | Oggetto | Lista di oggetti del tipo (dataset, immagini, font) |
| `<b...>` o `<u...>` | Espressione / blocco di codice | Editor di espressione |
| `<x: A, B>` | Lista di parole | Menu a tendina con i suggerimenti |

Il riferimento di ogni marker è in [librerie — Cosa si legge dal .ch](./libraries#cosa-si-legge-dal-ch).

![Il file .ch aperto in VS Code con il comando EXGET evidenziato](/images/first-component-ch.png)

## Passo 3 — Generare la libreria del designer

Ora che la classe e il `.ch` sono pronti, chiedi all'estensione di costruire la libreria a partire
dal `.ch`:

1. Apri la Palette dei Comandi (`Ctrl+Shift+P`).
2. Scrivi **Harbour: Generate designer library from .ch** e premi `Enter`.

   ![Palette dei Comandi con il comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)

3. Nel selettore di file, scegli `source/components/includes/ex.ch`.
4. Scrivi il **nome della libreria** che appare nella tavolozza: `EX components`.
5. Salva il JSON come `source/components/ex-components.harbour-designer.json`.
6. Clicca **Add to harbour.designer.libraries** nella notifica che appare. L'estensione lo scrive
   nelle impostazioni della cartella:

   ```json
   {
     "harbour.designer.libraries": [
       "source/components/ex-components.harbour-designer.json"
     ]
   }
   ```

Apri il file creato. Vedi qualcosa come:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": []
}
```

I componenti **non** vengono scritti nel JSON. `generateFrom` dice al designer di leggere il `.ch`
ogni volta; `components` tiene solo le modifiche che fai a mano (etichette, dimensioni...). Questo
significa che un comando o clausola nuovo nel `.ch` appare nella tavolozza senza toccare il JSON.

## Passo 4 — Disegnare con il tuo componente

Crea una schermata per provare. Nell'Explorer, clic destro sulla cartella che vuoi e scegli
**Harbour: New screen (.rc)**, o apri un `.rc` esistente e l'editor custom si apre.

![Tavolozza con il gruppo EX components e il componente EXGET evidenziato](/images/first-component-palette.png)

Nella tavolozza a destra vedi il gruppo **EX components** con `EXGET`. Due modi di posizionarlo:

- **Doppio clic** sul componente nella tavolozza, e cade nella posizione corrente del cursore;
- **Trascina** sul canvas.

![Canvas con un EXGET posizionato e il suo pannello Proprietà](/images/first-component-drop.png)

Clicca sul controllo che hai appena posizionato e guarda il pannello Proprietà:

- **ID** — un numero scelto dal designer; puoi cambiarlo.
- **Variable** — `oGetNome` (prefisso + testo del controllo). Svuotala per lasciare la variabile
  fuori dal `.prg`.
- **LABEL** — un campo di testo. Scrivi `Nome:` e il designer disegna l'etichetta sopra al
  controllo.
- **REQUIRED** — una casella. Accendila e il disegno mostra ` *` dopo l'etichetta.
- **VALID** — apre un piccolo editor di espressione.
- **ID** e **OF** portano un asterisco rosso (`*`), perché sono obbligatorie dal comando. Se ne
  svuoti una, il designer segnala un problema nella schermata e nel pannello Problemi.

Salva il `.rc` con `Ctrl+S`. Il designer chiede se vuoi creare un `.prg` collegato al dialogo —
rispondi **Sì**.

## Passo 5 — Leggere ciò che è stato scritto

### Il `.rc`

Apri il `.rc` come testo (clic destro sulla scheda → **Reopen Editor With… → Text Editor**). Il
designer ha aggiunto un commento dopo il controllo:

```c
DIALOG TELA_CADASTRO 10, 10, 200, 120
STYLE WS_CAPTION | WS_SYSMENU
CAPTION "La mia prima schermata"
FONT 8, "MS Sans Serif"
{
    LTEXT          "Nome: *", -1, 10, 10, 60,  8
    CONTROL        "",        101, "Edit",
                   WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP,
                   10, 20, 100, 12
    // component: EXGET {"VAR":"oGetNome","LABEL":"Nome:","REQUIRED":true}
}
```

La riga `// component: EXGET {...}` è come il designer sa che quel controllo è un `EXGET` la
prossima volta che il `.rc` viene aperto. Il compilatore di risorse (`brc32`, `rc`) ignora il
commento.

### Il `.prg`

Apri `tela_cadastro.prg`. Il designer scrive una regione tra due marker; tutto dentro è
rigenerato da lui, tutto fuori resta come l'hai scritto:

```xbase
#include "fivewin.ch"
#include "ex.ch"

FUNCTION tela_cadastro()

   // designer:begin TELA_CADASTRO
   LOCAL oDlg
   LOCAL oGetNome
   LOCAL cNome := Space( 60 )

   DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

   REDEFINE EXGET oGetNome LABEL "Nome:" REQUIRED ID 101 OF oDlg

   ACTIVATE DIALOG oDlg CENTERED
   // designer:end

RETURN NIL
```

Nota:

- Il `REDEFINE` del controllo rispecchia il `#xcommand` del `.ch`, solo con le clausole che sono
  state riempite.
- `cNome := Space( 60 )` è stato scritto da `valuePrefix: "c"` + `valueInit: "Space( 60 )"` del
  componente generato. Entrambi vengono dal prefisso del marker della clausola.
- `#include "ex.ch"` è stato aggiunto dal campo `includes` della libreria (se l'hai messo nel
  JSON).
- La regione `// designer:begin ... // designer:end` è l'unica parte che il designer riscrive.
  Ogni altra funzione del `.prg` resta intatta: è tua.

## Andata e ritorno: edita il codice, guarda la schermata seguirti

Tutto quello che cambi nelle clausole tra `// designer:begin` e `// designer:end` viene letto di
ritorno quando apri il designer. Prova:

1. In `tela_cadastro.prg`, cambia la riga del `REDEFINE` in:

   ```xbase
   REDEFINE EXGET oGetNome LABEL "Nome completo:" ID 101 OF oDlg
   ```

   (hai tolto `REQUIRED`, cambiato l'etichetta.)

2. Salva, poi apri il designer sullo stesso `.rc`.

Il controllo ora mostra "Nome completo:" senza la marca di obbligatorio. I due lati restano in
passo: il designer scrive quello che disegni, e legge di ritorno quello che scrivi.

## Aggiungere un componente non visuale: un dataset nel vassoio

I controlli visuali sono solo metà della storia. Dataset, ricerche e font sono componenti **non
visuali**: non hanno finestra. Il designer li tiene in un vassoio sotto al canvas.

Aggiungi un comando di dataset allo stesso `ex.ch`:

```xbase
#xcommand DEFINE EXDATASET <oDs> ;
                 TABLE <cTable> ;
                 [KEY <cKey>] ;
                 [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TExDataSet():New( <cTable>, <cKey>, <.lAuto.> )
```

E la classe corrispondente in `source/components/classes/texdataset.prg`:

```xbase
CLASS TExDataSet
   DATA cTable AS CHARACTER
   DATA cKey   AS CHARACTER
   DATA lAuto  AS LOGICAL

   METHOD New( cTable, cKey, lAuto )

ENDCLASS

METHOD New( cTable, cKey, lAuto ) CLASS TExDataSet
   ::cTable := cTable
   ::cKey   := cKey
   ::lAuto  := lAuto
RETURN Self
```

Salva il `.ch`. Apri di nuovo il designer: la tavolozza ora ha **EXDATASET**. Doppio clic; cade
nel vassoio sotto con il nome `oDsCadastro`. La proprietà `TABLE` è obbligatoria (marcata `*`)
perché è fuori dai `[ ]`.

Nel `.prg` generato, il dataset è scritto **prima** del dialogo:

```xbase
// designer:begin TELA_CADASTRO
LOCAL oDlg, oGetNome
LOCAL oDsCadastro
LOCAL cNome := Space( 60 )

DEFINE EXDATASET oDsCadastro TABLE "clients"

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

REDEFINE EXGET oGetNome LABEL "Nome completo:" ID 101 OF oDlg

ACTIVATE DIALOG oDlg CENTERED
// designer:end
```

## Nascondere o rinominare una clausola nella libreria

Vuoi che la clausola **VAR** venga generata automaticamente e non mostrata all'utente. Apri
`source/components/ex-components.harbour-designer.json` e aggiungi un override di componente — la
libreria tiene solo le modifiche:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": [
    {
      "name": "EXGET",
      "label": "Campo con etichetta (EXGET)",
      "width": 120,
      "height": 14,
      "properties": [
        { "name": "LABEL", "description": "Testo mostrato sopra al campo" },
        { "name": "VALID", "hidden": true }
      ]
    }
  ]
}
```

Salva il JSON. Il designer aperto si aggiorna da solo: il componente nella tavolozza ora è "Campo
con etichetta (EXGET)", il campo è 120×14 di default, e la riga VALID è nascosta nel pannello
Proprietà.

La base generata continua a essere letta dal `.ch`; i tuoi override sono abbinati per `name` e
applicati sopra. Cancella un componente dal `.ch` e sparisce dalla tavolozza; gli override che
avevi tenuto per esso vengono ignorati.

## Dove andare dopo

- Il riferimento completo dei campi di libreria, tipi di clausola e placeholder:
  [I tuoi componenti (librerie)](./libraries).
- Disegnare, selezionare, allineare, misurare: [Disegnare la schermata](./drawing).
- Come una schermata viene suddivisa in schede, componenti non visuali ed etichette:
  [Proprietà, schede e componenti](./properties).
- Come il designer tiene `.rc` e `.prg` in passo: [Il codice della schermata](./code).

## Problemi comuni

**Il componente non appare nella tavolozza.**
- Controlla `harbour.designer.libraries` nelle impostazioni della cartella; il percorso è relativo
  alla cartella di lavoro.
- Assicurati che il `.ch` elencato in `generateFrom` sia raggiungibile dalla cartella di lavoro.
- Guarda il pannello Output → *Harbour designer* per eventuali errori di JSON o parse.

**Il componente appare con "library not loaded".**
- Il designer non ha trovato la classe Windows. Legge la classe Harbour (`TExGet`), sale ai
  genitori (`TGet`, ...) e cerca un `className` come `Edit`, `Static`, `Button`. Il codice della
  classe deve stare nella cartella di lavoro o in una cartella elencata in `classPaths`:

  ```json
  { "classPaths": ["source/components/classes"] }
  ```

**Una clausola manca dal pannello proprietà.**
- Le clausole obbligatorie scritte fuori dai `[ ]` appaiono con `*`. Le opzionali appaiono senza
  l'asterisco. Aggiungi la clausola come `[CLAUSE <value>]` nel `.ch`.

**L'etichetta della clausola è sbagliata.**
- Aggiungi un override in `components[name=...]/properties` del JSON con i campi che vuoi
  (`label`, `description`, `values`, `kind`...). Vedi
  [Regolare la libreria generata](./libraries#regolare-la-libreria-generata).
