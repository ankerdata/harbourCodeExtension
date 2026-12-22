import { DesignerLibrary } from "../src/designer/library";
import { newPrg } from "../src/designer/prgCode";
import { applyToRc, clauseValues, compareRegion, regionOf, statementsOf, storedValueOf } from "../src/designer/prgSync";
import { parseRc } from "../src/designer/rcModel";

const lib: DesignerLibrary = {
  name: "X",
  components: [
    {
      name: "MYGET", className: "Edit", redefine: "REDEFINE MYGET {clauses} ID {id} OF {dialog}",
      properties: [
        { name: "DATASET" }, { name: "FIELD", kind: "text" }, { name: "MAX_LENGTH" },
        { name: "VALID", kind: "expression" }, { name: "READONLY", kind: "flag" }, { name: "ON CHANGE", kind: "expression" },
      ],
    },
    { name: "MYFOLDER", className: "TFolderEx", varPrefix: "oFld", redefine: "REDEFINE MYFOLDER {var} ID {id} OF {dialog} {clauses}", pageExpression: "{var}:Aba( {n} )", pagesByName: true, properties: [{ name: "PROMPT", kind: "textList" }] },
    { name: "MYDS", className: "", nonVisual: true, varPrefix: "oDs", define: "DEFINE MYDS {var} {clauses}", properties: [{ name: "TABLE", kind: "text" }, { name: "KEY", kind: "textList" }] },
  ],
};
const rc = [
  "TELA DIALOGEX 0, 0, 300, 200",
  'CAPTION "Clientes"',
  "BEGIN",
  "    // designer-prg: tela.prg",
  '    // nonvisual: MYDS oDsCli {"TABLE":"clientes","KEY":"id"}',
  '    CONTROL "", 101, "Edit", WS_CHILD, 1, 2, 3, 4 // component: MYGET {"DATASET":"oDsCli","FIELD":"nome","MAX_LENGTH":"40"}',
  '    CONTROL "", 1101, "TFolderEx", WS_CHILD, 1, 20, 200, 120 // component: MYFOLDER {"PROMPT":"Dados, Outros"}',
  "END",
  "",
  "TELAA DIALOGEX 0, 0, 198, 105",
  "BEGIN",
  '    CONTROL "", 201, "Edit", WS_CHILD, 1, 2, 3, 4 // component: MYGET {"MAX_LENGTH":"10"}',
  "END",
  "",
  "TELAB DIALOGEX 0, 0, 198, 105",
  "BEGIN",
  '    CONTROL "", 201, "Edit", WS_CHILD, 1, 2, 3, 4 // component: MYGET {"MAX_LENGTH":"20"}',
  "END",
  "",
].join("\n");
const all = parseRc(rc);
const prg = newPrg(all[0], [lib], { functionName: "Tela", comment: [], dialogVar: "oDlg", eol: "\n" }, all);
const region = regionOf(prg, "TELA")!;
const edit = (from: string, to: string) => region.map((l) => l.replace(from, to));

