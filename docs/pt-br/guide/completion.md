# Autocompletar membros de classe

## Por quê

Quando você digita `oBrw:` o editor mostra uma lista do que dá para escrever em seguida. Sem este
recurso, a lista tem **todos** os métodos e dados de **todas** as classes do projeto: centenas de nomes,
a maioria de outras classes. É fácil escolher um nome que o objeto não tem, e você só descobre quando o
programa para com *"Message not found"*.

## O que faz

Depois de `oObjeto:` a lista tem só os membros da classe daquele objeto **e das classes pai**. Quando a
classe não é achada, a lista é a antiga (todos os membros), então nada se perde.

Dentro de um comando (`REDEFINE GET ... |`), <kbd>Ctrl</kbd>+<kbd>Espaço</kbd> lista primeiro as
**cláusulas** desse comando, lidas da regra `#xcommand` dele.

## Experimente

```harbour
LOCAL oFont := TFont():New( "Tahoma", 0, -11 )
oFont:
```

Depois do `:` a lista abre (ou tecle <kbd>Ctrl</kbd>+<kbd>Espaço</kbd>) só com os membros de `TFont`.
Classes escritas no seu projeto funcionam sem configurar nada.

[![Depois de oInvoice: a lista tem só os métodos e dados da classe TInvoice](/images/completion-members.png)](/images/completion-members.png)

## Classes de uma biblioteca (o FiveWin, por exemplo)

Os fontes de uma biblioteca costumam ficar fora da pasta do projeto. Diga à extensão onde eles estão:

1. <kbd>Ctrl</kbd>+<kbd>,</kbd> → **Workspace** → pesquise `harbour.libraryPaths` → **Edit in settings.json**.
2. Acrescente a pasta com os `.prg` da biblioteca:

   ```json
   {
     "harbour.libraryPaths": ["C:\\fwh\\source"]
   }
   ```

   Um caminho relativo parte da pasta do workspace (`"..\\fwh\\source"`).
3. Espere alguns segundos: a pasta é lida uma vez, em segundo plano.

Agora `oDlg:` depois de `DEFINE DIALOG oDlg` mostra os membros de `TDialog` e de `TWindow`, a classe pai.

## Como a classe de um objeto é achada

| Você escreveu | A classe é |
| :------------ | :--------- |
| `oBrw := TXBrowse():New( oDlg )` ou `oBrw := TXBrowse()` | `TXBrowse` |
| `LOCAL oFont AS CLASS TFont` | `TFont` (útil quando o objeto vem de um parâmetro) |
| `::` ou `Self` dentro de um `METHOD`; `::Super` | A classe daquele método; a classe pai |
| `DEFINE DIALOG oDlg ...` | A classe que o comando cria, lida da regra `#xcommand` dele |
| `oDs := CriaDataSet()` | A classe do objeto que a função devolve com `RETURN` |
| `oBrw:AddColumn():Header( 'x' ):` | A classe que cada método devolve (`RETURN Self`, um `CONSTRUCTOR`...) |
| `oBrw:oFont:` | A classe da `DATA oFont` (`AS CLASS TFont`, ou o objeto criado nela) |

## Cláusulas dos comandos

Com o cursor dentro de um comando, tecle <kbd>Ctrl</kbd>+<kbd>Espaço</kbd>:

1. As cláusulas do comando aparecem primeiro na lista.
2. Escolha uma: ela é escrita com um lugar para cada valor (`MAX_LENGTH nMaxLength`), já selecionado.
   Digite o valor e tecle <kbd>Tab</kbd> para ir ao próximo. Uma cláusula com uma lista fixa de palavras
   oferece a lista (`LAYOUT TOP|LEFT`).
3. As cláusulas já escritas no comando não são oferecidas de novo, e o comando pode continuar nas linhas
   seguintes com `;`.

Elas vêm dos `.ch` que o seu `.prg` inclui, então funcionam também com os seus comandos. Uma cláusula
nova num `.ch` aparece assim que o `.ch` é salvo.

[![Dentro do comando DEFINE INVOICE, Ctrl+Espaço lista primeiro as cláusulas dele: CURRENCY, CUSTOMER, DATE, PAID](/images/completion-clauses.png)](/images/completion-clauses.png)

## Quando a lista ainda mostra todos os membros

1. O objeto é criado no mesmo arquivo? Se ele vem de um parâmetro, declare:
   `LOCAL oBrw AS CLASS TXBrowse`.
2. A classe está numa biblioteca? Acrescente a pasta dela em `harbour.libraryPaths`.
3. O objeto é criado por um comando? O `.ch` desse comando tem de estar no `#include` do arquivo.
