# Formatando o código

## Por quê

Código lido por muita gente fica mais fácil de acompanhar quando todos escrevem do mesmo jeito: a mesma
indentação, palavras-chave na mesma caixa, os mesmos espaços. O formatador faz isso por você, seguindo
as regras do seu time, sem ferramentas externas.

## Formate o código

| Para | Faça |
| :--- | :--- |
| Formatar o arquivo inteiro | **Formatar Documento**: <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> |
| Formatar só as linhas selecionadas | **Formatar Seleção**: <kbd>Ctrl</kbd>+<kbd>K</kbd> <kbd>Ctrl</kbd>+<kbd>F</kbd> |
| Formatar ao salvar | Ligue `editor.formatOnSave` para os arquivos Harbour |
| Formatar ao salvar só as linhas que você mudou | Ponha também `editor.formatOnSaveMode` em `modifications` |

::: tip Arquivos antigos
Formatar um arquivo antigo inteiro ao salvar transforma a mudança de uma linha num diff enorme que
ninguém consegue revisar. Com `modifications`, só as linhas que você mudou são formatadas; o VS Code
acha essas linhas pelo Git, então o arquivo precisa estar num repositório Git.
:::

## Configure passo a passo

1. Abra um `.prg` e tecle <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>. Se o VS Code perguntar qual
   formatador usar, escolha esta extensão.
2. Escolha as regras: rode **Harbour: setup code style** (Paleta de Comandos) e ligue as que o seu time
   usa, ou escreva-as no `.vscode/settings.json`. Só a indentação vem ligada.
3. Ligue **Format On Save** e ponha **Format On Save Mode** em `modifications`.
4. Mude uma linha de um arquivo antigo e salve: só essa linha deve mudar.

[![Paleta de comandos com o comando Harbour: setup code style](/images/formatting-setup-code-style.png)](/images/formatting-setup-code-style.png)

```json
{
  "[harbour]": {
    "editor.formatOnSave": true,
    "editor.formatOnSaveMode": "modifications"
  },
  "harbour.formatter.case.commands": "upperCase",
  "harbour.formatter.spaces.parentheses": true,
  "harbour.formatter.spaces.assignment": true,
  "harbour.formatter.spaces.comma": true,
  "harbour.formatter.blankLine.beforeReturn": true
}
```

## As regras

| Configuração | O que faz |
| :----------- | :-------- |
| `harbour.formatter.indent.*` | Indentação do corpo das funções, `IF`, `FOR`, `DO CASE`, `TRY`... Linhas que continuam um comando (terminando com `;`) mantêm o alinhamento. |
| `harbour.formatter.case.commands` | `upperCase` ou `lowerCase` para palavras-chave (`IF`, `LOCAL`, `RETURN`), `.T.`, `.AND.`, `NIL` e as palavras dos comandos dos seus includes (`REDEFINE`, `DEFINE DIALOG`, `ID`, `OF`...). |
| `harbour.formatter.case.directives` | `upperCase` ou `lowerCase` para `#include`, `#define`... |
| `harbour.formatter.spaces.parentheses` | `Foo(a)` vira `Foo( a )`, em chamadas e declarações. `Foo()` e `(a + b)` não mudam. |
| `harbour.formatter.spaces.assignment` | `x:=1` vira `x := 1` (também `+=`, `-=`...). |
| `harbour.formatter.spaces.comma` | `Foo(a,b)` vira `Foo(a, b)`. |
| `harbour.formatter.blankLine.beforeReturn` | Uma linha em branco antes do `RETURN` que termina uma função. |
| `harbour.formatter.replace.*` | Troca `.not.` e `!`, e os marcadores de comentário `*`, `//`, `&&`. |

Textos, comentários e blocos `TEXT ... ENDTEXT` nunca mudam. As palavras dos comandos vêm das regras
`#command` / `#xcommand` dos includes do arquivo; uma variável ou função com o mesmo nome de uma palavra
de comando (`data := 1`, `oObj:end()`) mantém a caixa.

**Antes**

```harbour
function soma(nA,nB)
local nTotal:=nA+nB
if nTotal > 10 .and. lLimite
nTotal:=10
endif
return nTotal
```

**Depois**

```harbour
FUNCTION soma( nA, nB )
    LOCAL nTotal := nA+nB
    IF nTotal > 10 .AND. lLimite
        nTotal := 10
    ENDIF

RETURN nTotal
```

## Quando a formatação não acontece

| Problema | O que conferir |
| :------- | :------------- |
| Nada muda ao salvar | `editor.formatOnSave` está ligado para `[harbour]`, e esta extensão é o formatador padrão (`editor.defaultFormatter`). |
| O arquivo inteiro muda ao salvar | `editor.formatOnSaveMode` está em `file`; use `modifications` (precisa de Git). |
| Uma palavra de comando não muda de caixa | O `.ch` com o `#xcommand` dela não é achado: confira o `#include` do arquivo e o `harbour.extraIncludePaths`. |
