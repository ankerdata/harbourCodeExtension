# Traducir

La extensión habla inglés, portugués (Brasil), español e italiano. Hay dos cosas que traducir: los
textos de la extensión y las páginas de este sitio.

## Textos de la extensión

Están en `client/package.nls.json` (inglés) y en un archivo por idioma: `package.nls.pt-br.json`,
`package.nls.es.json`, `package.nls.it.json`. Cada línea es una clave y su texto:

```json
"harbour.validating": "Every time a file is opened or saved the executable is called to validate the code (Lint)",
```

- Cada clave del archivo en inglés debe estar en los demás, con el mismo nombre.
- Mantén el Markdown (`**negrita**`, `` `código` ``) y los marcadores (`{0}`) tal cual.
- Para probar, cambia el idioma de VS Code (**Configure Display Language**) y ejecuta la extensión
  ([Preparar el entorno](./development)).

## Páginas de este sitio

Cada idioma tiene una carpeta en `docs/` con los mismos archivos que las páginas en inglés (que están
en la raíz de `docs/`): `docs/pt-br/`, `docs/es/`, `docs/it/`. Los nombres de los menús están en
`docs/.vitepress/config.mts`, en los `labels` de cada idioma.

- Traduce el texto; mantén los bloques de código, los nombres de configuraciones y comandos, y los
  enlaces (solo cambia la carpeta del idioma: `/es/guide/...`).
- Una página nueva en inglés necesita su archivo en cada carpeta de idioma (una copia en inglés es
  mejor que una página que falta, hasta que alguien la traduzca).
