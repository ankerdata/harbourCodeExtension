# Seus próprios componentes (bibliotecas)


A paleta sempre traz os controles do Windows e os comandos usuais do FiveWin (SAY, GET, BUTTON,
CHECKBOX, RADIO, COMBOBOX, LISTBOX, XBROWSE, FOLDEREX, METER). Os seus próprios comandos
(`REDEFINE MYGET ...`) vêm de uma **biblioteca**: um arquivo JSON chamado `*.harbour-designer.json`.

O caminho mais simples é deixar a extensão montar a biblioteca a partir dos seus `.ch`:

1. Rode **Harbour: Generate designer library from .ch** (Paleta de Comandos).
2. Escolha os `.ch` com suas regras `#xcommand REDEFINE` / `#xcommand DEFINE`.
3. Digite o nome da biblioteca (que aparece na paleta) e onde salvar o JSON.
4. Clique em **Add to harbour.designer.libraries**: o arquivo é adicionado nas configurações
   do workspace:

   ```json
   {
     "harbour.designer.libraries": ["source\\components\\ex-components.harbour-designer.json"]
   }
   ```

5. Abra uma tela: seus componentes estão na paleta, em um grupo com o nome da biblioteca.

A biblioteca lista os `.ch` em `generateFrom`, então os componentes são refeitos toda vez que o
designer lê o arquivo: um comando ou cláusula nova no `.ch` aparece na paleta sozinho (designers
abertos recarregam quando um `.ch` ou a biblioteca mudam). O JSON guarda só o que você muda à mão
(rótulos, tamanhos, descrições...). Rodar o comando de novo sobre o mesmo arquivo mantém as suas
mudanças.

[![Paleta de Comandos com o comando Harbour: Generate designer library from .ch](/images/designer-library-command.png)](/images/designer-library-command.png)

## O que é lido do .ch

| No `.ch` | No designer |
| :------- | :---------- |
| `#xcommand REDEFINE MYGET ...` | Um componente da paleta e seu `REDEFINE` |
| `#xcommand DEFINE MYDATASET <oDs> ...` | Um componente não visual (vassoura), criado antes do diálogo |
| `#xcommand DEFINE MYDIALOG ...` cuja classe vem de `TDialog` | Um componente que abre a tela |
| A classe que a regra cria (`MyGet():ReDefine()`) e seus pais | A classe Windows do controle (`FROM TGet` → `Edit`) |
| As cláusulas opcionais `[ ... ]` | As cláusulas do painel de propriedades |
| Cláusulas fora de `[ ]` | Cláusulas obrigatórias (`*`) |
| O prefixo do marcador: `<cTable>`, `<cCol,...>`, `<nTop>`, `<lFlag>`, `<oDs>`, `<bAction>` / `<uValue>` | Texto, textos, número, `.T.`/`.F.`, objeto, código |
| `<layout: TOP, LEFT>` | Uma lista de palavras |
| `<lFlat: FLAT>` | Uma caixa de seleção |
| `#define` nomeado pela cláusula (`TYPE` → `BTN_TYPE_SAVE`) | Valores sugeridos |
| `// designer-image: ..\assets\dataset.png` logo acima da regra | A imagem do componente (caminho relativo ao `.ch`) |

A classe Windows é achada pelas classes do workspace, ou das pastas em `classPaths`.

## Ajustando a biblioteca gerada

`components` guarda só as alterações, pareadas por `name`; um campo escrito aí substitui o gerado:

```json
{
  "name": "EX components",
  "generateFrom": ["source\\components\\includes\\*.ch"],
  "classPaths": ["source\\components\\classes"],
  "includes": ["ex.ch"],
  "exclude": ["EXOLDBUTTON"],
  "components": [
    {
      "name": "EXBUTTON",
      "label": "Button (EXBUTTON)",
      "width": 70,
      "height": 20,
      "properties": [
        { "name": "TYPE" },
        { "name": "DATASET", "description": "Dataset salvo pelo botão" },
        { "name": "COLOR", "hidden": true },
        { "name": "FILTER", "excludeValues": ["EXBROWSE_FILTER_LENGTH"] }
      ]
    }
  ]
}
```

Cláusulas listadas em uma alteração vêm primeiro, nessa ordem (as outras seguem como geradas);
`hidden` esconde uma cláusula, `values` substitui as sugestões e `excludeValues` tira algumas
delas. Enquanto você digita, o VS Code confere o JSON e explica cada campo.

