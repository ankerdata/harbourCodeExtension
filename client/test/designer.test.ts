import {
  newDialogText,
  newPageText,
  removeFolderTab,
  nextId,
  parseRc,
  writeDialog,
} from "../src/designer/rcModel";
import {
  BUILTIN_LIBRARIES,
  clausesMatch,
  componentOf,
  controlVarName,
  DesignerLibrary,
  redefineLine,
  redefineSkeleton,
  requiredNow,
  validateLibrary,
  variableName,
} from "../src/designer/library";
import {
  expandPattern,
  libraryFromCh,
  parseRedefineRule,
} from "../src/designer/chLibrary";
import { codeOf, codeWithDefines, dialogCode, displayValue, mergeGenerated, nonVisualFunction } from "../src/designer/library";
import { addScreenFunction, hasRoutine, newPrg, regionLines, removeGeneratedFunction, updatePrg } from "../src/designer/prgCode";
import { listValues, pageNames } from "../src/designer/rcModel";
import type { RcControl } from "../src/designer/rcModel";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

const RC = [
  "#include <windows.h>",
  "// other resources stay",
  'png_x RCDATA "x.png"',
  "",
  "TELA_CADASTRO DIALOGEX 6, 18, 442, 194",
  "STYLE DS_MODALFRAME | WS_POPUP | WS_CAPTION |",
  "      WS_SYSMENU",
  'CAPTION "Par""metros"',
  'FONT 8, "Tahoma"',
  "BEGIN",
  '    LTEXT "Modalidade:", 4003, 12, 12, 84, 8',
  "    EDITTEXT 101, 12, 20, 200, 12, ES_AUTOHSCROLL | WS_TABSTOP",
  "    // buttons",
  '    CONTROL "&Save", 501, "Button", WS_CHILD | WS_VISIBLE | WS_TABSTOP, 76, 164, 92, 20 // component: EXBUTTON',
  '    AUTOCHECKBOX "Ativo", 107, 12, 140, 60, 10',
  '    CONTROL "", 108, "TxBrowse", WS_CHILD | WS_VISIBLE | WS_BORDER, 12, 40, 200, 80, WS_EX_CLIENTEDGE',
  "END",
  "",
  "OTHER DIALOG DISCARDABLE 0, 0, 100, 50",
  "{",
  '  PUSHBUTTON "OK", IDOK, 10, 10, 50, 14',
  "}",
  "",
].join("\r\n");

describe("parseRc", () => {
  const dialogs = parseRc(RC);

  test("finds the dialogs and their header", () => {
    expect(dialogs.map((d) => d.name)).toEqual(["TELA_CADASTRO", "OTHER"]);
    const d = dialogs[0];
    expect([d.kind, d.x, d.y, d.width, d.height]).toEqual([
      "DIALOGEX",
      6,
      18,
      442,
      194,
    ]);
    expect(dialogs[1].flags).toBe("DISCARDABLE");
  });

  test("options, including statements in many lines", () => {
    const d = dialogs[0];
    expect(d.options.map((o) => o.key)).toEqual(["STYLE", "CAPTION", "FONT"]);
    expect(d.options[0].value).toBe(
      "DS_MODALFRAME | WS_POPUP | WS_CAPTION | WS_SYSMENU",
    );
  });

  test("controls written as shortcuts and as CONTROL", () => {
    const c = dialogs[0].controls.filter((x) => x.kind !== "COMMENT");
    expect(c.map((x) => [x.kind, x.className, x.id])).toEqual([
      ["LTEXT", "Static", "4003"],
      ["EDITTEXT", "Edit", "101"],
      ["CONTROL", "Button", "501"],
      ["AUTOCHECKBOX", "Button", "107"],
      ["CONTROL", "TxBrowse", "108"],
    ]);
    expect(c[2].text).toBe("&Save");
    expect(c[2].component).toBe("EXBUTTON");
    expect([c[1].x, c[1].y, c[1].width, c[1].height]).toEqual([
      12, 20, 200, 12,
    ]);
    expect(c[4].exStyle).toBe("WS_EX_CLIENTEDGE");
  });

  test("writing back keeps the rest of the file", () => {
    const d = dialogs[0];
    d.controls[1].x = 20;
    const text = RC.substring(0, d.start) + writeDialog(d) + RC.substring(d.end);
    expect(text).toContain('png_x RCDATA "x.png"');
    expect(text).toContain("EDITTEXT 101, 20, 20, 200, 12, ES_AUTOHSCROLL | WS_TABSTOP");
    expect(text).toContain("    // buttons");
    expect(text).toContain('CAPTION "Par""metros"');
    expect(text).toContain("// component: EXBUTTON");
    expect(text).toContain('PUSHBUTTON "OK", IDOK, 10, 10, 50, 14');
    const again = parseRc(text);
    expect(again[0].controls.length).toBe(dialogs[0].controls.length);
    expect(again[0].controls[1].x).toBe(20);
  });

  test("next id for fields and for labels", () => {
    expect(nextId(dialogs[0], "Edit")).toBe("502");
    expect(nextId(dialogs[0], "Static")).toBe("4004");
  });

  test("new dialog", () => {
    const d = parseRc(newDialogText("TELA_CADASTRO", "New screen"));
    expect(d[0].name).toBe("TELA_CADASTRO");
    expect(d[0].controls).toEqual([]);
  });
});

describe("library", () => {
  const cs: DesignerLibrary = {
    name: "CS",
    components: [
      {
        name: "EXBUTTON",
        className: "Button",
        redefine: "REDEFINE EXBUTTON {var} ID {id} OF {dialog}",
        varPrefix: "oBtn",
      },
    ],
  };
  const libs = [...BUILTIN_LIBRARIES, cs];
  const controls = parseRc(RC)[0].controls.filter((c) => c.kind !== "COMMENT");

  test("component of each control", () => {
    expect(controls.map((c) => componentOf(c, libs)?.name)).toEqual([
      "SAY",
      "GET",
      "EXBUTTON",
      "CHECKBOX",
      "XBROWSE",
    ]);
  });

  test("variable names from the text or the id", () => {
    expect(variableName(controls[2], componentOf(controls[2], libs))).toBe(
      "oBtnSave",
    );
    expect(variableName(controls[1], componentOf(controls[1], libs))).toBe(
      "oGet101",
    );
  });

  test("REDEFINE skeleton in tab order, without labels", () => {
    expect(redefineSkeleton(controls, libs, "oDlg")).toEqual([
      "LOCAL c101 := Space( 20 )",
      "LOCAL lAtivo := .F.",
      "LOCAL oGet101, oBtnSave, oChkAtivo, oBrw108",
      "",
      "REDEFINE GET oGet101 VAR c101 ID 101 OF oDlg",
      "REDEFINE EXBUTTON oBtnSave ID 501 OF oDlg",
      "REDEFINE CHECKBOX oChkAtivo VAR lAtivo ID 107 OF oDlg",
      "REDEFINE XBROWSE oBrw108 ID 108 OF oDlg",
    ]);
  });

  test("validation", () => {
    expect(validateLibrary(cs)).toEqual([]);
    expect(validateLibrary({ name: "x", components: [{ name: "A" }] })).toEqual(
      ['components[0] (A): "className" is missing'],
    );
  });
});

