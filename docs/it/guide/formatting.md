# Formattare il codice

## Perché

Il codice letto da molte persone è più facile da seguire quando tutti lo indentano allo stesso modo.
Il formattatore lo fa per te, seguendo le regole del tuo team.

## Formattare un file

- **Formatta documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> (o clic destro → *Formatta documento*).
- Per formattare ogni volta che salvi, attiva l'impostazione di VS Code `editor.formatOnSave` per i
  file Harbour.

## Scegli lo stile

Esegui **Harbour: setup code style** (riquadro comandi, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>):
una pagina mostra le opzioni accanto a un esempio che cambia mentre scegli. Le scelte vengono salvate
nelle impostazioni qui sotto.

| Impostazione | Predefinito | Cosa fa |
| :----------- | :---------- | :------ |
| `harbour.formatter.indent.funcBody` | `true` | Indenta il corpo di funzioni e procedure |
| `harbour.formatter.indent.variables` | `true` | Indenta `LOCAL`, `PRIVATE`... dentro la funzione |
| `harbour.formatter.indent.logical` | `true` | Indenta dentro `IF` |
| `harbour.formatter.indent.cycle` | `true` | Indenta dentro `FOR` e `WHILE` |
| `harbour.formatter.indent.switch` | `true` | Indenta dentro `SWITCH` e `DO CASE` |
| `harbour.formatter.indent.case` | `true` | Indenta il corpo di ogni `CASE` |
| `harbour.formatter.replace.not` | `use !` | `.NOT.` scritto come `!` (`use !`), al contrario (`use .not.`), o lasciato com'è (`ignore`) |
| `harbour.formatter.replace.asterisk` | `use //` | Una riga di commento che inizia con `*` diventa `//`, `*` o `&&`, o resta com'è |
| `harbour.formatter.replace.amp` | `use //` | Un commento con `&&` diventa `//`, o resta com'è |
