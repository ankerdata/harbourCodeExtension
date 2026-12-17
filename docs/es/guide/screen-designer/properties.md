# Propiedades, pestañas y componentes

Qué hace cada parte del panel **Propiedades**, y cómo trabajar con pestañas, datasets y los demás
componentes que no tienen ventana.

## Rellenar las propiedades

La parte de arriba del panel tiene **Texto**, **ID**, **Clase**, **Alineación**, **Estilo**, posición y
tamaño del control (del diálogo: nombre, título, tamaño, fuente y estilo). **Alineación** (izquierda,
centro, derecha) es para controles con texto: campos (`Edit`: GET, MEMO y componentes sobre ellos), textos
(`Static`: SAY) y botones (`Button`). Se escribe en el estilo del control en el `.rc` (`ES_RIGHT`,
`SS_CENTER`, `BS_LEFT`; un `LTEXT` pasa a `CTEXT` / `RTEXT`), de donde la lee el `REDEFINE`, así que
funciona con los componentes de cualquier biblioteca. *(predeterminada)* deja la alineación de la clase.

[![Un campo seleccionado en el diálogo y sus cláusulas DATASET y FIELD rellenadas en el panel Properties](/images/designer-properties.png)](/images/designer-properties.png)

Debajo están las **cláusulas del REDEFINE** del componente. Bajo el nombre de cada cláusula el panel dice
qué acepta:

| Se muestra | Cómo rellenarla | Ejemplo escrito | Escrito en el `.prg` |
| :--------- | :-------------- | :-------------- | :------------------- |
| *texto* | Escribe el texto **sin comillas** | `schema.tabela_cadastro` | `TABLE 'schema.tabela_cadastro'` |
| *textos, separados por comas* | Textos sin comillas, separados por comas | `empresa, codigo` | `KEY 'empresa', 'codigo'` |
| *número* | Un número o una constante | `BTN_TYPE_SAVE` | `TYPE BTN_TYPE_SAVE` |
| *.T. / .F.* | Elige en la lista | `.T.` | `REQUIRED .T.` |
| *objeto (variable)* | El nombre de una variable | `oDsCadastro` | `DATASET oDsCadastro` |
| *bloque de código o expresión* | Código, como lo escribirías en el comando | `ValidaCuenta()` | `VALID ValidaCuenta()` |
| una casilla | Márcala para escribir la palabra | ☑ `FLAT` | `FLAT` |
| una lista de palabras | Elige una | `TOP` | `TOP` |

- En un campo de texto, empieza con `=` para escribir una **variable o expresión** en vez de un texto:
  `=cTabla` da `TABLE cTabla`. Un valor que empieza con comillas también se escribe tal cual.
- Una cláusula marcada con `*` es obligatoria en el comando. Mientras esté vacía, el código recibe un valor
  vacío (`TABLE ""`, `COLUMNS {}`) para que el `.prg` compile; rellénala antes de usar la pantalla.
- Muchos campos sugieren valores al hacer clic: las constantes del `.ch` (`BTN_TYPE_SAVE`), los componentes
  de la bandeja y sus columnas, cuando la biblioteca lo indica (`clauseSuggestions`). Puedes escribir
  cualquier valor.
- Una cláusula vacía no se escribe.

**Variable** es el nombre del control en el código (`oBtnGuardar`, `oFld1001`). Escribe otro nombre para
usarlo. Al vaciarla:

| Componente | Variable vacía |
| :--------- | :------------- |
| El comando lo acepta sin variable (`REDEFINE EXBTNBMP [<oBtn>]`: `varOptional`, leído del `.ch`) | Sin variable: `REDEFINE EXBTNBMP TYPE BTN_TYPE_EXIT ID 510 OF oDlg`. El campo muestra el nombre automático como sugerencia; escríbelo para recuperar la variable |
| ... y ligado por las cláusulas de `varNotNeededWith` (un botón con `DATASET`) | Ya sin variable: el campo empieza vacío, y solo un nombre escrito crea una |
| La variable es obligatoria (una carpeta, cuyas páginas son `oFld1001:Aba( 1 )`) | Vuelve al nombre automático; un nombre escrito se usa en todas partes, páginas incluidas |

