# Explicação das mensagens do compilador

## Por quê

Uma mensagem como `W0001 Ambiguous reference: 'cTitle'` diz *o que* o compilador achou, mas não *por
que* importa nem *como* corrigir. Um iniciante precisa pesquisar na internet; um desenvolvedor
experiente ainda corrige o mesmo aviso à mão cem vezes.

## O que faz

Para as mensagens mais comuns há uma página que explica o que a mensagem significa, por que acontece e
como corrigir, com um exemplo. E a lâmpada oferece a correção.

- **No hover**: passe o mouse no sublinhado. Abaixo da mensagem do compilador vem a explicação, com os
  nomes do seu código no exemplo.
- **O código é um link** (`W0001`) para a página, no hover, no painel Problemas e no *View Problem*
  (<kbd>Alt</kbd>+<kbd>F8</kbd>).
- **Idioma**: inglês ou português do Brasil, conforme o VS Code ou a configuração
  `harbour.diagnostics.explanationLanguage` (`auto`, `en`, `pt-br`). O hover tem uma linha
  **Language: English | Português** que troca na hora.

Há páginas para `W0001`, `W0002`, `W0003`, `W0004`, `W0032`, `W0033` e `F0029`.

[![Mouse sobre um nome sublinhado: abaixo da mensagem W0001 vem a explicação dela, com a linha Language para trocar entre inglês e português](/images/compiler-message-hover.png)](/images/compiler-message-hover.png)

## Correções rápidas

Ponha o cursor no sublinhado e tecle <kbd>Ctrl</kbd>+<kbd>.</kbd> (ou clique na lâmpada):

[![Ctrl+. no aviso abre as correções rápidas: declarar MEMVAR na rotina ou no arquivo, escrever M->nome, ou explicar o W0001](/images/compiler-message-quick-fix.png)](/images/compiler-message-quick-fix.png)

| Código | Correções oferecidas |
| :----- | :------------------- |
| `W0001`, `W0002` *Ambiguous reference* | Declarar `MEMVAR nome` nesta rotina, ou no arquivo inteiro; escrever `M->nome` |
| `W0003` *Variable declared but not used* | Tirar a variável da declaração `LOCAL` / `STATIC` |
| `W0032` *Variable is assigned but not used* | Tirar o valor inicial (`LOCAL lAchou := .F.` → `LOCAL lAchou`) |
| `F0029` *Can't open #include file* | Abrir a configuração `harbour.extraIncludePaths` |
| Todo código com página | **Explain**: abre a página |

::: tip
Leia a explicação antes de aplicar uma correção. Um aviso às vezes aponta um erro de verdade (um nome
de variável digitado errado), e a correção certa não é calar o aviso.
:::
