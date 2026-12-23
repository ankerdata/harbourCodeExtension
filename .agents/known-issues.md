# Known issues

Problems found and not fixed yet. Remove an item when it is fixed (and say so in the CHANGELOG);
add one when you find a problem you will not fix now.

## Screen designer

- **Required clauses of a `REDEFINE` rule are not properties.** In `chLibrary.ts`
  (`parseRedefineRule`), clauses outside `[ ]` (`REDEFINE DBGET [<oGet>] DATASET <oDs> FIELD
  <cField> ID <nId> OF <oDlg>`) are written into the `REDEFINE` template with the name of their
  marker, so the generated `.prg` gets `DATASET oDs FIELD cField` literally, and the properties panel
  does not offer them. The documentation (`docs/guide/screen-designer/libraries.md`, "What is read
  from the .ch") says they become required properties (`*`). Rules whose clauses are all optional
  work.
- **Options of a radio** are treated as separate controls in the tab order (the second option shows
  as `Button`).
- `harbour.designer.newName` (the prompt of *New screen*) is not translated in
  `package.nls.es.json` and `package.nls.it.json`.

## Documentation

- `docs/guide/completion.md` does not say that classes in subfolders need
  `harbour.workspaceDepth` above 0 (it is only in `navigation.md`).
- `docs/guide/screen-designer/libraries.md` has no translations yet.
- Missing images: the debugger stopped on a breakpoint with its variables (needs a program built
  with `dbg_lib.prg` and `hbmk2`), and problems marked in the drawing of the designer.

## `dbg_lib.prg` does not compile with xHarbour 1.2.3 (SimpLex, build 20200226)

`client/extra/dbg_lib.prg` fails with `Syntax error at 'STATIC'` on `THREAD STATIC`, then on the C
part (`hbthread.h` missing, `HB_DirBase`, `GetThreadID` and `__dbgSendMsg` unresolved). Line-by-line
debugging does work with this compiler with a port of the library over the `hb_dbg_*` API of
`debug.lib` (compile it with `-d__XHARBOUR__` and without `-b`, link `debug.lib`), verified with
breakpoint, step over, into and out. That port is not in this repository yet.

