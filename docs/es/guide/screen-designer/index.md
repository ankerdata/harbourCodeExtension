# El diseñador de pantallas

## Por qué

Una pantalla de FiveWin hecha con un `.rc` tiene dos mitades que deben coincidir:

- el **`.rc`**, con cada control y su posición, escrito como texto:
  `CONTROL "", 101, "Edit", WS_CHILD | WS_VISIBLE | WS_BORDER, 10, 20, 80, 12`;
- el **`.prg`**, con un `REDEFINE ... ID 101 OF oDlg` para cada control.

Hacerlo a mano es lento y propenso a errores: adivinas posiciones en unidades de diálogo, compilas y
ejecutas el programa solo para ver la pantalla, mantienes los IDs iguales en dos archivos y escribes cada
`REDEFINE`. Un ID que falta o se repite solo aparece como error al abrir la pantalla.

## Qué hace

- Muestra los diálogos de un `.rc` como van a quedar, y te deja **dibujarlos con el ratón**: arrastrar
  componentes de una paleta, mover, redimensionar, alinear y medir, y rellenar sus propiedades en un panel.
- **Escribe el `.rc` por ti.** Sigue siendo un `.rc` normal, compilado con `brc32` / `rc` como antes; se
  puede abrir como texto. Los archivos `.res` compilados no se pueden abrir ni convertir.
- **Escribe el `.prg` que abre la pantalla**: variables, `DEFINE DIALOG ... RESOURCE`, un `REDEFINE` por
  control, en el orden correcto. Y mantiene los dos al día: cambias la pantalla, se actualiza el código;
  cambias las cláusulas en el código, la pantalla las sigue.
- Conoce **tus propios componentes** (los comandos de tus `.ch`) mediante
  [bibliotecas de componentes](./libraries).
- Avisa de **problemas** mientras dibujas: IDs repetidos, dos campos ligados a la misma columna, cláusulas
  obligatorias vacías, páginas que faltan.

## Cómo funciona una pantalla de FiveWin

```
  pantalla.rc  ──(compilador de recursos: brc32 / rc)──►  pantalla.res ──┐
                                                                          ├──► programa.exe
  pantalla.prg ──(compilador Harbour)───────────────────►  pantalla.obj ──┘

  pantalla.prg:  DEFINE DIALOG oDlg RESOURCE "PANTALLA"   ← el diálogo del .rc, por su nombre
                 REDEFINE GET cNombre ID 101 OF oDlg       ← el control 101 de ese diálogo
                 ACTIVATE DIALOG oDlg CENTERED
```

El diseñador edita el `.rc` (línea de arriba) y escribe el código del `.prg` (línea de abajo). La
compilación no cambia.

## Tu primera pantalla

1. En el Explorador, haz clic derecho en la carpeta de la pantalla y elige **Harbour: New screen (.rc)**
   (también en la paleta de comandos).
2. Escribe el nombre del diálogo (por ejemplo `CLIENTES`; también es el nombre del archivo) y el título de
   la ventana. Responde **Sí** para crear también el `.prg`, y escribe el nombre de la función que abrirá
   la pantalla y dónde guardarla.
3. Se abre el diseñador. Arrastra un **Campo** de la paleta **Componentes** al diálogo (o haz doble clic
   en él en la paleta).
4. Con el campo seleccionado, mira el panel **Propiedades**: cambia el **Texto** y, debajo, rellena las
   cláusulas del comando (`PICTURE`, `VALID`...). Los valores de texto se escriben **sin comillas**.
5. Añade un **Botón** de la misma forma.
6. Guarda con <kbd>Ctrl</kbd>+<kbd>S</kbd>: se escribe el `.rc`.
7. Haz clic en **Generate / update the .prg** (<kbd>Shift</kbd>+<kbd>F7</kbd>). Abre el `.prg`
   (<kbd>F7</kbd>): la función está ahí, con un `REDEFINE` para el campo y otro para el botón.
8. Compila y ejecuta como siempre.

Cuando la pantalla cambie, guarda y genera otra vez: solo se reemplaza la parte que escribió el diseñador
(consulta [El código de la pantalla](./code)).

[![Clic derecho en una carpeta del Explorador, con el elemento Harbour: New screen (.rc) marcado](/images/designer-new-screen-menu.png)](/images/designer-new-screen-menu.png)

## Abrir una pantalla existente

