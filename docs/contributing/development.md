# Development setup

## What you need

- [Node.js](https://nodejs.org/) 20 and npm.
- [VS Code](https://code.visualstudio.com/).
- Git.
- A Harbour compiler, to try validation, tasks and the debugger.

## Get the code and install

```sh
git clone https://github.com/<your-user>/harbourCodeExtension.git
cd harbourCodeExtension
npm install
```

`npm install` in the root also installs `client/` and `server/` (each one keeps its own
`node_modules`).

## Run the extension you are changing

1. Open the folder of the repository in VS Code.
2. Press <kbd>F5</kbd> (**Run Harbour Extension**). The extension is built in development mode and a
   second VS Code window opens, the *Extension Development Host*, with your version installed.
3. Open a Harbour project in that window and try your change.
4. After changing the code, restart it (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F5</kbd>).

## Build

```sh
npm run build         # production bundle
npm run build:dev     # development bundle
npm run build:server  # only the language server
npm run build:client  # only the extension
```

## Test

```sh
npm --prefix server run typecheck && npm --prefix server test
npm --prefix client run typecheck && npm --prefix client test
```

The CI runs the same commands on every pull request. A test of the language server usually opens a
fixture (`server/test/fixtures/*.prg`), asks for something (definition, rename, hover) and checks
the answer.

## Package a VSIX

```sh
npm run package
```

It writes `harbour-extension.vsix`, which can be installed with **Install from VSIX...** in the
Extensions view. More details in `BUILD.md`.