describe("properties of components", () => {
  const CH = [
    "#define BTN_TYPE_DEFAULT 0",
    "#define BTN_TYPE_SAVE    2",
    "#define BTN_STYLE_SOLID  1",
    "#xcommand REDEFINE EXBUTTON [<oBtn>] [ ID <nId> ] [ <bar: OF, BUTTONBAR > <oBar> ] ;",
    "      [ <action: ACTION, EXEC, ON CLICK> <uAction,...> ] [ MESSAGE <cMsg> ] ;",
    "      [ LAYOUT <layout: CENTER, TOP, LEFT> ] [ <lFlat: FLAT> ] [ TYPE <nButtonType> ] ;",
    "      [ STYLE <nBtnStyle> ] [ CONFIRM <lConfirm> ] [ DATASET <oDataSet,...> ] ;",
    "      [ <resource: NAME, RESOURCE> <cRes1> [,<cRes2>] ] ;",
    "      => [ <oBtn> := ] EXBtnBmp():ReDefine( <nId> )",
    "#xcommand REDEFINE EXBUTTON [<oBtn>] [ ID <nId> ] [ OF <oDlg> ] [ PROMPT <cPrompt> ] => x",
  ].join("\n");
  const lib = libraryFromCh("CS", [{ file: "ex.ch", text: CH }], () => undefined);
  const btn = lib.components[0];

  test("clauses, flags and values from #define and restricted markers", () => {
    expect(btn.properties).toEqual([
      { name: "ACTION", kind: "list", valueType: "any" },
      { name: "MESSAGE", kind: "text", valueType: "text" },
      { name: "LAYOUT", kind: "value", values: ["CENTER", "TOP", "LEFT"] },
      { name: "FLAT", kind: "flag" },
      { name: "TYPE", kind: "value", valueType: "number", values: ["BTN_TYPE_DEFAULT", "BTN_TYPE_SAVE"] },
      { name: "STYLE", kind: "value", valueType: "number", values: ["BTN_STYLE_SOLID"] },
      { name: "CONFIRM", kind: "logical", valueType: "logical" },
      { name: "DATASET", kind: "list", valueType: "object" },
      { name: "NAME", kind: "text", valueType: "text" },
      { name: "PROMPT", kind: "text", valueType: "text" },
    ]);
  });

  test("the values go into the REDEFINE, before ID", () => {
    const control = parseRc(
      [
        "D DIALOGEX 0, 0, 100, 100",
        "BEGIN",
        '    CONTROL "&Save", 501, "Button", WS_CHILD, 1, 2, 3, 4 // component: EXBUTTON {"TYPE":"BTN_TYPE_SAVE","FLAT":"true","DATASET":"oDs"}',
        "END",
      ].join("\n"),
    )[0].controls[0];
    expect(control.props).toEqual({ TYPE: "BTN_TYPE_SAVE", FLAT: "true", DATASET: "oDs" });
    expect(redefineLine(control, btn, "oDlg")).toBe(
      "REDEFINE EXBUTTON oExbuttonSave FLAT TYPE BTN_TYPE_SAVE DATASET oDs ID 501 OF oDlg",
    );
    expect(writeDialog(parseRc(["D DIALOGEX 0, 0, 1, 1", "BEGIN", "END"].join("\n"))[0])).toContain("BEGIN");
  });

  test("the values are written back in the comment", () => {
    const d = parseRc(["D DIALOGEX 0, 0, 100, 100", "BEGIN", "END"].join("\n"))[0];
    d.controls.push({
      kind: "CONTROL", text: "", id: "501", className: "Button", style: "WS_CHILD",
      exStyle: "", x: 1, y: 2, width: 3, height: 4, component: "EXBUTTON",
      props: { TYPE: "BTN_TYPE_EXIT", MESSAGE: "" },
    });
    expect(writeDialog(d, "\n")).toContain('// component: EXBUTTON {"TYPE":"BTN_TYPE_EXIT"}');
  });
});

describe("library from .ch", () => {
  const CH = [
    "#xcommand REDEFINE EXBUTTON [<oBtn>] ;",
    "            [ ID <nId> ] ;",
    "            [ <bar: OF, BUTTONBAR > <oBar> ] ;",
    "      => [ <oBtn> := ] EXBtnBmp():ReDefine( <nId>, <oBar> )",
    "#xcommand REDEFINE EXGET [ <oGet> VAR ] <uVar> [ ID <nId> ] [ OF <oDlg> ] ;",
    "      => [ <oGet> := ] TEXGet():ReDefine( <nId>, <oDlg> )",
    "#xcommand REDEFINE MYTHING <o> ID <nId> OF <oWnd> => <o> := TUnknown():ReDefine( <nId> )",
  ].join("\n");

  test("REDEFINE rules", () => {
    expect(
      parseRedefineRule(
        "#xcommand REDEFINE GET <oGet> VAR <uVar> ID <nId> OF <oDlg> => <oGet> := TGet():ReDefine()",
      ),
    ).toEqual({
      command: "GET",
      redefine: "REDEFINE GET {var} VAR {value} ID {id} OF {dialog}",
      harbourClass: "TGet",
      properties: [],
      valuePrefix: "u",
    });
  });

  test("components, with the Windows class found through the parents", () => {
    const parents: Record<string, string> = {
      exbtnbmp: "TBtnBmp",
      texget: "TGet",
    };
    const lib = libraryFromCh("CS", [{ file: "ex.ch", text: CH }], (c) =>
      parents[c],
    );
    expect(lib.components.map((c) => [c.name, c.className, c.varPrefix])).toEqual([
      ["EXBUTTON", "Button", "oBtn"],
      ["EXGET", "Edit", "oGet"],
      ["MYTHING", "", "oMything"],
    ]);
    expect(lib.components[0].redefine).toBe(
      "REDEFINE EXBUTTON {var} ID {id} OF {dialog}",
    );
    expect(lib.components[1].redefine).toBe(
      "REDEFINE EXGET {var} VAR {value} ID {id} OF {dialog}",
    );
    expect(lib.components[1].valuePrefix).toBe("u");
  });
});

describe("generated libraries keep the changes made by hand", () => {
  const generated = libraryFromCh(
    "CS",
    [
      {
        file: "ex.ch",
        text: [
          "#define BTN_TYPE_SAVE 2",
          "#define BTN_TYPE_EXIT 1",
          "#define BTN_TYPE_LENGTH 9",
          "#xcommand REDEFINE EXBUTTON [<oBtn>] [ ID <nId> ] [ OF <o> ] [ TYPE <nType> ] [ COLOR <nClr> ] [ DATASET <oDs> ] => <oBtn> := EXBtnBmp():ReDefine()",
          "#xcommand REDEFINE EXOLD [<o>] [ ID <nId> ] => <o> := TGet():ReDefine()",
        ].join("\n"),
      },
    ],
    (c) => ({ exbtnbmp: "TBtnBmp" })[c],
  ).components;

  test("changes replace fields, merge clauses, exclude values and components", () => {
    const merged = mergeGenerated(
      generated,
      [
        {
          name: "EXBUTTON",
          className: "",
          label: "Bot\u00e3o",
          redefine: "REDEFINE EXBUTTON {clauses} ID {id} OF {dialog}",
          properties: [
            { name: "DATASET", description: "Dataset" },
            { name: "TYPE", excludeValues: ["BTN_TYPE_LENGTH"] },
            { name: "COLOR", hidden: true },
            { name: "PROMPT" },
          ],
        },
        { name: "MYEXTRA", className: "Static" },
      ],
      ["EXOLD"],
    );
    expect(merged.map((c) => c.name)).toEqual(["EXBUTTON", "MYEXTRA"]);
    const btn = merged[0];
    expect(btn.className).toBe("Button");
    expect(btn.label).toBe("Bot\u00e3o");
    expect(btn.redefine).toBe("REDEFINE EXBUTTON {clauses} ID {id} OF {dialog}");
    expect(btn.properties).toEqual([
      { name: "DATASET", kind: "value", valueType: "object", description: "Dataset" },
      { name: "TYPE", kind: "value", valueType: "number", values: ["BTN_TYPE_SAVE", "BTN_TYPE_EXIT"] },
      { name: "PROMPT" },
    ]);
  });

  test("components without changes come as generated", () => {
    expect(mergeGenerated(generated, [])).toEqual(generated);
  });

  test("patterns of .ch files", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chpat-"));
    for (const f of ["b.ch", "a.ch", "c.prg"]) fs.writeFileSync(path.join(dir, f), "");
    expect(expandPattern(path.join(dir, "*.ch")).map((f) => path.basename(f))).toEqual(["a.ch", "b.ch"]);
    expect(expandPattern(path.join(dir, "c.prg")).length).toBe(1);
    expect(expandPattern(path.join(dir, "none.ch"))).toEqual([]);
    fs.rmSync(dir, { recursive: true });
  });

  test("a library with generateFrom does not need className in its changes", () => {
    expect(
      validateLibrary({ name: "x", generateFrom: ["*.ch"], components: [{ name: "A" }] }),
    ).toEqual([]);
  });
});

