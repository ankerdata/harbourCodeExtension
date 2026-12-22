# I tuoi componenti (librerie)


La tavolozza ha sempre i controlli di Windows e i soliti comandi di FiveWin (SAY, GET, BUTTON,
CHECKBOX, RADIO, COMBOBOX, LISTBOX, XBROWSE, FOLDEREX, METER). I tuoi comandi
(`REDEFINE MYGET ...`) vengono da una **libreria**: un file JSON chiamato
`*.harbour-designer.json`.

Il modo più semplice è lasciare che l'estensione costruisca la libreria dai tuoi `.ch`:

1. Esegui **Harbour: Generate designer library from .ch** (Palette dei Comandi).
2. Scegli i `.ch` con le tue regole `#xcommand REDEFINE` / `#xcommand DEFINE`.
3. Scrivi il nome della libreria (che appare nella tavolozza) e dove salvare il JSON.
4. Clicca **Add to harbour.designer.libraries**: il file viene aggiunto alle impostazioni della
   cartella di lavoro:

   ```json
   {
     "harbour.designer.libraries": ["source\\components\\ex-components.harbour-designer.json"]
   }
   ```

5. Apri una schermata: i tuoi componenti sono nella tavolozza, in un gruppo con il nome della
   libreria.

La libreria elenca i `.ch` in `generateFrom`, quindi i componenti vengono ricostruiti ogni volta
che il designer la legge: un comando o una clausola nuova nel `.ch` appare nella tavolozza da
sola (i designer aperti si aggiornano quando un `.ch` o la libreria cambiano). Il JSON tiene solo
ciò che modifichi a mano (etichette, dimensioni, descrizioni...). Rieseguire il comando sullo
stesso file mantiene le tue modifiche.

[![Palette dei Comandi con il comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)](/images/designer-library-command.png)

## Cosa si legge dal .ch

| Nel `.ch` | Nel designer |
| :-------- | :----------- |
| `#xcommand REDEFINE MYGET ...` | Un componente della tavolozza e il suo `REDEFINE` |
| `#xcommand DEFINE MYDATASET <oDs> ...` | Un componente non visuale (vassoio), creato prima del dialogo |
| `#xcommand DEFINE MYDIALOG ...` la cui classe deriva da `TDialog` | Un componente che apre la schermata |
| La classe che la regola crea (`MyGet():ReDefine()`) e i suoi padri | La classe Windows del controllo (`FROM TGet` → `Edit`) |
| Le clausole opzionali `[ ... ]` | Le clausole del pannello proprietà |
| Clausole fuori da `[ ]` | Clausole obbligatorie (`*`) |
| Il prefisso del marker: `<cTable>`, `<cCol,...>`, `<nTop>`, `<lFlag>`, `<oDs>`, `<bAction>` / `<uValue>` | Testo, testi, numero, `.T.`/`.F.`, oggetto, codice |
| `<layout: TOP, LEFT>` | Una lista di parole |
| `<lFlat: FLAT>` | Una casella di spunta |
| `#define` denominato in base alla clausola (`TYPE` → `BTN_TYPE_SAVE`) | Valori suggeriti |
| `// designer-image: ..\assets\dataset.png` subito sopra la regola | L'immagine del componente (percorso relativo al `.ch`) |

La classe Windows viene trovata tra le classi della cartella di lavoro, o delle cartelle elencate
in `classPaths`.

## Regolare la libreria generata

`components` tiene solo le modifiche, abbinate per `name`; un campo scritto lì sostituisce quello
generato:

```json
{
  "name": "EX components",
  "generateFrom": ["source\\components\\includes\\*.ch"],
  "classPaths": ["source\\components\\classes"],
  "includes": ["ex.ch"],
  "exclude": ["EXOLDBUTTON"],
  "components": [
    {
      "name": "EXBUTTON",
      "label": "Button (EXBUTTON)",
      "width": 70,
      "height": 20,
      "properties": [
        { "name": "TYPE" },
        { "name": "DATASET", "description": "Dataset salvato dal pulsante" },
        { "name": "COLOR", "hidden": true },
        { "name": "FILTER", "excludeValues": ["EXBROWSE_FILTER_LENGTH"] }
      ]
    }
  ]
}
```

Le clausole elencate in una modifica vengono prima, in quell'ordine (le altre seguono come
generate); `hidden` nasconde una clausola, `values` sostituisce i suoi suggerimenti ed
`excludeValues` ne rimuove alcuni. Mentre scrivi, VS Code verifica il JSON e spiega ogni campo.

