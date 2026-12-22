# Disegnare la schermata

Come aggiungere, spostare, allineare e misurare i controlli, numerarli e definire l'ordine del tasto
<kbd>Tab</kbd>. Per compilare cosa fa ogni controllo, vedi [Proprietà, schede e componenti](./properties).

## ID dei nuovi controlli

Ogni controllo di un `.rc` ha un ID (`101`, `501`...), usato dal `REDEFINE ... ID` del codice. Quando un
controllo viene aggiunto, incollato, duplicato o spostato in una finestra dove il suo ID è già usato, il
designer gli dà il prossimo ID del suo **gruppo**:

| Gruppo (predefinito) | Primo ID | Componenti | Classi di finestra |
| :------------------- | :------- | :--------- | :----------------- |
| `01 Input fields` | `101` | GET, MULTIGET, CHECKBOX, RADIO, COMBOBOX, LISTBOX, DTPICKER, RICHEDIT | `Edit`, `ComboBox`, `ListBox`, `SysDateTimePick32`, `RichEdit20A` |
| `02 Lists and grids` | segue `01` | XBROWSE, TREEVIEW | `TxBrowse`, `SysTreeView32`, `SysListView32` |
| `03 Static and containers` | `1001` | GROUP, FOLDEREX, IMAGE, BITMAP, METER | `TFolderex`, `TFolder`, `TImage`, `TBitmap`, `msctls_progress32` |
| `04 Buttons` | `501` | BUTTON, BTNBMP | `Button`, `TBtnBmp` |
| `05 Labels` | `4001` | SAY | `Static` |

Guardando l'ID sai che tipo di controllo è, e gli ID di una schermata non si mescolano. Il prossimo ID è
**uno in più del maggior ID del gruppo**: con i campi da `101` a `129` il prossimo campo è `130`, anche in
un'altra scheda. Un ID già usato da un controllo qualsiasi viene saltato. Gli ID esistenti non cambiano mai.

### Tutta la schermata o ogni finestra

`harbour.designer.idNumbering`:

- `screen` (predefinito): il dialogo e le pagine delle sue schede contano insieme. Un campo aggiunto nella
  seconda scheda continua dopo i campi della prima, e un ID non si ripete mai nella schermata.
- `window`: ogni finestra conta da sola (il dialogo e ogni pagina di scheda). La seconda scheda riparte da
  `101`. FiveWin accetta lo stesso ID in due pagine, perché ogni pagina è un dialogo a sé.

### Cambiare i gruppi

I gruppi sono un elenco di oggetti, quindi si modificano in settings.json:

1. Apri l'editor delle impostazioni, cerca `idGroups` e fai clic su **Edit in settings.json**. VS Code ci
   scrive l'elenco attuale; modificalo.
2. Salva. Il prossimo controllo aggiunto segue già i nuovi gruppi.

| Campo | Significato |
| :---- | :---------- |
| `name` | Nome del gruppo. Usato da `follows` e dall'`idGroup` di una libreria. Obbligatorio |
| `start` | Primo ID dei controlli del gruppo. Senza `start` (e senza `follows`): `101` |
| `follows` | Nome di un altro gruppo: questo continua la sua sequenza (le griglie dopo i campi: `101`, `102`, griglia `103`, campo `104`...). `start` viene allora ignorato |
| `components` | Nomi dei componenti del gruppo (`GET`, `BUTTON`), come appaiono nel suggerimento della tavolozza |
| `classes` | Classi di finestra del gruppo (`Edit`, `Button`), come nella proprietà **Class**. Usate per un componente che nessun gruppo elenca per nome |

Un controllo trova il suo gruppo in quest'ordine: l'`idGroup` del suo componente nella libreria; il gruppo
che elenca il componente in `components`; il gruppo che elenca la sua classe di finestra in `classes`;
altrimenti il **primo** gruppo dell'elenco.

Esempio: etichette senza un intervallo proprio, e i pulsanti di una libreria aziendale da `901`:

```jsonc
"harbour.designer.idGroups": [
  { "name": "Fields", "start": 101, "classes": ["Edit", "ComboBox", "ListBox", "Static"] },
  { "name": "Grids", "follows": "Fields", "components": ["XBROWSE", "MYGRID"] },
  { "name": "Frames", "start": 1001, "components": ["GROUP", "FOLDEREX"] },
  { "name": "Buttons", "start": 901, "components": ["MYBUTTON"], "classes": ["Button"] }
]
```

Per tornare ai gruppi predefiniti, togli `harbour.designer.idGroups` da settings.json (o usa **Reset
Setting** nell'ingranaggio dell'impostazione).

### Il gruppo in una libreria di componenti

Una libreria (`*.harbour-designer.json`) può indicare il gruppo di un componente con `idGroup`, e il progetto
non deve elencarlo nelle impostazioni:

```json
{ "name": "MYGRID", "className": "TxBrowse", "idGroup": "02 Lists and grids", "redefine": "..." }
```

`idGroup` deve essere il `name` di un gruppo delle impostazioni; un nome che nessun gruppo ha viene ignorato.

## Mouse e tastiera

