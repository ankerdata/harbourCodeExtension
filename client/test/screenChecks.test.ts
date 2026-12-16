import { DesignerLibrary, validateLibrary } from "../src/designer/library";
import { parseRc } from "../src/designer/rcModel";
import { checkRc, comparableValue, controlLine, uniqueClauseGroups } from "../src/designer/screenChecks";
import { checkPrg } from "../src/designer/prgChecks";

const lib: DesignerLibrary = {
  name: "CS",
  uniqueClauses: [["DATASET", "FIELD"]],
  components: [
    { name: "CSGET", className: "Edit", redefine: "REDEFINE CSGET {clauses} ID {id} OF {dialog}", properties: [{ name: "DATASET" }, { name: "FIELD" }, { name: "REQUIRED" }, { name: "MAX_LENGTH" }] },
    { name: "CSFOLDER", className: "TFolderex", pagesByName: true, properties: [{ name: "PROMPT", kind: "list" }] },
  ],
};

const RC = [
  "TELA DIALOGEX 0, 0, 300, 200",
  "BEGIN",
  '    CONTROL "", 1101, "TFolderex", WS_CHILD, 5, 5, 290, 160 // component: CSFOLDER {"PROMPT":"\'A\', \'B\'"}',
  '    CONTROL "Nome", -1, "Static", WS_CHILD, 5, 170, 60, 8 // component: SAY',
  '    CONTROL "Cidade", -1, "Static", WS_CHILD, 70, 170, 60, 8 // component: SAY',
  "END",
  "TELAA DIALOGEX 0, 0, 288, 145",
  "BEGIN",
  '    CONTROL "", 202, "Edit", WS_CHILD, 5, 5, 80, 12 // component: CSGET {"DATASET":"oDs","FIELD":"\'ag_razao\'"}',
  '    CONTROL "", 203, "Edit", WS_CHILD, 5, 25, 80, 12 // component: CSGET {"DATASET":"oDs","FIELD":"AG_RAZAO"}',
  '    CONTROL "", 204, "Edit", WS_CHILD, 5, 45, 80, 12 // component: CSGET {"DATASET":"oDs","FIELD":"\'ag_sigla\'"}',
  "END",
  "TELAB DIALOGEX 0, 0, 288, 145",
  "BEGIN",
  '    CONTROL "", 301, "Edit", WS_CHILD, 5, 5, 80, 12 // component: CSGET {"DATASET":"oOutro","FIELD":"\'ag_razao\'"}',
  '    CONTROL "", 301, "Edit", WS_CHILD, 5, 25, 80, 12 // component: CSGET',
  "END",
].join("\n");

describe("checks of the screens of the .rc", () => {
  const dialogs = parseRc(RC);

  test("rules of the libraries, without repeated groups", () => {
    expect(uniqueClauseGroups([lib, { ...lib, uniqueClauses: [["dataset", " field "]] }])).toEqual([["DATASET", "FIELD"]]);
    expect(uniqueClauseGroups([{ ...lib, uniqueClauses: undefined }])).toEqual([]);
  });

  test("a wrong uniqueClauses is reported and left out", () => {
    const wrong = { ...lib, uniqueClauses: ["DATASET"] } as unknown as DesignerLibrary;
    expect(validateLibrary(wrong).some((p) => p.includes("uniqueClauses"))).toBe(true);
    expect(validateLibrary(lib)).toEqual([]);
    expect(uniqueClauseGroups([wrong])).toEqual([]);
  });

  test("a dialog component needs no className", () => {
    const dialogLib = { name: "D", components: [{ name: "MYDIALOG", dialog: true, define: "DEFINE MYDIALOG {var}" }] } as unknown as DesignerLibrary;
    expect(validateLibrary(dialogLib)).toEqual([]);
    const control = { name: "D", components: [{ name: "MYGET" }] } as unknown as DesignerLibrary;
    expect(validateLibrary(control)).toEqual(['components[0] (MYGET): "className" is missing']);
  });

  test("values compared without quotes and case", () => {
    expect(comparableValue("'AG_RAZAO'")).toBe("ag_razao");
    expect(comparableValue(' "ag_razao" ')).toBe("ag_razao");
    expect(comparableValue("=cColuna")).toBe("ccoluna");
    expect(comparableValue(undefined)).toBe("");
  });

  test("the same DATASET + FIELD in two controls of the screen, also in different tabs", () => {
    const problems = checkRc(dialogs, [lib]).filter((p) => p.code === "duplicate-clauses");
    // 202 and 203 (TELAA); 301 uses another dataset; 204 another column
    expect(problems.map((p) => dialogs[p.dialogIndex].controls[p.controlIndex].id).sort()).toEqual(["202", "203"]);
    expect(problems[0].args[1]).toBe("203");
  });

  test("without uniqueClauses in the libraries, nothing about clauses", () => {
    expect(checkRc(dialogs, [{ ...lib, uniqueClauses: undefined }]).some((p) => p.code === "duplicate-clauses")).toBe(false);
  });

  test("the same ID twice in one dialog; labels (-1) may share", () => {
    const problems = checkRc(dialogs, [lib]).filter((p) => p.code === "duplicate-id");
    expect(problems).toHaveLength(2);
    expect(problems.every((p) => dialogs[p.dialogIndex].name === "TELAB")).toBe(true);
  });

  test("a folder with a page that is not in the .rc", () => {
    const missing = parseRc(RC.replace("'A', 'B'", "'A', 'B', 'C'"));
    const problems = checkRc(missing, [lib]).filter((p) => p.code === "missing-page");
    expect(problems).toHaveLength(1);
    expect(problems[0].args).toEqual(["1101", "TELAC"]);
  });

  test("line of a control in the text, also of the second one with a repeated id", () => {
    const b = dialogs.findIndex((d) => d.name === "TELAB");
    expect(controlLine(RC, dialogs, b, 0)).toBe(14);
    expect(controlLine(RC, dialogs, b, 1)).toBe(15);
  });
});