describe("non-visual components", () => {
  const CH = [
    "// Dataset of the screen",
    "// designer-image: ..\\assets\\dataset.png",
    "#xcommand DEFINE EXDATASET <oDs> ;",
    "    [ TABLE <uTable> ] [ SCHEMA <cSchema> ] [ <lAuto: AUTOINCREMENT> ] ;",
    "    [ KEY <cKey,...> ] [ ON AFTER SAVE <uAfter> ] => <oDs> := TEXDataSet():New()",
    "#xcommand DEFINE DIALOG <oDlg> [ RESOURCE <cRes> ] => <oDlg> := TDialog():New()",
    "#xcommand REDEFINE EXGET [<oGet>] [ ID <nId> ] [ OF <o> ] [ DATASET <oDs> ] [ FIELD <cField> ] => <oGet> := TGet():ReDefine()",
  ].join("\n");
  const lib = libraryFromCh("CS", [{ file: path.join("lib", "includes", "ex.ch"), text: CH }], () => undefined);

  test("DEFINE rules become non-visual components, with their image", () => {
    const ds = lib.components.find((c) => c.name === "EXDATASET")!;
    expect(ds.nonVisual).toBe(true);
    expect(ds.varPrefix).toBe("oDs");
    expect(ds.define).toBe("DEFINE EXDATASET {var} {clauses}");
    expect(ds.properties!.map((p) => p.name)).toEqual(["TABLE", "SCHEMA", "AUTOINCREMENT", "KEY", "ON AFTER SAVE"]);
    expect(ds.image).toBe(path.join("lib", "includes", "..", "assets", "dataset.png"));
    expect(lib.components.some((c) => c.name === "DIALOG")).toBe(false);
    expect(lib.components.find((c) => c.name === "EXGET")!.image).toBeUndefined();
  });

  test("kept in the .rc as a comment, and the code has its function", () => {
    const rc = [
      "D DIALOGEX 0, 0, 100, 100",
      "BEGIN",
      '    // nonvisual: EXDATASET oDsCadastro {"TABLE":"\'clientes\'","KEY":"\'id\'","AUTOINCREMENT":"true"}',
      '    CONTROL "", 101, "Edit", WS_CHILD, 1, 2, 3, 4 // component: EXGET {"DATASET":"oDsCadastro","FIELD":"\'nome\'"}',
      "END",
    ].join("\n");
    const d = parseRc(rc)[0];
    expect(d.controls[0]).toMatchObject({ kind: "NONVISUAL", component: "EXDATASET", id: "oDsCadastro" });
    expect(writeDialog(d, "\n")).toContain(
      '    // nonvisual: EXDATASET oDsCadastro {"TABLE":"\'clientes\'","KEY":"\'id\'","AUTOINCREMENT":"true"}',
    );
    const merged = { ...lib, components: mergeGenerated(lib.components, [
      { name: "EXDATASET", className: "", functionName: "CriaDataSet{name}" },
      { name: "EXGET", className: "", redefine: "REDEFINE EXGET {clauses} ID {id} OF {dialog}" },
    ]) };
    // by default the DEFINE goes in the function of the screen
    const code = dialogCode(d.controls, [merged], "oDlg");
    expect(code.lines).toEqual([
      "LOCAL oDsCadastro",
      "",
      "REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg",
    ]);
    expect(code.functions).toEqual([]);
    expect(code.defines).toEqual([
      ["DEFINE EXDATASET oDsCadastro ;", "    TABLE 'clientes' ;", "    AUTOINCREMENT ;", "    KEY 'id'"],
    ]);
    expect(codeWithDefines(code)).toEqual([
      "LOCAL oDsCadastro",
      "",
      "DEFINE EXDATASET oDsCadastro ;",
      "    TABLE 'clientes' ;",
      "    AUTOINCREMENT ;",
      "    KEY 'id'",
      "",
      "REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg",
    ]);
    // createIn: "function" keeps a function of its own
    const inFunction = { ...merged, components: merged.components.map((c) =>
      c.name === "EXDATASET" ? { ...c, createIn: "function" as const } : c) };
    const codeInFunction = dialogCode(d.controls, [inFunction], "oDlg");
    expect(codeInFunction.lines[0]).toBe("LOCAL oDsCadastro := CriaDataSetCadastro()");
    expect(codeInFunction.functions).toEqual([
      [
        "STATIC FUNCTION CriaDataSetCadastro()",
        "",
        "    LOCAL oDsCadastro",
        "",
        "    DEFINE EXDATASET oDsCadastro ;",
        "        TABLE 'clientes' ;",
        "        AUTOINCREMENT ;",
        "        KEY 'id'",
        "",
        "RETURN oDsCadastro",
      ],
    ]);
  });

  test("required clauses of a DEFINE are written even when empty", () => {
    const search = libraryFromCh(
      "CS",
      [
        {
          file: "f2.ch",
          text: [
            "#xcommand DEFINE TELALISTAGEM <oPesq> [ TITLE <cTitulo> ] TABLE <cTabela> ;",
            "    COLUMNS <aColunas> HEADERS <aCabecalhos> [ OF <oJanela> ] [ ON ACTION <uAcao> ] ;",
            "    => <oPesq> := TTelaListagem():New()",
          ].join("\n"),
        },
      ],
      () => undefined,
    ).components[0];
    expect(search.properties!.map((p) => [p.name, p.required ?? false, p.emptyValue])).toEqual([
      ["TABLE", true, '""'],
      ["COLUMNS", true, "{}"],
      ["HEADERS", true, "{}"],
      ["TITLE", false, undefined],
      ["OF", false, undefined],
      ["ON ACTION", false, undefined],
    ]);
    const item = parseRc(
      [
        "D DIALOGEX 0, 0, 100, 100",
        "BEGIN",
        '    // nonvisual: TELALISTAGEM oPesq1 {"TABLE":"\'schema.tabela_cadastro\'"}',
        "END",
      ].join("\n"),
    )[0].controls[0];
    expect(nonVisualFunction(item, search)).toContain('        COLUMNS {} ;');
    expect(nonVisualFunction(item, search)).toContain("        TABLE 'schema.tabela_cadastro' ;");
    expect(nonVisualFunction(item, search)).toContain("        HEADERS {}");
  });
});

