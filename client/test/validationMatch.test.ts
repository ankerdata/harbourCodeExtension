import {
  filterCodeblockParameters,
  findMessageSubject,
  findSubjectInStatement,
  isCodeblockParameterMessage,
  isUnusedWarning,
  isUnusedWarningForGeneratedCode,
} from "../src/validationMatch";

function source(...lines: string[]): (lineNr: number) => string {
  return (lineNr) => lines[lineNr];
}

describe("findSubjectInStatement", () => {
  it("finds the identifier as a whole word, ignoring case", () => {
    const getLine = source("   LOCAL nTotal := 0, nTotalGeral := 0");
    expect(findSubjectInStatement(getLine, 0, "NTOTAL")).toEqual([
      { line: 0, start: 9, end: 15 },
    ]);
  });

  it("searches the lines of the statement continued with `;`", () => {
    const getLine = source(
      "   x := 1",
      "   @ 10, 10 GET oGet VAR cNome ;",
      "      VALID ! Empty( cNome ) ;",
      "      OF oDlg",
    );
    expect(findSubjectInStatement(getLine, 3, "oGet")).toEqual([
      { line: 1, start: 16, end: 20 },
    ]);
    expect(findSubjectInStatement(getLine, 3, "cNome")).toEqual([
      { line: 2, start: 21, end: 26 },
      { line: 1, start: 25, end: 30 },
    ]);
  });

  it("stops at the first line that does not continue", () => {
    const getLine = source("   cNome := ''", "   ? cNome");
    expect(findSubjectInStatement(getLine, 1, "cNome")).toEqual([
      { line: 1, start: 5, end: 10 },
    ]);
  });

  it("escapes regular expression characters in the identifier", () => {
    const getLine = source("   ? a.b, aXb");
    expect(findSubjectInStatement(getLine, 0, "a.b")).toEqual([
      { line: 0, start: 5, end: 8 },
    ]);
  });

  it("returns nothing when the identifier is not in the statement", () => {
    const getLine = source(
      "   ACTIVATE DIALOG oDlg CENTERED ;",
      "      ON INIT ( oBtn:Hide(), ;",
      "                oDlg:Refresh() )",
    );
    expect(findSubjectInStatement(getLine, 2, "SELF")).toEqual([]);
  });
});

describe("isUnusedWarning", () => {
  it("recognises the compiler's unused messages", () => {
    expect(
      isUnusedWarning(
        "W0004  Codeblock parameter: 'SELF' declared but not used in function: 'MAIN'",
      ),
    ).toBe(true);
    expect(
      isUnusedWarning(
        "W0032  Variable 'OBTN' is assigned but not used in function 'MAIN(3)'",
      ),
    ).toBe(true);
  });

  it("does not match other messages", () => {
    expect(isUnusedWarning("W0001  Ambiguous reference: 'ROT2'")).toBe(false);
  });
});

describe("isUnusedWarningForGeneratedCode", () => {
  const unusedSelf =
    "W0004  Codeblock parameter: 'SELF' declared but not used in function: 'MAIN'";

  it("drops an unused identifier that is not in the source", () => {
    expect(isUnusedWarningForGeneratedCode(unusedSelf, 0)).toBe(true);
  });

  it("keeps an unused identifier that is in the source", () => {
    expect(isUnusedWarningForGeneratedCode(unusedSelf, 1)).toBe(false);
  });

  it("keeps other messages even when the identifier is not found", () => {
    expect(
      isUnusedWarningForGeneratedCode("W0001  Ambiguous reference: 'ROT2'", 0),
    ).toBe(false);
  });
});

describe("codeblock parameter messages", () => {
  const unusedOSearch =
    "W0004  Codeblock parameter: 'OSEARCH' declared but not used in function: 'MAIN'";

  it("recognises the message", () => {
    expect(isCodeblockParameterMessage(unusedOSearch)).toBe(true);
    expect(
      isCodeblockParameterMessage(
        "W0032  Variable 'OBTN' is assigned but not used in function 'MAIN(3)'",
      ),
    ).toBe(false);
  });

  it("ignores a same-named variable of the statement (generated parameter)", () => {
    // DEFINE ... ON ACTION expands to {|nAction, hData, oSearch| <expr> }:
    // the oSearch in the source is the LOCAL, in use.
    const getLine = source(
      "   DEFINE SEARCH oSearch ;",
      "      TABLE 'customer' ;",
      "      ON ACTION DoAction( nAction, hData )",
    );
    const occurrences = findMessageSubject(getLine, 2, "OSEARCH", unusedOSearch);
    expect(occurrences).toEqual([]);
    expect(isUnusedWarningForGeneratedCode(unusedOSearch, occurrences.length)).toBe(
      true,
    );
  });

  it("keeps a parameter declared in a codeblock written in the source", () => {
    const getLine = source("   bSort := { | oSearch, nCol | nCol * 2 }");
    expect(findMessageSubject(getLine, 0, "OSEARCH", unusedOSearch)).toEqual([
      { line: 0, start: 16, end: 23 },
    ]);
  });

  it("keeps only the occurrence in the parameter list, not uses elsewhere", () => {
    const getLine = source("   x := oSearch:Run( {|oSearch| NIL } )");
    expect(
      filterCodeblockParameters(
        findSubjectInStatement(getLine, 0, "oSearch"),
        getLine,
      ),
    ).toEqual([{ line: 0, start: 23, end: 30 }]);
  });

  it("does not filter other messages", () => {
    const getLine = source("   DEFINE SEARCH oSearch");
    expect(
      findMessageSubject(
        getLine,
        0,
        "oSearch",
        "W0032  Variable 'OSEARCH' is assigned but not used in function 'MAIN(1)'",
      ),
    ).toEqual([{ line: 0, start: 17, end: 24 }]);
  });
});
