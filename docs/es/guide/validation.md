# Revisando el código (validación)

## Por qué

Un error encontrado mientras escribes cuesta segundos; el mismo error encontrado con el programa en
marcha cuesta mucho más. La extensión pide al compilador Harbour que revise cada archivo al abrirlo y
al guardarlo, y muestra los errores y avisos directamente en las líneas.

## Cómo funciona

1. Abres o guardas un `.prg`.
2. La extensión ejecuta el compilador sobre ese archivo solo para revisarlo (`harbour -s`: no se
   escribe ningún `.c` ni `.obj`), con el nivel de avisos y las carpetas de include de tu
   configuración.
3. Cada mensaje del compilador se convierte en un subrayado en su línea y en un elemento del panel
   **Problemas** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Errores en rojo, avisos en amarillo.
   Una variable que nunca se usa aparece atenuada.

## Configúralo

| Configuración | Qué poner |
| :------------ | :-------- |
| `harbour.validating` | `true` (predeterminado) revisa los archivos; `false` desactiva la revisión. |
| `harbour.compilerExecutable` | El compilador: `harbour` cuando está en el `PATH`, o la ruta completa (`C:\harbour\bin\harbour.exe`). |
| `harbour.extraIncludePaths` | Las carpetas de tus `.ch`, un elemento por carpeta (`C:\fwh\include`). Sin ellas, las líneas `#include` dan errores *Cannot open ...*. |
| `harbour.warningLevel` | De `0` (sin avisos) a `3` (todos los avisos); predeterminado `1`. Los niveles `2` y `3` avisan de variables declaradas y nunca usadas. |
| `harbour.extraOptions` | Otras opciones para el compilador, separadas por espacios (`-DDEBUG -ge1`). |

Ponlas en la configuración del **Workspace**, para que todo el equipo revise el código igual. Un
`.vscode/settings.json` podría ser así:

```json
{
  "harbour.compilerExecutable": "C:\\harbour\\bin\\harbour.exe",
  "harbour.extraIncludePaths": ["C:\\harbour\\include", "C:\\fwh\\include"],
  "harbour.warningLevel": 2
}
```

## Cuando no funciona

- **Ningún subrayado**: comprueba que `harbour.validating` está activado y que el compilador se
  ejecuta: abre un terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) y escribe la ruta de
  `harbour.compilerExecutable` seguida de `-build`. Si el terminal no lo encuentra, corrige la ruta en
  la configuración.
- **"Cannot open include file"**: añade la carpeta de ese `.ch` a `harbour.extraIncludePaths`.
- **Demasiados avisos en código antiguo**: baja `harbour.warningLevel`.