Los valores se guardan en el `.rc`, en un comentario después del control
(`// component: EXGET {"FIELD":"nombre"}`), que el compilador de recursos ignora.

## Pestañas (carpetas)

Las carpetas son el `FOLDEREX` de FiveWin y cualquier componente de tus bibliotecas cuya clase de ventana
sea `TFolderEx` / `TFolder`.

[![Una carpeta con dos pestañas en el diálogo y la sección Tabs del panel Properties](/images/designer-folder-tabs.png)](/images/designer-folder-tabs.png)

1. Arrastra la carpeta al diálogo. Viene con dos pestañas.
2. Con la carpeta seleccionada, el panel tiene una sección **Tabs**:
   - escribe en una pestaña para cambiar su texto (`&` marca la letra del atajo, <kbd>Alt</kbd>+letra);
   - **+ Add tab** añade una pestaña al final, con su página;
   - **✎** abre la página de la pestaña, para soltar componentes en ella (igual que hacer clic en la pestaña);
   - **×** quita la pestaña y su página; si la página tiene controles, el diseñador pregunta antes.
3. Haz clic en una pestaña (o en **✎**) para editar su página: suelta los componentes dentro de la
   carpeta. La paleta, las teclas, las guías, el orden de tabulación y las propiedades pasan a esa página.
4. Haz clic fuera de la carpeta o pulsa <kbd>Esc</kbd> para volver al diálogo.

**Controles dibujados antes de la carpeta** pasan a una pestaña así:

- **Arrástralos:** selecciónalos, arrastra y suelta con el ratón sobre la página abierta de la carpeta (se
  resalta en azul). Mantienen su lugar en la pantalla y pasan a ser de esa pestaña. Arrástralos fuera de la
  carpeta, sobre el diálogo, para devolverlos.
- **O corta y pega:** selecciónalos, <kbd>Ctrl</kbd>+<kbd>X</kbd>, haz clic en la pestaña, <kbd>Ctrl</kbd>+<kbd>V</kbd>.

Mantienen su ID (y su variable en el `.prg`), salvo que la página ya tenga un control con él; entonces
reciben el siguiente libre.

Los textos de las pestañas también están en la cláusula `PROMPT`, donde se pueden escribir separados por
comas. Cada página es un diálogo hijo del mismo `.rc`, con el nombre de `DIALOGS` o, por defecto, el nombre
del diálogo + A, B, C... (`TELA_CADASTROA`, `TELA_CADASTROB`). En el código, los controles de cada página van en un
grupo (`// Tab 2 - Dirección`) con `OF oFld:aDialogs[ 2 ]` (o el `pageExpression` del componente). Una
carpeta también se puede soltar dentro de una pestaña: sus páginas reciben el nombre de esa página
(`TELA_CADASTROBA`). Las variables del código son únicas en toda la pantalla (`c101`, `c101_2`).

## Datasets y otros componentes sin ventana

Los componentes sin ventana (un `EXDATASET`, una ventana de búsqueda) van a la **bandeja** debajo del diálogo:

1. Arrastra el componente a la bandeja.
2. Haz clic en él en la bandeja y rellena su nombre (`oDsCadastro`) y sus cláusulas (`TABLE`, `KEY`, `FIELDS`...).
3. En los controles, escribe su nombre en la cláusula que lo recibe (`DATASET`). Con `clauseSuggestions`,
   ese campo sugiere los componentes de la bandeja, y otra cláusula puede sugerir sus columnas.

[![Un dataset seleccionado en la bandeja debajo del diálogo, con sus cláusulas TABLE y KEY en el panel Properties](/images/designer-tray-dataset.png)](/images/designer-tray-dataset.png)

