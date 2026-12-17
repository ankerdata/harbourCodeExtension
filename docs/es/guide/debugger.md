# Depurando

## Por qué

Cuando el programa hace algo inesperado, leer el código no siempre basta. El depurador lo ejecuta
**paso a paso**: se detiene en las líneas que elijas (puntos de interrupción) y muestra los valores de
las variables en ese momento.

## Cómo funciona

Tu programa habla con VS Code a través de un pequeño módulo Harbour, el **código del depurador**
(`dbg_lib.prg`), compilado dentro del programa. Cuando el programa arranca, se conecta a VS Code por
un puerto (6110 por defecto) y desde ese momento VS Code puede detenerlo, ejecutarlo línea a línea y
leer sus variables.

## Configúralo, paso a paso

1. Ejecuta **Harbour: Get debugger code** (paleta de comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
   Se abre un archivo nuevo con el código del depurador; guárdalo en tu proyecto (por ejemplo
   `dbg_lib.prg`).
2. Compílalo con tu programa o, mejor, crea una biblioteca con él y enlázala.
3. Compila tu programa **con información de depuración**: la opción `-b` del compilador Harbour.
4. En VS Code, abre **Ejecutar y depurar** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>), haz clic en
   **create a launch.json file** y elige **Harbour**. Pon en `program` tu ejecutable:

   ```json
   {
     "type": "harbour-dbg",
     "request": "launch",
     "name": "Ejecutar mi programa",
     "program": "${workspaceFolder}/miprograma.exe",
     "workingDir": "${workspaceFolder}/",
     "sourcePaths": ["${workspaceFolder}"]
   }
   ```

5. Haz clic en el margen de una línea para poner un punto de interrupción (un punto rojo) y pulsa <kbd>F5</kbd>.

::: warning Actualiza el código del depurador
Vuelve a obtener el código del depurador (paso 1) cada vez que se actualice la extensión: el programa
y VS Code deben hablar la misma versión.
:::

[![Paleta de comandos con el comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Vista Run and Debug con el enlace create a launch.json file marcado, y un punto de interrupción (punto rojo) en el margen de una línea](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Con el programa detenido

| Tecla | Hace |
| :---- | :--- |
| <kbd>F5</kbd> | Continuar |
| <kbd>F10</kbd> | Siguiente línea (saltar por encima) |
| <kbd>F11</kbd> | Entrar en la función de la línea |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Salir de la función actual |

La vista **Variables** muestra locales, privadas, públicas y estáticas; **Inspección** evalúa
expresiones; **Pila de llamadas** muestra las funciones que llevaron a la línea actual. Un punto de
interrupción puede tener una condición (clic derecho → *Editar punto de interrupción*).

## Opciones de launch.json

| Opción | Qué es |
| :----- | :----- |
| `program` | Ruta completa del ejecutable |
| `workingDir` | Carpeta donde se ejecuta el programa |
| `arguments` | Argumentos que se pasan al programa |
| `sourcePaths` | Carpetas donde se buscan los fuentes, para mostrar la línea donde se detuvo el programa |
| `stopOnEntry` | `true` se detiene en la primera línea |
| `terminalType` | `none`, `integrated` o `external`: dónde muestra su salida un programa de consola |
| `port` | Puerto del depurador; debe ser el mismo que `DBG_PORT` en el código del depurador |
| `env` | Variables de entorno para el programa |
| `trace` | `true` escribe un registro de la sesión en la carpeta temporal, para informar de un problema |

Para depurar un programa que ya está en marcha, usa una configuración con `"request": "attach"` y el
`program` o el `process` al que conectarse.
