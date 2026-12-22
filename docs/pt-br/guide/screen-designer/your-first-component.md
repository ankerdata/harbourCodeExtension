# Seu primeiro componente, de ponta a ponta

Um tutorial passo a passo: escrever uma classe pequena em Harbour, escrever o comando do `.ch` que
cria um controle para ela, gerar a biblioteca do designer e desenhar uma tela com o componente novo
no editor. No final você conhece cada peça que liga um `#xcommand` à paleta.

> Esta página é um tutorial. A referência completa dos campos de biblioteca e cláusulas está em
> [Seus próprios componentes (bibliotecas)](./libraries).

## O que você vai construir

Um componente de campo chamado `EXGET` que se comporta como um `GET` do FiveWin com dois extras:

- um **rótulo** (label) exibido acima do campo (escrito uma vez, sem `SAY` separado);
- um sinal **REQUIRED** opcional que marca o campo com um asterisco vermelho.

No final, o designer mostra `EXGET` na paleta; arrastar para o canvas escreve tanto a linha do
`.rc` quanto o `REDEFINE` correspondente no `.prg`.

![Paleta, canvas e painéis do designer com o novo componente EXGET](/images/first-component-overview.png)

## O que você precisa

- VS Code com a extensão instalada. Veja [Primeiros passos](../getting-started).
- Um compilador Harbour ou xHarbour no `PATH`, ou `harbour.compilerExecutable` configurado.
- Cabeçalhos do FiveWin (`fivewin.ch`) em `harbour.extraIncludePaths`. O designer escreve um `.prg`
  que inclui `fivewin.ch`; sem ele o `.prg` gerado ainda funciona, mas o validador sublinha o
  include.
- Uma pasta de trabalho vazia no VS Code para o tutorial (ou crie uma nova):

  ```sh
  mkdir my-ex-components
  code my-ex-components
  ```

## Passo 1 — Escrever a classe Harbour

Crie `source/components/classes/texget.prg`. Uma classe pequena que herda de `TGet` do FiveWin e
adiciona um rótulo com marca de obrigatório opcional.

```xbase
#include "fivewin.ch"

CLASS TExGet FROM TGet

   DATA cLabel     AS CHARACTER INIT ""
   DATA lRequired  AS LOGICAL   INIT .F.
   DATA oLabel     AS OBJECT

   METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired )

ENDCLASS

METHOD ReDefine( nId, oDlg, bVar, cLabel, lRequired ) CLASS TExGet

   LOCAL cSuffix := iif( lRequired, " *", "" )

   DEFAULT cLabel    := ""
   DEFAULT lRequired := .F.

   ::Super:ReDefine( nId, bVar,,,,,,,,,, oDlg )

   ::cLabel    := cLabel
   ::lRequired := lRequired

   IF !Empty( cLabel )
      ::oLabel := TSay():ReDefine( nId - 1, { || cLabel + cSuffix }, oDlg )
   ENDIF

RETURN Self
```

Duas coisas importantes:

- `TExGet` é uma classe xHarbour comum. O designer nunca chama ela diretamente — só precisa do
  **nome da classe** e das **classes que ela herda**, para descobrir qual controle do Windows
  corresponde a ela (`TExGet` → `TGet` → `Edit`).
- `ReDefine()` é um método construtor. O designer escreve uma chamada para ele a partir do
  `#xcommand` abaixo, com um argumento por cláusula.

## Passo 2 — Escrever o `#xcommand` em um `.ch`

Crie `source/components/includes/ex.ch` com o comando que vira um item da paleta:

```xbase
#ifndef _EX_CH
#define _EX_CH

// designer-image: ..\assets\exget.png
#xcommand REDEFINE EXGET [<oGet>] ;
                   [LABEL <cLabel>] ;
                   [<lReq: REQUIRED>] ;
                   [VALID <uValid>] ;
                   ID <nId> OF <oDlg> ;
    => [<oGet> :=] TExGet():ReDefine( <nId>, <oDlg>,, <cLabel>, <.lReq.> )

#endif
```

Cada peça importa:

- `REDEFINE EXGET` — a primeira palavra depois de `REDEFINE` vira o **nome** do componente
  (`EXGET`) e aparece na paleta.