El código lo declara con las demás líneas `LOCAL` y lo crea justo después, antes del `DEFINE DIALOG`:

```harbour
LOCAL oDlg
LOCAL oDsCadastro

DEFINE EXDATASET oDsCadastro ;
    TABLE 'clientes' ;
    KEY 'codigo'

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"
```

Se guardan en el `.rc` como comentarios dentro del diálogo (`// nonvisual: EXDATASET oDsCadastro {...}`).

## El componente que abre la pantalla

Sin nada seleccionado, las propiedades del diálogo tienen **Screen component**: `DIALOG` de FiveWin, o un
componente de diálogo de tus bibliotecas (como `EXDIALOG`), con sus cláusulas (`TITLE`, `MODE`...).
**Automatic** usa el componente de diálogo marcado con `"default": true`, o `DIALOG` si no hay ninguno. El
código usa su `DEFINE` y su `ACTIVATE`:

```harbour
DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE 'Clientes' MODE nAccion
...
ACTIVATE EXDIALOG oDlg CENTERED
```

## Una búsqueda que abre la pantalla (punto de entrada)

Un componente sin ventana puede ser la **entrada** de la pantalla: una búsqueda cuyos botones (Nuevo,
Editar, Borrar, Ver) abren el registro en esta misma pantalla. Una biblioteca lo activa con `entryPoint`
(consulta la [referencia](./libraries#reference-the-library-file)). Con `TELALISTAGEM`, por ejemplo:

1. Suelta la búsqueda en la bandeja y rellena `TABLE`, `COLUMNS`, `HEADERS` y `KEY`.
2. En **ACTIONS**, elige `fAcaoDaTelaListagem` en **Add...**.
3. Rellena `DATASET` con el dataset de la pantalla. `KEY` y `DATASET` pasan a ser obligatorias (`*`).
4. **Generate / update .prg**. La función de la pantalla recibe los parámetros del punto de entrada; llamada
   sin ellos, abre la búsqueda:

```harbour
FUNCTION TELA_CADASTRO( nAcao, hDados )
    ...
    DEFINE TELALISTAGEM oTelaListagem ;
        ...
        KEY 'sql_rowid' ;
        ACTIONS fAcaoDaTelaListagem ;
        DATASET oDsCadastro ;
        FORM TELA_CADASTRO( nAcao, hDados )

    IF nAcao == NIL
        ACTIVATE TELALISTAGEM oTelaListagem
        RETURN NIL
    ENDIF

    DEFINE EXDIALOG oDlg RESOURCE "tela_cadastro" TITLE 'Registros' MODE nAcao DATASET oDsCadastro RECORD hDados
    ...
```

## Componentes hechos de más de un control

Algunos componentes usan más de un control del `.rc` (un período: fecha inicial y fecha final). Soltar uno
crea todos sus controles; hacer clic en cualquiera muestra las cláusulas del componente, y el código tiene
una sola línea: `REDEFINE EXPERIODO oPer101 VAR dInicio, dFin ID 101, 102 OF oDlg`.

## Etiquetas dibujadas con el control

Algunos componentes crean solos un texto junto a su control, a partir de sus cláusulas: un campo con
`LABEL "Nombre"` muestra "Nombre" encima, sin `SAY` en el `.rc`. Cuando la biblioteca lo indica
(`attachedLabel`), el diseñador dibuja ese texto donde lo pondrá el programa, para que la pantalla reserve
espacio: el texto (con ` *` si el campo es obligatorio), el lado (arriba por defecto, izquierda, derecha o
abajo), la distancia en píxeles y la alineación. La etiqueta es solo un dibujo: no es un control del
`.rc`, no se puede seleccionar y se mueve con su control. El formato de `attachedLabel` está en la
[referencia](./libraries#reference-the-library-file).