## Scrivere una libreria a mano

Una libreria senza `generateFrom` elenca ogni componente:

```json
{
  "name": "My components",
  "components": [
    {
      "name": "MYGET",
      "label": "Field (MYGET)",
      "className": "Edit",
      "style": "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL",
      "width": 100,
      "height": 12,
      "icon": "symbol-field",
      "redefine": "REDEFINE MYGET {var} VAR {value} ID {id} OF {dialog}",
      "varPrefix": "oGet",
      "valuePrefix": "c",
      "valueInit": "Space( 20 )",
      "properties": [
        { "name": "PICTURE", "kind": "text" },
        { "name": "VALID", "kind": "expression" },
        { "name": "READONLY", "kind": "flag" }
      ]
    }
  ]
}
```

## Riferimento: il file della libreria

| Campo | Significato |
| :---- | :---------- |
| `name` | Nome della libreria, anche il gruppo della tavolozza |
| `generateFrom` | File `.ch` (`*` ammesso nel nome del file) le cui regole diventano componenti |
| `classPaths` | Cartelle con le classi dei componenti (default: l'intera cartella di lavoro) |
| `exclude` | Componenti generati da lasciare fuori |
| `includes` | Righe `#include` del `.prg` di una schermata (`["ex.ch"]`); default `fivewin.ch` |
| `attachedLabel` (in un componente) | L'etichetta che il componente crea accanto al suo controllo, disegnata dal designer ([Etichette disegnate con il controllo](./properties#etichette-disegnate-con-il-controllo)): `text` (obbligatorio), `position`, `spacing`, `align`, `width`, `hidden` e `required` nominano le clausole; `positions` e `aligns` mappano i loro valori a `top`/`left`/`right`/`bottom` e `left`/`center`/`right`; `requiredMark` (default ` *`), `defaultPosition` (default `top`) e `defaultSpacing` (default `{ "vertical": 2, "horizontal": 6 }`, pixel) |
| `uniqueClauses` | Gruppi di clausole i cui valori non possono ripetersi in due controlli della stessa schermata (il dialogo e le pagine delle sue cartelle): `[["DATASET", "FIELD"]]`. Controllato nel disegno, nei Problemi del `.rc` e del `.prg`, e prima di generare il `.prg` ([Problemi trovati mentre disegni](./code#problemi-trovati-mentre-disegni)) |
| `clauseSuggestions` | Valori suggeriti per una clausola in tutti i componenti, per nome: `{ "DATASET": { "nonVisual": true } }` suggerisce i componenti non visuali del vassoio; `{ "FIELD": { "from": "DATASET", "values": ["KEY", "FIELDS"] } }` suggerisce i valori di `KEY` e `FIELDS` del componente scelto in `DATASET` |
| `components` | I componenti (o, con `generateFrom`, le modifiche) |

| Campo di un componente | Significato |
| :--------------------- | :---------- |
| `name` | Nome univoco, conservato nel `.rc` (`// component: NAME`) |
| `label`, `group`, `icon`, `image` | Testo, gruppo e immagine nella tavolozza (`icon` è una [codicon](https://microsoft.github.io/vscode-codicons/)) |
| `idGroup` | Gruppo di ID del componente: un `name` di `harbour.designer.idGroups`. Un controllo nuovo continua gli ID di quel gruppo ([ID dei nuovi controlli](./drawing#id-dei-nuovi-controlli)) |
| `className`, `style`, `exStyle` | Classe e stile Windows scritti nel `.rc` |
| `width`, `height`, `text` | Dimensione (unità di dialogo) e testo di un controllo appena rilasciato |
| `redefine` | Riga del `.prg`; segnaposti sotto |
| `varPrefix` | Prefisso della variabile del controllo (`oGet` → `oGetNome`) |
| `valuePrefix`, `valueInit` | Prefisso e valore iniziale della variabile di valore (`{value}`): `l`, `.F.` → `LOCAL lAtivo := .F.` |
| `defaults` | Valori delle clausole di un controllo appena rilasciato (`{ "VAR": "{value}" }`) |
| `properties` | Le clausole (tabella seguente) |
| `parts` | Controlli di un componente composto da più di uno (`[{ "name": "Inicial" }, { "name": "Final" }]`) |
| `nonVisual`, `define` | Componente non visuale e il suo comando |
| `createIn`, `functionName` | Dove viene scritto il comando: `inline` (default, nella funzione della schermata, prima del dialogo) o `function` (una `STATIC FUNCTION` nominata da `functionName`, default `Create{name}`) |
| `dialog`, `default`, `activate` | Componente che apre la schermata; quello predefinito; la sua riga `ACTIVATE` |
| `pageExpression`, `pagesByName` | Cartelle: come una pagina viene scritta nel codice (`{var}:Aba( {n} )`); pagine trovate dal nome del dialogo |
| `skeleton` | `false` lascia il componente fuori dal codice (etichette, ad esempio) |
| `includes`, `setup` | Righe `#include` che il componente richiede oltre a quelle della sua libreria (`["dtpicker.ch"]`, aggiunte anche a un `.prg` creato in precedenza), e righe scritte una volta prima che il dialogo venga creato (`["LoadLibrary( \"riched20.dll\" )"]`) |
| `varOptional`, `varNotNeededWith` | Il comando accetta il controllo senza la sua variabile (generato da `[<oX>]` da solo nel `.ch`): svuotare **Variable** la lascia fuori. Con `varNotNeededWith` (`["DATASET"]`) riempito, rimane fuori a meno che non si digiti un nome |
| `entryPoint` | Un componente non visuale che apre la schermata ([Una ricerca che apre la schermata](./properties#una-ricerca-che-apre-la-schermata-entry-point)): `when` (valori di clausole che lo attivano, come in `requiredWhen`), `parameters` della funzione della schermata (`nAcao, hDados`; il primo NIL apre il componente), `activate` (`ACTIVATE TELALISTAGEM {var}`), `fill` (clausole vuote del componente: `{ "FORM": "{function}( nAcao, hDados )" }`) e `dialog` (clausole vuote del dialogo: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }`). `{function}` è la funzione della schermata; `{CLAUSE}` una clausola del componente (un valore che richiede una vuota viene lasciato fuori) |

| Segnaposto | Diventa |
| :--------- | :------ |
| `{var}` | La variabile del controllo: `varPrefix` + testo o id (`oGetNome`) |
| `{value}` | La variabile di valore: `valuePrefix` + testo o id (`cNome`), dichiarata con `valueInit` |
| `{id}`, `{text}` | L'id e il testo del controllo |
| `{dialog}` | La variabile del dialogo (o la pagina di una cartella) |
| `{clauses}` | Le clausole riempite (senza di esso, vanno prima di ` ID {id}`) |
| `{id1}`, `{id2}`, `{value1}`, `{value2}` | Id e valori delle parti |

| Campo di una clausola | Significato |
| :-------------------- | :---------- |
| `name` | La clausola come scritta nel comando: `TYPE`, `ON CHANGE` |
| `kind` | Come viene riempita e scritta: `value`, `text`, `textList`, `textArray`, `expression`, `logical`, `flag`, `choice`, `list`, `raw` (solo il valore, senza il nome della clausola) |
| `valueType` | Cosa il pannello dice che accetta: `text`, `number`, `date`, `logical`, `object`, `array`, `block`, `any` |
| `values` | Valori suggeriti (qualsiasi testo è comunque accettato) |
| `required`, `emptyValue` | Obbligatoria dal comando (`*`); il valore scritto mentre è vuota |
| `notNeededWith` | Richiesta dal comando a meno che tutte queste clausole non abbiano un valore; lasciata vuota, riceve `emptyValue`. Per un controllo legato a un dataset: `VAR` con `"kind": "raw"`, `"emptyValue": "{value}"` e `"notNeededWith": ["DATASET", "FIELD"]` dichiara una variabile solo quando il controllo non è legato (e mantiene quella digitata in `VAR`), così il valore viene letto dal dataset per il nome della colonna |
| `requiredWhen` | Obbligatoria mentre altre clausole hanno questi valori (`*` nel pannello e un problema nella schermata mentre è vuota): `{ "ACTIONS": "fAcaoDaTelaListagem" }`; per una clausola di lista, l'elemento è nell'elenco |
| `requiredWithout` | Obbligatoria mentre tutte queste clausole sono vuote (`*` e un problema nella schermata): `TABLE` di una ricerca con `["DATASET"]` |
| `ordered` | Una clausola `list` modificata come elenco ordinato: aggiungi da `values` (**Add...**) o digita, sposta su/giù, rimuovi. Scritta come gli elementi separati da virgola, in ordine |
| `description` | Guida mostrata sopra il nome della clausola |
| `hidden`, `excludeValues` | In una libreria generata: nasconde la clausola; rimuove suggerimenti |
