# Código sin usar mientras escribes

## Por qué

Una variable declarada y nunca usada, o una `STATIC FUNCTION` que nadie llama, es ruido: alarga el código
y esconde errores (un nombre mal escrito deja sin uso la variable correcta). El compilador avisa de algunos
casos, pero solo cuando el archivo se guarda y se revisa. Estas revisiones los muestran **mientras
escribes**, sin compilar.

## Variables sin usar

Las variables `LOCAL` y `STATIC` y los parámetros que no se usan aparecen atenuados, con un mensaje al
pasar el ratón:

| Mensaje | Cuándo |
| :------ | :----- |
| *Local variable 'x' is declared but never used.* | `x` solo aparece en su declaración |
| *Local variable 'x' is assigned but its value is never read.* | `x` solo recibe valores (`x := ...`) |
| *Parameter 'x' is declared but never used.* | La rutina nunca menciona `x` |

[![Un LOCAL nunca usado aparece atenuado; el ratón encima muestra el mensaje](/images/unused-variable.png)](/images/unused-variable.png)

Lo que **no** se avisa, para evitar falsas alarmas:

- Variables `PRIVATE`, `PUBLIC` y `MEMVAR`: otra rutina, o una macro, puede usarlas.
- Un parámetro que solo recibe valores: puede ser un parámetro de salida pasado por referencia (`Foo( @x )`).
- `x += 1`, `x++`, `FOR x := ...` y `DEFAULT x := ...` cuentan como lectura de `x`.
- Parámetros de un método declarado dentro de `CLASS ... ENDCLASS`: se revisa la implementación.

## Rutinas estáticas sin usar

Una `STATIC FUNCTION` o `STATIC PROCEDURE` solo se puede llamar desde su propio archivo, así que la
extensión sabe cuándo nunca se llama. Su nombre aparece atenuado, con *Static function 'x' is never
called.* El compilador no avisa de esto.

Cualquier mención del nombre fuera de cadenas y comentarios cuenta como uso: una llamada (`Foo()`),
`@Foo()`, un bloque de código (`{|| Foo() }`) o un comando (`SET KEY K_F2 TO Foo`). Una llamada a método
(`oObj:Foo()`) no cuenta, ni una llamada desde dentro de la propia rutina.

```harbour
FUNCTION Main()
   // ? Valida()
RETURN NIL

STATIC FUNCTION Valida()        // atenuada: nunca se llama (la llamada está en un comentario)
RETURN .T.

STATIC PROCEDURE Recalcula( n ) // atenuada: solo se llama a sí misma
   IF n > 0
      Recalcula( n - 1 )
   ENDIF
RETURN
```

[![Una STATIC FUNCTION nunca llamada aparece atenuada, con el mensaje Static function is never called](/images/unused-static-function.png)](/images/unused-static-function.png)

## Configúralo

Las dos revisiones vienen activadas, como sugerencias.

1. Abre la configuración (<kbd>Ctrl</kbd>+<kbd>,</kbd>), **Usuario** o **Workspace**.
2. Busca `harbour.diagnostics`.
3. En **Unused Variables** y **Unused Functions** elige:
   - `hint`: el nombre se atenúa y aparece una sugerencia al pasar el ratón (no en el panel Problemas);
   - `warning`: también aparece en el panel Problemas, útil para revisar un archivo entero;
   - `off`: no se avisa.

```json
{
  "harbour.diagnostics.unusedVariables": "warning",
  "harbour.diagnostics.unusedFunctions": "warning"
}
```

Las revisiones leen el fuente tal como está escrito, así que no ven usos que solo existen después del
preprocesador. Con la [validación](./validation) activada, el compilador revisa otra vez al guardar; un aviso
del compilador sobre una variable ya marcada aquí no se repite.

## Preguntas

| Pregunta | Respuesta |
| :------- | :-------- |
| Una rutina aparece atenuada pero se usa | Comprueba que la llamada no está en un comentario o en una cadena. Una llamada construida en tiempo de ejecución (`&( "Foo()" )`) no se ve, pero Harbour tampoco puede llamar así a una rutina `STATIC`. |
| No se atenúa nada | El archivo tiene que estar en la carpeta abierta y ser un `.prg`; comprueba que la configuración no está en `off`. |
