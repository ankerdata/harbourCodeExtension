# O editor de telas

## Por quê

Uma tela do FiveWin feita com um `.rc` tem duas metades que precisam combinar:

- o **`.rc`**, com cada controle e a posição dele, escrito como texto:
  `CONTROL "", 101, "Edit", WS_CHILD | WS_VISIBLE | WS_BORDER, 10, 20, 80, 12`;
- o **`.prg`**, com um `REDEFINE ... ID 101 OF oDlg` para cada controle.

Fazer isso à mão é lento e fácil de errar: você chuta posições em unidades de diálogo, compila e roda o
programa só para ver a tela, mantém os IDs iguais em dois arquivos e digita cada `REDEFINE`. Um ID
faltando ou repetido só aparece como erro quando a tela abre.

## O que faz

- Mostra os diálogos de um `.rc` como eles vão ficar, e deixa você **desenhá-los com o mouse**: arrastar
  componentes de uma paleta, mover, redimensionar, alinhar e medir, e preencher as propriedades num painel.
- **Escreve o `.rc` para você.** Ele continua um `.rc` normal, compilado pelo `brc32` / `rc` como antes;
  dá para abri-lo como texto. Arquivos `.res` compilados não podem ser abertos nem convertidos.
- **Escreve o `.prg` que abre a tela**: variáveis, `DEFINE DIALOG ... RESOURCE`, um `REDEFINE` por
  controle, na ordem certa. E mantém os dois em dia: mudou a tela, atualiza o código; mudou as cláusulas
  no código, a tela acompanha.
- Conhece **os seus próprios componentes** (os comandos dos seus `.ch`) pelas
  [bibliotecas de componentes](./libraries).
- Avisa de **problemas** enquanto você desenha: IDs repetidos, dois campos ligados à mesma coluna,
  cláusulas obrigatórias vazias, páginas faltando.

## Como funciona uma tela do FiveWin

```
  tela.rc  ──(compilador de recursos: brc32 / rc)──►  tela.res ──┐
                                                                  ├──► programa.exe
  tela.prg ──(compilador Harbour)───────────────────►  tela.obj ──┘

  tela.prg:  DEFINE DIALOG oDlg RESOURCE "TELA"        ← o diálogo do .rc, pelo nome
             REDEFINE GET cNome ID 101 OF oDlg         ← o controle 101 desse diálogo
             ACTIVATE DIALOG oDlg CENTERED
```

O editor mexe no `.rc` (linha de cima) e escreve o código do `.prg` (linha de baixo). A compilação não
muda.

## A sua primeira tela

1. No Explorer, clique com o botão direito na pasta da tela e escolha **Harbour: New screen (.rc)**
   (também na Paleta de Comandos).
2. Digite o nome do diálogo (por exemplo `CLIENTES`; é também o nome do arquivo) e o título da janela.
   Responda **Sim** para criar o `.prg` também, e digite o nome da função que vai abrir a tela e onde
   salvá-la.
3. O editor abre. Arraste um **Campo** da paleta **Componentes** para o diálogo (ou dê um duplo clique
   nele na paleta).
4. Com o campo selecionado, olhe o painel **Propriedades**: mude o **Texto** e, abaixo, preencha as
   cláusulas do comando (`PICTURE`, `VALID`...). Valores de texto são digitados **sem aspas**.
5. Acrescente um **Botão** do mesmo jeito.
6. Salve com <kbd>Ctrl</kbd>+<kbd>S</kbd>: o `.rc` é gravado.
7. Clique em **Generate / update the .prg** (<kbd>Shift</kbd>+<kbd>F7</kbd>). Abra o `.prg`
   (<kbd>F7</kbd>): a função está lá, com um `REDEFINE` para o campo e para o botão.
8. Compile e rode como sempre.

Quando a tela mudar, salve e gere de novo: só a parte que o editor escreveu é trocada (veja
[O código da tela](./code)).

[![Clique com o botão direito numa pasta do Explorer, com o item Harbour: New screen (.rc) marcado](/images/designer-new-screen-menu.png)](/images/designer-new-screen-menu.png)

## Abrir uma tela que já existe

