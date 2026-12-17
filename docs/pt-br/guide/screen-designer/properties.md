# Propriedades, abas e componentes

O que cada parte do painel **Propriedades** faz, e como trabalhar com abas, datasets e os outros
componentes que não têm janela.

## Preenchendo as propriedades

O topo do painel tem **Texto**, **ID**, **Classe**, **Alinhamento**, **Estilo**, posição e tamanho do
controle (do diálogo: nome, título, tamanho, fonte e estilo). **Alinhamento** (esquerda, centro,
direita) é para controles com texto: campos (`Edit`: GET, MEMO e componentes sobre eles), textos
(`Static`: SAY) e botões (`Button`). Ele é gravado no estilo do controle no `.rc` (`ES_RIGHT`,
`SS_CENTER`, `BS_LEFT`; um `LTEXT` vira `CTEXT` / `RTEXT`), de onde o `REDEFINE` o lê, então funciona
com os componentes de qualquer biblioteca. *(padrão)* deixa o alinhamento da classe.

[![Um campo selecionado no diálogo e as cláusulas DATASET e FIELD dele preenchidas no painel Properties](/images/designer-properties.png)](/images/designer-properties.png)

Abaixo vêm as **cláusulas do REDEFINE** do componente. Embaixo do nome de cada cláusula o painel diz o
que ela aceita:

| Aparece | Como preencher | Exemplo digitado | Escrito no `.prg` |
| :------ | :------------- | :--------------- | :---------------- |
| *texto* | Digite o texto **sem aspas** | `schema.tabela_cadastro` | `TABLE 'schema.tabela_cadastro'` |
| *textos, separados por vírgula* | Textos sem aspas, separados por vírgula | `empresa, codigo` | `KEY 'empresa', 'codigo'` |
| *número* | Um número ou uma constante | `BTN_TYPE_SAVE` | `TYPE BTN_TYPE_SAVE` |
| *.T. / .F.* | Escolha na lista | `.T.` | `REQUIRED .T.` |
| *objeto (variável)* | O nome de uma variável | `oDsCadastro` | `DATASET oDsCadastro` |
| *bloco de código ou expressão* | Código, como você escreveria no comando | `ValidaConta()` | `VALID ValidaConta()` |
| uma caixa de marcar | Marque para escrever a palavra | ☑ `FLAT` | `FLAT` |
| uma lista de palavras | Escolha uma | `TOP` | `TOP` |

- Num campo de texto, comece com `=` para escrever uma **variável ou expressão** em vez de um texto:
  `=cTabela` dá `TABLE cTabela`, `=rot1 + ' - ' + rot2` dá `TITLE rot1 + ' - ' + rot2`. Um valor que
  começa com aspas também é escrito como está.
- Uma cláusula marcada com `*` é obrigatória no comando. Enquanto estiver vazia, o código recebe um
  valor vazio (`TABLE ""`, `COLUMNS {}`) para o `.prg` compilar; preencha antes de usar a tela.
- Muitos campos sugerem valores ao clicar: as constantes do `.ch` (`BTN_TYPE_SAVE`), os componentes da
  bandeja e as colunas deles, quando a biblioteca diz (`clauseSuggestions`). Dá para digitar qualquer valor.
- Uma cláusula vazia não é escrita.

**Variável** é o nome do controle no código (`oBtnSave`, `oFld1001`). Digite outro nome para usá-lo.
Ao apagá-la:

| Componente | Variável vazia |
| :--------- | :------------- |
| O comando aceita sem variável (`REDEFINE EXBTNBMP [<oBtn>]`: `varOptional`, lido do `.ch`) | Sem variável: `REDEFINE EXBTNBMP TYPE BTN_TYPE_EXIT ID 510 OF oDlg`. O campo mostra o nome automático como dica; digite-o para ter a variável de volta |
| ... e ligado pelas cláusulas de `varNotNeededWith` (um botão com `DATASET`) | Já sem variável: o campo começa vazio, e só um nome digitado cria uma |
| A variável é obrigatória (uma pasta, cujas páginas são `oFld1001:Aba( 1 )`) | Volta ao nome automático; um nome digitado é usado em todo lugar, páginas incluídas |

Os valores ficam no `.rc`, num comentário depois do controle (`// component: EXGET {"FIELD":"nome"}`),
que o compilador de recursos ignora.

## Abas (pastas)

As pastas são o `FOLDEREX` do FiveWin e qualquer componente das suas bibliotecas cuja classe de janela
seja `TFolderEx` / `TFolder`.