describe(".prg of the screen", () => {
  const cs: DesignerLibrary = {
    name: "CS",
    includes: ["ex.ch"],
    components: [
      { name: "EXGET", className: "Edit", redefine: "REDEFINE EXGET {clauses} ID {id} OF {dialog}", properties: [{ name: "DATASET" }, { name: "FIELD" }] },
      { name: "EXDATASET", className: "", nonVisual: true, varPrefix: "oDs", functionName: "CriaDataSet{name}", define: "DEFINE EXDATASET {var} {clauses}", properties: [{ name: "TABLE" }, { name: "KEY" }] },
    ],
  };
  const libs = [...BUILTIN_LIBRARIES, cs];
  const rc = (table: string) =>
    [
      "TELA_CADASTRO DIALOGEX 0, 0, 200, 100",
      'CAPTION "Clientes"',
      "BEGIN",
      "    // designer-prg: tela_cadastro.prg",
      `    // nonvisual: EXDATASET oDsCadastro {"TABLE":"'${table}'","KEY":"'id'"}`,
      '    CONTROL "", 101, "Edit", WS_CHILD, 1, 2, 3, 4 // component: EXGET {"DATASET":"oDsCadastro","FIELD":"\'nome\'"}',
      "END",
    ].join("\n");
  const opts = { functionName: "TELA_CADASTRO", comment: ["Clientes."], dialogVar: "oDlg", eol: "\n" };

  test("the link to the .prg is kept in the .rc", () => {
    const d = parseRc(rc("clientes"))[0];
    expect(d.prgs).toEqual(["tela_cadastro.prg"]);
    expect(d.controls.some((c) => c.kind === "COMMENT")).toBe(false);
    expect(writeDialog(d, "\n")).toContain("    // designer-prg: tela_cadastro.prg");
  });

  test("a screen can be linked to more than one .prg", () => {
    const text = rc("clientes").replace(
      "    // designer-prg: tela_cadastro.prg",
      "    // designer-prg: tela_cadastro.prg\n    // designer-prg: outros\\tela_cadastrob.prg",
    );
    const d = parseRc(text)[0];
    expect(d.prgs).toEqual(["tela_cadastro.prg", "outros\\tela_cadastrob.prg"]);
    const written = writeDialog(d, "\n");
    expect(written).toContain("    // designer-prg: tela_cadastro.prg\n    // designer-prg: outros\\tela_cadastrob.prg\n");
    expect(parseRc(written)[0].prgs).toEqual(d.prgs);
  });

  test("a new .prg opens the dialog and creates the dataset", () => {
    expect(newPrg(parseRc(rc("clientes"))[0], libs, opts)).toBe(
      [
        '#include "ex.ch"',
        "",
        "/**",
        "    Clientes.",
        "*/",
        "FUNCTION TELA_CADASTRO()",
        "",
        "    // designer:begin TELA_CADASTRO",
        "    LOCAL oDlg",
        "    LOCAL oDsCadastro",
        "",
        "    DEFINE EXDATASET oDsCadastro ;",
        "        TABLE 'clientes' ;",
        "        KEY 'id'",
        "",
        '    DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"',
        "",
        "    REDEFINE EXGET DATASET oDsCadastro FIELD 'nome' ID 101 OF oDlg",
        "    // designer:end",
        "",
        "    ACTIVATE DIALOG oDlg CENTERED",
        "",
        "RETURN NIL",
        "",
      ].join("\n"),
    );
  });

  test("a .prg without the region gets a new function at the end, keeping its code", () => {
    const hand = ['#include "fivewin.ch"', "", "FUNCTION Outra()", "", "    Alert( 'oi' )", "", "RETURN NIL", ""].join("\n");
    const d = parseRc(rc("clientes"))[0];
    const text = addScreenFunction(hand, d, libs, { ...opts, functionName: "TELA_CADASTRO" });
    const lines = text.split("\n");
    // the missing include goes after the ones of the file
    expect(lines.slice(0, 2)).toEqual(['#include "fivewin.ch"', '#include "ex.ch"']);
    expect(text).toContain("FUNCTION Outra()\n\n    Alert( 'oi' )\n\nRETURN NIL\n\n/**\n    Clientes.\n*/\nFUNCTION TELA_CADASTRO()");
    expect(text).toContain("    // designer:begin TELA_CADASTRO");
    expect(text.trimEnd().endsWith("RETURN NIL")).toBe(true);
    // the next "Generate / update" finds the region
    expect(updatePrg(text, parseRc(rc("novos"))[0], libs, opts)).toContain("TABLE 'novos'");
    // an include already there is not repeated
    expect(addScreenFunction('#INCLUDE "EX.CH"\n', d, libs, { ...opts, functionName: "X" }).match(/include/gi)!.length).toBe(1);
  });

  test("a function name of the file is found", () => {
    const text = "FUNCTION Abre()\nRETURN NIL\nstatic procedure Fecha\nRETURN\n";
    expect(hasRoutine(text, "Abre")).toBe(true);
    expect(hasRoutine(text, "abre")).toBe(true);
    expect(hasRoutine(text, "Fecha")).toBe(true);
    expect(hasRoutine(text, "Ab")).toBe(false);
    expect(hasRoutine(text, "Abrir")).toBe(false);
  });

  test("updating keeps the code of the user", () => {
    let text = newPrg(parseRc(rc("clientes"))[0], libs, opts);
    text = text
      .replace("    ACTIVATE DIALOG oDlg CENTERED", "    ACTIVATE DIALOG oDlg CENTERED ON INIT MeuInicio()")
      .concat("\nSTATIC FUNCTION MeuInicio()\n\nRETURN NIL\n");
    const updated = updatePrg(text, parseRc(rc("clientes_novos"))[0], libs, opts)!;
    expect(updated).toContain("        TABLE 'clientes_novos' ;");
    expect(updated).not.toContain("TABLE 'clientes' ;");
    expect(updated).toContain("ACTIVATE DIALOG oDlg CENTERED ON INIT MeuInicio()");
    expect(updated).toContain("STATIC FUNCTION MeuInicio()");
    expect(updated.match(/DEFINE EXDATASET oDsCadastro/g)!.length).toBe(1);
    // a .prg made when the dataset had a function of its own: the function goes away
    const oldLibs = [...BUILTIN_LIBRARIES, { ...cs, components: cs.components.map((c) =>
      c.name === "EXDATASET" ? { ...c, createIn: "function" as const } : c) }];
    const old = newPrg(parseRc(rc("clientes"))[0], oldLibs, opts);
    expect(old).toContain("STATIC FUNCTION CriaDataSetCadastro()");
    const converted = updatePrg(old, parseRc(rc("clientes"))[0], libs, opts)!;
    expect(converted).not.toContain("CriaDataSetCadastro");
    expect(converted).toContain("    DEFINE EXDATASET oDsCadastro ;");
    expect(updatePrg("FUNCTION X()\nRETURN NIL\n", parseRc(rc("x"))[0], libs, opts)).toBeUndefined();
  });
});

