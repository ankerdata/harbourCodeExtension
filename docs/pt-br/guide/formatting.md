# Formatando o código

## Por quê

Código lido por muita gente fica mais fácil de acompanhar quando todos indentam do mesmo jeito. O
formatador faz isso por você, seguindo as regras do seu time.

## Formatar um arquivo

- **Formatar Documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> (ou botão direito → *Formatar Documento*).
- Para formatar sempre que salvar, ligue a configuração do VS Code `editor.formatOnSave` para os
  arquivos Harbour.

## Escolha o estilo

Rode **Harbour: setup code style** (Paleta de Comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>):
uma página mostra as opções ao lado de um exemplo que muda conforme você escolhe. As escolhas são
gravadas nas configurações abaixo.

| Configuração | Padrão | O que faz |
| :----------- | :----- | :-------- |
| `harbour.formatter.indent.funcBody` | `true` | Indenta o corpo de funções e procedures |
| `harbour.formatter.indent.variables` | `true` | Indenta `LOCAL`, `PRIVATE`... dentro da função |
| `harbour.formatter.indent.logical` | `true` | Indenta dentro do `IF` |
| `harbour.formatter.indent.cycle` | `true` | Indenta dentro do `FOR` e do `WHILE` |
| `harbour.formatter.indent.switch` | `true` | Indenta dentro do `SWITCH` e do `DO CASE` |
| `harbour.formatter.indent.case` | `true` | Indenta o corpo de cada `CASE` |
| `harbour.formatter.replace.not` | `use !` | `.NOT.` vira `!` (`use !`), o contrário (`use .not.`), ou fica como está (`ignore`) |
| `harbour.formatter.replace.asterisk` | `use //` | Uma linha de comentário começando com `*` vira `//`, `*` ou `&&`, ou fica como está |
| `harbour.formatter.replace.amp` | `use //` | Um comentário com `&&` vira `//`, ou fica como está |
