# Dibujando la pantalla

Cómo añadir, mover, alinear y medir los controles, numerarlos y definir el orden de la tecla
<kbd>Tab</kbd>. Para rellenar lo que hace cada control, consulta [Propiedades, pestañas y componentes](./properties).

## IDs de los controles nuevos

Todo control de un `.rc` tiene un ID (`101`, `501`...), usado por el `REDEFINE ... ID` del código. Cuando
un control se añade, se pega, se duplica o se mueve a una ventana donde su ID ya existe, el diseñador le da
el siguiente ID de su **grupo**:

| Grupo (predeterminado) | Primer ID | Componentes | Clases de ventana |
| :--------------------- | :-------- | :---------- | :---------------- |
| `01 Input fields` | `101` | GET, MULTIGET, CHECKBOX, RADIO, COMBOBOX, LISTBOX, DTPICKER, RICHEDIT | `Edit`, `ComboBox`, `ListBox`, `SysDateTimePick32`, `RichEdit20A` |
| `02 Lists and grids` | sigue a `01` | XBROWSE, TREEVIEW | `TxBrowse`, `SysTreeView32`, `SysListView32` |
| `03 Static and containers` | `1001` | GROUP, FOLDEREX, IMAGE, BITMAP, METER | `TFolderex`, `TFolder`, `TImage`, `TBitmap`, `msctls_progress32` |
| `04 Buttons` | `501` | BUTTON, BTNBMP | `Button`, `TBtnBmp` |
| `05 Labels` | `4001` | SAY | `Static` |

Mirando el ID sabes qué tipo de control es, y los IDs de una pantalla no se mezclan. El siguiente ID es
**uno más que el mayor ID del grupo**: con campos de `101` a `129` el siguiente campo es `130`, incluso en
otra pestaña. Un ID ya usado por cualquier control se salta. Los IDs que ya existen nunca cambian.

### Toda la pantalla o cada ventana

`harbour.designer.idNumbering`:

- `screen` (predeterminado): el diálogo y las páginas de sus pestañas cuentan juntos. Un campo añadido en
  la segunda pestaña sigue después de los campos de la primera, y un ID nunca se repite en la pantalla.
- `window`: cada ventana cuenta sola (el diálogo y cada página de pestaña). La segunda pestaña empieza otra
  vez en `101`. FiveWin acepta el mismo ID en dos páginas, porque cada página es su propio diálogo.

### Cambiar los grupos

Los grupos son una lista de objetos, así que se editan en settings.json:

1. Abre el editor de configuración, busca `idGroups` y haz clic en **Edit in settings.json**. VS Code
   escribe allí la lista actual; cámbiala.
2. Guarda. El siguiente control que añadas ya sigue los grupos nuevos.

| Campo | Significado |
| :---- | :---------- |
| `name` | Nombre del grupo. Lo usan `follows` y el `idGroup` de una biblioteca. Obligatorio |
| `start` | Primer ID de los controles del grupo. Sin `start` (y sin `follows`): `101` |
| `follows` | Nombre de otro grupo: este sigue la secuencia de aquel (las cuadrículas después de los campos: `101`, `102`, cuadrícula `103`, campo `104`...). Entonces `start` se ignora |
| `components` | Nombres de los componentes del grupo (`GET`, `BUTTON`), como aparecen en la sugerencia de la paleta |
| `classes` | Clases de ventana del grupo (`Edit`, `Button`), como en la propiedad **Class**. Se usan para un componente que ningún grupo lista por nombre |

Un control encuentra su grupo en este orden: el `idGroup` de su componente en la biblioteca; el grupo que
lista el componente en `components`; el grupo que lista su clase de ventana en `classes`; si no, el
**primer** grupo de la lista.

Ejemplo: etiquetas sin rango propio, y los botones de una biblioteca de la empresa a partir de `901`:

```jsonc
"harbour.designer.idGroups": [
  { "name": "Fields", "start": 101, "classes": ["Edit", "ComboBox", "ListBox", "Static"] },
  { "name": "Grids", "follows": "Fields", "components": ["XBROWSE", "MYGRID"] },
  { "name": "Frames", "start": 1001, "components": ["GROUP", "FOLDEREX"] },
  { "name": "Buttons", "start": 901, "components": ["MYBUTTON"], "classes": ["Button"] }
]
```

Para volver a los grupos predeterminados, quita `harbour.designer.idGroups` de settings.json (o usa
**Reset Setting** en el engranaje de la configuración).

### El grupo en una biblioteca de componentes

Una biblioteca (`*.harbour-designer.json`) puede indicar el grupo de un componente con `idGroup`, y el
proyecto no tiene que listarlo en la configuración:

```json
{ "name": "MYGRID", "className": "TxBrowse", "idGroup": "02 Lists and grids", "redefine": "..." }
```

`idGroup` tiene que ser el `name` de un grupo de la configuración; un nombre que ningún grupo tiene se ignora.

## Ratón y teclado

