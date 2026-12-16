# Preparar el entorno

## Qué necesitas

- [Node.js](https://nodejs.org/) 20 y npm.
- [VS Code](https://code.visualstudio.com/).
- Git.
- Un compilador Harbour, para probar la validación, las tareas y el depurador.

## Obtén el código e instala

```sh
git clone https://github.com/<tu-usuario>/harbourCodeExtension.git
cd harbourCodeExtension
npm install
```

`npm install` en la raíz también instala `client/` y `server/` (cada uno tiene su propio
`node_modules`).

## Ejecuta la extensión que estás cambiando

1. Abre la carpeta del repositorio en VS Code.
2. Pulsa <kbd>F5</kbd> (**Run Harbour Extension**). La extensión se compila en modo desarrollo y se abre
   una segunda ventana de VS Code, el *Extension Development Host*, con tu versión instalada.
3. Abre un proyecto Harbour en esa ventana y prueba tu cambio.
4. Después de cambiar el código, reiníciala (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F5</kbd>).

## Compilar

```sh
npm run build         # paquete de producción
npm run build:dev     # paquete de desarrollo
npm run build:server  # solo el servidor de lenguaje
npm run build:client  # solo la extensión
```

## Probar

```sh
npm --prefix server run typecheck && npm --prefix server test
npm --prefix client run typecheck && npm --prefix client test
```

El CI ejecuta los mismos comandos en cada pull request. Una prueba del servidor de lenguaje suele
abrir un fixture (`server/test/fixtures/*.prg`), pedir algo (definición, renombrar, hover) y comprobar
la respuesta.

## Generar un VSIX

```sh
npm run package
```

Escribe `harbour-extension.vsix`, que se instala con **Install from VSIX...** en la vista Extensiones.
Más detalles en `BUILD.md`.