- `[<oGet>]` — a **variável** do controle, opcional. Marcada como opcional (`[...]`), então
  esvaziar *Variable* no designer deixa ela de fora.
- `[LABEL <cLabel>]` — uma **cláusula de texto opcional**. O prefixo `c` em `<cLabel>` diz ao
  designer que é texto (então o painel de propriedades mostra um campo de texto, não um número).
- `[<lReq: REQUIRED>]` — uma **flag opcional**: a cláusula é só a palavra-chave `REQUIRED`
  (sem valor). No designer vira uma caixa de marcação com o rótulo *REQUIRED*. O prefixo `l`
  em `<lReq>` faz dela um booleano.
- `[VALID <uValid>]` — uma **cláusula de expressão opcional** (o prefixo `u` aceita qualquer
  expressão).
- `ID <nId> OF <oDlg>` — **cláusulas obrigatórias** (fora de `[ ]`). O designer marca elas com
  `*` e reporta um problema se ficarem vazias.
- `// designer-image:` logo acima da regra diz ao designer qual imagem usar na paleta (opcional,
  caminho relativo ao `.ch`).

Prefixos que você pode usar nos marcadores:

| Prefixo | Significa | Painel de propriedades |
| :------ | :-------- | :--------------------- |
| `<c...>` | Texto | Campo de texto |
| `<n...>` | Número | Entrada numérica |
| `<l...>` | Flag (`.T.` / `.F.`) | Caixa de marcação |
| `<o...>` | Objeto | Lista de objetos do tipo (datasets, imagens, fontes) |
| `<b...>` ou `<u...>` | Expressão / bloco de código | Editor de expressão |
| `<x: A, B>` | Lista de palavras | Suspenso com as sugestões |

A referência de cada marcador está em [bibliotecas — O que é lido do .ch](./libraries#o-que-e-lido-do-ch).

![O arquivo .ch aberto no VS Code com o comando EXGET destacado](/images/first-component-ch.png)

## Passo 3 — Gerar a biblioteca do designer

Agora que a classe e o `.ch` estão prontos, peça à extensão para construir a biblioteca a partir
do `.ch`:

1. Abra a Paleta de Comandos (`Ctrl+Shift+P`).
2. Digite **Harbour: Generate designer library from .ch** e pressione `Enter`.

   ![Paleta de Comandos com o comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)

3. No seletor de arquivos, escolha `source/components/includes/ex.ch`.
4. Digite o **nome da biblioteca** que aparece na paleta: `EX components`.
5. Salve o JSON como `source/components/ex-components.harbour-designer.json`.
6. Clique em **Add to harbour.designer.libraries** na notificação que aparece. A extensão escreve
   nas configurações da pasta:

   ```json
   {
     "harbour.designer.libraries": [
       "source/components/ex-components.harbour-designer.json"
     ]
   }
   ```

Abra o arquivo que foi criado. Você vê algo como:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": []
}
```

Os componentes **não** ficam escritos no JSON. `generateFrom` diz ao designer para ler o `.ch`
toda vez; `components` guarda só as mudanças que você faz à mão (rótulos, tamanhos...). Isso quer
dizer que um comando ou cláusula novo no `.ch` aparece na paleta sem precisar tocar no JSON.

## Passo 4 — Desenhar com o seu componente

Crie uma tela para testar. No Explorer, clique com o botão direito na pasta que quiser e escolha
**Harbour: New screen (.rc)**, ou abra um `.rc` existente que o editor custom abre.

![Paleta com o grupo EX components e o componente EXGET destacado](/images/first-component-palette.png)

Na paleta à direita, você vê o grupo **EX components** com `EXGET`. Dois jeitos de colocar:

- **Duplo clique** no componente da paleta, e ele cai na posição atual do cursor;
- **Arraste** para o canvas.

![Canvas com um EXGET colocado e seu painel de Propriedades](/images/first-component-drop.png)

Clique no controle que você acabou de colocar e olhe o painel Propriedades:

- **ID** — um número que o designer escolheu; você pode mudar.
- **Variable** — `oGetNome` (prefixo + texto do controle). Esvaziar para deixar a variável fora
  do `.prg`.
- **LABEL** — um campo de texto. Digite `Nome:` e o designer desenha o rótulo acima do controle.
- **REQUIRED** — uma caixa de marcação. Ligue e o desenho mostra ` *` depois do rótulo.
- **VALID** — abre um editor de expressão pequeno.
- **ID** e **OF** carregam um asterisco vermelho (`*`), porque são obrigatórias no comando. Se
  você limpar uma delas, o designer mostra um problema na tela e no painel Problemas.

Salve o `.rc` com `Ctrl+S`. O designer pergunta se quer criar um `.prg` ligado ao diálogo —
responda **Sim**.

## Passo 5 — Ler o que foi escrito

### O `.rc`

Abra o `.rc` como texto (clique com botão direito na aba → **Reopen Editor With… → Text Editor**).
O designer adicionou um comentário depois do controle:

```c
DIALOG TELA_CADASTRO 10, 10, 200, 120
STYLE WS_CAPTION | WS_SYSMENU
CAPTION "Minha primeira tela"
FONT 8, "MS Sans Serif"
{
    LTEXT          "Nome: *", -1, 10, 10, 60,  8
    CONTROL        "",       101, "Edit",
                   WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP,
                   10, 20, 100, 12
    // component: EXGET {"VAR":"oGetNome","LABEL":"Nome:","REQUIRED":true}
}
```

A linha `// component: EXGET {...}` é como o designer sabe que aquele controle é um `EXGET` da
próxima vez que o `.rc` é aberto. O compilador de recursos (`brc32`, `rc`) ignora o comentário.

