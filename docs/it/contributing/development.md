# Preparare l'ambiente

## Cosa ti serve

- [Node.js](https://nodejs.org/) 20 e npm.
- [VS Code](https://code.visualstudio.com/).
- Git.
- Un compilatore Harbour, per provare la validazione, i task e il debugger.

## Prendi il codice e installa

```sh
git clone https://github.com/<tuo-utente>/harbourCodeExtension.git
cd harbourCodeExtension
npm install
```

`npm install` nella radice installa anche `client/` e `server/` (ognuno ha il proprio `node_modules`).

## Esegui l'estensione che stai modificando

1. Apri la cartella del repository in VS Code.
2. Premi <kbd>F5</kbd> (**Run Harbour Extension**). L'estensione viene compilata in modalità sviluppo e
   si apre una seconda finestra di VS Code, l'*Extension Development Host*, con la tua versione
   installata.
3. Apri un progetto Harbour in quella finestra e prova la modifica.
4. Dopo aver cambiato il codice, riavviala (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F5</kbd>).

## Compilare

```sh
npm run build         # pacchetto di produzione
npm run build:dev     # pacchetto di sviluppo
npm run build:server  # solo il language server
npm run build:client  # solo l'estensione
```

## Testare

```sh
npm --prefix server run typecheck && npm --prefix server test
npm --prefix client run typecheck && npm --prefix client test
```

La CI esegue gli stessi comandi su ogni pull request. Un test del language server di solito apre una
fixture (`server/test/fixtures/*.prg`), chiede qualcosa (definizione, rinomina, hover) e controlla la
risposta.

## Creare un VSIX

```sh
npm run package
```

Scrive `harbour-extension.vsix`, che si installa con **Install from VSIX...** nella vista Estensioni.
Altri dettagli in `BUILD.md`.
