# Conferindo o código (validação)

## Por quê

Um erro achado enquanto você escreve custa segundos; o mesmo erro achado com o programa rodando custa
muito mais. A extensão pede ao compilador Harbour que confira cada arquivo quando você o abre e quando
salva, e mostra os erros e avisos direto nas linhas.

## Como funciona

1. Você abre ou salva um `.prg`.
2. A extensão roda o compilador nesse arquivo só para conferir (`harbour -s`: nenhum `.c` ou `.obj` é
   gravado), com o nível de aviso e as pastas de include das suas configurações.
3. Cada mensagem do compilador vira um sublinhado na linha dela e um item no painel **Problemas**
   (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>). Erros em vermelho, avisos em amarelo. Uma variável
   que nunca é usada aparece apagada. Uma mensagem sobre um arquivo de include aparece nesse arquivo.
4. Quando você muda uma configuração da validação, os arquivos abertos são conferidos de novo na hora.

[![Um aviso do compilador sublinhado em amarelo no editor, e os mesmos avisos no painel Problems](/images/validation-warnings.png)](/images/validation-warnings.png)

## Configure

| Configuração | O que colocar |
| :----------- | :------------ |
| `harbour.validating` | `true` (padrão) confere os arquivos; `false` desliga a conferência. |
| `harbour.compilerExecutable` | O compilador. Um nome sozinho (`harbour`, o padrão) é procurado no `PATH`; senão, um caminho. Um caminho relativo parte da pasta do workspace, e dá para usar `${workspaceFolder}`. |
| `harbour.extraIncludePaths` | As pastas dos seus `.ch`, um item por pasta. Um caminho relativo parte da pasta do workspace, e dá para usar `${workspaceFolder}`. A pasta do próprio arquivo é sempre pesquisada. |
| `harbour.warningLevel` | De `0` (sem avisos) a `3` (todos os avisos); padrão `1`. Os níveis `2` e `3` avisam de variáveis declaradas e nunca usadas. |
| `harbour.extraOptions` | Outras opções para o compilador, separadas por espaço (`-DDEBUG -ge1`). |
| `harbour.validation.ignoreWarnings` | Avisos que não são mostrados, pelo código: `["W0001"]`. Veja abaixo. |

[![Editor de configurações na aba Workspace, pesquisando harbour.compilerExecutable, com a configuração marcada](/images/validation-settings.png)](/images/validation-settings.png)

Um projeto com os fontes em subpastas e o compilador ao lado da pasta do projeto:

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

Os dois caminhos de include funcionam igual para o `main.prg` no topo do workspace e para o
`modules/sales/invoice.prg` numa subpasta.

## Escondendo um tipo de aviso

Código antigo costuma ter centenas de um aviso que você não consegue corrigir agora, e eles escondem
os avisos que importam. Toda mensagem do compilador começa com um código: em
`W0001  Ambiguous reference: 'cTitle'` o código é `W0001`. Para não mostrá-lo, acrescente o código em
`harbour.validation.ignoreWarnings`:

```jsonc
{
  "harbour.warningLevel": 3,
  "harbour.validation.ignoreWarnings": ["W0001"]
}
```

- No editor de configurações, clique em **Add Item** uma vez por código (`W0001`, depois `W0032`). Uma
  lista inteira digitada num item só (`W0001, W0032`) também funciona.
- Os códigos não diferenciam maiúsculas de minúsculas. Só avisos podem ser escondidos; os erros sempre
  aparecem, porque um arquivo com erro não compila.
- O `harbour.warningLevel` escolhe avisos por nível e não consegue escolher um só: o `W0001` aparece do
  nível 1 em diante, então baixar o nível não o tira, e o nível `0` tira todos os avisos.
- Para esconder um aviso só da lista do painel Problemas, mantendo o sublinhado, digite `!W0001` no
  filtro do painel.

| Código | Mensagem | Significado |
| :----- | :------- | :---------- |
| `W0001` | Ambiguous reference | Um nome não declarado que pode ser uma variável de memória ou um campo; declare com `MEMVAR` / `FIELD`, ou escreva `M->nome` |
| `W0003` | Variable declared but not used | Um `LOCAL` ou parâmetro que nunca é usado |
| `W0004` | Codeblock parameter declared but not used | Um parâmetro de `{|x| ... }` que o bloco não usa |
| `W0032` | Variable is assigned but not used | O valor atribuído na linha entre parênteses nunca é lido |

Cada um tem explicação e correções rápidas: veja [Explicação das mensagens do compilador](./compiler-messages).

## Avisos sobre código que você não escreveu

Alguns comandos criam código para você (o pré-processador), e esse código pode ter um parâmetro que não
usa, como o `Self` do bloco que o `ON INIT` do FiveWin cria. Um aviso sobre um nome que só existe depois
do pré-processador não tem como ser corrigido no seu fonte, então não é mostrado.

## Quando não funciona

- **Nenhum sublinhado**: confira se `harbour.validating` está ligado e se o compilador roda: abra um
  terminal (<kbd>Ctrl</kbd>+<kbd>'</kbd>) e digite o caminho de `harbour.compilerExecutable` seguido
  de `-build`. Se o terminal não o encontrar, corrija o caminho na configuração.
- **"Cannot open include file"**: acrescente a pasta desse `.ch` em `harbour.extraIncludePaths`.
- **Avisos demais em código antigo**: esconda o código mais barulhento com `harbour.validation.ignoreWarnings`.