describe("check of the .prg", () => {
  const PRG = [
    "FUNCTION Tela()",
    "    LOCAL oDs",
    "    REDEFINE CSGET DATASET oDs FIELD 'ag_razao' REQUIRED .T. ID 202 OF oFld:Aba( 1 )",
    "    REDEFINE CSGET DATASET oDs ;",
    "        FIELD 'AG_RAZAO' MAX_LENGTH 100 ID 203 OF oFld:Aba( 1 )",
    "    REDEFINE CSGET DATASET oDs FIELD 'ag_sigla' ID 204 OF oFld:Aba( 1 )",
    "    // REDEFINE CSGET DATASET oDs FIELD 'ag_sigla' ID 205 OF oFld:Aba( 1 )",
    "    /* REDEFINE CSGET DATASET oDs FIELD 'ag_sigla' ID 206 OF oFld:Aba( 1 ) */",
    "RETURN NIL",
    "",
    "STATIC FUNCTION Outra()",
    "    REDEFINE CSGET DATASET oDs FIELD 'ag_sigla' ID 204 OF oDlg",
    "RETURN NIL",
  ].join("\n");

  test("two statements of one routine with the same DATASET + FIELD", () => {
    const problems = checkPrg(PRG, [lib]);
    expect(problems.map((p) => p.line)).toEqual([2, 3]);
    expect(problems[0].otherLines).toEqual([4]);
    expect(problems[1].clauses).toBe("DATASET oDs FIELD 'AG_RAZAO'");
  });

  test("comments and other routines do not count", () => {
    expect(checkPrg(PRG, [lib]).some((p) => p.line >= 5)).toBe(false);
  });

  test("nothing without uniqueClauses", () => {
    expect(checkPrg(PRG, [{ ...lib, uniqueClauses: undefined }])).toEqual([]);
  });
});

describe("a clause required by the values of other clauses (requiredWhen)", () => {
  const search: DesignerLibrary = {
    name: "CS",
    components: [
      {
        name: "PESQUISAF2",
        className: "",
        nonVisual: true,
        properties: [
          { name: "TABLE", kind: "text" },
          { name: "KEY", kind: "text", requiredWhen: { ACTIONS: "ExecutaAcaoRetornoPesquisaF2" } },
          { name: "ACTIONS", kind: "list", ordered: true },
        ],
      },
    ],
  };
  const text = (props: string) =>
    ["TELA DIALOGEX 0, 0, 200, 100", "BEGIN", `    // nonvisual: PESQUISAF2 oPesq ${props}`, "END"].join("\n");

  test("KEY empty with the ready action is a problem, on the line of the component", () => {
    const rc = text('{"TABLE":"x","ACTIONS":"{ | n | .T. }, ExecutaAcaoRetornoPesquisaF2"}');
    const problems = checkRc(parseRc(rc), [search]);
    expect(problems).toEqual([
      { code: "required-clause", dialogIndex: 0, controlIndex: 0, args: ["KEY", "oPesq", "ACTIONS ExecutaAcaoRetornoPesquisaF2"] },
    ]);
    expect(controlLine(rc, parseRc(rc), 0, 0)).toBe(2);
  });

  test("with KEY, or without the ready action, there is no problem", () => {
    expect(checkRc(parseRc(text('{"TABLE":"x","KEY":"id","ACTIONS":"ExecutaAcaoRetornoPesquisaF2"}')), [search])).toEqual([]);
    expect(checkRc(parseRc(text('{"TABLE":"x","ACTIONS":"{ | n | .T. }"}')), [search])).toEqual([]);
  });
});

describe("a clause required while others are empty (requiredWithout)", () => {
  const search: DesignerLibrary = {
    name: "CS",
    components: [{ name: "PESQUISAF2", className: "", nonVisual: true, properties: [{ name: "TABLE", kind: "text", requiredWithout: ["DATASET"] }, { name: "DATASET" }] }],
  };
  const text = (props: string) => ["TELA DIALOGEX 0, 0, 200, 100", "BEGIN", `    // nonvisual: PESQUISAF2 oPesq ${props}`, "END"].join("\n");

  test("TABLE and DATASET empty: problem; one of them filled: none", () => {
    expect(checkRc(parseRc(text("{}")), [search])).toEqual([
      { code: "required-without", dialogIndex: 0, controlIndex: 0, args: ["TABLE", "oPesq", "DATASET"] },
    ]);
    expect(checkRc(parseRc(text('{"DATASET":"oDs"}')), [search])).toEqual([]);
    expect(checkRc(parseRc(text('{"TABLE":"clientes"}')), [search])).toEqual([]);
  });
});