describe("dialog component and folders", () => {
  const cs: DesignerLibrary = {
    name: "CS",
    includes: ["ex.ch"],
    components: [
      { name: "EXDIALOG", className: "", dialog: true, default: true, define: "DEFINE EXDIALOG {var} {clauses}", activate: "ACTIVATE EXDIALOG {var} CENTERED", properties: [{ name: "TITLE" }, { name: "MODE" }] },
      { name: "EXFOLDER", className: "TFolderex", varPrefix: "oFld", pagesByName: true, pageExpression: "{var}:Aba( {n} )", redefine: "REDEFINE EXFOLDER {var} ID {id} OF {dialog} {clauses}", properties: [{ name: "PROMPT", kind: "list" }, { name: "LAYOUT", kind: "choice", values: ["TOP", "LEFT"] }] },
      { name: "EXGET", className: "Edit", redefine: "REDEFINE EXGET {clauses} ID {id} OF {dialog}", properties: [{ name: "DATASET" }, { name: "FIELD" }] },
    ],
  };
  const libs = [...BUILTIN_LIBRARIES, cs];
  const RC = [
    "TELA_CADASTRO DIALOGEX 0, 0, 300, 200",
    'CAPTION "Clientes"',
    "BEGIN",
    '    // designer-dialog: EXDIALOG {"TITLE":"rot1 + \' - \' + rot2","MODE":"nAcao"}',
    '    CONTROL "", 1101, "TFolderex", WS_CHILD, 5, 5, 290, 160 // component: EXFOLDER {"PROMPT":"\'&1-Dados\', \'&2-Endere\u00e7o\'","LAYOUT":"TOP"}',
    '    CONTROL "&Save", 501, "Button", WS_CHILD, 5, 170, 60, 20 // component: BUTTON',
    "END",
    "TELA_CADASTROA DIALOGEX 0, 0, 288, 145",
    "BEGIN",
    '    CONTROL "", 201, "Edit", WS_CHILD, 5, 5, 80, 12 // component: EXGET {"DATASET":"oDs","FIELD":"\'nome\'"}',
    "END",
    "TELA_CADASTROB DIALOGEX 0, 0, 288, 145",
    "BEGIN",
    '    CONTROL "", 201, "Edit", WS_CHILD, 5, 5, 80, 12 // component: EXGET {"DATASET":"oDs","FIELD":"\'cep\'"}',
    "END",
  ].join("\n");
  const all = parseRc(RC);

  test("the component of the dialog is kept in the .rc", () => {
    expect(all[0].component).toBe("EXDIALOG");
    expect(all[0].props).toEqual({ TITLE: "rot1 + ' - ' + rot2", MODE: "nAcao" });
    expect(writeDialog(all[0], "\n")).toContain('// designer-dialog: EXDIALOG {"TITLE":');
  });

  test("pages of a folder by DIALOGS or by the dialog name", () => {
    expect(listValues("'&1-Dados', \"B, C\", Foo( 1, 2 )")).toEqual(["&1-Dados", "B, C", "Foo( 1, 2 )"]);
    expect(pageNames(all[0].controls[0], "TELA_CADASTRO")).toEqual(["TELA_CADASTROA", "TELA_CADASTROB"]);
  });

  test("the code opens the EXDIALOG and redefines the controls of each tab", () => {
    // the word of the tab comments comes translated from the extension
    expect(regionLines(all[0], libs, "oDlg", all, "Aba")).toEqual([
      "LOCAL oDlg",
      "LOCAL oFld1101, oBtnSave",
      "",
      "DEFINE EXDIALOG oDlg RESOURCE \"TELA_CADASTRO\" TITLE rot1 + ' - ' + rot2 MODE nAcao",
      "",
      "REDEFINE EXFOLDER oFld1101 ID 1101 OF oDlg PROMPT '&1-Dados', '&2-Endere\u00e7o' TOP",
      "REDEFINE BUTTON oBtnSave ID 501 OF oDlg ACTION NIL",
      "",
      "// Aba 1 - 1-Dados",
      "REDEFINE EXGET DATASET oDs FIELD 'nome' ID 201 OF oFld1101:Aba( 1 )",
      "",
      "// Aba 2 - 2-Endere\u00e7o",
      "REDEFINE EXGET DATASET oDs FIELD 'cep' ID 201 OF oFld1101:Aba( 2 )",
    ]);
    const prg = newPrg(all[0], libs, { functionName: "TELA_CADASTRO", comment: [], dialogVar: "oDlg", eol: "\n" }, all);
    expect(prg).toContain("    ACTIVATE EXDIALOG oDlg CENTERED");
  });

  test("a TITLE of kind text is typed without quotes", () => {
    const textTitle = libs.map((l) => ({
      ...l,
      components: l.components.map((c) =>
        c.name === "EXDIALOG" ? { ...c, properties: [{ name: "TITLE", kind: "text" as const }, { name: "MODE" }] } : c,
      ),
    }));
    const lineOf = (title: string) =>
      regionLines({ ...all[0], props: { TITLE: title } }, textTitle, "oDlg", all).find((l) => l.startsWith("DEFINE"));
    expect(lineOf("Cadastro de clientes")).toBe('DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE \'Cadastro de clientes\'');
    expect(lineOf("=rot1 + ' - ' + rot2")).toBe('DEFINE EXDIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE rot1 + \' - \' + rot2');
  });

  test("DIALOG chosen in the designer, and FOLDEREX gets its DIALOGS", () => {
    const d = { ...all[0], component: "DIALOG", props: undefined };
    d.controls = d.controls.map((c) => (c.id === "1101" ? { ...c, component: "FOLDEREX" } : c));
    const lines = regionLines(d, libs, "oDlg", all);
    expect(lines).toContain('DEFINE DIALOG oDlg RESOURCE "TELA_CADASTRO" TITLE "Clientes"');
    expect(lines.find((l) => l.startsWith("REDEFINE FOLDEREX"))).toContain(
      "DIALOGS 'TELA_CADASTROA', 'TELA_CADASTROB'",
    );
    expect(lines).toContain("REDEFINE EXGET DATASET oDs FIELD 'cep' ID 201 OF oFld1101:aDialogs[ 2 ]");
  });

  test("a FOLDEREX inside a tab gets the DIALOGS of its own pages", () => {
    // the tab 2 (TELA_CADASTROB) gets a FOLDEREX, whose page 1 is TELA_CADASTROBA
    const extra = parseRc(
      [
        "PAGE DIALOGEX 0, 0, 288, 145",
        "BEGIN",
        '    CONTROL "", 102, "TFolderex", WS_CHILD, 5, 20, 200, 100 // component: FOLDEREX {"PROMPT":"\'&1-Page 1\', \'&2-Page 2\'"}',
        "END",
        "TELA_CADASTROBA DIALOGEX 0, 0, 198, 80",
        "BEGIN",
        '    CONTROL "", 301, "Edit", WS_CHILD, 5, 5, 80, 12 // component: EXGET {"DATASET":"oDs","FIELD":"\'uf\'"}',
        "END",
      ].join("\n"),
    );
    const dialogs = parseRc(RC);
    dialogs[2] = { ...dialogs[2], controls: [...dialogs[2].controls, ...extra[0].controls] };
    dialogs.push(extra[1]);
    const lines = regionLines(dialogs[0], libs, "oDlg", dialogs, "Aba");
    expect(lines).toContain("REDEFINE FOLDEREX oFld102 ID 102 OF oFld1101:Aba( 2 ) PROMPT '&1-Page 1', '&2-Page 2' DIALOGS 'TELA_CADASTROBA', 'TELA_CADASTROBB'");
    expect(lines).toContain("// Aba 2 - 2-Endere\u00e7o / Aba 1 - 1-Page 1");
    expect(lines).toContain("REDEFINE EXGET DATASET oDs FIELD 'uf' ID 301 OF oFld102:aDialogs[ 1 ]");
    // the folder comes before the controls of its pages
    const folderLine = lines.findIndex((l) => l.startsWith("REDEFINE FOLDEREX"));
    expect(folderLine).toBeLessThan(lines.findIndex((l) => l.includes("OF oFld102:aDialogs[ 1 ]")));
  });

  test("controls of different tabs with the same id get different variables", () => {
    const dialogs = parseRc(
      [
        "TELA DIALOGEX 0, 0, 300, 200",
        "BEGIN",
        '    CONTROL "", 1101, "TFolderex", WS_CHILD, 5, 5, 290, 160 // component: FOLDEREX {"PROMPT":"\'A\', \'B\'"}',
        "END",
        "TELAA DIALOGEX 0, 0, 288, 145",
        "BEGIN",
        '    CONTROL "", 101, "Edit", WS_CHILD, 5, 5, 80, 12 // component: GET',
        "END",
        "TELAB DIALOGEX 0, 0, 288, 145",
        "BEGIN",
        '    CONTROL "", 101, "Edit", WS_CHILD, 5, 5, 80, 12 // component: GET',
        "END",
      ].join("\n"),
    );
    const lines = regionLines(dialogs[0], libs, "oDlg", dialogs);
    // E0003 (duplicate variable declaration) when the same LOCAL comes twice
    const locals = lines.filter((l) => l.startsWith("LOCAL "));
    const declared = locals.flatMap((l) => l.substring(6).split(":=")[0].split(",")).map((v) => v.trim().toLowerCase());
    expect(new Set(declared).size).toBe(declared.length);
    expect(lines).toContain('LOCAL c101 := Space( 20 )');
    expect(lines).toContain('LOCAL c101_2 := Space( 20 )');
    expect(lines.find((l) => l.includes("OF oFld1101:aDialogs[ 1 ]"))).toContain("VAR c101 ");
    expect(lines.find((l) => l.includes("OF oFld1101:aDialogs[ 2 ]"))).toContain("VAR c101_2 ");
  });

  test("the generator finds the dialog component and the choices", () => {
    const lib = libraryFromCh(
      "CS",
      [
        {
          file: "ex.ch",
          text: [
            "#xcommand DEFINE EXDIALOG <oDlg> [ <resource: NAME, RESNAME, RESOURCE> <cResName> ] [ TITLE <cTitle> ] [ <of: WINDOW, DIALOG, OF> <oWnd> ] [ MODE <nMode> ] => <oDlg> := TEXDialog():New()",
            "#xcommand REDEFINE EXFOLDER [<oFld>] [ ID <nId> ] [ <of: OF, WINDOW, DIALOG> <oWnd> ] [ <prm: PROMPT, PROMPTS, ITEMS> <cPrompt,...> ] [ <dlg: DIALOG, DIALOGS, PAGE, PAGES> <cDlgs,...> ] [ <layout: TOP, LEFT, BOTTOM, RIGHT> ] [ <lAnim: NOANIMATE> ] => [<oFld> := ] TEXFolder():ReDefine()",
          ].join("\n"),
        },
      ],
      (c) => ({ texdialog: "TDialog", texfolder: "TFolderEx" })[c],
    );
    const dlg = lib.components.find((c) => c.name === "EXDIALOG")!;
    expect(dlg.dialog).toBe(true);
    expect(dlg.nonVisual).toBeUndefined();
    expect(dlg.activate).toBe("ACTIVATE EXDIALOG {var} CENTERED");
    expect(dlg.properties!.map((p) => p.name)).toEqual(["TITLE", "OF", "MODE"]);
    const fld = lib.components.find((c) => c.name === "EXFOLDER")!;
    expect(fld.className).toBe("TFolderex");
    expect(fld.properties).toEqual([
      { name: "PROMPT", kind: "textList", valueType: "text" },
      { name: "DIALOGS", kind: "textList", valueType: "text" },
      { name: "LAYOUT", kind: "choice", values: ["TOP", "LEFT", "BOTTOM", "RIGHT"] },
      { name: "NOANIMATE", kind: "flag" },
    ]);
  });
});

