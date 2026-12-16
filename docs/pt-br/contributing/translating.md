# Traduzindo

A extensão fala inglês, português (Brasil), espanhol e italiano. Há duas coisas para traduzir: os
textos da extensão e as páginas deste site.

## Textos da extensão

Ficam no `client/package.nls.json` (inglês) e num arquivo por idioma: `package.nls.pt-br.json`,
`package.nls.es.json`, `package.nls.it.json`. Cada linha é uma chave e o texto dela:

```json
"harbour.validating": "Every time a file is opened or saved the executable is called to validate the code (Lint)",
```

- Toda chave do arquivo em inglês tem de estar nos outros, com o mesmo nome.
- Mantenha o Markdown (`**negrito**`, `` `código` ``) e os marcadores (`{0}`) como estão.
- Para testar, mude o idioma do VS Code (**Configure Display Language**) e rode a extensão
  ([Preparando o ambiente](./development)).

## Páginas deste site

Cada idioma tem uma pasta em `docs/` com os mesmos arquivos das páginas em inglês (que ficam na raiz
de `docs/`): `docs/pt-br/`, `docs/es/`, `docs/it/`. Os nomes dos menus ficam no
`docs/.vitepress/config.mts`, nos `labels` de cada idioma.

- Traduza o texto; mantenha os blocos de código, os nomes das configurações e dos comandos, e os links
  (só a pasta do idioma muda: `/pt-br/guide/...`).
- Uma página nova em inglês precisa do arquivo em cada pasta de idioma (uma cópia em inglês é melhor
  que uma página faltando, até alguém traduzir).
