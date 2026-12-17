# Debug

## Perché

Quando il programma fa qualcosa di inatteso, leggere il codice non sempre basta. Il debugger lo esegue
**passo passo**: si ferma sulle righe che scegli (punti di interruzione) e mostra i valori delle
variabili in quel momento.

## Come funziona

Il tuo programma parla con VS Code tramite un piccolo modulo Harbour, il **codice del debugger**
(`dbg_lib.prg`), compilato dentro il programma. Quando il programma parte, si collega a VS Code su una
porta (6110 di default) e da quel momento VS Code può fermarlo, eseguirlo riga per riga e leggerne le
variabili.

## Configuralo, passo passo

1. Esegui **Harbour: Get debugger code** (riquadro comandi, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
   Si apre un nuovo file con il codice del debugger; salvalo nel tuo progetto (per esempio
   `dbg_lib.prg`).
2. Compilalo con il tuo programma o, meglio, crea una libreria con esso e collegala.
3. Compila il programma **con le informazioni di debug**: l'opzione `-b` del compilatore Harbour.
4. In VS Code apri **Esegui e debug** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>), fai clic su
   **create a launch.json file** e scegli **Harbour**. Metti in `program` il tuo eseguibile:

   ```json
   {
     "type": "harbour-dbg",
     "request": "launch",
     "name": "Esegui il mio programma",
     "program": "${workspaceFolder}/mioprogramma.exe",
     "workingDir": "${workspaceFolder}/",
     "sourcePaths": ["${workspaceFolder}"]
   }
   ```

5. Fai clic nel margine di una riga per mettere un punto di interruzione (un pallino rosso), poi premi <kbd>F5</kbd>.

::: warning Aggiorna il codice del debugger
Prendi di nuovo il codice del debugger (passo 1) a ogni aggiornamento dell'estensione: il programma e
VS Code devono parlare la stessa versione.
:::

[![Riquadro comandi con il comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Vista Run and Debug con il link create a launch.json file evidenziato e un punto di interruzione (pallino rosso) nel margine di una riga](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Con il programma fermo

| Tasto | Fa |
| :---- | :- |
| <kbd>F5</kbd> | Continua |
| <kbd>F10</kbd> | Riga successiva (esegui istruzione/routine) |
| <kbd>F11</kbd> | Entra nella funzione della riga |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Esci dalla funzione corrente |

La vista **Variabili** mostra locali, private, pubbliche e statiche; **Espressione di controllo**
valuta espressioni; **Stack di chiamate** mostra le funzioni che hanno portato alla riga corrente. Un
punto di interruzione può avere una condizione (clic destro → *Modifica punto di interruzione*).

## Opzioni di launch.json

| Opzione | Cos'è |
| :------ | :---- |
| `program` | Percorso completo dell'eseguibile |
| `workingDir` | Cartella in cui gira il programma |
| `arguments` | Argomenti passati al programma |
| `sourcePaths` | Cartelle in cui cercare i sorgenti, per mostrare la riga in cui il programma si è fermato |
| `stopOnEntry` | `true` si ferma sulla prima riga |
| `terminalType` | `none`, `integrated` o `external`: dove un programma console mostra il suo output |
| `port` | Porta del debugger; deve essere la stessa di `DBG_PORT` nel codice del debugger |
| `env` | Variabili d'ambiente per il programma |
| `trace` | `true` scrive un log della sessione nella cartella temporanea, per segnalare un problema |

Per fare il debug di un programma già in esecuzione, usa una configurazione con `"request": "attach"`
e il `program` o il `process` a cui collegarsi.