[![Uma pasta com duas abas no diálogo e a seção Tabs do painel Properties](/images/designer-folder-tabs.png)](/images/designer-folder-tabs.png)

1. Arraste a pasta para o diálogo. Ela vem com duas abas.
2. Com a pasta selecionada, o painel tem uma seção **Tabs**:
   - digite numa aba para mudar o texto dela (`&` marca a letra do atalho, <kbd>Alt</kbd>+letra);
   - **+ Add tab** acrescenta uma aba no fim, com a página dela. O texto segue as outras: `&3-Tab 3`
     quando elas são numeradas como `&1-Dados`, `Tab 3` nos outros casos;
   - **✎** abre a página da aba, para soltar componentes nela (o mesmo que clicar na aba);
   - **×** tira a aba e a página; quando a página tem controles, o editor pergunta antes. As páginas
     depois dela são renomeadas, para os nomes continuarem em sequência.
3. Clique numa aba (ou em **✎**) para editar a página: solte os componentes dentro da pasta. A paleta, as
   teclas, as guias, a ordem de tabulação e as propriedades passam a valer para aquela página.
4. Clique fora da pasta ou tecle <kbd>Esc</kbd> para voltar ao diálogo.

**Controles desenhados antes da pasta** (você pôs os campos e depois lembrou das abas) vão para uma aba
assim:

- **Arraste:** selecione-os (<kbd>Shift</kbd>+clique ou um retângulo), arraste e solte com o mouse sobre a
  página aberta da pasta. A página fica com contorno azul enquanto você arrasta; os controles mantêm o
  lugar na tela e passam a ser daquela aba. Arraste-os para fora da pasta, no diálogo, para trazê-los de
  volta.
- **Ou recorte e cole:** selecione, <kbd>Ctrl</kbd>+<kbd>X</kbd>, clique na aba, <kbd>Ctrl</kbd>+<kbd>V</kbd>.

Eles mantêm o ID (e a variável no `.prg`), a não ser que a página já tenha um controle com ele; aí ganham
o próximo livre.

Os textos das abas também ficam na cláusula `PROMPT`, onde dá para digitá-los separados por vírgula
(`&1-Dados, &2-Endereço, &3-Contatos`). Cada página é um diálogo filho do mesmo `.rc`, com o nome de
`DIALOGS` ou, por padrão, o nome do diálogo + A, B, C... (`TELA_CADASTROA`, `TELA_CADASTROB`). No código, os
controles de cada página vêm num grupo (`// Tab 2 - Endereço`) com `OF oFld:aDialogs[ 2 ]` (ou o
`pageExpression` do componente, como `OF oFld:Aba( 2 )`).

Uma pasta também pode ser solta dentro de uma aba: as páginas dela recebem o nome da página
(`TELA_CADASTROBA`, `TELA_CADASTROBB`). Controles de abas diferentes podem ter o mesmo ID; as variáveis do código
continuam únicas na tela inteira (`c101`, `c101_2`).

## Datasets e outros componentes sem janela

Componentes sem janela (um `EXDATASET`, uma janela de pesquisa) vão para a **bandeja** embaixo do diálogo:

1. Arraste o componente para a bandeja.
2. Clique nele na bandeja e preencha o nome (`oDsCadastro`) e as cláusulas (`TABLE`, `KEY`, `FIELDS`...).
3. Nos controles, digite o nome dele na cláusula que o recebe (`DATASET`, por exemplo). Quando a
   biblioteca tem `clauseSuggestions`, esse campo sugere os componentes da bandeja, e outra cláusula pode
   sugerir as colunas deles (`FIELD` sugere a `KEY` e os `FIELDS` do dataset escolhido).

[![Um dataset selecionado na bandeja embaixo do diálogo, com as cláusulas TABLE e KEY no painel Properties](/images/designer-tray-dataset.png)](/images/designer-tray-dataset.png)

O código o declara com as outras linhas `LOCAL` e o cria logo depois delas, antes do `DEFINE DIALOG`:

```harbour
LOCAL oDlg
LOCAL oDsCadastro

DEFINE EXDATASET oDsCadastro ;
    TABLE 'clientes' ;
    KEY 'codigo'

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"
```

Eles ficam no `.rc` como comentários dentro do diálogo
(`// nonvisual: EXDATASET oDsCadastro {"TABLE":"clientes"}`).

## O componente que abre a tela

