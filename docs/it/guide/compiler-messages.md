# Spiegazione dei messaggi del compilatore

## Perché

Un messaggio come `W0001 Ambiguous reference: 'cTitle'` dice *cosa* ha trovato il compilatore, ma non
*perché* è importante né *come* correggerlo. Un principiante deve cercare su internet; uno sviluppatore
esperto corregge ancora lo stesso avviso a mano cento volte.

## Cosa fa

Per i messaggi più comuni c'è una pagina che spiega cosa significa il messaggio, perché succede e come
correggerlo, con un esempio. E la lampadina offre la correzione.

- **Nell'hover**: passa il mouse sulla sottolineatura. Sotto il messaggio del compilatore c'è la
  spiegazione, con i nomi del tuo codice nell'esempio.
- **Il codice è un link** (`W0001`) alla pagina, nell'hover, nel pannello Problemi e in *View Problem*
  (<kbd>Alt</kbd>+<kbd>F8</kbd>).
- **Lingua**: inglese o portoghese del Brasile, secondo VS Code o l'impostazione
  `harbour.diagnostics.explanationLanguage` (`auto`, `en`, `pt-br`). L'hover ha una riga
  **Language: English | Português** che la cambia al volo.

Ci sono pagine per `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` e `F0029`.

## Correzioni rapide

Metti il cursore sulla sottolineatura e premi <kbd>Ctrl</kbd>+<kbd>.</kbd> (o fai clic sulla lampadina):

| Codice | Correzioni offerte |
| :----- | :----------------- |
| `W0001`, `W0002` *Ambiguous reference* | Dichiarare `MEMVAR nome` in questa routine, o per tutto il file; scrivere `M->nome` |
| `W0003` *Variable declared but not used* | Togliere la variabile dalla sua dichiarazione `LOCAL` / `STATIC` |
| `W0032` *Variable is assigned but not used* | Togliere il valore iniziale (`LOCAL lTrovato := .F.` → `LOCAL lTrovato`) |
| `F0029` *Can't open #include file* | Aprire l'impostazione `harbour.extraIncludePaths` |
| Ogni codice con una pagina | **Explain**: apre la pagina |

::: tip
Leggi la spiegazione prima di applicare una correzione. A volte un avviso indica un errore vero (un nome di
variabile scritto male), e la correzione giusta non è zittirlo.
:::
