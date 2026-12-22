# Tu primer componente, de principio a fin

Un tutorial paso a paso: escribir una clase pequeña en Harbour, escribir el comando del `.ch` que
crea un control para ella, generar la biblioteca del diseñador y dibujar una pantalla con el
componente nuevo en el editor. Al final conoces cada pieza que conecta un `#xcommand` con la
paleta.

> Esta página es un tutorial. La referencia completa de los campos de biblioteca y cláusulas está
> en [Tus propios componentes (bibliotecas)](./libraries).

## Qué vas a construir

Un componente de campo llamado `EXGET` que se comporta como un `GET` de FiveWin con dos extras:

- una **etiqueta** (label) encima del campo (escrita una vez, sin `SAY` aparte);
- un indicador **REQUIRED** opcional que marca el campo con un asterisco rojo.

Al final, el diseñador muestra `EXGET` en la paleta; arrastrarlo al lienzo escribe tanto la línea
del `.rc` como el `REDEFINE` correspondiente en el `.prg`.

![Paleta, lienzo y paneles del diseñador con el nuevo componente EXGET](/images/first-component-overview.png)

## Qué necesitas

- VS Code con la extensión instalada. Mira [Primeros pasos](../getting-started).
- Un compilador Harbour o xHarbour en el `PATH`, o `harbour.compilerExecutable` configurado.
- Cabeceras de FiveWin (`fivewin.ch`) en `harbour.extraIncludePaths`. El diseñador escribe un
  `.prg` que incluye `fivewin.ch`; sin ello el `.prg` generado sigue funcionando, pero el
  validador subraya el include.
- Una carpeta de trabajo vacía en VS Code para el tutorial (o crea una nueva):

  ```sh
  mkdir my-ex-components
  code my-ex-components
  ```

## Paso 1 — Escribir la clase Harbour

Crea `source/components/classes/texget.prg`. Una clase pequeña que hereda de `TGet` de FiveWin y
añade una etiqueta con marca de obligatorio opcional.

```xbase
#include "fivewin.ch"

CLASS TExGet FROM TGet

   DATA cLabel     AS CHARACTER INIT ""
   DATA lRequired  AS LOGICAL   INIT .F.
   DATA oLabel     AS OBJECT

   METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired )

ENDCLASS

METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired ) CLASS TExGet

   LOCAL cSuffix := iif( lRequired, " *", "" )

   DEFAULT cLabel    := ""
   DEFAULT lRequired := .F.

   ::Super:ReDefine( nId, bVar,,,,,,,,,, oDlg )

   ::cLabel    := cLabel
   ::lRequired := lRequired

   IF !Empty( cLabel )
      ::oLabel := TSay():ReDefine( nId - 1, { || cLabel + cSuffix }, oDlg )
   ENDIF

RETURN Self
```

Dos cosas importantes:

- `TExGet` es una clase xHarbour normal. El diseñador nunca la llama directamente — solo necesita
  el **nombre de la clase** y las **clases de las que hereda**, para descubrir qué control de
  Windows le corresponde (`TExGet` → `TGet` → `Edit`).
- `ReDefine()` es un método constructor. El diseñador escribe una llamada a él a partir del
  `#xcommand` de abajo, con un argumento por cláusula.

## Paso 2 — Escribir el `#xcommand` en un `.ch`

Crea `source/components/includes/ex.ch` con el comando que se vuelve un ítem de la paleta:

```xbase
#ifndef _EX_CH
#define _EX_CH

// designer-image: ..\assets\exget.png
#xcommand REDEFINE EXGET [<oGet>] ;
                   [LABEL <cLabel>] ;
                   [<lReq: REQUIRED>] ;
                   [VALID <uValid>] ;
                   ID <nId> OF <oDlg> ;
    => [<oGet> :=] TExGet():ReDefine( <nId>, <oDlg>,, <cLabel>, <.lReq.> )

#endif
```

Cada pieza importa:

- `REDEFINE EXGET` — la primera palabra después de `REDEFINE` se vuelve el **nombre** del
  componente (`EXGET`) y aparece en la paleta.
- `[<oGet>]` — la **variable** del control, opcional. Marcada como opcional (`[...]`), así que
  vaciar *Variable* en el diseñador la deja fuera.
