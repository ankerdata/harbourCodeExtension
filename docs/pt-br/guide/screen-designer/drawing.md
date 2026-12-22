# Desenhando a tela

Como acrescentar, mover, alinhar e medir os controles, numerá-los e definir a ordem da tecla
<kbd>Tab</kbd>. Para preencher o que cada controle faz, veja [Propriedades, abas e componentes](./properties).

## IDs dos controles novos

Todo controle de um `.rc` tem um ID (`101`, `501`...), usado pelo `REDEFINE ... ID` do código. Quando um
controle é acrescentado, colado, duplicado ou movido para uma janela onde o ID dele já existe, o editor
dá a ele o próximo ID do seu **grupo**:

| Grupo (padrão) | Primeiro ID | Componentes | Classes de janela |
| :------------- | :---------- | :---------- | :---------------- |
| `01 Input fields` | `101` | GET, MULTIGET, CHECKBOX, RADIO, COMBOBOX, LISTBOX, DTPICKER, RICHEDIT | `Edit`, `ComboBox`, `ListBox`, `SysDateTimePick32`, `RichEdit20A` |
| `02 Lists and grids` | continua o `01` | XBROWSE, TREEVIEW | `TxBrowse`, `SysTreeView32`, `SysListView32` |
| `03 Static and containers` | `1001` | GROUP, FOLDEREX, IMAGE, BITMAP, METER | `TFolderex`, `TFolder`, `TImage`, `TBitmap`, `msctls_progress32` |
| `04 Buttons` | `501` | BUTTON, BTNBMP | `Button`, `TBtnBmp` |
| `05 Labels` | `4001` | SAY | `Static` |

Olhando o ID você sabe que tipo de controle é, e os IDs de uma tela não se misturam. O próximo ID é
**um a mais que o maior ID do grupo**: com campos de `101` a `129` o próximo campo é `130`, mesmo em outra
aba. Um ID já usado por qualquer controle é pulado. IDs que já existem nunca mudam.

### A tela inteira ou cada janela

`harbour.designer.idNumbering`:

- `screen` (padrão): o diálogo e as páginas das abas contam juntos. Um campo acrescentado na segunda aba
  continua depois dos campos da primeira, e um ID nunca se repete na tela.
- `window`: cada janela conta sozinha (o diálogo e cada página de aba). A segunda aba começa de novo em
  `101`. O FiveWin aceita o mesmo ID em duas páginas, porque cada página é um diálogo.

### Mudando os grupos

Os grupos são uma lista de objetos, então são editados no settings.json:

1. Abra o editor de configurações, pesquise `idGroups` e clique em **Edit in settings.json**. O VS Code
   escreve a lista atual lá; mude-a.
2. Salve. O próximo controle acrescentado já segue os grupos novos.

| Campo | Significado |
| :---- | :---------- |
| `name` | Nome do grupo. Usado pelo `follows` e pelo `idGroup` de uma biblioteca. Obrigatório |
| `start` | Primeiro ID dos controles do grupo. Sem `start` (e sem `follows`): `101` |
| `follows` | Nome de outro grupo: este continua a sequência daquele (as grades depois dos campos: `101`, `102`, grade `103`, campo `104`...). Aí o `start` é ignorado |
| `components` | Nomes dos componentes do grupo (`GET`, `BUTTON`), como aparecem na dica da paleta |
| `classes` | Classes de janela do grupo (`Edit`, `Button`), como na propriedade **Class**. Usadas para um componente que nenhum grupo lista pelo nome |

Um controle acha o grupo nesta ordem: o `idGroup` do componente na biblioteca; o grupo que lista o
componente em `components`; o grupo que lista a classe de janela em `classes`; senão, o **primeiro**
grupo da lista.

Exemplo: rótulos sem faixa própria, e os botões de uma biblioteca da empresa a partir de `901`:

```jsonc
"harbour.designer.idGroups": [
  { "name": "Fields", "start": 101, "classes": ["Edit", "ComboBox", "ListBox", "Static"] },
  { "name": "Grids", "follows": "Fields", "components": ["XBROWSE", "MYGRID"] },
  { "name": "Frames", "start": 1001, "components": ["GROUP", "FOLDEREX"] },
  { "name": "Buttons", "start": 901, "components": ["MYBUTTON"], "classes": ["Button"] }
]
```

Para voltar aos grupos padrão, tire `harbour.designer.idGroups` do settings.json (ou use **Reset
Setting** na engrenagem da configuração).

### O grupo numa biblioteca de componentes

Uma biblioteca (`*.harbour-designer.json`) pode dizer o grupo de um componente com `idGroup`, e o projeto
não precisa listá-lo nas configurações:

```json
{ "name": "MYGRID", "className": "TxBrowse", "idGroup": "02 Lists and grids", "redefine": "..." }
```

O `idGroup` tem de ser o `name` de um grupo das configurações; um nome que nenhum grupo tem é ignorado.

## Mouse e teclado

