# Architecture

The repository has two npm packages and a few folders around them.

```
client/   the VS Code extension: starts the language server, validation, formatter,
          debugger adapter, tasks, decorator, settings pages
server/   the language server: reads the Harbour sources and answers the editor
test/     Harbour sources used by the tests and the debugger module (dbg_lib.prg)
scripts/  the build (esbuild) and the install of the two packages
docs/     this site (VitePress)
```

## Client (`client/src`)

| File | Does |
| :--- | :--- |
| `extension.ts` | Entry point: starts everything below when a Harbour file is opened |
| `validation.ts` | Runs the compiler on open / save and turns its messages into diagnostics |
| `formatEditor.ts` | The page of **Harbour: setup code style** |
| `decorator.ts` | Highlights the words of the block under the cursor |
| `taskProvider.ts` | The `Harbour` and `HBMK2` tasks |
| `debugger.ts`, `debugProvider.ts` | The debug adapter: talks to `dbg_lib.prg` inside the program over a socket |
| `docCreator.ts` | Writes documentation comments |
| `messageBundle.ts` | Translated texts of the extension (`package.nls*.json`) |

## Server (`server/src`)

| File | Does |
| :--- | :--- |
| `main.ts` | The Language Server Protocol connection: symbols, definition, references, rename, highlight, hover, signature help, completion, folding, semantic tokens, formatting |
| `provider.ts` | The parser: reads a `.prg` / `.ch` and keeps its functions, classes, variables and the places where names are used |
| `rename.ts`, `highlight.ts` | Scope of a name (local, file, workspace) and its occurrences |
| `workspaceScan.ts` | Walks the folders of the workspace looking for sources |

## How a question is answered

```
editor ──(LSP request: "definition at line 10, column 5")──► server/main.ts
                                                              │ finds the word
                                                              │ looks it up in the parsed files (provider.ts)
editor ◄──(location: file, line, column)──────────────────────┘
```

The server parses every file of the workspace once, in the background, and parses again only the
file that changed.
