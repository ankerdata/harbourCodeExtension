# Muoversi nel codice

In un progetto con centinaia di file, trovare dove è scritta una funzione, o tutti i punti che la
chiamano, cercando il testo è lento e lascia fuori dei casi. Il language server dell'estensione legge i
sorgenti del workspace e risponde direttamente a queste domande.

| Per | Fai |
| :-- | :-- |
| Andare dove una funzione, classe o variabile è dichiarata | <kbd>F12</kbd>, o <kbd>Ctrl</kbd>+clic sul nome |
| Vedere tutti i punti che la usano | <kbd>Shift</kbd>+<kbd>F12</kbd> (Trova tutti i riferimenti) |
| Rinominarla ovunque | <kbd>F2</kbd> sul nome, scrivi il nuovo nome, <kbd>Invio</kbd> |
| Elencare le funzioni e le classi del file | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> (o <kbd>Ctrl</kbd>+<kbd>P</kbd> e `@`) |
| Trovare una funzione o classe di tutto il progetto | <kbd>Ctrl</kbd>+<kbd>T</kbd> (o <kbd>Ctrl</kbd>+<kbd>P</kbd> e `#`) |
| Evidenziare tutti gli usi di un nome nel file | Metti il cursore sul nome: letture e scritture vengono segnate |
| Vedere la dichiarazione e i parametri | Passa il mouse sul nome; dentro le `( )` di una chiamata vengono mostrati i parametri |

[![Shift+F12 su una funzione apre i riferimenti nell'editor, con l'elenco dei file a destra](/images/navigation-references.png)](/images/navigation-references.png)

## Rinominare

Rinominare (<kbd>F2</kbd>) conosce l'ambito di ogni nome:

- un `LOCAL` o un parametro viene rinominato solo dentro la sua funzione;
- uno `STATIC` di un file, solo in quel file;
- una funzione pubblica, una classe, un metodo o una `DATA`, in tutti i file del workspace.

Prima di applicare, VS Code può mostrare un'anteprima di ogni modifica (<kbd>Shift</kbd>+<kbd>Invio</kbd>).

[![F2 sul nome di una funzione apre il riquadro per scrivere il nuovo nome](/images/navigation-rename.png)](/images/navigation-rename.png)

## Quali file vengono letti

Il language server legge i file della cartella aperta e delle sue sottocartelle, e gli include che
trova. `harbour.workspaceDepth` limita quanti livelli di sottocartelle vengono letti nei workspace
grandi. Le cartelle nascoste (`.git`, `.vscode`) e `node_modules` vengono saltate.