Clique com o botão direito num `.rc` e escolha **Harbour: Open in screen designer**, ou abra o `.rc` e
clique no botão do editor no canto superior direito. O editor de texto continua o padrão para `.rc`; os
dois mostram o mesmo arquivo, então dá para alternar. Desfazer (<kbd>Ctrl</kbd>+<kbd>Z</kbd>), refazer e
salvar funcionam como no editor de texto. Um `.rc` com mais de um diálogo mostra a lista deles na barra.

[![Clique com o botão direito num arquivo .rc, com o item Harbour: Open in screen designer marcado](/images/designer-open-existing-menu.png)](/images/designer-open-existing-menu.png)

## As partes do editor


[![O editor de telas com as partes marcadas: barra de ferramentas (Toolbar), diálogo (Dialog), Components, Properties e componentes não visuais](/images/designer-parts.png)](/images/designer-parts.png)

| Parte | Para que serve |
| :---- | :------------- |
| Barra (topo) | O diálogo do arquivo, **Go to...** (digite parte do ID, componente, nome ou texto e escolha: o controle é selecionado, na aba dele, e mostrado; cada item é `ID (COMPONENTE) - nome`), botões de alinhar e de mesmo tamanho, grade, **Tab order**, **medidas** e a unidade delas (**px** / **DLU**), zoom, **Copy REDEFINE** / **Insert REDEFINE**, **Generate / update the .prg**, **Open the .prg**, a variável do diálogo no código (`oDlg`) e **Libraries...** (abre a configuração das bibliotecas). |
| Diálogo (centro) | A tela. Clique num controle para selecioná-lo; clique no diálogo vazio para selecionar o diálogo. |
| Bandeja (embaixo do diálogo) | Componentes sem janela: datasets, janelas de pesquisa... |
| Componentes | A paleta, em grupos, com uma caixa de pesquisa. |
| Propriedades | As propriedades do controle selecionado, do componente da bandeja ou do diálogo quando nada está selecionado, com uma caixa de pesquisa: digite parte de um nome (`max`) para ver só as propriedades, cláusulas e abas que combinam. |

O grupo **Windows / FiveWin** da paleta está sempre lá, com os nomes no idioma do VS Code (o comando
continua no nome, então pesquisar `GROUP` ou "caixa de grupo" funciona):

| Componente | Comando escrito | Observação |
| :--------- | :-------------- | :--------- |
| Texto, Campo, Memo | `SAY`, `GET`, `GET ... MEMO` | |
| Botão, Caixa de marcar, Botão de opção | `BUTTON`, `CHECKBOX`, `RADIO` | |
| Caixa de grupo | (nenhum: é só uma moldura do `.rc`) | |
| Lista suspensa, Lista | `COMBOBOX`, `LISTBOX` | |
| Grade, Pasta, Barra de progresso | `XBROWSE`, `FOLDEREX`, `METER` | |
| Botão com imagem | `BTNBMP` (`RESOURCE`, `FILE`, `ACTION`, `LAYOUT`...) | A variável pode ser apagada |
| Imagem, Bitmap | `IMAGE`, `BITMAP` (`FILE`, `RESOURCE`, `ADJUST`...) | A variável pode ser apagada |
| Seletor de data | `DTPICKER` | Acrescenta `#include "dtpicker.ch"` |
| Árvore | `TREEVIEW` | |
| Texto formatado | `RICHEDIT` | Acrescenta `#include "richedit.ch"` e `LoadLibrary( "riched20.dll" )` antes do diálogo: sem isso o diálogo não abre |

Os painéis **Componentes** e **Propriedades** ficam à direita, um embaixo do outro. Os botões no topo
deles os levam para o outro lado (**⇤** / **⇥**) e os mostram em abas (**❐**) ou um embaixo do outro de
novo (**☰**). O botão **⇅** ao lado escolhe a ordem dos painéis: **Ordem original**, **A → Z** ou
**Z → A**, e **Dividir em grupos**. As escolhas valem para todas as telas.

## Saiba mais

- [Desenhando a tela](./drawing): mouse e teclado, guias, medidas, IDs, ordem de tabulação.
- [Propriedades, abas e componentes](./properties): as cláusulas, abas, datasets, o componente que abre
  a tela.
- [O código da tela](./code): o `.prg`, o caminho de volta do código, os problemas encontrados.
- [Seus próprios componentes](./libraries): bibliotecas de componentes para os comandos dos seus `.ch`.
