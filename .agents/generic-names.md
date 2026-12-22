# Generic names

The repository is public and the pull requests go to the original project. Nothing may reveal the
code of a real company or product: names of screens, tables, schemas, components, functions,
variables, folders, people or the product itself. This covers code, comments, tests, fixtures,
examples in the README and in `docs/`, CHANGELOG entries and **images** (screenshots included:
window titles, file names, tab names).

## Neutral names to use

Use names that read as "a name you choose". These are already used across the code, tests and
docs; keep them consistent:

| Kind | Use |
| :--- | :-- |
| Screen (dialog of a `.rc`, function that opens it) | `TELA_CADASTRO` / `tela_cadastro.prg`; `CLIENTS` in the screenshot project |
| Pages of a folder | `TELA_CADASTROA`, `TELA_CADASTROB` (dialog name + letter) |
| Prefix of a library of components | `EX` (`EXGET`, `EXDATASET`, `EXDIALOG`, `EXBTNBMP`, `EXPERIODO`); its classes `TEX...`; its include `ex.ch`; the library file `ex-components.harbour-designer.json` or `my-components.harbour-designer.json` |
| Generic sample library | `MYGET`, `DBGET`, `DATASET`, `SAVEBUTTON` (`mylib.ch`) |
| A search / list screen component | `TELALISTAGEM`, its variable `oTelaListagem`, its action function `fAcaoDaTelaListagem` |
| Dataset variable | `oDsCadastro` (`oDsClient` in the screenshot project) |
| Table and schema | `schema.tabela_cadastro`; fields `cad_nome`, `cad_sigla`; keys `'empresa', 'codigo'` |
| Button variable | `oBtnSave` |
| Paths | `D:\Projects\erp`, `C:\harbour\bin\harbour.exe` |
| Classes and objects in examples | `TInvoice`, `oInvoice`, `TFont`, `TXBrowse` (FiveWin classes are public and fine) |

Harbour, xHarbour, FiveWin and their public classes and commands (`TDialog`, `REDEFINE GET`,
`hbmk2`) are fine: they are public products the extension is made for.

## Checking a branch

Before pushing, look for leftovers in the lines your branch adds:

```sh
git diff origin/master...HEAD | grep '^+' | grep -n -i -E '<names of the real project you know>'
```

In images, cover a real name with a neutral one on a visible background (a yellow label), so the
reader understands it is a name of their choice. Keep the original image out of the repository.
