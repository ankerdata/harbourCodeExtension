# Revisando el código (validación)

## Por qué

Un error encontrado mientras escribes cuesta segundos; el mismo error encontrado con el programa en marcha
cuesta mucho más. La extensión pide al compilador Harbour que revise cada archivo al abrirlo y al
guardarlo, y muestra los errores y avisos directamente en las líneas.

## Cómo funciona

1. Abres o guardas un `.prg`.
2. La extensión ejecuta el compilador sobre ese archivo solo para revisarlo (`harbour -s`: no se escribe
   ningún `.c` ni `.obj`), con el nivel de avisos y las carpetas de include de tu configuración.
3. Cada mensaje del compilador se convierte en un subrayado en su línea y en un elemento del panel
   **Problemas** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Errores en rojo, avisos en amarillo. Una
   variable que nunca se usa aparece atenuada. Un mensaje sobre un archivo de include se muestra en ese
   archivo.
4. Cuando cambias una configuración de la validación, los archivos abiertos se revisan de nuevo al momento.

[![Una advertencia del compilador subrayada en amarillo en el editor, y las mismas advertencias en el panel Problems](/images/validation-warnings.png)](/images/validation-warnings.png)

## Configúralo

| Configuración | Qué poner |
| :------------ | :-------- |
| `harbour.validating` | `true` (predeterminado) revisa los archivos; `false` desactiva la revisión. |
| `harbour.compilerExecutable` | El compilador. Un nombre solo (`harbour`, el predeterminado) se busca en el `PATH`; si no, una ruta. Una ruta relativa parte de la carpeta del workspace, y se puede usar `${workspaceFolder}`. |
| `harbour.extraIncludePaths` | Las carpetas de tus `.ch`, un elemento por carpeta. Una ruta relativa parte de la carpeta del workspace, y se puede usar `${workspaceFolder}`. La carpeta del propio archivo se busca siempre. |
| `harbour.warningLevel` | De `0` (sin avisos) a `3` (todos los avisos); predeterminado `1`. Los niveles `2` y `3` avisan de variables declaradas y nunca usadas. |
| `harbour.extraOptions` | Otras opciones para el compilador, separadas por espacios (`-DDEBUG -ge1`). |
| `harbour.validation.ignoreWarnings` | Avisos que no se muestran, por código: `["W0001"]`. Ver abajo. |

[![Editor de configuración en la pestaña Workspace, buscando harbour.compilerExecutable, con el ajuste marcado](/images/validation-settings.png)](/images/validation-settings.png)

Un proyecto con los fuentes en subcarpetas y el compilador junto a la carpeta del proyecto:

```jsonc
// .vscode/settings.json
{
  "harbour.validating": true,
  "harbour.compilerExecutable": "../harbour/bin/harbour.exe",
  "harbour.extraIncludePaths": [
    "include",
    "${workspaceFolder}/../harbour/include"
  ],
  "harbour.warningLevel": 3
}
```

Las dos rutas de include funcionan igual para `main.prg` en la raíz del workspace y para
`modules/sales/invoice.prg` en una subcarpeta.

## Ocultar un tipo de aviso

El código antiguo suele tener cientos de un aviso que no puedes corregir ahora, y esconden los avisos que
importan. Todo mensaje del compilador empieza con un código: en `W0001  Ambiguous reference: 'cTitle'` el
código es `W0001`. Para no mostrarlo, añade el código a `harbour.validation.ignoreWarnings`:

```jsonc
{
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"]
}
```

- En el editor de configuración, haz clic en **Add Item** una vez por código (`W0001`, después `W0032`).
  Una lista entera escrita en un solo elemento (`W0001, W0032`) también funciona.
- Los códigos no distinguen mayúsculas de minúsculas. Solo se pueden ocultar avisos; los errores siempre
  se muestran, porque un archivo con un error no compila.
- `harbour.warningLevel` elige avisos por nivel y no puede elegir uno solo: `W0001` aparece desde el nivel
  1, así que bajar el nivel no lo quita, y el nivel `0` quita todos los avisos.
- Para ocultar un aviso solo de la lista del panel Problemas, manteniendo el subrayado, escribe `!W0001`
  en el filtro del panel.

| Código | Mensaje | Significado |
| :----- | :------ | :---------- |
| `W0001` | Ambiguous reference | Un nombre sin declarar que puede ser una variable de memoria o un campo; decláralo con `MEMVAR` / `FIELD`, o escribe `M->nombre` |
| `W0003` | Variable declared but not used | Un `LOCAL` o parámetro que nunca se usa |
| `W0004` | Codeblock parameter declared but not used | Un parámetro de `{|x| ... }` que el bloque no usa |
| `W0032` | Variable is assigned but not used | El valor asignado en la línea entre paréntesis nunca se lee |

Cada uno tiene explicación y correcciones rápidas: consulta [Explicación de los mensajes del compilador](./compiler-messages).

## Avisos sobre código que no escribiste

Algunos comandos crean código por ti (el preprocesador), y ese código puede tener un parámetro que no usa,
como el `Self` del bloque que crea el `ON INIT` de FiveWin. Un aviso sobre un nombre que solo existe
después del preprocesador no se puede corregir en tu fuente, así que no se muestra.

## Cuando no funciona

- **Ningún subrayado**: comprueba que `harbour.validating` está activado y que el compilador se ejecuta:
  abre un terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) y escribe la ruta de `harbour.compilerExecutable`
  seguida de `-build`. Si el terminal no lo encuentra, corrige la ruta en la configuración.
- **"Cannot open include file"**: añade la carpeta de ese `.ch` a `harbour.extraIncludePaths`.
- **Demasiados avisos en código antiguo**: oculta el código más ruidoso con `harbour.validation.ignoreWarnings`.