### O `.prg`

Abra `tela_cadastro.prg`. O designer escreve uma região entre dois marcadores; tudo dentro é
regerado por ele, tudo fora fica como você escreveu:

```xbase
#include "fivewin.ch"
#include "ex.ch"

FUNCTION tela_cadastro()

   // designer:begin TELA_CADASTRO
   LOCAL oDlg
   LOCAL oGetNome
   LOCAL cNome := Space( 60 )

   DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

   REDEFINE EXGET oGetNome LABEL "Nome:" REQUIRED ID 101 OF oDlg

   ACTIVATE DIALOG oDlg CENTERED
   // designer:end

RETURN NIL
```

Repare:

- O `REDEFINE` do controle espelha o `#xcommand` do `.ch`, só com as cláusulas que foram
  preenchidas.
- `cNome := Space( 60 )` foi escrito por `valuePrefix: "c"` + `valueInit: "Space( 60 )"` do
  componente gerado. Os dois vêm do prefixo do marcador da cláusula.
- `#include "ex.ch"` foi acrescentado pelo campo `includes` da biblioteca (se você o colocou no
  JSON).
- A região `// designer:begin ... // designer:end` é a única parte que o designer reescreve.
  Qualquer outra função no `.prg` fica intocada: é sua.

## Ida e volta: edite o código, veja a tela acompanhar

Tudo que você muda nas cláusulas entre `// designer:begin` e `// designer:end` é lido de volta
quando você abre o designer. Experimente:

1. Em `tela_cadastro.prg`, mude a linha do `REDEFINE` para:

   ```xbase
   REDEFINE EXGET oGetNome LABEL "Nome completo:" ID 101 OF oDlg
   ```

   (tirou `REQUIRED`, mudou o rótulo.)

2. Salve, depois abra o designer no mesmo `.rc`.

O controle agora mostra "Nome completo:" sem a marca de obrigatório. Os dois lados ficam em passo:
o designer escreve o que você desenha e lê de volta o que você digita.

## Adicionar um componente não visual: um dataset na bandeja

Controles visuais são só metade da história. Datasets, pesquisas e fontes são componentes **não
visuais**: não têm janela. O designer deixa eles em uma bandeja abaixo do canvas.

Adicione um comando de dataset ao mesmo `ex.ch`:

```xbase
#xcommand DEFINE EXDATASET <oDs> ;
                 TABLE <cTable> ;
                 [KEY <cKey>] ;
                 [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TExDataSet():New( <cTable>, <cKey>, <.lAuto.> )
```

E a classe correspondente em `source/components/classes/texdataset.prg`:

