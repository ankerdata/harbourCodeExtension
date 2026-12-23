<script setup>
import { withBase } from 'vitepress'
</script>

# Debug

## Perché

Quando il programma fa qualcosa di inatteso, leggere il codice non sempre basta. Il debugger lo
esegue **passo per passo**: si ferma sulle righe che scegli (punti di interruzione) e mostra i valori
delle variabili in quel momento. Non serve riempire il codice di `?` e `MsgInfo()`.

## Come funziona

Il tuo programma parla con VS Code tramite un piccolo modulo Harbour, il **codice del debugger**
(`dbg_lib.prg`), compilato insieme al programma. All'avvio il programma si collega a VS Code su una
porta (6110 di default), e da quel momento VS Code può fermarlo, eseguirlo riga per riga e leggerne le
variabili. Per questo le cose da fare sono sempre tre: **aggiungere il codice del debugger**,
**compilare con le informazioni di debug** e **avviare il programma da VS Code**.

## Configuralo, passo per passo

Controlla di avere:

- VS Code con questa estensione;
- un compilatore: **Harbour** (con `hbmk2`), oppure **xHarbour** con **Borland C++** (`bcc32`) su Windows;
- la cartella del progetto aperta in VS Code (*File* → *Apri cartella*).

### 1. Ottieni il codice del debugger

