# Formattare il codice

## Perché

Il codice letto da molte persone è più facile da seguire quando tutti lo scrivono allo stesso modo: la
stessa indentazione, le parole chiave con le stesse maiuscole, gli stessi spazi. Il formattatore lo fa per
te, seguendo le regole del tuo team, senza strumenti esterni.

## Formatta il codice

| Per | Fai |
| :-- | :-- |
| Formattare tutto il file | **Formatta documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> |
| Formattare solo le righe selezionate | **Formatta selezione**: <kbd>Ctrl</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd> |
| Formattare al salvataggio | Attiva `editor.formatOnSave` per i file Harbour |
| Formattare al salvataggio solo le righe cambiate | Imposta anche `editor.formatOnSaveMode` su `modifications` |

::: tip File vecchi
Formattare un intero file vecchio al salvataggio trasforma la modifica di una riga in un diff enorme che
nessuno può rivedere. Con `modifications`, vengono formattate solo le righe che hai cambiato; VS Code le
trova tramite Git, quindi il file deve essere in un repository Git.
:::

## Configuralo passo passo

1. Apri un `.prg` e premi <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>. Se VS Code chiede quale
   formattatore usare, scegli questa estensione.
2. Scegli le regole: esegui **Harbour: setup code style** (riquadro comandi) e attiva quelle che usa il tuo
   team, o scrivile in `.vscode/settings.json`. Solo l'indentazione è attiva di default.
3. Attiva **Format On Save** e imposta **Format On Save Mode** su `modifications`.
4. Cambia una riga di un file vecchio e salva: deve cambiare solo quella riga.

[![Riquadro comandi con il comando Harbour: setup code style](/images/formatting-setup-code-style.png)](/images/formatting-setup-code-style.png)

```json
{
  "[harbour]": {
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "modifications"
  },
  "harbour.formatter.case.commands": "upperCase",
  "harbour.formatter.spaces.parentheses": true,
  "harbour.formatter.spaces.assignment": true,
  "harbour.formatter.spaces.comma": true,
  "harbour.formatter.blankLine.beforeReturn": true
}
```

## Le regole

| Impostazione | Cosa fa |
| :----------- | :------ |
| `harbour.formatter.indent.*` | Indentazione del corpo delle funzioni, `IF`, `FOR`, `DO CASE`, `TRY`... Le righe che continuano un'istruzione (che finiscono con `;`) mantengono l'allineamento. |
| `harbour.formatter.case.commands` | `upperCase` o `lowerCase` per le parole chiave (`IF`, `LOCAL`, `RETURN`), `.T.`, `.AND.`, `NIL` e le parole dei comandi dei tuoi include (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...). |
| `harbour.formatter.case.directives` | `upperCase` o `lowerCase` per `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `Foo(a)` diventa `Foo( a )`, in chiamate e dichiarazioni. `Foo()` e `(a + b)` non cambiano. |
| `harbour.formatter.spaces.assignment` | `x:=1` diventa `x := 1` (anche `+=`, `-=`...). |
| `harbour.formatter.spaces.comma` | `Foo(a,b)` diventa `Foo(a, b)`. |
| `harbour.formatter.blankLine.beforeReturn` | Una riga vuota prima del `RETURN` che chiude una funzione. |
| `harbour.formatter.replace.*` | Scambia `.not.` e `!`, e i marcatori di commento `*`, `//`, `&&`. |

Stringhe, commenti e blocchi `TEXT ... ENDTEXT` non cambiano mai. Le parole dei comandi vengono dalle regole
`#command` / `#xcommand` degli include del file; una variabile o una funzione con lo stesso nome di una
parola di comando (`data := 1`, `oObj:end()`) mantiene le sue maiuscole.

**Prima**

```harbour
function soma(nA,nB)
local nTotal:=nA+nB
if nTotal > 10 .and. lLimite
nTotal:=10
endif
return nTotal
```

**Dopo**

```harbour
FUNCTION soma( nA, nB )
    LOCAL nTotal := nA+nB
    IF nTotal > 10 .AND. lLimite
        nTotal := 10
    ENDIF

RETURN nTotal
```

## Quando la formattazione non avviene

| Problema | Cosa controllare |
| :------- | :--------------- |
| Niente cambia al salvataggio | `editor.formatOnSave` è attivo per `[harbour]`, e questa estensione è il formattatore predefinito (`editor.defaultFormatter`). |
| Tutto il file cambia al salvataggio | `editor.formatOnSaveMode` è `file`; usa `modifications` (serve Git). |
| Una parola di comando non cambia maiuscole | Il `.ch` con il suo `#xcommand` non viene trovato: controlla l'`#include` del file e `harbour.extraIncludePaths`. |
