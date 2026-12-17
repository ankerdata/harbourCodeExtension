# Primeros pasos

Esta página te lleva desde cero hasta un proyecto Harbour abierto en VS Code, con el código revisado
mientras escribes. Lleva unos diez minutos.

## Qué necesitas

- **Visual Studio Code** (VS Code), el editor: [code.visualstudio.com](https://code.visualstudio.com/).
- **Un compilador Harbour o xHarbour** instalado en el equipo. La extensión lo llama para revisar el
  código (validación) y las tareas lo llaman para compilar. Se puede escribir código sin él, pero sin
  las revisiones.
- **Tu proyecto**: una carpeta con archivos `.prg` (el código fuente) y `.ch` (los includes).

## 1. Instala la extensión {#install}

1. Abre VS Code.
2. Abre la vista **Extensiones**: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>.
3. Busca **Harbour** y haz clic en **Install** en *Harbour and xHarbour*.

::: tip Instalar desde un archivo
Una versión de prueba viene en un archivo `.vsix`. En la vista **Extensiones**, abre el menú **...**
de arriba, elige **Install from VSIX...** y selecciona el archivo.

<DownloadVsix />
:::

[![Vista Extensiones con el menú ... abierto y el elemento Install from VSIX... marcado](/images/install-from-vsix.png)](/images/install-from-vsix.png)

## 2. Abre tu proyecto

Usa **Archivo → Abrir carpeta...** y elige la carpeta del proyecto, no un archivo suelto. Varias
funciones (ir a la definición de una función de otro archivo, la lista de símbolos del proyecto)
necesitan la carpeta, porque leen todos sus fuentes.

Abre un `.prg`: el código se colorea y la esquina inferior derecha de la ventana muestra **Harbour**
como lenguaje.

## 3. Indica a la extensión dónde está el compilador

Si `harbour` (o `harbour.exe`) está en el `PATH` del equipo, no hay nada que hacer. Si no:

1. Abre la configuración: <kbd>Ctrl</kbd>+<kbd>,</kbd>.
2. Elige la pestaña **Workspace**, para que la configuración sea de este proyecto.
3. Busca `harbour.compilerExecutable` y escribe la ruta completa del compilador, por ejemplo
   `C:\harbour\bin\harbour.exe`.

Si tus includes están en otras carpetas, añádelas en `harbour.extraIncludePaths` (un elemento por
carpeta). Consulta [Revisando el código](./validation).

## 4. Míralo funcionar

1. Abre un `.prg` y escribe una línea con un error, como `x := ` sin nada después.
2. Guarda (<kbd>Ctrl</kbd>+<kbd>S</kbd>).
3. La línea se subraya en rojo y el panel **Problemas** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>)
   muestra el mensaje del compilador.

[![Una línea con un error recibe un subrayado rojo, y el panel Problems muestra el mensaje del compilador](/images/problems-error.png)](/images/problems-error.png)

## Siguientes pasos

- ¿Las palabras usadas aquí (include, símbolo, workspace) son nuevas? Lee [Palabras que conocer](./concepts).
- [Moviéndose por el código](./navigation): ir a la definición, buscar referencias, renombrar.
- [Depurando](./debugger): ejecutar el programa paso a paso.
- Toda la configuración está en [Configuración](../reference/settings).
