# Preparando o ambiente

## O que você precisa

- [Node.js](https://nodejs.org/) 20 e npm.
- [VS Code](https://code.visualstudio.com/).
- Git.
- Um compilador Harbour, para testar a validação, as tarefas e o depurador.

## Baixe o código e instale

```sh
git clone https://github.com/<seu-usuario>/harbourCodeExtension.git
cd harbourCodeExtension
npm install
```

O `npm install` na raiz também instala `client/` e `server/` (cada um tem o seu `node_modules`).

## Rode a extensão que você está mudando

1. Abra a pasta do repositório no VS Code.
2. Tecle <kbd>F5</kbd> (**Run Harbour Extension**). A extensão é compilada em modo de desenvolvimento e
   abre uma segunda janela do VS Code, o *Extension Development Host*, com a sua versão instalada.
3. Abra um projeto Harbour nessa janela e teste a mudança.
4. Depois de mudar o código, reinicie (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F5</kbd>).

## Compilar

```sh
npm run build         # pacote de produção
npm run build:dev     # pacote de desenvolvimento
npm run build:server  # só o servidor de linguagem
npm run build:client  # só a extensão
```

## Testar

```sh
npm --prefix server run typecheck && npm --prefix server test
npm --prefix client run typecheck && npm --prefix client test
```

O CI roda os mesmos comandos em todo pull request. Um teste do servidor de linguagem costuma abrir um
fixture (`server/test/fixtures/*.prg`), pedir alguma coisa (definição, renomear, hover) e conferir a
resposta.

## Gerar um VSIX

```sh
npm run package
```

Grava o `harbour-extension.vsix`, que se instala com **Install from VSIX...** na visão Extensões.
Mais detalhes no `BUILD.md`.
