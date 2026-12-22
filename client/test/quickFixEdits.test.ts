import {
  fileMemvarInsertion,
  isRoutineHeader,
  removeDeclaration,
  removeInitialValue,
  routineMemvarInsertion,
} from "../src/quickFixEdits";

function source(...lines: string[]) {
  return { getLine: (n: number) => lines[n], lineCount: lines.length };
}

describe("isRoutineHeader", () => {
  it("recognises routine headers and abbreviations", () => {
    for (const header of [
      "FUNCTION Main()",
      "static function Aux( x )",
      "PROCEDURE Run",
      "PROC Run",
      "FUNC Run()",
      "METHOD Load() CLASS TDataSet",
      "INIT PROCEDURE Start",
    ])
      expect(isRoutineHeader(header)).toBe(true);
  });

  it("does not match other lines", () => {
    for (const line of ["   ? 'FUNCTION'", "   LOCAL nFunction", "CLASS TDataSet", "RETURN NIL"])
      expect(isRoutineHeader(line)).toBe(false);
  });
});

describe("routineMemvarInsertion", () => {
  it("inserts after the header, indented like the body", () => {
    const { getLine, lineCount } = source(
      "FUNCTION Main()",
      "",
      "    LOCAL nTotal",
      "    ? cTitle",
      "RETURN NIL",
    );
    expect(routineMemvarInsertion(getLine, lineCount, 3, "cTitle")).toEqual({
      line: 1,
      text: "    MEMVAR cTitle",
    });
  });

  it("skips the continuation lines of the header", () => {
    const { getLine, lineCount } = source(
      "FUNCTION Main( nFirst, ;",
      "               nSecond )",
      "   ? cTitle",
    );
    expect(routineMemvarInsertion(getLine, lineCount, 2, "cTitle")).toEqual({
      line: 2,
      text: "   MEMVAR cTitle",
    });
  });

  it("finds the routine that contains the line, not another one", () => {
    const { getLine, lineCount } = source(
      "FUNCTION First()",
      "RETURN NIL",
      "PROCEDURE Second()",
      "  ? cTitle",
      "RETURN",
    );
    expect(routineMemvarInsertion(getLine, lineCount, 3, "cTitle")?.line).toBe(3);
  });

  it("returns undefined outside any routine", () => {
    const { getLine, lineCount } = source("#include 'x.ch'", "? cTitle");
    expect(routineMemvarInsertion(getLine, lineCount, 1, "cTitle")).toBeUndefined();
  });
});

describe("fileMemvarInsertion", () => {
  it("inserts before the first routine", () => {
    const { getLine, lineCount } = source(
      '#include "FiveWin.ch"',
      "",
      "FUNCTION Main()",
      "RETURN NIL",
    );
    expect(fileMemvarInsertion(getLine, lineCount, "cTitle")).toEqual({
      line: 2,
      text: "MEMVAR cTitle",
    });
  });

  it("inserts before a CLASS that comes first", () => {
    const { getLine, lineCount } = source("CLASS TTest", "ENDCLASS", "METHOD New() CLASS TTest");
    expect(fileMemvarInsertion(getLine, lineCount, "x")?.line).toBe(0);
  });

  it("returns undefined in a file without routines", () => {
    const { getLine, lineCount } = source("#define X 1");
    expect(fileMemvarInsertion(getLine, lineCount, "x")).toBeUndefined();
  });
});

describe("removeDeclaration", () => {
  it("removes the only variable by deleting the line", () => {
    expect(removeDeclaration("   LOCAL nCount", "nCount")).toEqual({ text: undefined });
  });

  it("removes one variable of a list, with its initial value", () => {
    expect(
      removeDeclaration("   LOCAL a, nCount := Max( 1, 2 ), c", "NCOUNT"),
    ).toEqual({ text: "   LOCAL a, c" });
  });

  it("keeps commas inside arrays, calls and strings", () => {
    expect(
      removeDeclaration("   LOCAL aList := { 1, 2 }, cSep := ',', nCount", "nCount"),
    ).toEqual({ text: "   LOCAL aList := { 1, 2 }, cSep := ','" });
  });

  it("keeps a trailing comment", () => {
    expect(removeDeclaration("   STATIC a, b // totals", "b")).toEqual({
      text: "   STATIC a // totals",
    });
  });

  it("returns undefined when the line does not declare the name", () => {
    expect(removeDeclaration("   LOCAL a, b", "c")).toBeUndefined();
    expect(removeDeclaration("   nCount := 1", "nCount")).toBeUndefined();
    expect(removeDeclaration("   LOCAL a, ;", "a")).toBeUndefined();
  });
});

describe("removeInitialValue", () => {
  it("removes the initial value of the variable", () => {
    expect(removeInitialValue("    LOCAL lFound := .F.", "lFound")).toBe("    LOCAL lFound");
  });

  it("only touches that variable", () => {
    expect(removeInitialValue("   LOCAL a := 1, lFound := .F., b := 2", "LFOUND")).toBe(
      "   LOCAL a := 1, lFound, b := 2",
    );
  });

  it("returns undefined without an initial value or a declaration", () => {
    expect(removeInitialValue("   LOCAL lFound", "lFound")).toBeUndefined();
    expect(removeInitialValue("   lFound := .F.", "lFound")).toBeUndefined();
  });
});