```xbase
CLASS TExDataSet
   DATA cTable AS CHARACTER
   DATA cKey   AS CHARACTER
   DATA lAuto  AS LOGICAL

   METHOD New( cTable, cKey, lAuto )

ENDCLASS

METHOD New( cTable, cKey, lAuto ) CLASS TExDataSet
   ::cTable := cTable
   ::cKey   := cKey
   ::lAuto  := lAuto
RETURN Self
```

Salve o `.ch`. Abra o designer de novo: a paleta agora tem **EXDATASET**. Duplo clique; ele cai
na bandeja de baixo com o nome `oDsCadastro`. A propriedade `TABLE` é obrigatória (marcada `*`)
porque está fora dos `[ ]`.

No `.prg` gerado, o dataset é escrito **antes** do diálogo:

```xbase
// designer:begin TELA_CADASTRO
LOCAL oDlg, oGetNome
LOCAL oDsCadastro
LOCAL cNome := Space( 60 )

DEFINE EXDATASET oDsCadastro TABLE "clients"

DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO"

REDEFINE EXGET oGetNome LABEL "Nome completo:" ID 101 OF oDlg

ACTIVATE DIALOG oDlg CENTERED
// designer:end
```

## Esconder ou renomear uma cláusula na biblioteca

Imagine que você quer que a cláusula **VAR** seja gerada automaticamente e não mostrada ao
usuário. Abra `source/components/ex-components.harbour-designer.json` e adicione um "override" de
componente — a biblioteca guarda só as mudanças:

```json
{
  "name": "EX components",
  "generateFrom": ["source/components/includes/ex.ch"],
  "components": [
    {
      "name": "EXGET",
      "label": "Campo com rótulo (EXGET)",
      "width": 120,
      "height": 14,
      "properties": [
        { "name": "LABEL", "description": "Texto mostrado acima do campo" },
        { "name": "VALID", "hidden": true }
      ]
    }
  ]
}
```

Salve o JSON. O designer aberto se atualiza sozinho: o componente na paleta agora é "Campo com
rótulo (EXGET)", o campo tem 120×14 por padrão e a linha VALID está escondida no painel
Propriedades.

A base gerada continua sendo lida do `.ch`; seus "overrides" são casados por `name` e aplicados
em cima. Apague um componente do `.ch` e ele some da paleta; os "overrides" guardados para ele
são ignorados.

## Onde ir em seguida

- A referência completa dos campos da biblioteca, tipos de cláusula e placeholders:
  [Seus próprios componentes (bibliotecas)](./libraries).
- Desenhar, selecionar, alinhar, medir: [Desenhando a tela](./drawing).
- Como uma tela é dividida em abas, componentes não visuais e rótulos:
  [Propriedades, abas e componentes](./properties).
- Como o designer mantém `.rc` e `.prg` em passo: [O código da tela](./code).

## Problemas comuns

**O componente não aparece na paleta.**
- Confira `harbour.designer.libraries` nas configurações da pasta; o caminho é relativo à pasta
  de trabalho.
- Garanta que o `.ch` listado em `generateFrom` é alcançável da pasta de trabalho.
- Olhe no painel Saída → *Harbour designer* se houver algum erro de JSON ou parse.

**O componente aparece com "library not loaded".**
- O designer não achou a classe do Windows. Ele lê a classe Harbour (`TExGet`), sobe para os pais
  (`TGet`, ...) e procura um `className` como `Edit`, `Static`, `Button`. O código da classe tem
  que estar na pasta de trabalho ou em uma pasta listada em `classPaths`:

  ```json
  { "classPaths": ["source/components/classes"] }
  ```

**Uma cláusula está faltando no painel de propriedades.**
- Cláusulas obrigatórias escritas fora de `[ ]` aparecem com `*`. Cláusulas opcionais aparecem
  sem o asterisco. Adicione a cláusula como `[CLAUSE <value>]` no `.ch`.

**O rótulo da cláusula está errado.**
- Adicione um "override" em `components[name=...]/properties` do JSON com os campos que você quer
  (`label`, `description`, `values`, `kind`...). Veja
  [Ajustar a biblioteca gerada](./libraries#ajustar-a-biblioteca-gerada).
