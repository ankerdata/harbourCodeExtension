# Moviéndose por el código

En un proyecto con cientos de archivos, encontrar dónde está escrita una función, o todos los lugares
que la llaman, buscando texto es lento y se escapan casos. El servidor de lenguaje de la extensión lee
los fuentes del workspace y responde a esas preguntas directamente.

| Para | Haz |
| :--- | :-- |
| Ir a donde se declara una función, clase o variable | <kbd>F12</kbd>, o <kbd>Ctrl</kbd>+clic en el nombre |
| Ver todos los lugares que la usan | <kbd>Shift</kbd>+<kbd>F12</kbd> (Buscar todas las referencias) |
| Renombrarla en todas partes | <kbd>F2</kbd> en el nombre, escribe el nombre nuevo, <kbd>Enter</kbd> |
| Listar las funciones y clases del archivo | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> (o <kbd>Ctrl</kbd>+<kbd>P</kbd> y `@`) |
| Buscar una función o clase de todo el proyecto | <kbd>Ctrl</kbd>+<kbd>T</kbd> (o <kbd>Ctrl</kbd>+<kbd>P</kbd> y `#`) |
| Resaltar todos los usos de un nombre en el archivo | Pon el cursor en él: se marcan lecturas y escrituras |
| Ver la declaración y los parámetros | Pasa el ratón sobre el nombre; dentro de los `( )` de una llamada se muestran los parámetros |

[![Shift+F12 en una función abre las referencias en el propio editor, con la lista de archivos a la derecha](/images/navigation-references.png)](/images/navigation-references.png)

## Renombrar

Renombrar (<kbd>F2</kbd>) conoce el alcance de cada nombre:

- un `LOCAL` o un parámetro se renombra solo dentro de su función;
- un `STATIC` de un archivo, solo en ese archivo;
- una función pública, una clase, un método o una `DATA`, en todos los archivos del workspace.

Antes de aplicar, VS Code puede mostrar una vista previa de cada cambio (<kbd>Shift</kbd>+<kbd>Enter</kbd>).

[![F2 en el nombre de una función abre el cuadro para escribir el nuevo nombre](/images/navigation-rename.png)](/images/navigation-rename.png)

## Qué archivos se leen

El servidor de lenguaje lee los archivos de la carpeta abierta y de sus subcarpetas, y los includes
que encuentra. `harbour.workspaceDepth` limita cuántos niveles de subcarpetas se leen en workspaces
grandes. Las carpetas ocultas (`.git`, `.vscode`) y `node_modules` se omiten.