describe("components of more than one control", () => {
  const cs: DesignerLibrary = {
    name: "CS",
    components: [
      {
        name: "EXPERIODO",
        className: "Edit",
        varPrefix: "oPer",
        valuePrefix: "d",
        valueInit: "CToD( '' )",
        parts: [{ name: "Inicial" }, { name: "Final" }],
        redefine: "REDEFINE EXPERIODO {var} VAR {value1}, {value2} ID {id1}, {id2} OF {dialog}",
        properties: [{ name: "DEFAULT" }],
      },
      {
        name: "EXMULTIGET",
        className: "Edit",
        valuePrefix: "c",
        valueInit: '""',
        styleMatch: ["ES_MULTILINE"],
        redefine: "REDEFINE EXMULTIGET {value} ID {id} OF {dialog}",
        properties: [{ name: "MAX_LENGTH" }],
      },
    ],
  };
  const d = parseRc(
    [
      "D DIALOGEX 0, 0, 300, 200",
      "BEGIN",
      '    CONTROL "", 101, "Edit", WS_CHILD, 1, 1, 50, 12 // component: EXPERIODO {"DEFAULT":"EXPERIODO_MES_ATUAL","_group":"1","_part":"1"}',
      '    CONTROL "", 102, "Edit", WS_CHILD, 60, 1, 50, 12 // component: EXPERIODO {"_group":"1","_part":"2"}',
      '    CONTROL "", 103, "Edit", WS_CHILD, 1, 20, 50, 12 // component: EXPERIODO {"_group":"2","_part":"1"}',
      '    CONTROL "", 104, "Edit", WS_CHILD, 60, 20, 50, 12 // component: EXPERIODO {"_group":"2","_part":"2"}',
      '    CONTROL "Obs", 105, "Edit", WS_CHILD | ES_MULTILINE, 1, 40, 200, 40 // component: EXMULTIGET {"MAX_LENGTH":"500"}',
      "END",
    ].join("\n"),
  )[0];

  test("one REDEFINE per period, with the ids and variables of the parts", () => {
    expect(redefineSkeleton(d.controls, [cs], "oDlg")).toEqual([
      "LOCAL dInicial := CToD( '' )",
      "LOCAL dFinal := CToD( '' )",
      "LOCAL dInicial2 := CToD( '' )",
      "LOCAL dFinal2 := CToD( '' )",
      'LOCAL cObs := ""',
      "LOCAL oPer101, oPer103",
      "",
      "REDEFINE EXPERIODO oPer101 VAR dInicial, dFinal ID 101, 102 OF oDlg DEFAULT EXPERIODO_MES_ATUAL",
      "REDEFINE EXPERIODO oPer103 VAR dInicial2, dFinal2 ID 103, 104 OF oDlg",
      "REDEFINE EXMULTIGET cObs MAX_LENGTH 500 ID 105 OF oDlg",
    ]);
  });

  test("the internal values of the parts are not clauses", () => {
    expect(writeDialog(d, "\n")).toContain('{"_group":"1","_part":"2"}');
    expect(redefineSkeleton(d.controls, [cs], "oDlg").join(" ")).not.toContain("_group");
  });

  test("synonyms of a flag are a flag, not a choice", () => {
    const lib = libraryFromCh(
      "X",
      [{ file: "x.ch", text: "#xcommand REDEFINE XMEMO <o> VAR <c> [ ID <n> ] [ <readonly: READONLY, NO MODIFY> ] [ <layout: TOP, LEFT> ] => <o> := TMultiGet():ReDefine()" }],
      () => undefined,
    );
    expect(lib.components[0].properties).toEqual([
      { name: "READONLY", kind: "flag" },
      { name: "LAYOUT", kind: "choice", values: ["TOP", "LEFT"] },
    ]);
  });
});

describe("text clauses: typed without quotes", () => {
  const text = { name: "TABLE", kind: "text" as const };
  const list = { name: "KEY", kind: "textList" as const };
  const array = { name: "COLUMNS", kind: "textArray" as const };

  test("the code gets the quotes", () => {
    expect(codeOf(text, "schema.tabela_cadastro")).toBe("'schema.tabela_cadastro'");
    expect(codeOf(text, "it's")).toBe(`"it's"`);
    expect(codeOf(text, 'cli_nome != ""')).toBe(`'cli_nome != ""'`);
    expect(codeOf(list, "empresa, codigo")).toBe("'empresa', 'codigo'");
    expect(codeOf(array, "cli_nome, cli_cpfcnpj")).toBe("{ 'cli_nome', 'cli_cpfcnpj' }");
    expect(codeOf(array, "{ 'a' }")).toBe("{ 'a' }");
    expect(codeOf({ name: "X" }, "nValor")).toBe("nValor");
  });

  test("= and values that start with quotes are code", () => {
    expect(codeOf(text, "=cTabela")).toBe("cTabela");
    expect(codeOf(array, "=aColunas")).toBe("aColunas");
    expect(codeOf(text, "'clientes'")).toBe("'clientes'");
    expect(codeOf(text, "'Cadastro - ' + cNome")).toBe("'Cadastro - ' + cNome");
    expect(codeOf(list, "'empresa', 'codigo'")).toBe("'empresa', 'codigo'");
  });

  test("the panel shows the values of older screens without quotes", () => {
    expect(displayValue(text, "'clientes'")).toBe("clientes");
    expect(displayValue(text, "'A' + cNome")).toBe("'A' + cNome");
    expect(displayValue(list, "'empresa', 'codigo'")).toBe("empresa, codigo");
    expect(displayValue(array, "{ 'cli_nome', 'cli_cpf' }")).toBe("cli_nome, cli_cpf");
    expect(displayValue(array, "{ 'a, b', 'c' }")).toBe("{ 'a, b', 'c' }");
    expect(displayValue(text, "=cTabela")).toBe("=cTabela");
  });

  test("the .ch says the kind: c is text, c,... is a list of texts", () => {
    const ds = libraryFromCh(
      "CS",
      [{ file: "d.ch", text: "#xcommand DEFINE EXDATASET <oDs> [ SCHEMA <cSchema> ] [ KEY <cKey,...> ] [ PAGE <nPage> ] => <oDs> := TEXDataSet():New()" }],
      () => undefined,
    ).components[0];
    expect(ds.properties).toEqual([
      { name: "SCHEMA", kind: "text", valueType: "text" },
      { name: "KEY", kind: "textList", valueType: "text" },
      { name: "PAGE", kind: "value", valueType: "number" },
    ]);
    const item = parseRc(
      ["D DIALOGEX 0, 0, 1, 1", "BEGIN", '    // nonvisual: EXDATASET oDsCli {"SCHEMA":"schema","KEY":"empresa, codigo"}', "END"].join("\n"),
    )[0].controls[0];
    expect(nonVisualFunction(item, ds)).toContain("        SCHEMA 'schema' ;");
    expect(nonVisualFunction(item, ds)).toContain("        KEY 'empresa', 'codigo'");
  });
});

describe("pages of a folder", () => {
  test("have the style of FiveWin pages, without DS_CONTROL", () => {
    const page = newPageText("TELA_CADASTROA", 200, 100, undefined, "\n");
    expect(page).toContain("STYLE DS_SETFONT | WS_CHILD\n");
    // DS_CONTROL makes the Windows dialog manager loop over the hidden pages
    expect(page).not.toContain("DS_CONTROL");
  });
});