describe("from the .prg to the .rc", () => {
  test("the statements and the clauses of a line", () => {
    expect(statementsOf(["  DEFINE X oX ;", "     TABLE 'a' // comment", "", "? 1"])).toEqual(["DEFINE X oX  TABLE 'a'", "? 1"]);
    const values = clauseValues(
      "REDEFINE MYGET DATASET oDs FIELD 'nome' VALID Empty( 'MAX_LENGTH' ) READONLY MAX_LENGTH 60 ID 101 OF oDlg",
      lib.components[0].properties!,
      ["ID", "OF"],
    );
    expect(Object.fromEntries(values)).toEqual({
      DATASET: "oDs", FIELD: "'nome'", VALID: "Empty( 'MAX_LENGTH' )", READONLY: "true", MAX_LENGTH: "60",
    });
  });

  test("the value kept in the .rc", () => {
    expect(storedValueOf({ name: "T", kind: "text" }, "'clientes'")).toBe("clientes");
    expect(storedValueOf({ name: "T", kind: "text" }, "cTabela")).toBe("=cTabela");
    expect(storedValueOf({ name: "K", kind: "textList" }, "'a', 'b'")).toBe("a, b");
    expect(storedValueOf({ name: "C", kind: "textArray" }, "{ 'a', 'b' }")).toBe("a, b");
    expect(storedValueOf({ name: "C", kind: "textArray" }, "aCols")).toBe("=aCols");
    expect(storedValueOf({ name: "N" }, "60")).toBe("60");
  });

  test("nothing changed: nothing to do", () => {
    expect(compareRegion(rc, 0, [lib], region, undefined)).toEqual({ toRc: [], conflicts: [], unknown: [] });
  });

  test("a clause changed in the code goes to the control, also in a tab and in the dataset", () => {
    const changed = edit("MAX_LENGTH 40", "MAX_LENGTH 60 READONLY")
      .map((l) => l.replace("MAX_LENGTH 20", "MAX_LENGTH 25"))
      .map((l) => l.replace("TABLE 'clientes'", "TABLE 'clientes2'"));
    const cmp = compareRegion(rc, 0, [lib], changed, region);
    expect(cmp.conflicts).toEqual([]);
    expect(cmp.toRc.map((c) => `${c.where} ${c.clause} ${c.prgCode}`).sort()).toEqual([
      "ID 101 MAX_LENGTH 60",
      "ID 101 READONLY true",
      "ID 201 MAX_LENGTH 25",
      "oDsCli TABLE 'clientes2'",
    ]);
    const after = parseRc(applyToRc(rc, 0, [lib], "oDlg", cmp.toRc, "\n"));
    expect(after[0].controls[1].props).toMatchObject({ MAX_LENGTH: "60", READONLY: "true" });
    expect(after[0].controls[0].props).toMatchObject({ TABLE: "clientes2" });
    expect(after[1].controls[0].props).toEqual({ MAX_LENGTH: "10" });
    expect(after[2].controls[0].props).toEqual({ MAX_LENGTH: "25" });
  });

  test("a clause removed in the code is removed from the control", () => {
    const cmp = compareRegion(rc, 0, [lib], edit(" MAX_LENGTH 40", ""), region);
    expect(cmp.toRc.map((c) => `${c.clause}=${c.prgCode}`)).toEqual(["MAX_LENGTH="]);
    expect(parseRc(applyToRc(rc, 0, [lib], "oDlg", cmp.toRc, "\n"))[0].controls[1].props).not.toHaveProperty("MAX_LENGTH");
  });

  test("changed only in the screen: nothing comes from the code", () => {
    const rcChanged = rc.replace('"MAX_LENGTH":"40"', '"MAX_LENGTH":"50"');
    expect(compareRegion(rcChanged, 0, [lib], region, region)).toEqual({ toRc: [], conflicts: [], unknown: [] });
  });

  test("changed in both: a conflict", () => {
    const rcChanged = rc.replace('"MAX_LENGTH":"40"', '"MAX_LENGTH":"50"');
    const cmp = compareRegion(rcChanged, 0, [lib], edit("MAX_LENGTH 40", "MAX_LENGTH 60"), region);
    expect(cmp.toRc).toEqual([]);
    expect(cmp.conflicts.map((c) => `${c.where} ${c.clause} rc=${c.rcCode} prg=${c.prgCode}`)).toEqual(["ID 101 MAX_LENGTH rc=50 prg=60"]);
  });

  test("the title of the dialog, and a REDEFINE of an ID the screen does not have", () => {
    const changed = edit('TITLE "Clientes"', "TITLE 'Cadastro'").concat(["REDEFINE MYGET ID 999 OF oDlg"]);
    const cmp = compareRegion(rc, 0, [lib], changed, region);
    expect(cmp.toRc.map((c) => `${c.where} ${c.clause} ${c.prgCode}`)).toEqual(["DIALOG TITLE 'Cadastro'"]);
    expect(cmp.unknown).toEqual(["REDEFINE MYGET ID 999 OF oDlg"]);
    // a dialog of FiveWin: the title is the CAPTION of the .rc
    const after = parseRc(applyToRc(rc, 0, [lib], "oDlg", cmp.toRc, "\n"))[0];
    expect(after.options.find((o) => o.key === "CAPTION")!.value).toBe('"Cadastro"');
    expect(after.props).toBeUndefined();
  });
});
