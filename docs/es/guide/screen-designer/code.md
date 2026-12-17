# El código de la pantalla

Cómo el diseñador escribe el `.prg` que abre la pantalla, mantiene pantalla y código al día y avisa de
problemas antes de que el programa se ejecute.

## El .prg de la pantalla

**Generate / update the .prg** escribe la función que abre el diálogo: las variables, el
`DEFINE DIALOG ... RESOURCE "NOMBRE"`, la creación de los componentes sin ventana y los `REDEFINE` de los
controles en orden de tabulación.

[![El botón Generate / update the .prg en la barra de herramientas del editor, ampliado](/images/designer-generate-prg.png)](/images/designer-generate-prg.png)

[![El .prg generado: entre // designer:begin y // designer:end, las variables, el DEFINE del dataset y del diálogo, y un REDEFINE por control](/images/designer-prg-code.png)](/images/designer-prg-code.png)

- **Qué `.prg`**: el ligado al diálogo (guardado en el `.rc` como `// designer-prg: tela_cadastro.prg`). Sin
  enlace, el diseñador busca el `.prg` que tiene `RESOURCE "NOMBRE"` (y pregunta si hay más de uno), o
  pregunta dónde crear uno nuevo.
- **Más de un `.prg` para la misma pantalla**: cada uno es una línea `// designer-prg:` en el `.rc`. La
  barra muestra una lista junto a **Open the .prg**: el seleccionado es el que abre <kbd>F7</kbd> y genera
  <kbd>Shift</kbd>+<kbd>F7</kbd>. El último elemento, **New .prg file...**, crea otro.
- **Qué se reemplaza**: solo el código entre `// designer:begin NOMBRE` y `// designer:end`. Todo lo demás
  se mantiene: el código después de las marcas (`ACTIVATE DIALOG ... ON INIT ...`), otras funciones, comentarios.
- **Un `.prg` sin las marcas de la pantalla** (escrito a mano, o un archivo que ya existe): no se escribe
  nada antes de que elijas:

  | Elección | Qué pasa |
  | :------- | :------- |
  | **Add a new function at the end of the file** | El código del archivo se mantiene. Al final viene la función que abre la pantalla (con las marcas), más los `#include` que faltan. |
  | **Insert at the cursor** | El archivo se abre y las marcas con el código van donde está el cursor. |
  | **Replace the whole file** | Tras una confirmación, se borra todo el código del archivo y se genera la pantalla de nuevo (<kbd>Ctrl</kbd>+<kbd>Z</kbd> lo deshace mientras no se guarde). |
  | **New file...** | Crea otro `.prg` para la pantalla. |

  <kbd>Esc</kbd> no cambia nada. A partir de ahí el archivo tiene las marcas y solo se actualiza.
- **Al guardar el `.rc`** (<kbd>Ctrl</kbd>+<kbd>S</kbd> en el diseñador), pregunta si actualiza los `.prg`
  de la pantalla: **Update**, **Always** o **Never update**. Solo ocurre para un diálogo ya ligado a un
  `.prg` con las marcas, así que una pantalla nueva nunca se escribe por sorpresa. La elección es la
  configuración `harbour.designer.updatePrgOnSave` (`ask`, `always`, `never`).

```harbour
FUNCTION Clientes()

    // designer:begin TELA_CADASTRO
    LOCAL oDlg
    LOCAL oDsCadastro
    LOCAL lActivo := .F.

    DEFINE EXDATASET oDsCadastro ;
        TABLE 'clientes' ;
        KEY 'codigo'

    DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"

    REDEFINE EXGET DATASET oDsCadastro FIELD 'nombre' ID 101 OF oDlg
    REDEFINE EXCHECKBOX VAR lActivo ID 102 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED

RETURN NIL
```

## Del código de vuelta a la pantalla

Las cláusulas también se pueden cambiar en el código: escribe `MAX_LENGTH 40` en un `REDEFINE` de la
región, o cambia la `TABLE` del `DEFINE` de un dataset, y guarda el `.prg`. El diseñador pregunta si
actualiza la pantalla (configuración `harbour.designer.updateRcOnSave`) y pone las cláusulas en los
controles del `.rc`.

- Cada línea de la región se liga a su control por la página y el ID (`OF oDlg`, `OF oFld:Aba( 2 )` +
  `ID 101`), a un componente sin ventana por su variable, y al diálogo por su `DEFINE`.
- El diseñador recuerda la región de la última sincronización: una cláusula cambiada solo en el código va a
  la pantalla; cambiada solo en la pantalla, el código la recibe en la próxima actualización; **cambiada en
  los dos**, pregunta cuál mantener (*Keep the code* / *Keep the screen*).
- Un `REDEFINE` de un ID que la pantalla no tiene solo recibe un aviso. El código fuera de la región nunca se lee.

Para usar solo algunas líneas en otro `.prg`: selecciona los controles y haz clic en **Copy REDEFINE** o
**Insert REDEFINE**.

## Problemas encontrados mientras dibujas

Algunos errores compilan pero rompen la pantalla solo cuando el programa la abre. El diseñador los busca en
cada cambio:

| Problema | Por qué rompe |
| :------- | :------------ |
| Dos controles con los mismos valores de un grupo de `uniqueClauses` (ej.: dos campos con `DATASET oDs FIELD 'nombre'`) | Los dos quedan ligados a la misma columna: pierden su valor. Solo se revisa cuando la biblioteca declara la regla |
| Dos controles con el mismo ID en un diálogo o página | `REDEFINE ... ID` solo encuentra el primero |
| Una carpeta cuya página no está en el `.rc` | FiveWin no tiene página que mostrar y se detiene al abrir la pantalla |
| Una cláusula exigida por otras (`requiredWhen`) vacía | El programa no tiene forma de encontrar el registro |

Aparecen **en el dibujo** (borde rojo; pasa el ratón o selecciona para leer el problema), **en el panel
Problemas** (como errores en la línea del control en el `.rc`), **en el `.prg`** (dos `REDEFINE` con los
mismos valores de un grupo `uniqueClauses`) y **antes de generar el `.prg`** (el diseñador los lista y
pregunta si genera de todas formas).

## Lo que el diseñador guarda en el .rc

Solo se reescribe el diálogo que se está editando: `#include`, otros recursos y comentarios se quedan como
están. Lo que el formato del `.rc` no puede guardar va en comentarios, que el compilador de recursos ignora:

| Comentario | Guarda |
| :--------- | :----- |
| `// component: EXGET {...}` (después de un control) | El componente del control y los valores de sus cláusulas |
| `// nonvisual: EXDATASET oDsCadastro {...}` | Un componente sin ventana de la bandeja |
| `// designer-dialog: EXDIALOG {...}` | El componente que abre la pantalla y sus cláusulas |
| `// designer-prg: tela_cadastro.prg` | Un `.prg` ligado al diálogo (una línea por cada uno) |

## Problemas y soluciones

| Problema | Qué revisar |
| :------- | :---------- |
| Mis componentes no están en la paleta | La ruta en `harbour.designer.libraries` (relativa a la carpeta del workspace). El mensaje *Screen designer library not loaded* dice qué falla en el archivo. |
| Una cláusula nueva del `.ch` no aparece en el panel | Guarda el `.ch`. Si la cláusula está dentro de `[ ... ]` con más de un marcador, no se lee: añádela a mano en `properties`. |
| `E0003 Duplicate variable declaration` en un `.prg` generado | Lo generó una versión antigua; genéralo otra vez. |
| Un campo pierde su valor; el Backspace da "argument error: LEFT" | Dos campos están ligados a la misma columna del dataset. |
| FiveWin se detiene con "array access" en `AEvalWhen` al abrir la pantalla | Una carpeta no tiene páginas en el `.rc`. El panel Problemas muestra cuál. |
| El `.prg` generado no compila | Una cláusula obligatoria (`*`) sigue vacía; una cláusula de texto tiene comillas dentro; se escribió una variable en una cláusula de texto sin `=`. |
| "Cannot create Dialog Box" al abrir la pantalla | El `.rc` usa una clase de ventana aún no registrada: una clase `FROM TFolderEx` registra su propio nombre, no `TFolderEx`. Haz que registre también el nombre que usa el `.rc`. |
| El programa deja de responder al pulsar un botón de una pantalla con pestañas | Las páginas tienen `DS_CONTROL` en su `STYLE`: quítalo (`STYLE DS_SETFONT \| WS_CHILD`). |
| Las letras acentuadas se ven mal | Pon `files.encoding` del workspace en la codificación de tus fuentes (`windows1252`). |