describe("removing a tab of a folder", () => {
  const rc = (folderProps: string) =>
    [
      "TELA DIALOGEX 0, 0, 300, 200",
      "STYLE WS_POPUP",
      "BEGIN",
      `    CONTROL "", 1101, "TFolderex", WS_CHILD | WS_VISIBLE, 5, 5, 200, 120 // component: FOLDEREX ${folderProps}`,
      "END",
      "",
      "TELAA DIALOGEX 0, 0, 198, 105",
      "STYLE DS_SETFONT | WS_CHILD",
      "BEGIN",
      '    CONTROL "", 201, "Edit", WS_CHILD, 5, 5, 80, 12',
      "END",
      "",
      "TELAB DIALOGEX 0, 0, 198, 105",
      "STYLE DS_SETFONT | WS_CHILD",
      "BEGIN",
      '    CONTROL "", 202, "Edit", WS_CHILD, 5, 5, 80, 12',
      '    CONTROL "", 203, "Edit", WS_CHILD, 5, 25, 80, 12',
      "END",
      "",
      "TELAC DIALOGEX 0, 0, 198, 105",
      "STYLE DS_SETFONT | WS_CHILD",
      "BEGIN",
      "END",
      "",
    ].join("\n");

  test("the page is deleted and the next pages are renamed (pages named after the dialog)", () => {
    const plan = removeFolderTab(rc('{"PROMPT":"&1-Dados, &2-Endereço, &3-Outros"}'), 0, 0, 1, "\n")!;
    expect(plan.tabName).toBe("2-Endereço");
    expect(plan.pageControls).toBe(2);
    const after = parseRc(plan.text);
    expect(after.map((d) => d.name)).toEqual(["TELA", "TELAA", "TELAB"]);
    expect(after[0].controls[0].props).toEqual({ PROMPT: "&1-Dados, &3-Outros" });
    // the old TELAC is now TELAB, without controls
    expect(after[2].controls).toEqual([]);
  });

  test("with DIALOGS the page leaves the list and the others keep their names", () => {
    const plan = removeFolderTab(
      rc(`{"PROMPT":"'A', 'B', 'C'","DIALOGS":"'TELAA', 'TELAB', 'TELAC'"}`),
      0, 0, 0, "\n",
    )!;
    const after = parseRc(plan.text);
    expect(after.map((d) => d.name)).toEqual(["TELA", "TELAB", "TELAC"]);
    expect(after[0].controls[0].props).toEqual({ PROMPT: "'B', 'C'", DIALOGS: "'TELAB', 'TELAC'" });
  });

  test("the last tab is not removed", () => {
    expect(removeFolderTab(rc('{"PROMPT":"Única"}'), 0, 0, 0, "\n")).toBeUndefined();
  });
});

describe("non-visual components moved into the screen function", () => {
  test("the function written by an older designer is removed, one written by hand is kept", () => {
    const lines = [
      "FUNCTION Tela()",
      "RETURN NIL",
      "",
      "STATIC FUNCTION CriaDataSetCadastro()",
      "",
      "    LOCAL oDsCadastro",
      "",
      "    DEFINE EXDATASET oDsCadastro ;",
      "        TABLE 'clientes' ;",
      "        KEY 'id'",
      "",
      "RETURN oDsCadastro",
      "",
      "STATIC FUNCTION MinhaFuncao()",
      "",
      "    LOCAL oDsOutro",
      "    oDsOutro := Algo()",
      "",
      "RETURN oDsOutro",
    ];
    const copy = lines.slice();
    removeGeneratedFunction(copy, "oDsCadastro");
    expect(copy).toEqual(["FUNCTION Tela()", "RETURN NIL", "", ...lines.slice(13)]);
    removeGeneratedFunction(copy, "oDsOutro");
    expect(copy).toEqual(["FUNCTION Tela()", "RETURN NIL", "", ...lines.slice(13)]);
  });
});

describe("a value variable only when the control is not bound to a dataset", () => {
  const lib: DesignerLibrary = {
    name: "CS",
    components: [
      {
        name: "EXCHECKBOX",
        className: "Button",
        redefine: "REDEFINE EXCHECKBOX {clauses} ID {id} OF {dialog}",
        valuePrefix: "l",
        valueInit: ".F.",
        properties: [
          { name: "VAR", kind: "raw", emptyValue: "{value}", notNeededWith: ["DATASET", "FIELD"] },
          { name: "DATASET" },
          { name: "FIELD", kind: "text" },
        ],
      },
    ],
  };
  const check = (id: string, props: Record<string, string>) =>
    ({ kind: "CONTROL", text: "", id, className: "Button", style: "", exStyle: "", x: 0, y: 0, width: 50, height: 10, component: "EXCHECKBOX", props }) as RcControl;

  test("bound: no variable; not bound or half bound: one; typed: the typed one", () => {
    const code = dialogCode(
      [
        check("101", { DATASET: "oDs", FIELD: "ativo" }),
        check("102", {}),
        check("103", { DATASET: "oDs" }),
        check("104", { VAR: "lMeu", dataset: "oDs", field: "x" }),
      ],
      [lib],
      "oDlg",
    );
    const text = code.lines.join("\n");
    expect(text).toContain("REDEFINE EXCHECKBOX DATASET oDs FIELD 'ativo' ID 101 OF oDlg");
    expect(text).toContain("REDEFINE EXCHECKBOX l102 ID 102 OF oDlg");
    expect(text).toContain("REDEFINE EXCHECKBOX l103 DATASET oDs ID 103 OF oDlg");
    expect(text).toContain("REDEFINE EXCHECKBOX lMeu");
    expect(text).toContain("LOCAL l102 := .F.");
    expect(text).toContain("LOCAL l103 := .F.");
    expect(text).toContain("LOCAL lMeu := .F.");
    expect(text).not.toMatch(/LOCAL l101|LOCAL lAtivo/);
  });
});

describe("a search that opens the screen (entryPoint)", () => {
  const lib: DesignerLibrary = {
    name: "CS",
    components: [
      {
        name: "EXDIALOG",
        className: "",
        nonVisual: true,
        dialog: true,
        default: true,
        define: "DEFINE EXDIALOG {var} {clauses}",
        activate: "ACTIVATE EXDIALOG {var} CENTERED",
        properties: [{ name: "MODE" }, { name: "DATASET" }, { name: "RECORD" }],
      },
      { name: "EXDATASET", className: "", nonVisual: true, varPrefix: "oDs", define: "DEFINE EXDATASET {var} {clauses}", properties: [{ name: "TABLE", kind: "text" }] },
      {
        name: "TELALISTAGEM",
        className: "",
        nonVisual: true,
        varPrefix: "oPesq",
        define: "DEFINE TELALISTAGEM {var} {clauses}",
        properties: [
          { name: "TABLE", kind: "text" },
          { name: "KEY", kind: "text", requiredWhen: { ACTIONS: "fAcaoDaTelaListagem" } },
          { name: "ACTIONS", kind: "list", ordered: true, values: ["fAcaoDaTelaListagem"] },
          { name: "DATASET" },
          { name: "FORM", kind: "expression" },
        ],
        entryPoint: {
          when: { ACTIONS: "fAcaoDaTelaListagem" },
          parameters: "nAcao, hDados",
          activate: "ACTIVATE TELALISTAGEM {var}",
          fill: { FORM: "{function}( nAcao, hDados )" },
          dialog: { MODE: "nAcao", DATASET: "{DATASET}", RECORD: "hDados" },
        },
      },
    ],
  };
  const rc = (actions: string, extra = "") =>
    [
      "TELA DIALOGEX 0, 0, 200, 100",
      "BEGIN",
      '    // nonvisual: EXDATASET oDsCli {"TABLE":"clientes"}',
      `    // nonvisual: TELALISTAGEM oPesq {"TABLE":"clientes","KEY":"id","ACTIONS":"${actions}","DATASET":"oDsCli"${extra}}`,
      "END",
    ].join("\n");
  const opts = { functionName: "TELA", comment: ["Tela."], dialogVar: "oDlg", eol: "\n" };

  test("the function gets the parameters and opens the search when called without them", () => {
    const text = newPrg(parseRc(rc("fAcaoDaTelaListagem, { | nAcao | nAcao > 0 }"))[0], [lib], opts);
    expect(text).toContain("FUNCTION TELA( nAcao, hDados )");
    expect(text).toContain("        ACTIONS fAcaoDaTelaListagem, { | nAcao | nAcao > 0 } ;");
    expect(text).toContain("        FORM TELA( nAcao, hDados )");
    expect(text).toContain("    IF nAcao == NIL\n        ACTIVATE TELALISTAGEM oPesq\n        RETURN NIL\n    ENDIF\n\n    DEFINE EXDIALOG oDlg");
    expect(text).toContain('DEFINE EXDIALOG oDlg RESOURCE "TELA" MODE nAcao DATASET oDsCli RECORD hDados');
  });

  test("a FORM typed by hand is kept", () => {
    const text = newPrg(parseRc(rc("fAcaoDaTelaListagem", ',"FORM":"MeuForm( nAcao, hDados )"'))[0], [lib], opts);
    expect(text).toContain("FORM MeuForm( nAcao, hDados )");
    expect(text).not.toContain("FORM TELA(");
  });

  test("without the ready action nothing changes", () => {
    const text = newPrg(parseRc(rc("{ | nAcao | nAcao > 0 }"))[0], [lib], opts);
    expect(text).toContain("FUNCTION TELA()");
    expect(text).not.toContain("IF nAcao == NIL");
    expect(text).not.toContain("MODE nAcao");
  });

  test("updating a .prg made before: the function gets the parameters, its name fills FORM", () => {
    const old = newPrg(parseRc(rc("{ | nAcao | nAcao > 0 }"))[0], [lib], { ...opts, functionName: "ABRE_TELA" });
    const updated = updatePrg(old, parseRc(rc("fAcaoDaTelaListagem"))[0], [lib], { ...opts, functionName: "" })!;
    expect(updated).toContain("FUNCTION ABRE_TELA( nAcao, hDados )");
    expect(updated).toContain("FORM ABRE_TELA( nAcao, hDados )");
    // parameters written by the user are kept
    const own = old.replace("FUNCTION ABRE_TELA()", "FUNCTION ABRE_TELA( nModo, hReg )");
    expect(updatePrg(own, parseRc(rc("fAcaoDaTelaListagem"))[0], [lib], { ...opts, functionName: "" })).toContain(
      "FUNCTION ABRE_TELA( nModo, hReg )",
    );
  });

  test("KEY is required only with the ready action", () => {
    const key = lib.components[2].properties![1];
    expect(requiredNow(key, { ACTIONS: "fAcaoDaTelaListagem, { | n | .T. }" })).toBe(true);
    expect(requiredNow(key, { actions: "facaodatelalistagem" })).toBe(true);
    expect(requiredNow(key, { ACTIONS: "{ | n | .T. }" })).toBe(false);
    expect(requiredNow(key, {})).toBe(false);
    expect(clausesMatch({ ACTIONS: "fAcaoDaTelaListagem" }, { ACTIONS: "fAcaoDaTelaListagemX" })).toBe(false);
  });
});

