# O código da tela

Como o editor escreve o `.prg` que abre a tela, mantém tela e código em dia e avisa de problemas antes de
o programa rodar.

## O .prg da tela

**Generate / update the .prg** escreve a função que abre o diálogo: as variáveis, o
`DEFINE DIALOG ... RESOURCE "NOME"`, a criação dos componentes sem janela e os `REDEFINE` dos controles na
ordem de tabulação.

[![O botão Generate / update the .prg na barra de ferramentas do editor, ampliado](/images/designer-generate-prg.png)](/images/designer-generate-prg.png)

[![O .prg gerado: entre // designer:begin e // designer:end, as variáveis, o DEFINE do dataset e do diálogo, e um REDEFINE por controle](/images/designer-prg-code.png)](/images/designer-prg-code.png)

- **Qual `.prg`**: o ligado ao diálogo (guardado no `.rc` como `// designer-prg: tela_cadastro.prg`). Sem
  ligação, o editor procura o `.prg` que tem `RESOURCE "NOME"` (e pergunta quando há mais de um), ou
  pergunta onde criar um novo.
- **Mais de um `.prg` para a mesma tela**: cada um é uma linha `// designer-prg:` no `.rc`. A barra mostra
  uma lista com eles, ao lado de **Open the .prg**: o selecionado é o que <kbd>F7</kbd> abre e
  <kbd>Shift</kbd>+<kbd>F7</kbd> gera. O último item, **New .prg file...**, cria outro.
- **O que é trocado**: só o código entre `// designer:begin NOME` e `// designer:end`. Todo o resto fica: o
  código depois das marcas (`ACTIVATE DIALOG ... ON INIT ...`), outras funções, comentários.
- **Um `.prg` sem as marcas da tela** (escrito à mão, ou um arquivo que já existe): nada é gravado antes de
  você escolher:

  | Escolha | O que acontece |
  | :------ | :------------- |
  | **Add a new function at the end of the file** | O código do arquivo fica. No fim vem a função que abre a tela (com as marcas), mais os `#include` que faltam. O nome é perguntado e não pode ser um que o arquivo já tem. |
  | **Insert at the cursor** | O arquivo abre e as marcas com o código vão para onde está o cursor. |
  | **Replace the whole file** | Depois de uma confirmação, todo o código do arquivo é apagado e a tela é gerada de novo (<kbd>Ctrl</kbd>+<kbd>Z</kbd> no editor do `.prg` desfaz enquanto não salvar). |
  | **New file...** | Cria outro `.prg` para a tela. O `.rc` guarda os dois, e a lista da barra escolhe qual usar. |

  <kbd>Esc</kbd> não muda nada. Daí em diante o arquivo tem as marcas e só é atualizado.
- **Ao salvar o `.rc`** (<kbd>Ctrl</kbd>+<kbd>S</kbd> no editor), ele pergunta se atualiza os `.prg` da
  tela: **Update**, **Always** (atualiza sem perguntar) ou **Never update** (para de perguntar; use o
  botão). Só acontece para um diálogo já ligado a um `.prg` com as marcas, então uma tela nova nunca é
  gravada de surpresa. A escolha é a configuração `harbour.designer.updatePrgOnSave` (`ask`, `always`,
  `never`).

Exemplo do que é gerado:

```harbour
FUNCTION Clientes()

    // designer:begin TELA_CADASTRO
    LOCAL oDlg
    LOCAL oDsCadastro
    LOCAL lAtivo := .F.

    DEFINE EXDATASET oDsCadastro ;
        TABLE 'clientes' ;
        KEY 'codigo'

    DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"

    REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg
    REDEFINE EXCHECKBOX VAR lAtivo ID 102 OF oDlg
    // designer:end

    ACTIVATE DIALOG oDlg CENTERED

RETURN NIL
```

## Do código de volta para a tela

As cláusulas também podem ser mudadas no código: escreva `MAX_LENGTH 40` num `REDEFINE` da região, ou mude
a `TABLE` do `DEFINE` de um dataset, e salve o `.prg`. O editor pergunta se atualiza a tela (**Update**,
**Always**, **Never update**; configuração `harbour.designer.updateRcOnSave`) e põe as cláusulas nos
controles do `.rc`: o painel de propriedades passa a mostrá-las, e o próximo **Generate / update the .prg**
as mantém.

- Cada linha da região é ligada ao controle pela página e pelo ID (`OF oDlg`, `OF oFld:Aba( 2 )` +
  `ID 101`), a um componente sem janela pela variável, e ao diálogo pelo `DEFINE` (o `TITLE`).
- O editor lembra a região da última sincronização, então sabe o que mudou onde: uma cláusula mudada só no
  código vai para a tela; mudada só na tela, o código a recebe na próxima atualização; **mudada nos dois**,
  ele pergunta qual manter (*Keep the code* / *Keep the screen*).
- Um `REDEFINE` de um ID que a tela não tem só recebe um aviso: acrescente o controle no editor, onde ele
  ganha lugar e tamanho. Código que não é `REDEFINE` nem `DEFINE` da tela, e tudo fora da região, nunca é lido.

Para usar só algumas linhas em outro `.prg`: selecione os controles e clique em **Copy REDEFINE** (a linha
`LOCAL` e um `REDEFINE` por controle vão para a área de transferência) ou **Insert REDEFINE** (escritos no
cursor do `.prg` aberto).

## Problemas encontrados enquanto você desenha

Alguns erros compilam mas quebram a tela só quando o programa a abre. O editor os procura a cada mudança da tela:

| Problema | Por que quebra |
| :------- | :------------- |
| Dois controles com os mesmos valores de um grupo de `uniqueClauses` da biblioteca (ex.: dois campos com `DATASET oDs FIELD 'nome'`) | Os dois ficam ligados à mesma coluna: perdem o valor. Só é conferido quando a biblioteca declara a regra |
| Dois controles com o mesmo ID num diálogo ou página | O `REDEFINE ... ID` só acha o primeiro. Rótulos com `-1` / `IDC_STATIC` podem repetir |
| Uma pasta cuja página não está no `.rc` | O FiveWin não tem página para mostrar e para quando a tela abre |
| Uma cláusula exigida por outras (`requiredWhen` da biblioteca) vazia, ex.: a `KEY` de uma pesquisa com `fAcaoDaTelaListagem` | O programa não tem como achar o registro |

Onde eles aparecem:

- **No desenho**: o controle ganha um contorno vermelho; passe o mouse ou selecione para ler o problema no
  topo do painel de propriedades.
- **No painel Problemas** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>), como erros na linha do controle
  no `.rc`.
- **No `.prg`**: dois `REDEFINE` / `@` de uma rotina com os mesmos valores de um grupo `uniqueClauses` são
  marcados como erro, também em código escrito à mão.
- **Antes do Generate / update .prg**: o editor lista os problemas e pergunta se gera assim mesmo.

## O que o editor guarda no .rc

Só o diálogo que está sendo editado é regravado: `#include`, outros recursos e comentários ficam como
estão. O que o formato do `.rc` não tem onde guardar vai em comentários, que o compilador de recursos ignora:

| Comentário | Guarda |
| :--------- | :----- |
| `// component: EXGET {...}` (depois de um controle) | O componente do controle e os valores das cláusulas |
| `// nonvisual: EXDATASET oDsCadastro {...}` | Um componente sem janela da bandeja |
| `// designer-dialog: EXDIALOG {...}` | O componente que abre a tela e as cláusulas dele |
| `// designer-prg: tela_cadastro.prg` | Um `.prg` ligado ao diálogo (uma linha para cada) |

## Problemas e soluções

| Problema | O que conferir |
| :------- | :------------- |
| Meus componentes não estão na paleta | O caminho em `harbour.designer.libraries` (relativo à pasta do workspace). A mensagem *Screen designer library not loaded* diz o que há de errado no arquivo. |
| Uma cláusula nova do `.ch` não aparece no painel | Salve o `.ch`; o editor atualiza. Se a cláusula está dentro de `[ ... ]` com mais de um marcador, ela não é lida: acrescente à mão em `properties`. |
| `E0003 Duplicate variable declaration` num `.prg` gerado | Ele foi gerado por uma versão antiga, com dois controles de abas diferentes com o mesmo ID. Gere de novo: a segunda variável ganha um número (`c101_2`). |
| Um campo perde o valor ou mostra o texto do `.rc`; o Backspace dá "argument error: LEFT" | Dois campos estão ligados à mesma coluna do dataset. O painel Problemas os mostra quando a biblioteca tem `uniqueClauses`. |
| O FiveWin para com "array access" no `AEvalWhen` ao abrir a tela | Uma pasta não tem páginas: o `DIALOGS` (ou as páginas com o nome do diálogo) falta no `.rc`. O painel Problemas mostra qual página. |
| O `.prg` gerado não compila | Uma cláusula obrigatória (`*`) ainda tem o valor vazio; uma cláusula de texto tem aspas dentro do texto; uma variável foi digitada numa cláusula de texto sem `=`. |
| "Cannot create Dialog Box" quando o programa abre a tela | O `.rc` usa uma classe de janela que ainda não foi registrada. O FiveWin registra um controle pelo nome da classe Harbour (`::ClassName()`): uma classe `FROM TFolderEx` registra o próprio nome, não `TFolderEx`. Faça a classe registrar também o nome que o `.rc` usa. |
| O programa para de responder ao clicar num botão de uma tela com abas | As páginas da pasta têm `DS_CONTROL` no `STYLE`: tire (`STYLE DS_SETFONT \| WS_CHILD`). Páginas criadas pelo editor não têm. |
| Letras acentuadas aparecem erradas | Ponha o `files.encoding` do workspace no encoding dos seus fontes (`windows1252`). |
