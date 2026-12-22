# Escribiendo código

## Colores (resaltado de sintaxis)

Los archivos `.prg`, `.ch` y los demás fuentes Harbour se colorean: comandos, cadenas, números,
comentarios y líneas del preprocesador. Funciona en cuanto se abre el archivo; no hay nada que
configurar. Si no aparecen los colores, revisa el lenguaje en la esquina inferior derecha de la
ventana: haz clic y elige **Harbour**.

[![VS Code con un .prg abierto; el lenguaje del archivo, Harbour, está marcado en la esquina inferior derecha de la ventana y ampliado](/images/editing-language-mode.png)](/images/editing-language-mode.png)

## Snippets

Un snippet escribe un bloque entero por ti. Escribe su prefijo y elígelo en la lista (o pulsa
<kbd>Tab</kbd>); después, <kbd>Tab</kbd> salta al siguiente lugar que rellenar.

| Escribe | Genera |
| :------ | :----- |
| `if` | `IF ... ENDIF` |
| `for` | `FOR ... NEXT` |
| `for each` | `FOR EACH ... NEXT` |
| `do while` | `DO WHILE ... ENDDO` |
| `do case` | `DO CASE ... ENDCASE` |
| `switch` | `SWITCH ... ENDSWITCH` |
| `try` | `TRY ... CATCH ... END` |

[![Al escribir "for", la lista muestra los snippets FOR y FOR EACH](/images/editing-snippet.png)](/images/editing-snippet.png)

## Autocompletado

Mientras escribes, una lista sugiere las funciones, variables, clases y palabras clave que encajan.
Ábrela tú mismo con <kbd>Ctrl</kbd>+<kbd>Espacio</kbd>. Dentro de los paréntesis de una llamada se
muestran los parámetros de la función; al pasar el ratón sobre un nombre se ve su declaración.

## Bloques correspondientes

Con `harbour.decorator` activado (el valor predeterminado), poner el cursor en un `IF` resalta su
`ELSE`, su `ENDIF` y las demás palabras del mismo bloque, y lo mismo para `FOR`/`NEXT`,
`DO WHILE`/`ENDDO`, `DO CASE`/`ENDCASE` y los demás. Los bloques también se pueden plegar con las
flechas junto a los números de línea.

[![Con el cursor en IF, las palabras IF, ELSE y ENDIF del mismo bloque quedan resaltadas](/images/editing-matching-blocks.png)](/images/editing-matching-blocks.png)