| Para | Haz |
| :--- | :-- |
| Añadir un componente | Arrástralo desde la paleta, o haz doble clic en él en la paleta |
| Seleccionar varios | <kbd>Shift</kbd>+clic, o arrastra un rectángulo en el diálogo vacío; <kbd>Ctrl</kbd>+<kbd>A</kbd> selecciona todos |
| Mover | Arrastra, o las flechas (una unidad; con <kbd>Shift</kbd>, un paso de la cuadrícula) |
| Redimensionar | Arrastra un tirador, o <kbd>Ctrl</kbd>+flechas (derecha/izquierda cambian el ancho, abajo/arriba el alto) |
| Mover libremente, sin cuadrícula ni guías | Mantén <kbd>Alt</kbd> mientras arrastras |
| Ir al siguiente / anterior | <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (en orden de tabulación) |
| Cortar, copiar, pegar, duplicar | <kbd>Ctrl</kbd>+<kbd>X</kbd>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>. Pegar va al diálogo o a la página de pestaña que se está editando |
| Borrar | <kbd>Delete</kbd> |
| Quitar la selección, salir de una página de pestaña | <kbd>Esc</kbd> |
| Alinear o dar el mismo tamaño | Selecciona los controles y usa los botones de la barra (siguen al primero seleccionado) |
| Definir el orden de tabulación | **Tab order** (<kbd>T</kbd>). Consulta [Orden de tabulación](#orden-de-tabulacion) |

Mientras un control se mueve o se redimensiona, aparecen líneas guía rojas cuando un borde o el centro se
alinea con otro control o con el diálogo, y el control se pega a ellas.

**Ir a...** encuentra un control en una pantalla grande: escribe parte del ID, del componente, del nombre o
del texto y elige. Cada elemento es `108 (GET) - cNombre - 2-Dirección`: ID, componente, nombre y la
pestaña en la que está.

**Atajos del diseñador.** Son teclas que VS Code no usa en este editor; las letras funcionan con el cursor
fuera de un campo (<kbd>Esc</kbd> sale de un campo).

| Tecla | Hace |
| :---- | :--- |
| <kbd>F7</kbd> | Abre el `.prg` de la pantalla |
| <kbd>Shift</kbd>+<kbd>F7</kbd> | Genera / actualiza el `.prg` |
| <kbd>T</kbd> | Activa / desactiva el orden de tabulación |
| <kbd>C</kbd> | Buscar en Componentes |
| <kbd>P</kbd> | Buscar en Propiedades |
| <kbd>G</kbd> | Activa / desactiva cuadrícula y guías |
| <kbd>M</kbd> | Siguiente modo de las medidas (al arrastrar, selección, Alt, desactivadas) |
| <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom más / menos / 100% |

## Medidas

**Por qué.** Una pantalla se ve ordenada cuando los espacios son iguales: la misma distancia entre todos
los campos, el mismo margen en todos los lados. Contar puntos de la cuadrícula para eso es lento, y es
fácil olvidar la etiqueta de un campo.

[![Mientras se arrastra un campo, líneas naranjas muestran su distancia a los bordes del diálogo y a los otros controles](/images/designer-measurements.png)](/images/designer-measurements.png)

**Qué.** Líneas naranjas con un número muestran la distancia del control seleccionado hasta lo más cercano
de cada lado: otro control en la misma fila o columna, el borde interior de un cuadro de grupo, o el borde
de la ventana. Cuando dos distancias son iguales, se ponen rosas con `=`: el campo está centrado, o tres
campos tienen el mismo espacio. La etiqueta que un componente dibuja junto al campo (una cláusula `LABEL`)
cuenta como parte del campo.

**Cómo.**

1. Arrastra un control: las medidas aparecen mientras se mueve y desaparecen al soltar.
2. El botón **Medidas** de la barra (tecla <kbd>M</kbd>) cambia cuándo aparecen. Cada clic pasa al
   siguiente modo:

   | Modo | Cuándo aparecen |
   | :--- | :-------------- |
   | **Al arrastrar** (predeterminado) | Mientras mueves o redimensionas |
   | **Selección** | También mientras un control está seleccionado: útil con las flechas, paso a paso |
   | **Alt** | También mientras mantienes <kbd>Alt</kbd>. Mantén <kbd>Alt</kbd> y señala otro control para ver solo la distancia entre los dos |
   | **Desactivadas** | Nunca |

3. El botón de al lado cambia la unidad: **px** (píxeles de la ventana con el programa en marcha; el
   predeterminado) o **DLU** (las unidades de diálogo del `.rc`, los mismos números de X, Y, ancho y alto
   de las propiedades). En el `.rc`, una unidad de diálogo son 1,5 píxeles en horizontal y unos 1,6 en
   vertical (fuente de 8 puntos): 10 DLU en horizontal son 15 px.

El modo y la unidad valen para todas las pantallas, en las configuraciones `harbour.designer.measurements`
(`drag`, `selected`, `alt`, `off`) y `harbour.designer.measurementUnit` (`pixels`, `dialog`).

## Orden de tabulación

El orden en que <kbd>Tab</kbd> y <kbd>Enter</kbd> pasan por los campos es el orden de los controles del
diálogo (o de la página de la pestaña) en el `.rc`; el `.prg` escribe los `REDEFINE` en el mismo orden.
Para cambiarlo, haz clic en **Tab order** (<kbd>T</kbd>): cada control muestra su número y el panel
**Tab order** ocupa el lugar de **Componentes**. Entonces:

- arrastra una fila del panel a otro lugar;
- o usa las flechas **↑** / **↓** de una fila;
- o haz clic en los controles de la pantalla en el orden que quieras (el primero pulsado pasa a ser el 1).

<kbd>Esc</kbd> o <kbd>T</kbd> termina. En una pantalla con pestañas, abre la pestaña antes: cada página
tiene su propio orden.

[![En el modo de orden de tabulación cada control muestra su número, y el panel Tab order los lista en ese orden](/images/designer-tab-order.png)](/images/designer-tab-order.png)