| Per | Fai |
| :-- | :-- |
| Aggiungere un componente | Trascinalo dalla tavolozza, o fai doppio clic su di esso nella tavolozza |
| Selezionarne più di uno | <kbd>Shift</kbd>+clic, o trascina un rettangolo sul dialogo vuoto; <kbd>Ctrl</kbd>+<kbd>A</kbd> li seleziona tutti |
| Spostare | Trascina, o le frecce (un'unità; con <kbd>Shift</kbd>, un passo della griglia) |
| Ridimensionare | Trascina una maniglia, o <kbd>Ctrl</kbd>+frecce (destra/sinistra cambiano la larghezza, giù/su l'altezza) |
| Spostare liberamente, senza griglia e guide | Tieni premuto <kbd>Alt</kbd> mentre trascini |
| Andare al successivo / precedente | <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (nell'ordine di tabulazione) |
| Tagliare, copiare, incollare, duplicare | <kbd>Ctrl</kbd>+<kbd>X</kbd>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>. Incolla va nel dialogo o nella pagina della scheda che si sta modificando |
| Eliminare | <kbd>Canc</kbd> |
| Togliere la selezione, uscire da una pagina di scheda | <kbd>Esc</kbd> |
| Allineare o dare la stessa dimensione | Seleziona i controlli e usa i pulsanti della barra (seguono il primo selezionato) |
| Definire l'ordine di tabulazione | **Tab order** (<kbd>T</kbd>). Vedi [Ordine di tabulazione](#ordine-di-tabulazione) |

Mentre un controllo viene spostato o ridimensionato, compaiono linee guida rosse quando un bordo o il centro
si allinea con un altro controllo o con il dialogo, e il controllo vi si aggancia.

**Vai a...** trova un controllo in una schermata grande: scrivi parte dell'ID, del componente, del nome o
del testo e scegli. Ogni voce è `108 (GET) - cNome - 2-Indirizzo`: ID, componente, nome e la scheda in cui si
trova.

**Scorciatoie del designer.** Sono tasti che VS Code non usa in questo editor; le lettere funzionano con il
cursore fuori da un campo (<kbd>Esc</kbd> esce da un campo).

| Tasto | Fa |
| :---- | :- |
| <kbd>F7</kbd> | Apre il `.prg` della schermata |
| <kbd>Shift</kbd>+<kbd>F7</kbd> | Genera / aggiorna il `.prg` |
| <kbd>T</kbd> | Attiva / disattiva l'ordine di tabulazione |
| <kbd>C</kbd> | Cerca in Componenti |
| <kbd>P</kbd> | Cerca in Proprietà |
| <kbd>G</kbd> | Attiva / disattiva griglia e guide |
| <kbd>M</kbd> | Modalità successiva delle misure (trascinando, selezione, Alt, disattivate) |
| <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom più / meno / 100% |

## Misure

**Perché.** Una schermata sembra ordinata quando gli spazi sono uguali: la stessa distanza tra tutti i
campi, lo stesso margine su ogni lato. Contare i punti della griglia per farlo è lento, ed è facile
dimenticare l'etichetta di un campo.

[![Mentre un campo viene trascinato, linee arancioni mostrano la distanza dai bordi del dialogo e dagli altri controlli](/images/designer-measurements.png)](/images/designer-measurements.png)

**Cosa.** Linee arancioni con un numero mostrano la distanza del controllo selezionato da ciò che è più
vicino su ogni lato: un altro controllo nella stessa riga o colonna, il bordo interno di un riquadro di
gruppo, o il bordo della finestra. Quando due distanze sono uguali, diventano rosa con `=`: il campo è
centrato, o tre campi hanno lo stesso spazio. L'etichetta che un componente disegna accanto al campo (una
clausola `LABEL`) conta come parte del campo.

**Come.**

1. Trascina un controllo: le misure compaiono mentre si sposta e scompaiono al rilascio.
2. Il pulsante **Misure** della barra (tasto <kbd>M</kbd>) cambia quando compaiono. Ogni clic passa alla
   modalità successiva:

   | Modalità | Quando compaiono |
   | :------- | :--------------- |
   | **Trascinando** (predefinita) | Mentre sposti o ridimensioni |
   | **Selezione** | Anche mentre un controllo è selezionato: utile con le frecce, un passo alla volta |
   | **Alt** | Anche mentre tieni premuto <kbd>Alt</kbd>. Tieni <kbd>Alt</kbd> e punta un altro controllo per vedere solo la distanza tra i due |
   | **Disattivate** | Mai |

3. Il pulsante accanto cambia l'unità: **px** (pixel della finestra con il programma in esecuzione; il
   predefinito) o **DLU** (le unità di dialogo del `.rc`, gli stessi numeri di X, Y, larghezza e altezza
   delle proprietà). Nel `.rc`, un'unità di dialogo è 1,5 pixel in orizzontale e circa 1,6 in verticale
   (carattere di 8 punti): 10 DLU in orizzontale sono 15 px.

La modalità e l'unità valgono per tutte le schermate, nelle impostazioni `harbour.designer.measurements`
(`drag`, `selected`, `alt`, `off`) e `harbour.designer.measurementUnit` (`pixels`, `dialog`).

## Ordine di tabulazione

L'ordine in cui <kbd>Tab</kbd> e <kbd>Invio</kbd> passano tra i campi è l'ordine dei controlli del dialogo
(o della pagina della scheda) nel `.rc`; il `.prg` scrive i `REDEFINE` nello stesso ordine. Per cambiarlo,
fai clic su **Tab order** (<kbd>T</kbd>): ogni controllo mostra il suo numero e il pannello **Tab order**
prende il posto di **Componenti**. Poi:

- trascina una riga del pannello in un altro punto;
- oppure usa le frecce **↑** / **↓** di una riga;
- oppure fai clic sui controlli della schermata nell'ordine che vuoi (il primo cliccato diventa l'1).

<kbd>Esc</kbd> o <kbd>T</kbd> termina. In una schermata con schede, apri prima la scheda: ogni pagina ha il
suo ordine.

[![Nella modalità ordine di tabulazione ogni controllo mostra il suo numero e il pannello Tab order li elenca in quell'ordine](/images/designer-tab-order.png)](/images/designer-tab-order.png)
