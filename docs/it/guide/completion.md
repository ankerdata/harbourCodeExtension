# Completamento dei membri di classe

## Perché

Quando scrivi `oBrw:` l'editor mostra un elenco di ciò che puoi scrivere dopo. Senza questa funzione,
l'elenco ha **tutti** i metodi e i dati di **tutte** le classi del progetto: centinaia di nomi, quasi
tutti di altre classi. È facile scegliere un nome che l'oggetto non ha, e lo scopri solo quando il
programma si ferma con *"Message not found"*.

## Cosa fa

Dopo `oOggetto:` l'elenco ha solo i membri della classe di quell'oggetto **e delle sue classi padre**.
Quando la classe non viene trovata, l'elenco è quello di prima (tutti i membri), quindi non si perde niente.

Dentro un comando (`REDEFINE GET ... |`), <kbd>Ctrl</kbd>+<kbd>Spazio</kbd> elenca prima le **clausole** di
quel comando, lette dalla sua regola `#xcommand`.

## Provalo

```harbour
LOCAL oFont := TFont():New( "Tahoma", 0, -11 )
oFont:
```

Dopo il `:` l'elenco si apre (o premi <kbd>Ctrl</kbd>+<kbd>Spazio</kbd>) solo con i membri di `TFont`. Le
classi scritte nel tuo progetto funzionano senza configurare niente.

[![Dopo oInvoice: l'elenco contiene solo i metodi e i dati della classe TInvoice](/images/completion-members.png)](/images/completion-members.png)

## Classi di una libreria (FiveWin, per esempio)

I sorgenti di una libreria di solito sono fuori dalla cartella del progetto. Indica all'estensione dove sono:

1. <kbd>Ctrl</kbd>+<kbd>,</kbd> → **Workspace** → cerca `harbour.libraryPaths` → **Edit in settings.json**.
2. Aggiungi la cartella con i `.prg` della libreria:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   Un percorso relativo parte dalla cartella del workspace (`"..\\fwh\\source"`).
3. Aspetta qualche secondo: la cartella viene letta una volta, in background.

Ora `oDlg:` dopo `DEFINE DIALOG oDlg` mostra i membri di `TDialog` e di `TWindow`, la sua classe padre.

## Come si trova la classe di un oggetto

| Hai scritto | La classe è |
| :---------- | :---------- |
| `oBrw := TXBrowse():New( oDlg )` o `oBrw := TXBrowse()` | `TXBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` (utile quando l'oggetto arriva da un parametro) |
| `::` o `Self` dentro un `METHOD`; `::Super` | La classe di quel metodo; la sua classe padre |
| `DEFINE DIALOG oDlg ...` | La classe che il comando crea, letta dalla sua regola `#xcommand` |
| `oDs := CreaDataSet()` | La classe dell'oggetto che la funzione restituisce con `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | La classe che restituisce ogni metodo (`RETURN Self`, un `CONSTRUCTOR`...) |
| `oBrw:oFont:` | La classe della `DATA oFont` (`AS CLASS TFont`, o l'oggetto creato in essa) |

## Clausole dei comandi

Con il cursore dentro un comando, premi <kbd>Ctrl</kbd>+<kbd>Spazio</kbd>:

1. Le clausole del comando compaiono per prime nell'elenco.
2. Scegline una: viene scritta con un posto per ogni valore (`MAX_LENGTH nMaxLength`), già selezionato.
   Scrivi il valore e premi <kbd>Tab</kbd> per passare al successivo. Una clausola con un elenco fisso di
   parole offre l'elenco (`LAYOUT TOP|LEFT`).
3. Le clausole già scritte nel comando non vengono offerte di nuovo, e il comando può continuare sulle
   righe successive con `;`.

Vengono dai `.ch` che il tuo `.prg` include, quindi funzionano anche con i tuoi comandi. Una nuova clausola
in un `.ch` compare appena il `.ch` viene salvato.

[![Dentro il comando DEFINE INVOICE, Ctrl+Spazio elenca per prime le sue clausole: CURRENCY, CUSTOMER, DATE, PAID](/images/completion-clauses.png)](/images/completion-clauses.png)

## Quando l'elenco mostra ancora tutti i membri

1. L'oggetto è creato nello stesso file? Se arriva da un parametro, dichiaralo:
   `LOCAL oBrw AS CLASS TXBrowse`.
2. La classe è in una libreria? Aggiungi la sua cartella a `harbour.libraryPaths`.
3. L'oggetto è creato da un comando? Il `.ch` di quel comando deve essere nell'`#include` del file.
