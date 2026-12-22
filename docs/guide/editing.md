# Writing code

## Colors (syntax highlighting)

Files `.prg`, `.ch` and the other Harbour sources get colors for commands, strings, numbers,
comments and preprocessor lines. It works as soon as the file is open; nothing to set up. When the
colors do not appear, check the language in the bottom right corner of the window: click it and
choose **Harbour**.

[![VS Code with a .prg open; the language of the file, Harbour, is marked in the bottom right corner of the window and shown enlarged](/images/editing-language-mode.png)](/images/editing-language-mode.png)

## Snippets

A snippet writes a whole block for you. Type its prefix and choose it in the list (or press
<kbd>Tab</kbd>); then <kbd>Tab</kbd> jumps to the next place to fill in.

| Type | Writes |
| :--- | :----- |
| `if` | `IF ... ENDIF` |
| `for` | `FOR ... NEXT` |
| `for each` | `FOR EACH ... NEXT` |
| `do while` | `DO WHILE ... ENDDO` |
| `do case` | `DO CASE ... ENDCASE` |
| `switch` | `SWITCH ... ENDSWITCH` |
| `try` | `TRY ... CATCH ... END` |

[![Typing "for" opens the list with the snippets FOR and FOR EACH](/images/editing-snippet.png)](/images/editing-snippet.png)

## Completion

While you type, a list suggests the functions, variables, classes and keywords that fit. Open it
yourself with <kbd>Ctrl</kbd>+<kbd>Space</kbd>. Inside the parentheses of a call, the parameters of
the function are shown (signature help); hovering a name shows its declaration.

## Matching blocks

With `harbour.decorator` on (the default), placing the cursor on `IF` highlights its `ELSE`, `ENDIF`
and the other words of the same block, and the same for `FOR`/`NEXT`, `DO WHILE`/`ENDDO`,
`DO CASE`/`ENDCASE` and the others. Blocks can also be folded with the arrows next to the line
numbers.

[![With the cursor on IF, the words IF, ELSE and ENDIF of the same block are highlighted](/images/editing-matching-blocks.png)](/images/editing-matching-blocks.png)
