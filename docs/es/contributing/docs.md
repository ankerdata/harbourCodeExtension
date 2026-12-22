# Escribir la documentación

Este sitio se genera con [VitePress](https://vitepress.dev/) a partir de los archivos Markdown de la
carpeta `docs/`, y se publica en GitHub Pages con el workflow `.github/workflows/docs.yml` cada vez
que cambia una página en `master`.

::: tip Publicar el sitio de un fork
En tu fork, activa GitHub Pages en **Settings → Pages → Source: GitHub Actions**. El sitio se publica
desde `master`; para publicar otra rama (una rama de integración, como `staging`), crea la variable
`DOCS_SOURCE_BRANCH` con su nombre en **Settings → Secrets and variables → Actions → Variables**. La
dirección es `https://<tu-usuario>.github.io/harbourCodeExtension/`.
:::

## Míralo en tu equipo

```sh
npm run docs:install   # una vez: instala VitePress en docs/
npm run docs:dev       # abre una vista previa en http://localhost:5173
```

La vista previa se recarga al guardar una página.

## Dónde está cada cosa

```
docs/
  .vitepress/config.mts   título, menús, idiomas, búsqueda
  index.md                página de inicio
  guide/                  cómo usar cada función
  reference/              configuración y comandos
  contributing/           estas páginas
  changelog.md            muestra client/CHANGELOG.md
  public/                 imágenes y archivos copiados tal cual
  pt-br/  es/  it/         las mismas páginas en cada idioma
```

## Cómo escribir una página

- **Para principiantes.** Di *por qué* existe la función, *qué* hace y *cómo* usarla, paso a paso.
  Explica una palabra la primera vez que aparece, o enlaza a [Palabras que conocer](../guide/concepts).
- **Frases cortas**, ejemplos que se puedan copiar, tablas para las opciones.
- **Una página por función**, añadida al menú (`sections` en `config.mts`) y a cada carpeta de idioma.
- Usa los recuadros de VitePress para consejos y avisos:

  ```md
  ::: tip
  Un consejo útil.
  :::

  ::: warning
  Algo que puede salir mal.
  :::
  ```

- Un pull request que añade o cambia una función cambia también su página, en el mismo pull request.
