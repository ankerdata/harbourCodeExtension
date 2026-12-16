import { clausesFor, parseCommandRules, statementBefore } from "../src/commandClauses";

const CH = [
  "#xcommand REDEFINE MYGET [<oGet>] [VAR] <uVar> ;",
  "      [ ID <nId> ] [ <dlg: OF, WINDOW, DIALOG> <oWnd> ] ;",
  "      [ <color:COLOR,COLORS> <nClrFore> [,<nClrBack>] ] ;",
  "      [ <readonly: READONLY, NO MODIFY> ] [ VALID <uValid> ] [ ON CHANGE <uChange> ] ;",
  "      [ MAX_LENGTH <nMaxLength> ] [ SIZE <nWidth>, <nHeight> ] [ LAYOUT <layout: TOP, LEFT> ] ;",
  "      => <oGet> := TMyGet():ReDefine( <nId> )",
  "#xcommand REDEFINE MYGET <oGet> DATASET <oDs> FIELD <cField> [<*rest*>] => REDEFINE MYGET <oGet> <rest>",
  "#xcommand @ <nRow>, <nCol> MYGET [ <oGet> VAR ] <uVar> [ OF <oWnd> ] [ PICTURE <cPict> ] => <oGet> := TMyGet():New()",
].join("\n");
const rules = parseCommandRules(CH);
const labels = (statement: string) => clausesFor(rules, statement).map((c) => c.clause.label);

describe("clauses of commands", () => {
  test("the optional clauses of the rule, with snippets", () => {
    const redefine = rules[0];
    expect(redefine.name).toBe("REDEFINE MYGET");
    expect(redefine.clauses.map((c) => c.label)).toEqual([
      "ID", "OF", "COLOR", "READONLY", "VALID", "ON CHANGE", "MAX_LENGTH", "SIZE", "LAYOUT",
    ]);
    const snippet = (label: string) => redefine.clauses.find((c) => c.label === label)!.snippet;
    expect(snippet("MAX_LENGTH")).toBe("MAX_LENGTH ${1:nMaxLength}");
    expect(snippet("READONLY")).toBe("READONLY");
    expect(snippet("COLOR")).toBe("COLOR ${1:nClrFore}");
    expect(snippet("SIZE")).toBe("SIZE ${1:nWidth}, ${2:nHeight}");
    expect(snippet("LAYOUT")).toBe("LAYOUT ${1|TOP,LEFT|}");
  });

  test("offered inside the command, without the clauses already written", () => {
    expect(labels("REDEFINE MYGET cNome ID 101 OF oDlg MAX")).toEqual([
      "COLOR", "READONLY", "VALID", "ON CHANGE", "MAX_LENGTH", "SIZE", "LAYOUT",
    ]);
    expect(labels("   redefine myget cNome ")).toContain("MAX_LENGTH");
    expect(labels("@ 10, 20 MYGET cNome ")).toEqual(["OF", "PICTURE"]);
    // a clause name inside a string is not a clause
    expect(labels("REDEFINE MYGET cNome VALID Check( 'MAX_LENGTH' ) ")).toContain("MAX_LENGTH");
    expect(labels("REDEFINE OTHER x ")).toEqual([]);
    expect(labels("x := 1")).toEqual([]);
  });

  test("the statement goes back through the lines continued with ;", () => {
    const lines = ["REDEFINE MYGET cNome ;", "    ID 101 ; // comment", "    VA"];
    expect(statementBefore(lines, 2, 6)).toBe("REDEFINE MYGET cNome      ID 101      VA");
    expect(statementBefore(["? 'texto MAX"], 0, 12)).toBeUndefined();
    expect(statementBefore(["x := 1 // MAX"], 0, 13)).toBeUndefined();
  });
});