- `[LABEL <cLabel>]` — una **cláusula de texto opcional**. El prefijo `c` en `<cLabel>` le dice
  al diseñador que es texto (así que el panel de propiedades muestra un campo de texto, no un
  número).
- `[<lReq: REQUIRED>]` — un **flag opcional**: la cláusula es solo la palabra clave `REQUIRED`
  (sin valor). En el diseñador se vuelve una casilla con etiqueta *REQUIRED*. El prefijo `l` en
  `<lReq>` la hace booleana.
- `[VALID <uValid>]` — una **cláusula de expresión opcional** (el prefijo `u` acepta cualquier
  expresión).
- `ID <nId> OF <oDlg>` — **cláusulas obligatorias** (fuera de `[ ]`). El diseñador las marca con
  `*` e informa un problema si quedan vacías.
- `// designer-image:` justo encima de la regla le dice al diseñador qué imagen usar en la paleta
  (opcional, ruta relativa al `.ch`).

Prefijos que puedes usar en los marcadores:

| Prefijo | Significa | Panel de propiedades |
| :------ | :-------- | :------------------- |
| `<c...>` | Texto | Campo de texto |
| `<n...>` | Número | Entrada numérica |
| `<l...>` | Flag (`.T.` / `.F.`) | Casilla |
| `<o...>` | Objeto | Lista de objetos del tipo (datasets, imágenes, fuentes) |
| `<b...>` o `<u...>` | Expresión / bloque de código | Editor de expresión |
| `<x: A, B>` | Lista de palabras | Desplegable con las sugerencias |

La referencia de cada marcador está en [bibliotecas — Lo que se lee del .ch](./libraries#lo-que-se-lee-del-ch).

![El archivo .ch abierto en VS Code con el comando EXGET resaltado](/images/first-component-ch.png)

## Paso 3 — Generar la biblioteca del diseñador

Ahora que la clase y el `.ch` están listos, pídele a la extensión que construya la biblioteca a
partir del `.ch`:

1. Abre la Paleta de Comandos (`Ctrl+Shift+P`).
2. Escribe **Harbour: Generate designer library from .ch** y pulsa `Enter`.

   ![Paleta de Comandos con el comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)

3. En el selector de archivos, elige `source/components/includes/ex.ch`.
4. Escribe el **nombre de la biblioteca** que aparece en la paleta: `EX components`.
5. Guarda el JSON como `source/components/ex-components.harbour-designer.json`.
6. Haz clic en **Add to harbour.designer.libraries** en la notificación. La extensión lo escribe
   en las configuraciones de la carpeta:

   ```json
   {
     "harbour.designer.libraries": [
       "source/components/ex-components.harbour-designer.json"
     ]
   }
   ```

Abre el archivo creado. Verás algo como:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": []
}
```

Los componentes **no** quedan escritos en el JSON. `generateFrom` le dice al diseñador que lea el
`.ch` cada vez; `components` guarda solo los cambios que haces a mano (etiquetas, tamaños...).
Esto significa que un comando o cláusula nuevo en el `.ch` aparece en la paleta sin tocar el JSON.

## Paso 4 — Dibujar con tu componente

Crea una pantalla para probar. En el Explorador, haz clic derecho en la carpeta que quieras y
elige **Harbour: New screen (.rc)**, o abre un `.rc` existente y el editor custom se abre.

![Paleta con el grupo EX components y el componente EXGET resaltado](/images/first-component-palette.png)

En la paleta a la derecha verás el grupo **EX components** con `EXGET`. Dos maneras de colocarlo:

- **Doble clic** en el componente de la paleta, y cae en la posición actual del cursor;
- **Arrastra** al lienzo.

![Lienzo con un EXGET colocado y su panel de Propiedades](/images/first-component-drop.png)

Haz clic en el control que acabas de colocar y mira el panel Propiedades:

- **ID** — un número que el diseñador eligió; puedes cambiarlo.
- **Variable** — `oGetNome` (prefijo + texto del control). Vacíala para dejar la variable fuera
  del `.prg`.
- **LABEL** — un campo de texto. Escribe `Nombre:` y el diseñador dibuja la etiqueta encima del
  control.
- **REQUIRED** — una casilla. Enciéndela y el dibujo muestra ` *` después de la etiqueta.
- **VALID** — abre un editor de expresión pequeño.
- **ID** y **OF** llevan un asterisco rojo (`*`), porque son obligatorias por el comando. Si
  limpias una, el diseñador muestra un problema en la pantalla y en el panel Problemas.

Guarda el `.rc` con `Ctrl+S`. El diseñador pregunta si quieres crear un `.prg` ligado al diálogo —
responde **Sí**.

## Paso 5 — Leer lo que se escribió

### El `.rc`

Abre el `.rc` como texto (clic derecho en la pestaña → **Reopen Editor With… → Text Editor**). El
diseñador añadió un comentario después del control:

```c
DIALOG TELA_CADASTRO 10, 10, 200, 120
STYLE WS_CAPTION | WS_SYSMENU
CAPTION "Mi primera pantalla"
FONT 8, "MS Sans Serif"
{
    LTEXT          "Nombre: *", -1, 10, 10, 60,  8
    CONTROL        "",         101, "Edit",
                   WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP,
                   10, 20, 100, 12
    // component: EXGET {"VAR":"oGetNome","LABEL":"Nombre:","REQUIRED":true}
}
```

La línea `// component: EXGET {...}` es como el diseñador sabe que ese control es un `EXGET` la
próxima vez que se abre el `.rc`. El compilador de recursos (`brc32`, `rc`) ignora el comentario.

