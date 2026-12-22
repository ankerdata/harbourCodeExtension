# Depurando

## Por quê

Quando o programa faz algo inesperado, ler o código nem sempre basta. O depurador o roda **passo a
passo**: para nas linhas que você escolher (pontos de parada) e mostra os valores das variáveis
naquele momento.

## Como funciona

O seu programa conversa com o VS Code por um pequeno módulo Harbour, o **código do depurador**
(`dbg_lib.prg`), compilado junto com o programa. Quando o programa começa, ele se conecta ao VS Code
por uma porta (6110 por padrão), e a partir daí o VS Code consegue pará-lo, rodá-lo linha a linha e
ler as variáveis.

## Configure, passo a passo

1. Rode **Harbour: Get debugger code** (Paleta de Comandos, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd>).
   Abre um arquivo novo com o código do depurador; salve-o no projeto (por exemplo `dbg_lib.prg`).
2. Compile-o junto com o programa ou, melhor, faça uma biblioteca com ele e linke.
3. Compile o programa **com informação de depuração**: a opção `-b` do compilador Harbour.
4. No VS Code, abra **Executar e Depurar** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>D</kbd>), clique em
   **create a launch.json file** e escolha **Harbour**. Ponha em `program` o seu executável:

   ```json
   {
     "type": "harbour-dbg",
     "request": "launch",
     "name": "Rodar meu programa",
     "program": "${workspaceFolder}/meuprograma.exe",
     "workingDir": "${workspaceFolder}/",
     "sourcePaths": ["${workspaceFolder}"]
   }
   ```

5. Clique na margem de uma linha para pôr um ponto de parada (uma bolinha vermelha) e tecle <kbd>F5</kbd>.

::: warning Atualize o código do depurador
Pegue o código do depurador de novo (passo 1) a cada atualização da extensão: o programa e o VS Code
precisam falar a mesma versão.
:::

[![Paleta de comandos com o comando Harbour: Get debugger code](/images/debugger-get-code.png)](/images/debugger-get-code.png)

[![Visão Run and Debug com o link create a launch.json file marcado, e um ponto de parada (bolinha vermelha) na margem de uma linha](/images/debugger-launch-and-breakpoint.png)](/images/debugger-launch-and-breakpoint.png)

## Com o programa parado

| Tecla | Faz |
| :---- | :-- |
| <kbd>F5</kbd> | Continuar |
| <kbd>F10</kbd> | Próxima linha (passar por cima) |
| <kbd>F11</kbd> | Entrar na função da linha |
| <kbd>Shift</kbd>+<kbd>F11</kbd> | Sair da função atual |

A visão **Variáveis** mostra locais, privadas, públicas e estáticas; **Inspeção** avalia expressões;
**Pilha de Chamadas** mostra as funções que levaram à linha atual. Um ponto de parada pode ter uma
condição (botão direito → *Editar Ponto de Interrupção*).

## Opções do launch.json

| Opção | O que é |
| :---- | :------ |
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
