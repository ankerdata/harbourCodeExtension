# Configuración

La configuración se cambia en **Archivo → Preferencias → Configuración** (<kbd>Ctrl</kbd>+<kbd>,</kbd>):
busca `harbour` para verla toda. Elige la pestaña **Workspace** para la configuración de un proyecto
(guardada en `.vscode/settings.json` y compartida con el equipo) y la pestaña **Usuario** para la tuya.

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

## Toda la configuración

Esta lista se genera a partir del código de la extensión (`client/package.json`), así que siempre coincide con la versión instalada. Las páginas de la guía explican cada función con ejemplos: [Revisando el código](../guide/validation), [Formateando el código](../guide/formatting).

<SettingsTable lang="es" />
