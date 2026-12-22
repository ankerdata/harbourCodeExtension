# Escrevendo código

## Cores (realce de sintaxe)

Arquivos `.prg`, `.ch` e os outros fontes Harbour ganham cores para comandos, textos, números,
comentários e linhas do pré-processador. Funciona assim que o arquivo abre; não há o que configurar.
Se as cores não aparecem, confira a linguagem no canto inferior direito da janela: clique nela e
escolha **Harbour**.

[![VS Code com um .prg aberto; a linguagem do arquivo, Harbour, está marcada no canto inferior direito da janela e ampliada](/images/editing-language-mode.png)](/images/editing-language-mode.png)

## Snippets

Um snippet escreve um bloco inteiro para você. Digite o prefixo e escolha na lista (ou tecle
<kbd>Tab</kbd>); depois, <kbd>Tab</kbd> pula para o próximo lugar a preencher.

| Digite | Escreve |
| :----- | :------ |
| `if` | `IF ... ENDIF` |
| `for` | `FOR ... NEXT` |
| `for each` | `FOR EACH ... NEXT` |
| `do while` | `DO WHILE ... ENDDO` |
| `do case` | `DO CASE ... ENDCASE` |
| `switch` | `SWITCH ... ENDSWITCH` |
| `try` | `TRY ... CATCH ... END` |

[![Ao digitar "for", a lista mostra os snippets FOR e FOR EACH](/images/editing-snippet.png)](/images/editing-snippet.png)

## Autocompletar

Enquanto você digita, uma lista sugere as funções, variáveis, classes e palavras-chave que cabem
ali. Abra a lista você mesmo com <kbd>Ctrl</kbd>+<kbd>Espaço</kbd>. Dentro dos parênteses de uma
chamada aparecem os parâmetros da função; passar o mouse sobre um nome mostra a declaração dele.

## Blocos correspondentes

Com `harbour.decorator` ligado (o padrão), pôr o cursor num `IF` destaca o `ELSE`, o `ENDIF` e as
outras palavras do mesmo bloco, e o mesmo vale para `FOR`/`NEXT`, `DO WHILE`/`ENDDO`,
`DO CASE`/`ENDCASE` e os outros. Os blocos também podem ser recolhidos pelas setas ao lado dos
números das linhas.

[![Com o cursor no IF, as palavras IF, ELSE e ENDIF do mesmo bloco ficam destacadas](/images/editing-matching-blocks.png)](/images/editing-matching-blocks.png)
