<script setup>
import { withBase } from 'vitepress'
</script>

# Depurando

## Por qué

Cuando el programa hace algo inesperado, leer el código no siempre basta. El depurador lo ejecuta
**paso a paso**: se detiene en las líneas que elijas (puntos de interrupción) y muestra los valores de
las variables en ese momento. No hace falta llenar el código de `?` y `MsgInfo()`.

## Cómo funciona

Tu programa conversa con VS Code por un pequeño módulo Harbour, el **código del depurador**
(`dbg_lib.prg`), compilado junto con el programa. Cuando el programa arranca, se conecta a VS Code por
un puerto (6110 por defecto), y desde entonces VS Code puede detenerlo, ejecutarlo línea por línea y
leer sus variables. Por eso siempre son tres cosas: **incluir el código del depurador**, **compilar con
información de depuración** e **iniciar el programa desde VS Code**.

## Configúralo, paso a paso

Comprueba que tienes:

- VS Code con esta extensión;
- un compilador: **Harbour** (con `hbmk2`), o **xHarbour** con **Borland C++** (`bcc32`) en Windows;
- la carpeta de tu proyecto abierta en VS Code (*Archivo* → *Abrir carpeta*).

### 1. Obtén el código del depurador

Ejecuta **Harbour: Get debugger code** (Paleta de comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
Se abre un archivo nuevo con el código del depurador; guárdalo en la carpeta del proyecto como
`dbg_lib.prg`.

::: warning Actualiza el código del depurador
Obtén el código del depurador de nuevo en cada actualización de la extensión: el programa y VS Code
deben hablar la misma versión.
:::

### 2. Compila con información de depuración

Usa el bloque de tu compilador. En los dos casos el resultado es `program.exe` en la carpeta del
proyecto.

#### Harbour

`-b` añade la información de depuración. En la terminal, en la carpeta del proyecto:

```sh
hbmk2 *.prg -b -oprogram
```

¿Usas tu propio archivo de proyecto `.hbp`? Añádele `dbg_lib.prg` y `-b`.

#### xHarbour + Borland C++

Guarda este archivo en la carpeta del proyecto como `build_xharbour.bat`. Cambia `HB_PATH` y
`BCC_PATH` si tus compiladores están en otras carpetas y ejecútalo. Compila todos los `.prg` de la
carpeta, el código del depurador sin `-b` y los demás con `-b`.

<a :href="withBase('/debug/build_xharbour.bat')" download="build_xharbour.bat">Descargar build_xharbour.bat</a>

<<< @/public/debug/build_xharbour.bat{bat}

¿Tu proyecto ya tiene un script de compilación? Haz tres cambios en una **copia**: compila tus
`.prg` con `-b`, compila `dbg_lib.prg` sin `-b` y enlaza `debug.lib`.

### 3. Di a VS Code qué programa ejecutar

Crea la carpeta `.vscode` en el proyecto y, dentro, el archivo `launch.json`:

<a :href="withBase('/debug/launch.json')" download="launch.json">Descargar launch.json</a>

<<< @/public/debug/launch.json{json}

Cambia `program` si tu ejecutable tiene otro nombre o carpeta.

### 4. Opcional: compila desde VS Code

Guarda uno de estos como `.vscode/tasks.json`. Después <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>
compila, sin salir del editor.

#### Harbour

<a :href="withBase('/debug/tasks-harbour.json')" download="tasks.json">Descargar tasks.json</a>

<<< @/public/debug/tasks-harbour.json{json}

#### xHarbour + Borland C++

<a :href="withBase('/debug/tasks-xharbour.json')" download="tasks.json">Descargar tasks.json</a>

<<< @/public/debug/tasks-xharbour.json{json}

### 5. Depura

Haz clic en el margen de una línea para poner un punto de interrupción (un punto rojo) y pulsa
<kbd>F5</kbd>.

[![Paleta de comandos con el comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Vista Run and Debug con el enlace create a launch.json file marcado, y un punto de interrupción (punto rojo) en el margen de una línea](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Practica con un ejemplo listo

Aprende las teclas antes de usarlas en un proyecto grande. El ejemplo no necesita base de datos.

1. Crea una carpeta vacía y ábrela en VS Code.
2. Guarda en ella [el ejemplo](#practice-prg) como `practice.prg` y obtén el código del depurador
   (paso 1).
3. Compila (paso 2) y crea el `launch.json` (paso 3).
4. Haz clic en el margen de la línea `nTotal := AddPrice( nTotal, aPrices[ i ] )` y pulsa <kbd>F5</kbd>.
5. La línea se pone amarilla: el programa te está esperando, y esa línea **todavía no** se ejecutó.
   Mira en **Variables**: `nTotal` vale `0`.
6. Pulsa <kbd>F11</kbd> para entrar en `AddPrice`, <kbd>F10</kbd> dos veces para ejecutar sus líneas y
   <kbd>Shift</kbd>+<kbd>F11</kbd> para volver.
7. Pulsa <kbd>F5</kbd>: el programa sigue hasta la siguiente vuelta del `FOR`.

### El ejemplo {#practice-prg}

<a :href="withBase('/debug/practice.prg')" download="practice.prg">Descargar practice.prg</a>

<<< @/public/debug/practice.prg{harbour}

## Con el programa detenido

[![VS Code detenido en una línea, con los valores en la vista Variables y la Pila de llamadas](/images/debugger-stopped.png)](/images/debugger-stopped.png)

| Tecla | Hace |
| :-- | :--- |
| <kbd>F5</kbd> | Continuar |
| <kbd>F10</kbd> | Línea siguiente (pasar por encima) |
| <kbd>F11</kbd> | Entrar en la función de la línea |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Salir de la función actual |
| <kbd>Shift</kbd>+<kbd>F5</kbd> | Detener la depuración |

La vista **Variables** muestra locales, privadas, públicas y estáticas; **Inspección** evalúa
expresiones; **Pila de llamadas** muestra las funciones que llevaron a la línea actual. Un punto de
interrupción puede tener una condición (botón derecho → *Editar punto de interrupción*), como `i = 3`,
para detenerse solo cuando sea verdadera.

## Opciones de launch.json

| Opción | Qué es |
| :-- | :--- |
| `program` | Ruta completa del ejecutable |
| `workingDir` | Carpeta donde se ejecuta el programa |
| `arguments` | Argumentos que recibe el programa |
| `sourcePaths` | Carpetas donde se buscan los fuentes, para mostrar la línea donde se detuvo el programa |
| `stopOnEntry` | `true` se detiene en la primera línea |
| `terminalType` | `none`, `integrated` o `external`: dónde muestra su salida un programa de consola |
| `port` | Puerto del depurador; debe ser el mismo que `DBG_PORT` en el código del depurador |
| `env` | Variables de entorno para el programa |
| `trace` | `true` graba un registro de la sesión en la carpeta temporal, para informar un problema |

Para depurar un programa que ya está en ejecución, usa una configuración con `"request": "attach"` y
el `program` o el `process` al que conectarse.

## Cuando no funciona

| Qué ves | Qué hacer |
| :-- | :--- |
| El programa corre y nunca se detiene | ¿Se compiló con `-b` y con `dbg_lib.prg`? ¿`program` en `launch.json` es el archivo que acabas de compilar? |
| El punto de interrupción se pone gris | La línea no ejecuta código (comentario, línea en blanco, declaración sin valor), o el programa es más antiguo que el fuente: compila de nuevo. |
| VS Code no muestra la línea | Añade la carpeta del `.prg` a `sourcePaths`. |
| `syntax error at 'STATIC'` en `dbg_lib.prg` | El archivo es de una versión antigua: actualiza la extensión y obtén el código del depurador de nuevo. |
| `Unresolved external` con `HB_DBG` | Enlaza `debug.lib` (xHarbour). |
| El puerto está en uso | Cierra otras depuraciones, o elige otro `port` y compila `dbg_lib.prg` con el mismo `DBG_PORT`. |

## Límites con xHarbour

Puntos de interrupción (también con condición), línea por línea, variables, inspección y pila de
llamadas funcionan. Dos cosas solo existen con Harbour: detenerse solo **cuando ocurre un error de
ejecución** y depurar más de un **hilo**. Para investigar un error en xHarbour, pon un punto de
interrupción antes de la línea que falla.

Probado con xHarbour 1.2.3 y Borland C++ 7.3 en Windows.
