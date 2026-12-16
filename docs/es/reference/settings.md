# Configuración

La configuración se cambia en **Archivo → Preferencias → Configuración** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
busca `harbour` para verla toda. Elige la pestaña **Workspace** para la configuración de un proyecto
(guardada en `.vscode/settings.json` y compartida con el equipo) y la pestaña **Usuario** para la tuya.

## Revisión del código

| Configuración | Predeterminado | Qué hace |
| :------------ | :------------- | :------- |
| `harbour.validating` | `true` | Revisa cada archivo Harbour con el compilador al abrirlo o guardarlo. Consulta [Revisando el código](../guide/validation). |
| `harbour.compilerExecutable` | `harbour` | El compilador Harbour: su nombre, si está en el `PATH`, o su ruta completa. |
| `harbour.extraIncludePaths` | (ninguno) | Carpetas donde están los archivos de `#include`, una por elemento. |
| `harbour.warningLevel` | `1` | Nivel de avisos de la revisión, de `0` a `3`. |
| `harbour.extraOptions` | `""` | Otras opciones para el compilador, separadas por espacios. |

## Editor y lectura del código

| Configuración | Predeterminado | Qué hace |
| :------------ | :------------- | :------- |
| `harbour.decorator` | `true` | Resalta las demás palabras de un bloque (`IF` / `ELSE` / `ENDIF`...) cuando el cursor está en una de ellas. |
| `harbour.workspaceDepth` | `0` | Cuántos niveles de subcarpetas del workspace lee el servidor de lenguaje buscando fuentes. |

## Formato

Consulta [Formateando el código](../guide/formatting) para saber qué hace cada una. También se eligen
en la página de **Harbour: setup code style**.

| Configuración | Predeterminado | Valores |
| :------------ | :------------- | :------ |
| `harbour.formatter.indent.funcBody` | `true` | `true`, `false` |
| `harbour.formatter.indent.variables` | `true` | `true`, `false` |
| `harbour.formatter.indent.logical` | `true` | `true`, `false` |
| `harbour.formatter.indent.cycle` | `true` | `true`, `false` |
| `harbour.formatter.indent.switch` | `true` | `true`, `false` |
| `harbour.formatter.indent.case` | `true` | `true`, `false` |
| `harbour.formatter.replace.not` | `use !` | `ignore`, `use .not.`, `use !` |
| `harbour.formatter.replace.asterisk` | `use //` | `ignore`, `use //`, `use *`, `use &&` |
| `harbour.formatter.replace.amp` | `use //` | `ignore`, `use //`, `use &&` |

## Un settings.json para un proyecto

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include"],
  "harbour.warningLevel": 2,
  "[harbour]": {
    "editor.formatOnSave": true
  }
}
```
