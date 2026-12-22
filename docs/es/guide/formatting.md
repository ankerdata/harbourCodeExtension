# Formateando el código

## Por qué

El código que leen muchas personas es más fácil de seguir cuando todos lo escriben igual: la misma
indentación, las palabras clave en las mismas mayúsculas, los mismos espacios. El formateador lo hace por
ti, siguiendo las reglas de tu equipo, sin herramientas externas.

## Formatea el código

| Para | Haz |
| :--- | :-- |
| Formatear todo el archivo | **Dar formato al documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> |
| Formatear solo las líneas seleccionadas | **Dar formato a la selección**: <kbd>Ctrl</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd> |
| Formatear al guardar | Activa `editor.formatOnSave` para los archivos Harbour |
| Formatear al guardar solo las líneas que cambiaste | Pon también `editor.formatOnSaveMode` en `modifications` |

::: tip Archivos antiguos
Formatear un archivo antiguo entero al guardar convierte un cambio de una línea en un diff enorme que
nadie puede revisar. Con `modifications`, solo se formatean las líneas que cambiaste; VS Code las encuentra
con Git, así que el archivo tiene que estar en un repositorio Git.
:::

## Configúralo paso a paso

1. Abre un `.prg` y pulsa <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>. Si VS Code pregunta qué
   formateador usar, elige esta extensión.
2. Elige las reglas: ejecuta **Harbour: setup code style** (paleta de comandos) y activa las que usa tu
   equipo, o escríbelas en `.vscode/settings.json`. Solo la indentación viene activada.
3. Activa **Format On Save** y pon **Format On Save Mode** en `modifications`.
4. Cambia una línea de un archivo antiguo y guarda: solo esa línea debe cambiar.

[![Paleta de comandos con el comando Harbour: setup code style](/images/formatting-setup-code-style.png)](/images/formatting-setup-code-style.png)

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

## Las reglas

| Configuración | Qué hace |
| :------------ | :------- |
| `harbour.formatter.indent.*` | Indentación del cuerpo de funciones, `IF`, `FOR`, `DO CASE`, `TRY`... Las líneas que continúan una sentencia (terminadas en `;`) mantienen su alineación. |
| `harbour.formatter.case.commands` | `upperCase` o `lowerCase` para palabras clave (`IF`, `LOCAL`, `RETURN`), `.T.`, `.AND.`, `NIL` y las palabras de los comandos de tus includes (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...). |
| `harbour.formatter.case.directives` | `upperCase` o `lowerCase` para `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `Foo(a)` pasa a `Foo( a )`, en llamadas y declaraciones. `Foo()` y `(a + b)` no cambian. |
| `harbour.formatter.spaces.assignment` | `x:=1` pasa a `x := 1` (también `+=`, `-=`...). |
| `harbour.formatter.spaces.comma` | `Foo(a,b)` pasa a `Foo(a, b)`. |
| `harbour.formatter.blankLine.beforeReturn` | Una línea en blanco antes del `RETURN` que termina una función. |
| `harbour.formatter.replace.*` | Cambia `.not.` y `!`, y los marcadores de comentario `*`, `//`, `&&`. |

Las cadenas, los comentarios y los bloques `TEXT ... ENDTEXT` nunca cambian. Las palabras de los comandos
vienen de las reglas `#command` / `#xcommand` de los includes del archivo; una variable o función con el
mismo nombre que una palabra de comando (`data := 1`, `oObj:end()`) mantiene sus mayúsculas.

**Antes**

```harbour
function soma(nA,nB)
local nTotal:=nA+nB
if nTotal > 10 .and. lLimite
nTotal:=10
endif
return nTotal
```

**Después**

```harbour
FUNCTION soma( nA, nB )
    LOCAL nTotal := nA+nB
    IF nTotal > 10 .AND. lLimite
        nTotal := 10
    ENDIF

RETURN nTotal
```

## Cuando el formato no se aplica

| Problema | Qué revisar |
| :------- | :---------- |
| Nada cambia al guardar | `editor.formatOnSave` está activado para `[harbour]`, y esta extensión es el formateador predeterminado (`editor.defaultFormatter`). |
| Todo el archivo cambia al guardar | `editor.formatOnSaveMode` está en `file`; usa `modifications` (necesita Git). |
| Una palabra de comando no cambia de mayúsculas | No se encuentra el `.ch` con su `#xcommand`: revisa el `#include` del archivo y `harbour.extraIncludePaths`. |
