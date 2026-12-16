# Parole da conoscere

Non serve imparare tutto in una volta. Torna qui quando una parola della documentazione è nuova.

## Il linguaggio

| Parola | Cosa significa |
| :----- | :------------- |
| **Harbour / xHarbour** | Un linguaggio di programmazione compatibile con Clipper. Harbour e xHarbour sono due suoi compilatori; l'estensione funziona con entrambi. |
| **File `.prg`** | Un file sorgente: le tue funzioni, procedure e classi. |
| **File `.ch`** | Un file di *include*, portato in un `.prg` con `#include "nome.ch"`. Contiene costanti (`#define`) e comandi. |
| **Preprocessore** | Il passo prima del compilatore che sostituisce costanti e comandi con codice normale. |
| **`#command` / `#xcommand`** | Una regola del preprocessore che crea un comando: `DEFINE DIALOG oDlg ...` diventa la chiamata a una funzione o a una classe. Librerie come FiveWin ne sono piene. |
| **Funzione, procedura** | Un blocco di codice con un nome. `FUNCTION` restituisce un valore; `PROCEDURE` no. `STATIC FUNCTION` è visibile solo nel proprio file. |
| **Classe, oggetto, membro** | Una classe (`TDialog`) descrive un tipo di oggetto; un oggetto (`oDlg`) è uno di essi; i suoi membri sono le `DATA` (valori) e i `METHOD` (azioni), usati con `:` (`oDlg:End()`). |
| **Avviso, errore** | Messaggi del compilatore. Un errore ferma la compilazione; un avviso (come una variabile mai usata) no, ma di solito indica un problema. |

## L'editor

| Parola | Cosa significa |
| :----- | :------------- |
| **Workspace** | La cartella (o le cartelle) aperta in VS Code. L'estensione legge i sorgenti del workspace per trovare funzioni e classi di altri file. |
| **Impostazioni** | Le opzioni di VS Code e delle estensioni (<kbd>Ctrl</kbd>+<kbd>,</kbd>). Quelle **Utente** sono tue, in ogni progetto; quelle **Workspace** appartengono al progetto e sono salvate in `.vscode/settings.json`, condivise con il team. |
| **Riquadro comandi** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>: scrivi parte del nome di un comando ed eseguilo. I comandi di questa estensione iniziano con **Harbour:**. |
| **Pannello Problemi** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>: l'elenco di errori e avvisi dei file aperti. Un clic porta alla riga. |
| **Simbolo** | Tutto ciò che ha un nome nel codice: una funzione, una classe, un metodo, una variabile. |
| **Language server** | La parte dell'estensione che legge il tuo codice e risponde all'editor (dov'è questa funzione, quali sono i suoi parametri). Gira in background. |
| **Task** | Un comando che VS Code esegue per te, come compilare, con <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>. |
| **Debugger** | Uno strumento che esegue il programma passo passo e mostra i valori delle variabili. |
