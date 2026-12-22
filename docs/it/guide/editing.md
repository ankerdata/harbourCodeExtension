# Scrivere il codice

## Colori (evidenziazione della sintassi)

I file `.prg`, `.ch` e gli altri sorgenti Harbour si colorano: comandi, stringhe, numeri, commenti e
righe del preprocessore. Funziona appena il file è aperto; non c'è niente da configurare. Se i colori
non compaiono, controlla il linguaggio nell'angolo in basso a destra della finestra: fai clic e scegli
**Harbour**.

[![VS Code con un .prg aperto; il linguaggio del file, Harbour, è evidenziato nell'angolo in basso a destra della finestra e ingrandito](/images/editing-language-mode.png)](/images/editing-language-mode.png)

## Snippet

Uno snippet scrive un blocco intero per te. Scrivi il suo prefisso e sceglilo nell'elenco (o premi
<kbd>Tab</kbd>); poi <kbd>Tab</kbd> salta al prossimo punto da compilare.

| Scrivi | Genera |
| :----- | :----- |
| `if` | `IF ... ENDIF` |
| `for` | `FOR ... NEXT` |
| `for each` | `FOR EACH ... NEXT` |
| `do while` | `DO WHILE ... ENDDO` |
| `do case` | `DO CASE ... ENDCASE` |
| `switch` | `SWITCH ... ENDSWITCH` |
| `try` | `TRY ... CATCH ... END` |

[![Scrivendo "for", l'elenco mostra gli snippet FOR e FOR EACH](/images/editing-snippet.png)](/images/editing-snippet.png)

## Completamento

Mentre scrivi, un elenco suggerisce le funzioni, le variabili, le classi e le parole chiave adatte.
Aprilo tu con <kbd>Ctrl</kbd>+<kbd>Spazio</kbd>. Dentro le parentesi di una chiamata vengono mostrati
i parametri della funzione; passando il mouse su un nome si vede la sua dichiarazione.

## Blocchi corrispondenti

Con `harbour.decorator` attivo (il predefinito), mettere il cursore su un `IF` evidenzia il suo `ELSE`,
il suo `ENDIF` e le altre parole dello stesso blocco, e lo stesso per `FOR`/`NEXT`, `DO WHILE`/`ENDDO`,
`DO CASE`/`ENDCASE` e gli altri. I blocchi si possono anche comprimere con le frecce accanto ai numeri
di riga.

[![Con il cursore su IF, le parole IF, ELSE ed ENDIF dello stesso blocco sono evidenziate](/images/editing-matching-blocks.png)](/images/editing-matching-blocks.png)
