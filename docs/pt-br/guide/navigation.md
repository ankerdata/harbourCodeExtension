# Navegando pelo código

Num projeto com centenas de arquivos, achar onde uma função está escrita, ou todos os lugares que a
chamam, pesquisando texto é lento e deixa casos de fora. O servidor de linguagem da extensão lê os
fontes do workspace e responde a essas perguntas direto.

| Para | Faça |
| :--- | :--- |
| Ir para onde uma função, classe ou variável é declarada | <kbd>F12</kbd>, ou <kbd>Ctrl</kbd>+clique no nome |
| Ver todos os lugares que a usam | <kbd>Shift</kbd>+<kbd>F12</kbd> (Localizar Todas as Referências) |
| Renomear em todos os lugares | <kbd>F2</kbd> no nome, digite o nome novo, <kbd>Enter</kbd> |
| Listar as funções e classes do arquivo | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> (ou <kbd>Ctrl</kbd>+<kbd>P</kbd> e `@`) |
| Achar uma função ou classe do projeto inteiro | <kbd>Ctrl</kbd>+<kbd>T</kbd> (ou <kbd>Ctrl</kbd>+<kbd>P</kbd> e `#`) |
| Destacar todos os usos de um nome no arquivo | Ponha o cursor nele: leituras e gravações são marcadas |
| Ver a declaração e os parâmetros | Passe o mouse sobre o nome; dentro dos `( )` de uma chamada aparecem os parâmetros |

[![Shift+F12 numa função abre as referências no próprio editor, com a lista de arquivos à direita](/images/navigation-references.png)](/images/navigation-references.png)

## Renomear

Renomear (<kbd>F2</kbd>) conhece o alcance de cada nome:

- um `LOCAL` ou um parâmetro é renomeado só dentro da sua função;
- um `STATIC` de um arquivo, só naquele arquivo;
- uma função pública, uma classe, um método ou uma `DATA`, em todos os arquivos do workspace.

Antes de aplicar, o VS Code pode mostrar uma prévia de cada mudança (<kbd>Shift</kbd>+<kbd>Enter</kbd>).

[![F2 no nome de uma função abre a caixa para digitar o novo nome](/images/navigation-rename.png)](/images/navigation-rename.png)

## Quais arquivos são lidos

O servidor de linguagem lê os arquivos da pasta aberta e das subpastas, e os includes que encontrar.
`harbour.workspaceDepth` limita quantos níveis de subpastas são lidos em workspaces grandes. Pastas
ocultas (`.git`, `.vscode`) e `node_modules` são puladas.
