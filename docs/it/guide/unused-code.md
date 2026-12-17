# Codice non usato mentre scrivi

## Perché

Una variabile dichiarata e mai usata, o una `STATIC FUNCTION` che nessuno chiama, è rumore: allunga il
codice e nasconde errori (un nome scritto male lascia inutilizzata la variabile giusta). Il compilatore ne
avvisa alcuni, ma solo quando il file viene salvato e controllato. Questi controlli li mostrano **mentre
scrivi**, senza compilare.

## Variabili non usate

Le variabili `LOCAL` e `STATIC` e i parametri non usati appaiono sbiaditi, con un messaggio al passaggio
del mouse:

| Messaggio | Quando |
| :-------- | :----- |
| *Local variable 'x' is declared but never used.* | `x` compare solo nella dichiarazione |
| *Local variable 'x' is assigned but its value is never read.* | `x` riceve solo valori (`x := ...`) |
| *Parameter 'x' is declared but never used.* | La routine non nomina mai `x` |

[![Un LOCAL mai usato appare sbiadito; il mouse sopra mostra il messaggio](/images/unused-variable.png)](/images/unused-variable.png)

Cosa **non** viene segnalato, per evitare falsi allarmi:

- Variabili `PRIVATE`, `PUBLIC` e `MEMVAR`: un'altra routine, o una macro, può usarle.
- Un parametro che riceve solo valori: può essere un parametro di uscita passato per riferimento (`Foo( @x )`).
- `x += 1`, `x++`, `FOR x := ...` e `DEFAULT x := ...` contano come lettura di `x`.
- Parametri di un metodo dichiarato dentro `CLASS ... ENDCLASS`: viene controllata l'implementazione.

## Routine statiche non usate

Una `STATIC FUNCTION` o `STATIC PROCEDURE` si può chiamare solo dal proprio file, quindi l'estensione sa
quando non viene mai chiamata. Il suo nome appare sbiadito, con *Static function 'x' is never called.* Il
compilatore non avvisa di questo.

Qualsiasi menzione del nome fuori da stringhe e commenti conta come uso: una chiamata (`Foo()`), `@Foo()`,
un codeblock (`{|| Foo() }`) o un comando (`SET KEY K_F2 TO Foo`). Una chiamata di metodo (`oObj:Foo()`)
no, e nemmeno una chiamata dall'interno della routine stessa.

```harbour
FUNCTION Main()
   // ? Valida()
RETURN NIL

STATIC FUNCTION Valida()        // sbiadita: mai chiamata (la chiamata è in un commento)
RETURN .T.

STATIC PROCEDURE Ricalcola( n ) // sbiadita: chiama solo se stessa
   IF n > 0
      Ricalcola( n - 1 )
   ENDIF
RETURN
```

[![Una STATIC FUNCTION mai chiamata appare sbiadita, con il messaggio Static function is never called](/images/unused-static-function.png)](/images/unused-static-function.png)

## Configuralo

I due controlli sono attivi di default, come suggerimenti.

1. Apri le impostazioni (<kbd>Ctrl</kbd>+<kbd>,</kbd>), **Utente** o **Workspace**.
2. Cerca `harbour.diagnostics`.
3. In **Unused Variables** e **Unused Functions** scegli:
   - `hint`: il nome è sbiadito e un suggerimento compare al passaggio del mouse (non nel pannello Problemi);
   - `warning`: compare anche nel pannello Problemi, utile per rivedere un file intero;
   - `off`: non segnalato.

```json
{
  "harbour.diagnostics.unusedVariables": "warning",
  "harbour.diagnostics.unusedFunctions": "warning"
}
```

I controlli leggono il sorgente così com'è scritto, quindi non vedono usi che esistono solo dopo il
preprocessore. Con la [validazione](./validation) attiva, il compilatore ricontrolla al salvataggio; un
avviso del compilatore su una variabile già segnata qui non si ripete.

## Domande

| Domanda | Risposta |
| :------ | :------- |
| Una routine è sbiadita ma è usata | Verifica che la chiamata non sia in un commento o in una stringa. Una chiamata costruita a runtime (`&( "Foo()" )`) non viene vista, ma Harbour non può chiamare così una routine `STATIC`. |
| Niente è sbiadito | Il file deve essere nella cartella aperta ed essere un `.prg`; verifica che le impostazioni non siano `off`. |
