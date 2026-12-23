<script setup>
import { withBase } from 'vitepress'
</script>

# Depurando

## Por quê

Quando o programa faz algo inesperado, ler o código nem sempre basta. O depurador o roda **passo a
passo**: para nas linhas que você escolher (pontos de parada) e mostra os valores das variáveis
naquele momento. Não é preciso encher o código de `?` e `MsgInfo()`.

## Como funciona

O seu programa conversa com o VS Code por um pequeno módulo Harbour, o **código do depurador**
(`dbg_lib.prg`), compilado junto com o programa. Quando o programa começa, ele se conecta ao VS Code
por uma porta (6110 por padrão), e a partir daí o VS Code consegue pará-lo, rodá-lo linha a linha e
ler as variáveis. Por isso são sempre três coisas: **incluir o código do depurador**, **compilar com
informação de depuração** e **iniciar o programa pelo VS Code**.

## Configure, passo a passo

Confira se você tem:

- o VS Code com esta extensão;
- um compilador: **Harbour** (com `hbmk2`), ou **xHarbour** com **Borland C++** (`bcc32`) no Windows;
- a pasta do seu projeto aberta no VS Code (*Arquivo* → *Abrir Pasta*).

### 1. Pegue o código do depurador

Rode **Harbour: Get debugger code** (Paleta de Comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
Abre um arquivo novo com o código do depurador; salve-o na pasta do projeto como `dbg_lib.prg`.

::: warning Atualize o código do depurador
Pegue o código do depurador de novo a cada atualização da extensão: o programa e o VS Code precisam
falar a mesma versão.
:::

### 2. Compile com informação de depuração

Use o bloco do seu compilador. Nos dois casos o resultado é `program.exe` na pasta do projeto.

#### Harbour

`-b` inclui a informação de depuração. No terminal, na pasta do projeto:

```sh
hbmk2 *.prg -b -oprogram
```

Usa o seu próprio arquivo de projeto `.hbp`? Acrescente nele `dbg_lib.prg` e `-b`.

#### xHarbour + Borland C++

Salve este arquivo na pasta do projeto como `build_xharbour.bat`. Troque `HB_PATH` e `BCC_PATH` se
os compiladores estiverem em outras pastas e execute. Ele compila todos os `.prg` da pasta, o código
do depurador sem `-b` e os outros com `-b`.

<a :href="withBase('/debug/build_xharbour.bat')" download="build_xharbour.bat">Baixar build_xharbour.bat</a>

<<< @/public/debug/build_xharbour.bat{bat}

O seu projeto já tem um script de compilação? Faça três mudanças em uma **cópia** dele: compile os
seus `.prg` com `-b`, compile o `dbg_lib.prg` sem `-b` e ligue a `debug.lib`.

### 3. Diga ao VS Code qual programa rodar

Crie a pasta `.vscode` no projeto e, dentro dela, o arquivo `launch.json`:

<a :href="withBase('/debug/launch.json')" download="launch.json">Baixar launch.json</a>

<<< @/public/debug/launch.json{json}

Troque `program` se o seu executável tiver outro nome ou pasta.

### 4. Opcional: compile pelo VS Code

Salve um destes como `.vscode/tasks.json`. Depois <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd> compila,
sem sair do editor.

#### Harbour

<a :href="withBase('/debug/tasks-harbour.json')" download="tasks.json">Baixar tasks.json</a>

<<< @/public/debug/tasks-harbour.json{json}

#### xHarbour + Borland C++

<a :href="withBase('/debug/tasks-xharbour.json')" download="tasks.json">Baixar tasks.json</a>

<<< @/public/debug/tasks-xharbour.json{json}

### 5. Depure

Clique na margem de uma linha para pôr um ponto de parada (uma bolinha vermelha) e tecle <kbd>F5</kbd>.

[![Paleta de comandos com o comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Visão Run and Debug com o link create a launch.json file marcado, e um ponto de parada (bolinha vermelha) na margem de uma linha](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Treine com um exemplo pronto

Aprenda as teclas antes de usá-las num projeto grande. O exemplo não precisa de banco de dados.

1. Crie uma pasta vazia e abra-a no VS Code.
2. Salve nela [o exemplo](#practice-prg) como `practice.prg` e pegue o código do depurador (passo 1).
3. Compile (passo 2) e crie o `launch.json` (passo 3).
4. Clique na margem da linha `nTotal := AddPrice( nTotal, aPrices[ i ] )` e tecle <kbd>F5</kbd>.
5. A linha fica amarela: o programa está esperando você, e essa linha **ainda não** executou. Olhe em
   **Variáveis**: `nTotal` vale `0`.
6. Tecle <kbd>F11</kbd> para entrar em `AddPrice`, <kbd>F10</kbd> duas vezes para executar as linhas
   dela e <kbd>Shift</kbd>+<kbd>F11</kbd> para voltar.
7. Tecle <kbd>F5</kbd>: o programa segue até a próxima volta do `FOR`.

### O exemplo {#practice-prg}

<a :href="withBase('/debug/practice.prg')" download="practice.prg">Baixar practice.prg</a>

<<< @/public/debug/practice.prg{harbour}

## Com o programa parado

[![VS Code parado em uma linha, com os valores na visão Variáveis e a Pilha de Chamadas](/images/debugger-stopped.png)](/images/debugger-stopped.png)

| Tecla | Faz |
| :-- | :--- |
| <kbd>F5</kbd> | Continuar |
| <kbd>F10</kbd> | Próxima linha (passar por cima) |
| <kbd>F11</kbd> | Entrar na função da linha |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Sair da função atual |
| <kbd>Shift</kbd>+<kbd>F5</kbd> | Parar a depuração |

A visão **Variáveis** mostra locais, privadas, públicas e estáticas; **Inspeção** avalia expressões;
**Pilha de Chamadas** mostra as funções que levaram à linha atual. Um ponto de parada pode ter uma
condição (botão direito → *Editar Ponto de Interrupção*), como `i = 3`, para parar só quando ela for
verdadeira.

## Opções do launch.json

| Opção | O que é |
| :-- | :--- |
| `program` | Caminho completo do executável |
| `workingDir` | Pasta onde o programa roda |
| `arguments` | Argumentos passados ao programa |
| `sourcePaths` | Pastas onde os fontes são procurados, para mostrar a linha onde o programa parou |
| `stopOnEntry` | `true` para na primeira linha |
| `terminalType` | `none`, `integrated` ou `external`: onde um programa de console mostra a saída |
| `port` | Porta do depurador; tem de ser a mesma do `DBG_PORT` no código do depurador |
| `env` | Variáveis de ambiente para o programa |
| `trace` | `true` grava um log da sessão na pasta temporária, para relatar um problema |

Para depurar um programa que já está rodando, use uma configuração com `"request": "attach"` e o
`program` ou o `process` ao qual se conectar.

## Quando não funciona

| O que você vê | O que fazer |
| :-- | :--- |
| O programa roda e nunca para | Ele foi compilado com `-b` e com o `dbg_lib.prg`? O `program` do `launch.json` é o arquivo que você acabou de compilar? |
| O ponto de parada fica cinza | A linha não executa código (comentário, linha em branco, declaração sem valor), ou o programa é mais antigo que o fonte: compile de novo. |
| O VS Code não mostra a linha | Acrescente a pasta do `.prg` em `sourcePaths`. |
| `syntax error at 'STATIC'` no `dbg_lib.prg` | O arquivo veio de uma versão antiga: atualize a extensão e pegue o código do depurador de novo. |
| `Unresolved external` com `HB_DBG` | Ligue a `debug.lib` (xHarbour). |
| A porta está em uso | Feche outras depurações, ou escolha outra `port` e compile o `dbg_lib.prg` com o mesmo `DBG_PORT`. |

## Limites com xHarbour

Pontos de parada (inclusive com condição), linha a linha, variáveis, inspeção e pilha de chamadas
funcionam. Duas coisas só existem com Harbour: parar sozinho **quando ocorre um erro de execução** e
depurar mais de uma **thread**. Para investigar um erro no xHarbour, ponha um ponto de parada antes
da linha que falha.

Testado com xHarbour 1.2.3 e Borland C++ 7.3 no Windows.
