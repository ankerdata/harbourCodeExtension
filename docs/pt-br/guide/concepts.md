# Palavras para conhecer

Você não precisa aprender tudo de uma vez. Volte aqui quando uma palavra da documentação for nova.

## A linguagem

| Palavra | O que significa |
| :------ | :-------------- |
| **Harbour / xHarbour** | Uma linguagem de programação compatível com o Clipper. Harbour e xHarbour são dois compiladores dela; a extensão funciona com os dois. |
| **Arquivo `.prg`** | Um arquivo-fonte: suas funções, procedures e classes. |
| **Arquivo `.ch`** | Um arquivo de *include*, trazido para um `.prg` com `#include "nome.ch"`. Tem constantes (`#define`) e comandos. |
| **Pré-processador** | A etapa antes do compilador que troca constantes e comandos por código comum. |
| **`#command` / `#xcommand`** | Uma regra do pré-processador que cria um comando: `DEFINE DIALOG oDlg ...` vira a chamada de uma função ou classe. Bibliotecas como o FiveWin estão cheias delas. |
| **Função, procedure** | Um bloco de código com nome. `FUNCTION` devolve um valor; `PROCEDURE` não. `STATIC FUNCTION` só é visível no próprio arquivo. |
| **Classe, objeto, membro** | Uma classe (`TDialog`) descreve um tipo de objeto; um objeto (`oDlg`) é um deles; os membros são as `DATA` (valores) e os `METHOD`s (ações), usados com `:` (`oDlg:End()`). |
| **Aviso, erro** | Mensagens do compilador. Um erro para a compilação; um aviso (como uma variável que nunca é usada) não para, mas costuma indicar um problema. |

## O editor

| Palavra | O que significa |
| :------ | :-------------- |
| **Workspace** | A pasta (ou pastas) aberta no VS Code. A extensão lê os fontes do workspace para achar funções e classes de outros arquivos. |
| **Configurações** | As opções do VS Code e das extensões (<kbd>Ctrl</kbd>+<kbd>,</kbd>). As de **Usuário** são suas, em todo projeto; as de **Workspace** são do projeto e ficam em `.vscode/settings.json`, compartilhadas com o time. |
| **Paleta de Comandos** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>: digite parte do nome de qualquer comando e execute. Os comandos desta extensão começam com **Harbour:**. |
| **Painel Problemas** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>: a lista de erros e avisos dos arquivos abertos. Um clique leva à linha. |
| **Símbolo** | Tudo que tem nome no código: uma função, uma classe, um método, uma variável. |
| **Servidor de linguagem** | A parte da extensão que lê o seu código e responde ao editor (onde está esta função, quais são os parâmetros). Roda em segundo plano. |
| **Tarefa** | Um comando que o VS Code roda para você, como compilar, com <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>. |
| **Depurador** | Uma ferramenta que roda o programa passo a passo e mostra os valores das variáveis. |
