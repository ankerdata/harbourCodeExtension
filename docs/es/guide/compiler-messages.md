# Explicación de los mensajes del compilador

## Por qué

Un mensaje como `W0001 Ambiguous reference: 'cTitle'` dice *qué* encontró el compilador, pero no *por qué*
importa ni *cómo* corregirlo. Un principiante tiene que buscar en internet; un desarrollador con
experiencia sigue corrigiendo el mismo aviso a mano cien veces.

## Qué hace

Para los mensajes más comunes hay una página que explica qué significa el mensaje, por qué ocurre y cómo
corregirlo, con un ejemplo. Y la bombilla ofrece la corrección.

- **En el hover**: pasa el ratón sobre el subrayado. Debajo del mensaje del compilador viene la
  explicación, con los nombres de tu código en el ejemplo.
- **El código es un enlace** (`W0001`) a la página, en el hover, en el panel Problemas y en *View Problem*
  (<kbd>Alt</kbd>+<kbd>F8</kbd>).
- **Idioma**: inglés o portugués de Brasil, según VS Code o la configuración
  `harbour.diagnostics.explanationLanguage` (`auto`, `en`, `pt-br`). El hover tiene una línea
  **Language: English | Português** que lo cambia al momento.

Hay páginas para `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` y `F0029`.

[![Ratón sobre un nombre subrayado: debajo del mensaje W0001 viene su explicación, con la línea Language para cambiar entre inglés y portugués](/images/compiler-message-hover.png)](/images/compiler-message-hover.png)

## Correcciones rápidas

Pon el cursor sobre el subrayado y pulsa <kbd>Ctrl</kbd>+<kbd>.</kbd> (o haz clic en la bombilla):

[![Ctrl+. en la advertencia abre las correcciones rápidas: declarar MEMVAR en la rutina o en el archivo, escribir M->nombre o explicar W0001](/images/compiler-message-quick-fix.png)](/images/compiler-message-quick-fix.png)

| Código | Correcciones ofrecidas |
| :----- | :--------------------- |
| `W0001`, `W0002` *Ambiguous reference* | Declarar `MEMVAR nombre` en esta rutina, o en todo el archivo; escribir `M->nombre` |
| `W0003` *Variable declared but not used* | Quitar la variable de su declaración `LOCAL` / `STATIC` |
| `W0032` *Variable is assigned but not used* | Quitar el valor inicial (`LOCAL lHallado := .F.` → `LOCAL lHallado`) |
| `F0029` *Can't open #include file* | Abrir la configuración `harbour.extraIncludePaths` |
| Todo código con página | **Explain**: abre la página |

::: tip
Lee la explicación antes de aplicar una corrección. A veces un aviso señala un error real (un nombre de
variable mal escrito), y la corrección correcta no es silenciarlo.
:::
