# Tradurre

L'estensione parla inglese, portoghese (Brasile), spagnolo e italiano. Ci sono due cose da tradurre: i
testi dell'estensione e le pagine di questo sito.

## Testi dell'estensione

Si trovano in `client/package.nls.json` (inglese) e in un file per lingua: `package.nls.pt-br.json`,
`package.nls.es.json`, `package.nls.it.json`. Ogni riga è una chiave e il suo testo:

```json
"harbour.validating": "Every time a file is opened or saved the executable is called to validate the code (Lint)",
```

- Ogni chiave del file inglese deve essere negli altri, con lo stesso nome.
- Mantieni il Markdown (`**grassetto**`, `` `codice` ``) e i segnaposto (`{0}`) come sono.
- Per provare, cambia la lingua di VS Code (**Configure Display Language**) ed esegui l'estensione
  ([Preparare l'ambiente](./development)).

## Pagine di questo sito

Ogni lingua ha una cartella in `docs/` con gli stessi file delle pagine in inglese (che stanno nella
radice di `docs/`): `docs/pt-br/`, `docs/es/`, `docs/it/`. I nomi dei menu sono in
`docs/.vitepress/config.mts`, nelle `labels` di ogni lingua.

- Traduci il testo; mantieni i blocchi di codice, i nomi di impostazioni e comandi, e i link (cambia solo
  la cartella della lingua: `/it/guide/...`).
- Una nuova pagina in inglese ha bisogno del suo file in ogni cartella di lingua (una copia in inglese è
  meglio di una pagina mancante, finché qualcuno non la traduce).