Esegui **Harbour: Get debugger code** (Riquadro comandi, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
Si apre un nuovo file con il codice del debugger; salvalo nella cartella del progetto come
`dbg_lib.prg`.

::: warning Aggiorna il codice del debugger
Ottieni di nuovo il codice del debugger a ogni aggiornamento dell'estensione: il programma e VS Code
devono parlare la stessa versione.
:::

### 2. Compila con le informazioni di debug

Usa il blocco del tuo compilatore. In entrambi i casi il risultato è `program.exe` nella cartella del
progetto.

#### Harbour

`-b` aggiunge le informazioni di debug. Nel terminale, nella cartella del progetto:

```sh
hbmk2 *.prg -b -oprogram
```

Usi un tuo file di progetto `.hbp`? Aggiungi `dbg_lib.prg` e `-b`.

#### xHarbour + Borland C++

Salva questo file nella cartella del progetto come `build_xharbour.bat`. Cambia `HB_PATH` e
`BCC_PATH` se i compilatori sono in altre cartelle, poi eseguilo. Compila tutti i `.prg` della
cartella, il codice del debugger senza `-b` e gli altri con `-b`.

<a :href="withBase('/debug/build_xharbour.bat')" download="build_xharbour.bat">Scarica build_xharbour.bat</a>

<<< @/public/debug/build_xharbour.bat{bat}

Il progetto ha già uno script di compilazione? Fai tre modifiche in una **copia**: compila i tuoi
`.prg` con `-b`, compila `dbg_lib.prg` senza `-b` e collega `debug.lib`.

### 3. Indica a VS Code il programma da eseguire

Crea la cartella `.vscode` nel progetto e, al suo interno, il file `launch.json`:

<a :href="withBase('/debug/launch.json')" download="launch.json">Scarica launch.json</a>

<<< @/public/debug/launch.json{json}

Cambia `program` se l'eseguibile ha un altro nome o un'altra cartella.

### 4. Facoltativo: compila da VS Code

Salva uno di questi come `.vscode/tasks.json`. Poi <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd> compila,
senza uscire dall'editor.

#### Harbour

<a :href="withBase('/debug/tasks-harbour.json')" download="tasks.json">Scarica tasks.json</a>

<<< @/public/debug/tasks-harbour.json{json}

#### xHarbour + Borland C++

<a :href="withBase('/debug/tasks-xharbour.json')" download="tasks.json">Scarica tasks.json</a>

<<< @/public/debug/tasks-xharbour.json{json}

### 5. Esegui il debug

Fai clic sul margine di una riga per aggiungere un punto di interruzione (un pallino rosso) e premi
<kbd>F5</kbd>.

[![Riquadro comandi con il comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Vista Run and Debug con il link create a launch.json file evidenziato e un punto di interruzione (pallino rosso) nel margine di una riga](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Esercitati con un esempio pronto

Impara i tasti prima di usarli in un progetto grande. L'esempio non richiede un database.

1. Crea una cartella vuota e aprila in VS Code.
2. Salvaci [l'esempio](#practice-prg) come `practice.prg` e ottieni il codice del debugger (passo 1).
3. Compila (passo 2) e crea il `launch.json` (passo 3).
4. Fai clic sul margine della riga `nTotal := AddPrice( nTotal, aPrices[ i ] )` e premi <kbd>F5</kbd>.
5. La riga diventa gialla: il programma ti aspetta, e quella riga **non** è ancora stata eseguita.
   Guarda in **Variabili**: `nTotal` vale `0`.
6. Premi <kbd>F11</kbd> per entrare in `AddPrice`, <kbd>F10</kbd> due volte per eseguirne le righe e
   <kbd>Shift</kbd>+<kbd>F11</kbd> per tornare.
7. Premi <kbd>F5</kbd>: il programma prosegue fino al giro successivo del `FOR`.

### L'esempio {#practice-prg}

<a :href="withBase('/debug/practice.prg')" download="practice.prg">Scarica practice.prg</a>

<<< @/public/debug/practice.prg{harbour}

## Con il programma fermo

[![VS Code fermo su una riga, con i valori nella vista Variabili e lo Stack di chiamate](/images/debugger-stopped.png)](/images/debugger-stopped.png)

| Tasto | Fa |
| :-- | :--- |
| <kbd>F5</kbd> | Continua |
| <kbd>F10</kbd> | Riga successiva (passa oltre) |
| <kbd>F11</kbd> | Entra nella funzione della riga |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Esce dalla funzione corrente |
| <kbd>Shift</kbd>+<kbd>F5</kbd> | Ferma il debug |

La vista **Variabili** mostra locali, private, pubbliche e statiche; **Espressioni di controllo**
valuta espressioni; **Stack di chiamate** mostra le funzioni che hanno portato alla riga corrente. Un
punto di interruzione può avere una condizione (tasto destro → *Modifica punto di interruzione*), come
`i = 3`, per fermarsi solo quando è vera.

## Opzioni di launch.json

| Opzione | Che cos'è |
| :-- | :--- |
| `program` | Percorso completo dell'eseguibile |
| `workingDir` | Cartella in cui viene eseguito il programma |
| `arguments` | Argomenti passati al programma |
| `sourcePaths` | Cartelle in cui cercare i sorgenti, per mostrare la riga in cui il programma si è fermato |
| `stopOnEntry` | `true` si ferma alla prima riga |
| `terminalType` | `none`, `integrated` o `external`: dove un programma da console mostra l'output |
| `port` | Porta del debugger; deve essere la stessa di `DBG_PORT` nel codice del debugger |
| `env` | Variabili d'ambiente per il programma |
| `trace` | `true` scrive un log della sessione nella cartella temporanea, per segnalare un problema |

Per eseguire il debug di un programma già in esecuzione, usa una configurazione con
`"request": "attach"` e il `program` o il `process` a cui collegarsi.

## Quando non funziona

| Che cosa vedi | Che cosa fare |
| :-- | :--- |
| Il programma gira e non si ferma mai | È stato compilato con `-b` e con `dbg_lib.prg`? Il `program` di `launch.json` è il file appena compilato? |
| Il punto di interruzione diventa grigio | La riga non esegue codice (commento, riga vuota, dichiarazione senza valore), oppure il programma è più vecchio del sorgente: ricompila. |
| VS Code non mostra la riga | Aggiungi la cartella del `.prg` a `sourcePaths`. |
| `syntax error at 'STATIC'` in `dbg_lib.prg` | Il file viene da una versione precedente: aggiorna l'estensione e ottieni di nuovo il codice del debugger. |
| `Unresolved external` con `HB_DBG` | Collega `debug.lib` (xHarbour). |
| La porta è in uso | Chiudi le altre sessioni di debug, oppure scegli un'altra `port` e compila `dbg_lib.prg` con lo stesso `DBG_PORT`. |

## Limiti con xHarbour

Punti di interruzione (anche con condizione), riga per riga, variabili, espressioni di controllo e
stack di chiamate funzionano. Due cose esistono solo con Harbour: fermarsi da solo **quando avviene un
errore di esecuzione** ed eseguire il debug di più **thread**. Per indagare un errore con xHarbour,
metti un punto di interruzione prima della riga che fallisce.

Provato con xHarbour 1.2.3 e Borland C++ 7.3 su Windows.