## Escrevendo uma biblioteca à mão

Uma biblioteca sem `generateFrom` lista cada componente:

```json
{
  "name": "My components",
  "components": [
    {
      "name": "MYGET",
      "label": "Field (MYGET)",
      "className": "Edit",
      "style": "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL",
      "width": 100,
      "height": 12,
      "icon": "symbol-field",
      "redefine": "REDEFINE MYGET {var} VAR {value} ID {id} OF {dialog}",
      "varPrefix": "oGet",
      "valuePrefix": "c",
      "valueInit": "Space( 20 )",
      "properties": [
        { "name": "PICTURE", "kind": "text" },
        { "name": "VALID", "kind": "expression" },
        { "name": "READONLY", "kind": "flag" }
      ]
    }
  ]
}
```

## Referência: o arquivo da biblioteca

| Campo | Significa |
| :---- | :-------- |
| `name` | Nome da biblioteca, também o grupo da paleta |
| `generateFrom` | Arquivos `.ch` (`*` permitido no nome do arquivo) cujas regras viram componentes |
| `classPaths` | Pastas com as classes dos componentes (padrão: o workspace inteiro) |
| `exclude` | Componentes gerados a deixar de fora |
| `includes` | Linhas `#include` do `.prg` de uma tela (`["ex.ch"]`); padrão `fivewin.ch` |
| `attachedLabel` (em um componente) | O rótulo que o componente cria junto ao controle, desenhado pelo designer ([Rótulos desenhados com o controle](./properties#rotulos-desenhados-com-o-controle)): `text` (obrigatório), `position`, `spacing`, `align`, `width`, `hidden` e `required` nomeiam as cláusulas; `positions` e `aligns` mapeiam os valores para `top`/`left`/`right`/`bottom` e `left`/`center`/`right`; `requiredMark` (padrão ` *`), `defaultPosition` (padrão `top`) e `defaultSpacing` (padrão `{ "vertical": 2, "horizontal": 6 }`, pixels) |
| `uniqueClauses` | Grupos de cláusulas cujos valores não podem se repetir em dois controles da mesma tela (o diálogo e as páginas de suas pastas): `[["DATASET", "FIELD"]]`. Conferido no desenho, nos Problemas do `.rc` e do `.prg`, e antes de gerar o `.prg` ([Problemas encontrados enquanto você desenha](./code#problemas-encontrados-enquanto-voce-desenha)) |
| `clauseSuggestions` | Valores sugeridos para uma cláusula em todos os componentes, pelo nome dela: `{ "DATASET": { "nonVisual": true } }` sugere os componentes não visuais da vassoura; `{ "FIELD": { "from": "DATASET", "values": ["KEY", "FIELDS"] } }` sugere os valores de `KEY` e `FIELDS` do componente escolhido em `DATASET` |
| `components` | Os componentes (ou, com `generateFrom`, as alterações) |

| Campo de um componente | Significa |
| :--------------------- | :-------- |
| `name` | Nome único, guardado no `.rc` (`// component: NAME`) |
| `label`, `group`, `icon`, `image` | Texto, grupo e imagem na paleta (`icon` é um [codicon](https://microsoft.github.io/vscode-codicons/)) |
| `idGroup` | Grupo de IDs do componente: um `name` de `harbour.designer.idGroups`. Um controle novo continua os IDs desse grupo ([IDs de controles novos](./drawing#ids-de-controles-novos)) |
| `className`, `style`, `exStyle` | Classe e estilo Windows escritos no `.rc` |
| `width`, `height`, `text` | Tamanho (unidades de diálogo) e texto de um controle acabado de soltar |
| `redefine` | Linha do `.prg`; placeholders abaixo |
| `varPrefix` | Prefixo da variável do controle (`oGet` → `oGetNome`) |
| `valuePrefix`, `valueInit` | Prefixo e valor inicial da variável de valor (`{value}`): `l`, `.F.` → `LOCAL lAtivo := .F.` |
| `defaults` | Valores das cláusulas de um controle acabado de soltar (`{ "VAR": "{value}" }`) |
| `properties` | As cláusulas (próxima tabela) |
| `parts` | Controles de um componente feito de mais de um (`[{ "name": "Inicial" }, { "name": "Final" }]`) |
| `nonVisual`, `define` | Componente não visual e o comando dele |
| `createIn`, `functionName` | Onde o comando é escrito: `inline` (padrão, na função da tela, antes do diálogo) ou `function` (uma `STATIC FUNCTION` nomeada por `functionName`, padrão `Create{name}`) |
| `dialog`, `default`, `activate` | Componente que abre a tela; o padrão; sua linha `ACTIVATE` |
| `pageExpression`, `pagesByName` | Pastas: como uma página é escrita no código (`{var}:Aba( {n} )`); páginas encontradas pelo nome do diálogo |
| `skeleton` | `false` deixa o componente fora do código (rótulos, por exemplo) |
| `includes`, `setup` | Linhas `#include` que o componente precisa além das da biblioteca (`["dtpicker.ch"]`, também adicionadas a um `.prg` já criado), e linhas escritas uma vez antes do diálogo ser criado (`["LoadLibrary( \"riched20.dll\" )"]`) |
| `varOptional`, `varNotNeededWith` | O comando aceita o controle sem a variável (gerado de `[<oX>]` sozinho no `.ch`): esvaziar **Variable** a deixa de fora. Com `varNotNeededWith` (`["DATASET"]`) preenchido, ela fica de fora a não ser que um nome seja digitado |
| `entryPoint` | Um componente não visual que abre a tela ([Uma busca que abre a tela](./properties#uma-busca-que-abre-a-tela-entry-point)): `when` (valores de cláusulas que o ligam, como em `requiredWhen`), `parameters` da função da tela (`nAcao, hDados`; o primeiro NIL abre o componente), `activate` (`ACTIVATE TELALISTAGEM {var}`), `fill` (cláusulas vazias do componente: `{ "FORM": "{function}( nAcao, hDados )" }`) e `dialog` (cláusulas vazias do diálogo: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }`). `{function}` é a função da tela; `{CLAUSE}` uma cláusula do componente (um valor que precisa de uma vazia é deixado de fora) |

| Placeholder | Vira |
| :---------- | :--- |
| `{var}` | A variável do controle: `varPrefix` + texto ou id (`oGetNome`) |
| `{value}` | A variável de valor: `valuePrefix` + texto ou id (`cNome`), declarada com `valueInit` |
| `{id}`, `{text}` | O id e o texto do controle |
| `{dialog}` | A variável do diálogo (ou a página de uma pasta) |
| `{clauses}` | As cláusulas preenchidas (sem ele, vêm antes de ` ID {id}`) |
| `{id1}`, `{id2}`, `{value1}`, `{value2}` | Ids e valores das partes |

| Campo de uma cláusula | Significa |
| :-------------------- | :-------- |
| `name` | A cláusula como escrita no comando: `TYPE`, `ON CHANGE` |
| `kind` | Como é preenchida e escrita: `value`, `text`, `textList`, `textArray`, `expression`, `logical`, `flag`, `choice`, `list`, `raw` (só o valor, sem o nome da cláusula) |
| `valueType` | O que o painel diz que ela aceita: `text`, `number`, `date`, `logical`, `object`, `array`, `block`, `any` |
| `values` | Valores sugeridos (qualquer texto continua sendo aceito) |
| `required`, `emptyValue` | Obrigatória pelo comando (`*`); o valor escrito enquanto está vazia |
| `notNeededWith` | Pedida pelo comando a menos que todas estas cláusulas tenham valor; deixada vazia, recebe `emptyValue`. Para um controle ligado a um dataset: `VAR` com `"kind": "raw"`, `"emptyValue": "{value}"` e `"notNeededWith": ["DATASET", "FIELD"]` declara uma variável só quando o controle não está ligado (e mantém a digitada em `VAR`), então o valor é lido do dataset pelo nome da coluna |
| `requiredWhen` | Obrigatória enquanto outras cláusulas tiverem estes valores (`*` no painel e um problema na tela enquanto vazia): `{ "ACTIONS": "fAcaoDaTelaListagem" }`; para uma cláusula do tipo lista, o item está na lista |
| `requiredWithout` | Obrigatória enquanto todas estas cláusulas estiverem vazias (`*` e um problema na tela): `TABLE` de uma busca com `["DATASET"]` |
| `ordered` | Uma cláusula `list` editada como lista ordenada: adicione a partir de `values` (**Add...**) ou digite, mova para cima/baixo, remova. Escrita como os itens separados por vírgula, em ordem |
| `description` | Ajuda mostrada sobre o nome da cláusula |
| `hidden`, `excludeValues` | Em uma biblioteca gerada: esconde a cláusula; remove sugestões |