describe("the variable of a control: typed, automatic or none", () => {
  const lib: DesignerLibrary = {
    name: "CS",
    components: [
      { name: "EXBTNBMP", className: "Button", varPrefix: "oBtn", varOptional: true, varNotNeededWith: ["DATASET"], redefine: "REDEFINE EXBTNBMP {var} ID {id} OF {dialog}", properties: [{ name: "TYPE" }, { name: "DATASET", kind: "list" }] },
      { name: "EXFOLDER", className: "TFolderEx", varPrefix: "oFld", redefine: "REDEFINE EXFOLDER {var} ID {id} OF {dialog}", properties: [] },
    ],
  };
  const btn = (id: string, text: string, props: Record<string, string>) =>
    ({ kind: "CONTROL", text, id, className: "Button", style: "", exStyle: "", x: 0, y: 0, width: 50, height: 14, component: "EXBTNBMP", props }) as RcControl;

  test("an optional [<oBtn>] of the .ch is detected; [<oCbx> VAR] is not", () => {
    expect(parseRedefineRule("#xcommand REDEFINE EXBTNBMP [<oBtn>] [ ID <nId> ] => x := EXBtnBmp():ReDefine( <nId> )")?.varOptional).toBe(true);
    expect(parseRedefineRule("#xcommand REDEFINE EXCHECKBOX [ <oCbx> VAR ] <lVar> [ ID <nId> ] => x := TEXCheckBox():ReDefine( <nId> )")?.varOptional).toBeUndefined();
  });

  test("bound to a dataset: none; not bound: automatic; emptied: none; typed: the typed one", () => {
    const code = dialogCode(
      [
        btn("501", "Salvar", { TYPE: "BTN_TYPE_SAVE", DATASET: "oDs" }),
        btn("510", "Sair", { TYPE: "BTN_TYPE_EXIT" }),
        btn("511", "Limpar", { TYPE: "BTN_TYPE_CLEAR", _novar: "true" }),
        btn("512", "Imprimir", { DATASET: "oDs", _var: "oBtnImprime" }),
      ],
      [lib],
      "oDlg",
    ).lines.join("\n");
    expect(code).toContain("LOCAL oBtnSair, oBtnImprime");
    expect(code).toContain("REDEFINE EXBTNBMP TYPE BTN_TYPE_SAVE DATASET oDs ID 501 OF oDlg");
    expect(code).toContain("REDEFINE EXBTNBMP oBtnSair TYPE BTN_TYPE_EXIT ID 510 OF oDlg");
    expect(code).toContain("REDEFINE EXBTNBMP TYPE BTN_TYPE_CLEAR ID 511 OF oDlg");
    expect(code).toContain("REDEFINE EXBTNBMP oBtnImprime DATASET oDs ID 512 OF oDlg");
  });

  test("a required variable takes the typed name, never goes out", () => {
    const folder = { kind: "CONTROL", text: "", id: "1001", className: "TFolderEx", style: "", exStyle: "", x: 0, y: 0, width: 100, height: 80, component: "EXFOLDER" } as RcControl;
    expect(controlVarName({ ...folder, props: { _var: "oAbas" } }, lib.components[1])).toBe("oAbas");
    expect(controlVarName({ ...folder, props: { _novar: "true" } }, lib.components[1])).toBe("oFld1001");
  });
});

describe("more FiveWin components: includes and setup of their own", () => {
  const rc = [
    "TELA DIALOGEX 0, 0, 300, 200",
    "BEGIN",
    '    CONTROL "Gravar", 101, "TBtnBmp", WS_CHILD | WS_VISIBLE, 5, 5, 60, 20 // component: BTNBMP',
    '    CONTROL "", 106, "RichEdit20A", WS_CHILD | WS_VISIBLE, 5, 70, 160, 80 // component: RICHEDIT',
    '    CONTROL "", 107, "TFolderex", WS_CHILD | WS_VISIBLE, 200, 5, 90, 60 // component: FOLDEREX {"PROMPT":"Um"}',
    "END",
    "TELAA DIALOGEX 0, 0, 88, 45",
    "BEGIN",
    '    CONTROL "", 201, "SysDateTimePick32", WS_CHILD | WS_VISIBLE, 5, 5, 70, 13 // component: DTPICKER',
    "END",
  ].join("\n");
  const opts = { functionName: "TELA", comment: ["x"], dialogVar: "oDlg", eol: "\n" };

  test("the palette has them", () => {
    const names = BUILTIN_LIBRARIES[0].components.map((c) => c.name);
    for (const n of ["GROUP", "BTNBMP", "IMAGE", "BITMAP", "DTPICKER", "TREEVIEW", "RICHEDIT"]) expect(names).toContain(n);
  });

  test("includes of the components (also of a tab) and the setup before the dialog", () => {
    const all = parseRc(rc);
    const text = newPrg(all[0], BUILTIN_LIBRARIES, opts, all);
    expect(text.startsWith('#include "fivewin.ch"\n#include "dtpicker.ch"\n#include "richedit.ch"\n')).toBe(true);
    expect(text).toContain('    LoadLibrary( "riched20.dll" )\n\n    DEFINE DIALOG oDlg');
    expect(text.match(/LoadLibrary/g)!.length).toBe(1);
    expect(text).toContain("REDEFINE BTNBMP oBtnGravar ID 101 OF oDlg PROMPT 'Gravar'");
    expect(text).toContain("REDEFINE DTPICKER oDtp201 VAR d201 ID 201 OF oFld107:aDialogs[ 1 ]");
  });

  test("a .prg made before the date picker gets dtpicker.ch when it is updated", () => {
    const all = parseRc(rc);
    const old = newPrg(all[0], BUILTIN_LIBRARIES, opts, all).replace('#include "dtpicker.ch"\n', "");
    const updated = updatePrg(old, all[0], BUILTIN_LIBRARIES, opts, all)!;
    expect(updated).toContain('#include "dtpicker.ch"');
    expect(updated.match(/#include "richedit.ch"/g)!.length).toBe(1);
  });
});