### El `.prg`

Abre `tela_cadastro.prg`. El diseñador escribe una región entre dos marcadores; todo lo de dentro
es regenerado por él, todo lo de fuera queda como lo escribiste:

```xbase
#include "fivewin.ch"
#include "ex.ch"

FUNCTION tela_cadastro()

   // designer:begin TELA_CADASTRO
   LOCAL oDlg
   LOCAL oGetNome
   LOCAL cNome := Space( 60 )

   DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

   REDEFINE EXGET oGetNome LABEL "Nombre:" REQUIRED ID 101 OF oDlg

   ACTIVATE DIALOG oDlg CENTERED
   // designer:end

RETURN NIL
```

Fíjate:

- El `REDEFINE` del control refleja el `#xcommand` del `.ch`, solo con las cláusulas que se
  rellenaron.
- `cNome := Space( 60 )` lo escribió `valuePrefix: "c"` + `valueInit: "Space( 60 )"` del
  componente generado. Los dos vienen del prefijo del marcador de la cláusula.
- `#include "ex.ch"` lo añadió el campo `includes` de la biblioteca (si lo pusiste en el JSON).
- La región `// designer:begin ... // designer:end` es la única parte que el diseñador reescribe.
  Cualquier otra función del `.prg` queda intacta: es tuya.

## Ida y vuelta: edita el código, mira la pantalla seguirte

Todo lo que cambias en las cláusulas entre `// designer:begin` y `// designer:end` se lee de
vuelta al abrir el diseñador. Prueba:

1. En `tela_cadastro.prg`, cambia la línea del `REDEFINE` por:

   ```xbase
   REDEFINE EXGET oGetNome LABEL "Nombre completo:" ID 101 OF oDlg
   ```

   (quitaste `REQUIRED`, cambiaste la etiqueta.)

2. Guarda y abre el diseñador en el mismo `.rc`.

El control ahora muestra "Nombre completo:" sin la marca de obligatorio. Los dos lados quedan en
paso: el diseñador escribe lo que dibujas, y lee de vuelta lo que escribes.

## Añadir un componente no visual: un dataset en la bandeja

Los controles visuales son solo la mitad de la historia. Datasets, búsquedas y fuentes son
componentes **no visuales**: no tienen ventana. El diseñador los guarda en una bandeja debajo del
lienzo.

Añade un comando de dataset al mismo `ex.ch`:

```xbase
#xcommand DEFINE EXDATASET <oDs> ;
                 TABLE <cTable> ;
                 [KEY <cKey>] ;
                 [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TExDataSet():New( <cTable>, <cKey>, <.lAuto.> )
```

Y la clase correspondiente en `source/components/classes/texdataset.prg`:

```xbase
CLASS TExDataSet
   DATA cTable AS CHARACTER
   DATA cKey   AS CHARACTER
   DATA lAuto  AS LOGICAL

   METHOD New( cTable, cKey, lAuto )

ENDCLASS

METHOD New( cTable, cKey, lAuto ) CLASS TExDataSet
   ::cTable := cTable
   ::cKey   := cKey
   ::lAuto  := lAuto
RETURN Self
```

Guarda el `.ch`. Abre el diseñador otra vez: la paleta ahora tiene **EXDATASET**. Doble clic; cae
en la bandeja de abajo con el nombre `oDsCadastro`. La propiedad `TABLE` es obligatoria (marcada
`*`) porque está fuera de los `[ ]`.

En el `.prg` generado, el dataset se escribe **antes** del diálogo:

```xbase
// designer:begin TELA_CADASTRO
LOCAL oDlg, oGetNome
LOCAL oDsCadastro
LOCAL cNome := Space( 60 )

DEFINE EXDATASET oDsCadastro TABLE "clients"

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

REDEFINE EXGET oGetNome LABEL "Nombre completo:" ID 101 OF oDlg

ACTIVATE DIALOG oDlg CENTERED
// designer:end
```

## Esconder o renombrar una cláusula en la biblioteca

Quieres que la cláusula **VAR** se genere automáticamente y no se le muestre al usuario. Abre
`source/components/ex-components.harbour-designer.json` y añade un override de componente — la
biblioteca guarda solo los cambios:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": [
    {
      "name": "EXGET",
      "label": "Campo con etiqueta (EXGET)",
      "width": 120,
      "height": 14,
      "properties": [
        { "name": "LABEL", "description": "Texto mostrado encima del campo" },
        { "name": "VALID", "hidden": true }
      ]
    }
  ]
}
```

Guarda el JSON. El diseñador abierto se actualiza solo: el componente en la paleta ahora es
"Campo con etiqueta (EXGET)", el campo es 120×14 por defecto, y la fila VALID está escondida en el
panel Propiedades.

La base generada se sigue leyendo del `.ch`; tus overrides se emparejan por `name` y se aplican
encima. Borra un componente del `.ch` y desaparece de la paleta; los overrides que guardaste para
él se ignoran.

## Dónde ir después

- La referencia completa de los campos de biblioteca, tipos de cláusula y placeholders:
  [Tus propios componentes (bibliotecas)](./libraries).
- Dibujar, seleccionar, alinear, medir: [Dibujando la pantalla](./drawing).
- Cómo una pantalla se reparte en pestañas, componentes no visuales y etiquetas:
  [Propiedades, pestañas y componentes](./properties).
- Cómo el diseñador mantiene `.rc` y `.prg` en paso: [El código de la pantalla](./code).

## Problemas comunes

**El componente no aparece en la paleta.**
- Revisa `harbour.designer.libraries` en las configuraciones de la carpeta; la ruta es relativa a
  la carpeta de trabajo.
- Asegúrate de que el `.ch` listado en `generateFrom` es alcanzable desde la carpeta de trabajo.
- Mira el panel Salida → *Harbour designer* por si hay un error de JSON o parse.

**El componente aparece con "library not loaded".**
- El diseñador no encontró la clase de Windows. Lee la clase Harbour (`TExGet`), sube a los padres
  (`TGet`, ...) y busca un `className` como `Edit`, `Static`, `Button`. El código de la clase
  tiene que estar en la carpeta de trabajo o en una carpeta listada en `classPaths`:

  ```json
  { "classPaths": ["source/components/classes"] }
  ```

**Falta una cláusula en el panel de propiedades.**
- Las cláusulas obligatorias escritas fuera de `[ ]` aparecen con `*`. Las opcionales aparecen sin
  el asterisco. Añade la cláusula como `[CLAUSE <value>]` en el `.ch`.

**La etiqueta de la cláusula está mal.**
- Añade un override en `components[name=...]/properties` del JSON con los campos que quieras
  (`label`, `description`, `values`, `kind`...). Mira
  [Ajustar la biblioteca generada](./libraries#ajustar-la-biblioteca-generada).
