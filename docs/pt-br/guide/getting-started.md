# Primeiros passos

Esta página leva você do zero a um projeto Harbour aberto no VS Code, com o código conferido
enquanto você digita. Leva uns dez minutos.

## O que você precisa

- **Visual Studio Code** (VS Code), o editor: [code.visualstudio.com](https://code.visualstudio.com/).
- **Um compilador Harbour ou xHarbour** instalado no computador. A extensão o chama para conferir o
  código (validação), e as tarefas o chamam para compilar. Dá para escrever código sem ele, mas sem
  as conferências.
- **Seu projeto**: uma pasta com arquivos `.prg` (o código-fonte) e `.ch` (os includes).

## 1. Instale a extensão {#install}

1. Abra o VS Code.
2. Abra a visão **Extensões**: <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>.
3. Pesquise **Harbour** e clique em **Install** em *Harbour and xHarbour*.

::: tip Instalando por um arquivo
Uma versão de teste vem num arquivo `.vsix`. Na visão **Extensões**, abra o menu **...** no topo,
escolha **Install from VSIX...** e selecione o arquivo.

<DownloadVsix />
:::

[![Visão Extensões com o menu ... aberto e o item Install from VSIX... marcado](/images/install-from-vsix.png)](/images/install-from-vsix.png)

## 2. Abra o seu projeto

Use **Arquivo → Abrir Pasta...** e escolha a pasta do projeto, não um arquivo solto. Vários recursos
(ir para a definição de uma função de outro arquivo, a lista de símbolos do projeto) precisam da
pasta, porque leem todos os fontes dela.

Abra um `.prg`: o código ganha cores, e o canto inferior direito da janela mostra **Harbour** como
linguagem.

## 3. Diga à extensão onde está o compilador

Se o `harbour` (ou `harbour.exe`) está no `PATH` do computador, não há nada a fazer. Senão:

1. Abra as configurações: <kbd>Ctrl</kbd>+<kbd>,</kbd>.
2. Escolha a aba **Workspace**, para a configuração ficar neste projeto.
3. Pesquise `harbour.compilerExecutable` e digite o caminho completo do compilador, por exemplo
   `C:\harbour\bin\harbour.exe`.

Se os seus includes estão em outras pastas, acrescente-as em `harbour.extraIncludePaths` (um item por
pasta). Veja [Conferindo o código](./validation).

## 4. Veja funcionando

1. Abra um `.prg` e escreva uma linha com erro, como `x := ` sem nada depois.
2. Salve (<kbd>Ctrl</kbd>+<kbd>S</kbd>).
3. A linha ganha um sublinhado vermelho, e o painel **Problemas** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>)
   mostra a mensagem do compilador.

[![Uma linha com erro ganha um sublinhado vermelho, e o painel Problems mostra a mensagem do compilador](/images/problems-error.png)](/images/problems-error.png)

## Próximos passos

- As palavras usadas aqui (include, símbolo, workspace) são novas? Leia [Palavras para conhecer](./concepts).
- [Navegando pelo código](./navigation): ir para a definição, achar referências, renomear.
- [Depurando](./debugger): rodar o programa passo a passo.
- Todas as configurações estão em [Configurações](../reference/settings).
