# Palabras que conocer

No hace falta aprenderlo todo de una vez. Vuelve aquí cuando una palabra de la documentación sea nueva.

## El lenguaje

| Palabra | Qué significa |
| :------ | :------------ |
| **Harbour / xHarbour** | Un lenguaje de programación compatible con Clipper. Harbour y xHarbour son dos compiladores de él; la extensión funciona con ambos. |
| **Archivo `.prg`** | Un archivo fuente: tus funciones, procedimientos y clases. |
| **Archivo `.ch`** | Un archivo de *include*, traído a un `.prg` con `#include "nombre.ch"`. Tiene constantes (`#define`) y comandos. |
| **Preprocesador** | El paso anterior al compilador que cambia constantes y comandos por código normal. |
| **`#command` / `#xcommand`** | Una regla del preprocesador que crea un comando: `DEFINE DIALOG oDlg ...` se convierte en la llamada a una función o una clase. Bibliotecas como FiveWin están llenas de ellas. |
| **Función, procedimiento** | Un bloque de código con nombre. `FUNCTION` devuelve un valor; `PROCEDURE` no. `STATIC FUNCTION` solo es visible en su propio archivo. |
| **Clase, objeto, miembro** | Una clase (`TDialog`) describe un tipo de objeto; un objeto (`oDlg`) es uno de ellos; sus miembros son sus `DATA` (valores) y sus `METHOD` (acciones), usados con `:` (`oDlg:End()`). |
| **Aviso, error** | Mensajes del compilador. Un error detiene la compilación; un aviso (como una variable que nunca se usa) no, pero suele indicar un problema. |

## El editor

| Palabra | Qué significa |
| :------ | :------------ |
| **Workspace** | La carpeta (o carpetas) abierta en VS Code. La extensión lee los fuentes del workspace para encontrar funciones y clases de otros archivos. |
| **Configuración** | Las opciones de VS Code y de las extensiones (<kbd>Ctrl</kbd>+<kbd>,</kbd>). Las de **Usuario** son tuyas, en todos los proyectos; las de **Workspace** son del proyecto y se guardan en `.vscode/settings.json`, compartidas con el equipo. |
| **Paleta de comandos** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>: escribe parte del nombre de cualquier comando y ejecútalo. Los comandos de esta extensión empiezan por **Harbour:**. |
| **Panel Problemas** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>: la lista de errores y avisos de los archivos abiertos. Un clic lleva a la línea. |
| **Símbolo** | Todo lo que tiene nombre en el código: una función, una clase, un método, una variable. |
| **Servidor de lenguaje** | La parte de la extensión que lee tu código y responde al editor (dónde está esta función, cuáles son sus parámetros). Se ejecuta en segundo plano. |
| **Tarea** | Un comando que VS Code ejecuta por ti, como compilar, con <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>. |
| **Depurador** | Una herramienta que ejecuta el programa paso a paso y muestra los valores de las variables. |