Sem nada selecionado, as propriedades do diálogo têm **Screen component**: `DIALOG` do FiveWin, ou um
componente de diálogo das suas bibliotecas (como `EXDIALOG`), com as cláusulas dele (`TITLE`, `MODE`...).
**Automatic** usa o componente de diálogo das bibliotecas marcado com `"default": true`, ou `DIALOG`
quando não há nenhum. O código usa o `DEFINE` e o `ACTIVATE` dele:

```harbour
DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE 'Clientes' MODE nAcao
...
ACTIVATE EXDIALOG oDlg CENTERED
```

## Uma pesquisa que abre a tela (ponto de entrada)

Um componente sem janela pode ser a **entrada** da tela: uma pesquisa cujos botões (Novo, Editar,
Excluir, Visualizar) abrem o registro nesta mesma tela. Uma biblioteca liga isso com `entryPoint` no
componente (veja a [referência](./libraries#reference-the-library-file)). Com o `TELALISTAGEM`, por exemplo:

1. Solte a pesquisa na bandeja e preencha `TABLE`, `COLUMNS`, `HEADERS` e `KEY`.
2. Em **ACTIONS**, escolha `fAcaoDaTelaListagem` em **Add...**. A lista mantém as ações na ordem
   em que rodam: **↑** / **↓** mudam a ordem, **×** tira.
3. Preencha `DATASET` com o dataset da tela. `KEY` e `DATASET` ganham um `*`: com essa ação elas são
   obrigatórias, e o painel Problemas avisa enquanto estiverem vazias.
4. **Generate / update .prg**. A função da tela recebe os parâmetros do ponto de entrada, a pesquisa é
   criada e, quando a função é chamada sem eles, aberta:

```harbour
FUNCTION TELA_CADASTRO( nAcao, hDados )

    // designer:begin tela_cadastro
    ...
    DEFINE TELALISTAGEM oTelaListagem ;
        TITLE 'Cadastros' ;
        ...
        KEY 'sql_rowid' ;
        ACTIONS fAcaoDaTelaListagem ;
        DATASET oDsCadastro ;
        FORM TELA_CADASTRO( nAcao, hDados )

    IF nAcao == NIL
        ACTIVATE TELALISTAGEM oTelaListagem
        RETURN NIL
    ENDIF

    DEFINE EXDIALOG oDlg RESOURCE "tela_cadastro" TITLE 'Cadastros' MODE nAcao DATASET oDsCadastro RECORD hDados
    ...
```

- `TELA_CADASTRO()` abre a pesquisa; cada botão chama `TELA_CADASTRO( nAcao, hDados )` de novo (o `FORM`), que abre
  a tela naquele modo.
- Cláusulas vazias são preenchidas pelo ponto de entrada (aqui o `FORM` com a função da tela e o `MODE`,
  `DATASET`, `RECORD` do diálogo). Um valor que você digitar é mantido.

## Componentes feitos de mais de um controle

Alguns componentes usam mais de um controle do `.rc` (um período: data inicial e data final). Soltar um
cria todos os controles dele; clicar em qualquer um mostra as cláusulas do componente, e o código tem uma
linha só: `REDEFINE EXPERIODO oPer101 VAR dInicial, dFinal ID 101, 102 OF oDlg`.

## Rótulos desenhados com o controle

Alguns componentes criam sozinhos um texto ao lado do controle, a partir das cláusulas: um campo com
`LABEL "Nome"` mostra "Nome" em cima dele, sem `SAY` no `.rc`. Quando a biblioteca diz (`attachedLabel`),
o editor desenha esse texto onde o programa vai pô-lo, para a tela reservar espaço:

- **Texto**: a cláusula do texto, mais ` *` quando o campo é obrigatório.
- **Lado**: em cima (padrão), à esquerda, à direita ou embaixo, pela cláusula de posição.
- **Distância** em pixels do controle (padrão 2 em cima/embaixo, 6 dos lados).
- **Alinhamento** do texto do rótulo, cláusula própria. Em cima e embaixo, o rótulo tem a largura do
  controle; à esquerda ele termina junto do controle, alinhado à direita, a não ser que uma largura fixa
  seja informada.
- Um rótulo escondido não é desenhado.

O rótulo é só um desenho: não é controle do `.rc`, não pode ser selecionado e se move com o controle.
Mude-o nas cláusulas do controle. O formato do `attachedLabel` está na [referência](./libraries#reference-the-library-file).
