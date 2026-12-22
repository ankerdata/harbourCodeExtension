# Escrevendo a documentação

Este site é gerado pelo [VitePress](https://vitepress.dev/) a partir dos arquivos Markdown da pasta
`docs/`, e publicado no GitHub Pages pelo workflow `.github/workflows/docs.yml` sempre que uma página
muda no `master`.

::: tip Publicando o site de um fork
No seu fork, ligue o GitHub Pages em **Settings → Pages → Source: GitHub Actions**. O site é publicado
a partir do `master`; para publicar outra branch (uma branch de integração, como a `staging`), crie a
variável `DOCS_SOURCE_BRANCH` com o nome dela em **Settings → Secrets and variables → Actions →
Variables**. O endereço é `https://<seu-usuario>.github.io/harbourCodeExtension/`.
:::

## Veja no seu computador

```sh
npm run docs:install   # uma vez: instala o VitePress em docs/
npm run docs:dev       # abre uma prévia em http://localhost:5173
```

A prévia recarrega a cada página salva.

## Onde fica cada coisa

```
docs/
  .vitepress/config.mts   título, menus, idiomas, busca
  index.md                página inicial
  guide/                  como usar cada recurso
  reference/              configurações e comandos
  contributing/           estas páginas
  changelog.md            mostra o client/CHANGELOG.md
  public/                 imagens e arquivos copiados como estão
  pt-br/  es/  it/         as mesmas páginas em cada idioma
```

## Como escrever uma página

- **Para iniciantes.** Diga *por que* o recurso existe, *o que* ele faz e *como* usar, passo a passo.
  Explique uma palavra na primeira vez que ela aparece, ou ligue para [Palavras para conhecer](../guide/concepts).
- **Frases curtas**, exemplos que dá para copiar, tabelas para as opções.
- **Uma página por recurso**, acrescentada ao menu (`sections` no `config.mts`) e em cada pasta de
  idioma.
- Use as caixas do VitePress para dicas e avisos:

  ```md
  ::: tip
  Uma dica útil.
  :::

  ::: warning
  Algo que pode dar errado.
  :::
  ```

- Um pull request que acrescenta ou muda um recurso muda a página dele também, no mesmo pull request.
