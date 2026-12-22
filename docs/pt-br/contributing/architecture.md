# Arquitetura

O repositório tem dois pacotes npm e algumas pastas em volta deles.

```
client/   a extensão do VS Code: inicia o servidor de linguagem, validação, formatador,
          adaptador do depurador, tarefas, decorador, páginas de configuração
server/   o servidor de linguagem: lê os fontes Harbour e responde ao editor
test/     fontes Harbour usados pelos testes e o módulo do depurador (dbg_lib.prg)
scripts/  o build (esbuild) e a instalação dos dois pacotes
docs/     este site (VitePress)
```

## Cliente (`client/src`)

| Arquivo | Faz |
| :------ | :-- |
| `extension.ts` | Ponto de entrada: inicia tudo abaixo quando um arquivo Harbour é aberto |
| `validation.ts` | Roda o compilador ao abrir / salvar e transforma as mensagens em diagnósticos |
| `formatEditor.ts` | A página do **Harbour: setup code style** |
| `decorator.ts` | Destaca as palavras do bloco sob o cursor |
| `taskProvider.ts` | As tarefas `Harbour` e `HBMK2` |
| `debugger.ts`, `debugProvider.ts` | O adaptador de depuração: conversa com o `dbg_lib.prg` dentro do programa por um socket |
| `docCreator.ts` | Escreve comentários de documentação |
| `messageBundle.ts` | Textos traduzidos da extensão (`package.nls*.json`) |

## Servidor (`server/src`)

| Arquivo | Faz |
| :------ | :-- |
| `main.ts` | A conexão do Language Server Protocol: símbolos, definição, referências, renomear, destaque, hover, ajuda de assinatura, autocompletar, recolher blocos, tokens semânticos, formatação |
| `provider.ts` | O parser: lê um `.prg` / `.ch` e guarda as funções, classes, variáveis e os lugares onde os nomes são usados |
| `rename.ts`, `highlight.ts` | Alcance de um nome (local, arquivo, workspace) e as ocorrências dele |
| `workspaceScan.ts` | Percorre as pastas do workspace procurando fontes |

## Como uma pergunta é respondida

```
editor ──(pedido LSP: "definição na linha 10, coluna 5")──► server/main.ts
                                                            │ acha a palavra
                                                            │ procura nos arquivos lidos (provider.ts)
editor ◄──(local: arquivo, linha, coluna)───────────────────┘
```

O servidor lê todos os arquivos do workspace uma vez, em segundo plano, e lê de novo só o arquivo que
mudou.