Haz clic derecho en un `.rc` y elige **Harbour: Open in screen designer**, o abre el `.rc` y haz clic en
el botón del diseñador arriba a la derecha. El editor de texto sigue siendo el predeterminado para `.rc`;
los dos muestran el mismo archivo, así que puedes alternar. Deshacer (<kbd>Ctrl</kbd>+<kbd>Z</kbd>),
rehacer y guardar funcionan como en el editor de texto. Un `.rc` con más de un diálogo muestra su lista
en la barra.

[![Clic derecho en un archivo .rc, con el elemento Harbour: Open in screen designer marcado](/images/designer-open-existing-menu.png)](/images/designer-open-existing-menu.png)

## Las partes del diseñador


[![El editor de pantallas con sus partes marcadas: barra de herramientas (Toolbar), diálogo (Dialog), Components, Properties y componentes no visuales](/images/designer-parts.png)](/images/designer-parts.png)

| Parte | Para qué sirve |
| :---- | :------------- |
| Barra (arriba) | El diálogo del archivo, **Go to...** (escribe parte del ID, componente, nombre o texto y elige: el control se selecciona, en su pestaña, y se muestra; cada elemento es `ID (COMPONENTE) - nombre`), botones de alinear y de mismo tamaño, cuadrícula, **Tab order**, **medidas** y su unidad (**px** / **DLU**), zoom, **Copy REDEFINE** / **Insert REDEFINE**, **Generate / update the .prg**, **Open the .prg**, la variable del diálogo en el código (`oDlg`) y **Libraries...** (abre la configuración de las bibliotecas). |
| Diálogo (centro) | La pantalla. Haz clic en un control para seleccionarlo; haz clic en el diálogo vacío para seleccionar el diálogo. |
| Bandeja (debajo del diálogo) | Componentes sin ventana: datasets, ventanas de búsqueda... |
| Componentes | La paleta, en grupos, con un cuadro de búsqueda. |
| Propiedades | Las propiedades del control seleccionado, del componente de la bandeja o del diálogo cuando no hay nada seleccionado, con un cuadro de búsqueda: escribe parte de un nombre (`max`) para ver solo las propiedades, cláusulas y pestañas que coinciden. |

El grupo **Windows / FiveWin** de la paleta está siempre, con los nombres en el idioma de VS Code (el
comando sigue en el nombre, así que buscar `GROUP` funciona):

| Componente | Comando escrito | Nota |
| :--------- | :-------------- | :--- |
| Texto, Campo, Memo | `SAY`, `GET`, `GET ... MEMO` | |
| Botón, Casilla, Botón de opción | `BUTTON`, `CHECKBOX`, `RADIO` | |
| Cuadro de grupo | (ninguno: es solo un marco del `.rc`) | |
| Lista desplegable, Lista | `COMBOBOX`, `LISTBOX` | |
| Cuadrícula, Carpeta, Barra de progreso | `XBROWSE`, `FOLDEREX`, `METER` | |
| Botón con imagen | `BTNBMP` (`RESOURCE`, `FILE`, `ACTION`, `LAYOUT`...) | La variable se puede borrar |
| Imagen, Bitmap | `IMAGE`, `BITMAP` (`FILE`, `RESOURCE`, `ADJUST`...) | La variable se puede borrar |
| Selector de fecha | `DTPICKER` | Añade `#include "dtpicker.ch"` |
| Árbol | `TREEVIEW` | |
| Texto con formato | `RICHEDIT` | Añade `#include "richedit.ch"` y `LoadLibrary( "riched20.dll" )` antes del diálogo: sin eso el diálogo no abre |

Los paneles **Componentes** y **Propiedades** están a la derecha, uno debajo del otro. Los botones de
arriba los pasan al otro lado (**⇤** / **⇥**) y los muestran en pestañas (**❐**) o uno debajo del otro
(**☰**). El botón **⇅** elige el orden de los paneles: **Orden original**, **A → Z** o **Z → A**, y
**Dividir en grupos**. Las elecciones valen para todas las pantallas.

## Más información

- [Dibujando la pantalla](./drawing): ratón y teclado, guías, medidas, IDs, orden de tabulación.
- [Propiedades, pestañas y componentes](./properties): las cláusulas, pestañas, datasets, el componente que
  abre la pantalla.
- [El código de la pantalla](./code): el `.prg`, el camino de vuelta desde el código, los problemas encontrados.
- [Tus propios componentes](./libraries): bibliotecas de componentes para los comandos de tus `.ch`.