| Para | Faça |
| :--- | :--- |
| Acrescentar um componente | Arraste da paleta, ou dê um duplo clique nele na paleta |
| Selecionar vários | <kbd>Shift</kbd>+clique, ou arraste um retângulo no diálogo vazio; <kbd>Ctrl</kbd>+<kbd>A</kbd> seleciona todos |
| Mover | Arraste, ou as setas (uma unidade; com <kbd>Shift</kbd>, um passo da grade) |
| Redimensionar | Arraste uma alça, ou <kbd>Ctrl</kbd>+setas (direita/esquerda mudam a largura, baixo/cima a altura) |
| Mover livre, sem grade e guias | Segure <kbd>Alt</kbd> enquanto arrasta |
| Ir para o próximo / anterior | <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (na ordem de tabulação) |
| Recortar, copiar, colar, duplicar | <kbd>Ctrl</kbd>+<kbd>X</kbd>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, <kbd>Ctrl</kbd>+<kbd>V</kbd>, <kbd>Ctrl</kbd>+<kbd>D</kbd>. Colar vai para o diálogo ou a página de aba que está sendo editada |
| Apagar | <kbd>Delete</kbd> |
| Limpar a seleção, sair de uma página de aba | <kbd>Esc</kbd> |
| Alinhar ou dar o mesmo tamanho | Selecione os controles e use os botões da barra (eles seguem o primeiro selecionado) |
| Definir a ordem de tabulação | **Tab order** (<kbd>T</kbd>). Veja [Ordem de tabulação](#ordem-de-tabulacao) |

Enquanto um controle é movido ou redimensionado, linhas guia vermelhas aparecem quando uma borda ou o
centro se alinha com outro controle ou com o diálogo, e o controle gruda nelas.

**Ir para...** acha um controle numa tela grande: digite parte do ID, do componente, do nome ou do texto
e escolha. Cada item é `108 (GET) - cNome - 2-Endereço`: ID, componente, nome e a aba onde ele está.

**Atalhos do editor.** São teclas que o VS Code não usa neste editor; as letras funcionam com o cursor
fora de um campo (<kbd>Esc</kbd> sai de um campo).

| Tecla | Faz |
| :---- | :-- |
| <kbd>F7</kbd> | Abre o `.prg` da tela |
| <kbd>Shift</kbd>+<kbd>F7</kbd> | Gera / atualiza o `.prg` |
| <kbd>T</kbd> | Liga / desliga a ordem de tabulação |
| <kbd>C</kbd> | Pesquisa em Componentes |
| <kbd>P</kbd> | Pesquisa em Propriedades |
| <kbd>G</kbd> | Liga / desliga grade e guias |
| <kbd>M</kbd> | Próximo modo das medidas (ao arrastar, seleção, Alt, desligadas) |
| <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | Zoom mais / menos / 100% |

## Medidas

**Por quê.** Uma tela parece arrumada quando os espaços são iguais: a mesma distância entre todos os
campos, a mesma margem em todos os lados. Contar pontos da grade para isso é lento, e é fácil esquecer o
rótulo de um campo.

[![Enquanto um campo é arrastado, linhas laranja mostram a distância até as bordas do diálogo e até os outros controles](/images/designer-measurements.png)](/images/designer-measurements.png)

**O quê.** Linhas laranja com um número mostram a distância do controle selecionado até o que está mais
perto de cada lado: outro controle na mesma linha ou coluna, a borda de dentro de uma caixa de grupo, ou a
borda da janela. Quando duas distâncias são iguais, ficam rosa com `=`: o campo está centralizado, ou três
campos estão com o mesmo espaço. O rótulo que um componente desenha ao lado do campo (uma cláusula
`LABEL`) conta como parte do campo.

**Como.**

1. Arraste um controle: as medidas aparecem enquanto ele se move e somem ao soltar.
2. O botão **Medidas** da barra (tecla <kbd>M</kbd>) muda quando elas aparecem. Cada clique vai para o
   próximo modo:

   | Modo | Quando aparecem |
   | :--- | :-------------- |
   | **Ao arrastar** (padrão) | Enquanto move ou redimensiona |
   | **Seleção** | Também enquanto um controle está selecionado: bom com as setas, um passo de cada vez |
   | **Alt** | Também enquanto você segura <kbd>Alt</kbd>. Segure <kbd>Alt</kbd> e aponte outro controle para ver só a distância entre os dois |
   | **Desligadas** | Nunca |

3. O botão ao lado troca a unidade: **px** (pixels da janela com o programa rodando; o padrão) ou
   **DLU** (as unidades de diálogo do `.rc`, os mesmos números de X, Y, largura e altura das
   propriedades). No `.rc`, uma unidade de diálogo é 1,5 pixel na horizontal e cerca de 1,6 na vertical
   (fonte de 8 pontos): 10 DLU na horizontal são 15 px.

O modo e a unidade valem para todas as telas, nas configurações `harbour.designer.measurements`
(`drag`, `selected`, `alt`, `off`) e `harbour.designer.measurementUnit` (`pixels`, `dialog`).

## Ordem de tabulação

A ordem em que <kbd>Tab</kbd> e <kbd>Enter</kbd> passam pelos campos é a ordem dos controles do diálogo
(ou da página da aba) no `.rc`; o `.prg` escreve os `REDEFINE` na mesma ordem. Para mudar, clique em
**Tab order** (<kbd>T</kbd>): cada controle mostra o número dele e o painel **Tab order** toma o lugar de
**Componentes**. Então:

- arraste uma linha do painel para outro lugar;
- ou use as setas **↑** / **↓** de uma linha;
- ou clique nos controles da tela na ordem que você quer (o primeiro clicado vira o 1).

<kbd>Esc</kbd> ou <kbd>T</kbd> termina. Numa tela com abas, abra a aba antes: cada página tem a sua ordem.

[![No modo de ordem de tabulação cada controle mostra o seu número, e o painel Tab order lista todos nessa ordem](/images/designer-tab-order.png)](/images/designer-tab-order.png)
