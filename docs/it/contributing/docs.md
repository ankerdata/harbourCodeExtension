# Scrivere la documentazione

Questo sito è generato da [VitePress](https://vitepress.dev/) a partire dai file Markdown della cartella
`docs/`, e pubblicato su GitHub Pages dal workflow `.github/workflows/docs.yml` ogni volta che una
pagina cambia in `master`.

::: tip Pubblicare il sito di un fork
Nel tuo fork, attiva GitHub Pages in **Settings → Pages → Source: GitHub Actions**. Il sito viene
pubblicato da `master`; per pubblicare un altro branch (un branch di integrazione, come `staging`), crea
la variabile `DOCS_SOURCE_BRANCH` con il suo nome in **Settings → Secrets and variables → Actions →
Variables**. L'indirizzo è `https://<tuo-utente>.github.io/harbourCodeExtension/`.
:::

## Guardalo sul tuo computer

```sh
npm run docs:install   # una volta: installa VitePress in docs/
npm run docs:dev       # apre un'anteprima su http://localhost:5173
```

L'anteprima si ricarica quando salvi una pagina.

## Dove si trova ogni cosa

```
docs/
  .vitepress/config.mts   titolo, menu, lingue, ricerca
  index.md                pagina iniziale
  guide/                  come usare ogni funzione
  reference/              impostazioni e comandi
  contributing/           queste pagine
  changelog.md            mostra client/CHANGELOG.md
  public/                 immagini e file copiati così come sono
  pt-br/  es/  it/         le stesse pagine in ogni lingua
```

## Come scrivere una pagina

- **Per principianti.** Di' *perché* la funzione esiste, *cosa* fa e *come* usarla, passo passo.
  Spiega una parola la prima volta che compare, o collega a [Parole da conoscere](../guide/concepts).
- **Frasi brevi**, esempi da copiare, tabelle per le opzioni.
- **Una pagina per funzione**, aggiunta al menu (`sections` in `config.mts`) e a ogni cartella di lingua.
- Usa i riquadri di VitePress per suggerimenti e avvisi:

  ```md
  ::: tip
  Un suggerimento utile.
  :::

  ::: warning
  Qualcosa che può andare storto.
  :::
  ```

- Una pull request che aggiunge o cambia una funzione cambia anche la sua pagina, nella stessa pull
  request.
