import { ClassInfo, logicalLines, scanSource } from "../src/classes";
import {
  ClassLookup,
  CommandObjects,
  allMembers,
  enclosingRoutine,
  inferExpression,
  parseCommandObjects,
  trailingExpression,
} from "../src/typeInference";

const LIBRARY = `
CLASS TControl
   DATA hWnd, nTop AS NUMERIC
   DATA oFont AS OBJECT CLASS TFont
   METHOD New() CONSTRUCTOR
   METHOD SetFocus()
ENDCLASS

CLASS TFont
   DATA cFaceName
   METHOD End()
ENDCLASS

CLASS TBtnBmp FROM TControl
   DATA lPressed INIT .F.
   METHOD ReDefine( nId ) CONSTRUCTOR
   METHOD Toggle() INLINE ::lPressed := ! ::lPressed, Self
ENDCLASS
`;

const PROJECT = `
#include "fivewin.ch"

CLASS TBrowse FROM TControl
   DATA aColumns INIT {}
   DATA oDataSet
   METHOD New( oWnd ) CONSTRUCTOR
   METHOD AddColumn( cField )
   METHOD Refresh()
   ACCESS Header INLINE ::oHeader
ENDCLASS

CLASS TColumn
   DATA cField
   METHOD Size( nSize )
   METHOD Header( cText )
ENDCLASS

METHOD New( oWnd ) CLASS TBrowse
   ::oDataSet := TDataSet():New()
RETURN Self

METHOD AddColumn( cField ) CLASS TBrowse
   LOCAL oCol := TColumn():New()
   oCol:cField := cField
   AAdd( ::aColumns, oCol )
RETURN oCol

METHOD Refresh() CLASS TBrowse
RETURN NIL

METHOD Size( nSize ) CLASS TColumn
RETURN Self

METHOD Header( cText ) CLASS TColumn
RETURN Self

CLASS TDataSet
   DATA cTable
   METHOD New() CONSTRUCTOR
   METHOD Load()
ENDCLASS

FUNCTION Main()
   LOCAL oBrw, nX := 1, oFont AS CLASS TFont
   LOCAL oBtn := TBtnBmp():ReDefine( 10 )
   oBrw := TBrowse():New( oWnd )
RETURN NIL
`;

function lookupOf(...sources: string[]): ClassLookup {
  const all = new Map<string, ClassInfo>();
  for (const s of sources)
    for (const c of scanSource(s).classes) all.set(c.nameCmp, c);
  return (name) => all.get(name);
}

const lookup = lookupOf(LIBRARY, PROJECT);
const mainLines = logicalLines(PROJECT)
  .map((l) => l.text)
  .slice(PROJECT.split("\n").findIndex((l) => l.includes("FUNCTION Main")));

function infer(expr: string, extra: string[] = [], selfClass?: string) {
  return inferExpression(expr, {
    lines: [...mainLines, ...extra],
    selfClass,
    lookup,
  });
}

describe("scanSource", () => {
  test("classes, parents and members", () => {
    const { classes, functions } = scanSource(LIBRARY + PROJECT);
    const btn = classes.find((c) => c.nameCmp === "tbtnbmp")!;
    expect(btn.parents).toEqual(["tcontrol"]);
    expect([...btn.members.keys()].sort()).toEqual(
      ["lpressed", "redefine", "toggle"].sort(),
    );
    const control = classes.find((c) => c.nameCmp === "tcontrol")!;
    expect(control.members.get("ofont")?.valueClass).toBe("tfont");
    expect(control.members.get("hwnd")?.kind).toBe("data");
    expect(control.members.get("new")?.returnsSelf).toBe(true);
    expect(functions.map((f) => f.name)).toEqual(["Main"]);
  });

  test("methods that return Self or another object", () => {
    const browse = scanSource(PROJECT).classes.find(
      (c) => c.nameCmp === "tbrowse",
    )!;
    expect(browse.members.get("new")?.returnsSelf).toBe(true);
    expect(browse.members.get("addcolumn")?.returnExpressions).toEqual([
      "oCol",
    ]);
    expect(browse.assignments.get("odataset")?.[0].expression).toBe(
      "TDataSet():New()",
    );
  });

  test("statements in many lines and comments", () => {
    const { classes } = scanSource(
      [
        "CLASS TA FROM TB, ; // two parents",
        "   TC",
        "   /* DATA hidden",
        "   */",
        '   DATA cText INIT "CLASS X"',
        "ENDCLASS",
      ].join("\n"),
    );
    expect(classes.map((c) => c.nameCmp)).toEqual(["ta"]);
    expect(classes[0].parents).toEqual(["tb", "tc"]);
    expect([...classes[0].members.keys()]).toEqual(["ctext"]);
  });
});

describe("trailingExpression", () => {
  test("takes the object before the colon", () => {
    expect(trailingExpression("x := oBrw:AddColumn( 'a' ):")).toBe(
      "oBrw:AddColumn( 'a' ):",
    );
    expect(trailingExpression("IF ::oDlg:")).toBe("::oDlg:");
    expect(trailingExpression("Foo( a, oCol[ 1 ]:")).toBe("oCol[ 1 ]:");
  });
});

describe("inferExpression", () => {
  test("class functions and constructors", () => {
    expect(infer("TBrowse()")).toBe("tbrowse");
    expect(infer("TBrowse():New( oWnd )")).toBe("tbrowse");
  });

  test("variables by assignment and by AS CLASS", () => {
    expect(infer("oBrw")).toBe("tbrowse");
    expect(infer("oBtn")).toBe("tbtnbmp");
    expect(infer("oFont")).toBe("tfont");
    expect(infer("nX")).toBeUndefined();
  });

  test("chains of methods and data", () => {
    expect(infer("oBrw:AddColumn( 'a' )")).toBe("tcolumn");
    expect(infer("oBrw:AddColumn( 'a' ):Size( 10 ):Header( 'x' )")).toBe(
      "tcolumn",
    );
    expect(infer("oBrw:oFont")).toBe("tfont");
    expect(infer("oBrw:oDataSet")).toBe("tdataset");
    expect(infer("oBtn:Toggle()")).toBe("tbtnbmp");
    expect(infer("oBrw:Refresh()")).toBeUndefined();
    expect(infer("oBrw:aColumns[ 1 ]")).toBeUndefined();
  });

  test("Self and :: inside a method", () => {
    expect(infer("::", [], "tbrowse")).toBe("tbrowse");
    expect(infer("Self", [], "tbrowse")).toBe("tbrowse");
    expect(infer("::oDataSet", [], "tbrowse")).toBe("tdataset");
    expect(infer("::Super", [], "tbrowse")).toBe("tcontrol");
  });

  test("the last assignment wins", () => {
    expect(infer("oBrw", ["oBrw := TFont():New()"])).toBe("tfont");
  });

  test("functions that give back an object", () => {
    const { functions } = scanSource(
      [
        "STATIC FUNCTION CriaBrowse( oWnd )",
        "   LOCAL oBrw := TBrowse():New( oWnd )",
        "RETURN oBrw",
      ].join("\n"),
    );
    expect(
      inferExpression("oB", {
        lines: ["LOCAL oB := CriaBrowse( oDlg )"],
        lookup,
        functions: (name) =>
          functions.find((f) => f.name.toLowerCase() === name),
      }),
    ).toBe("tbrowse");
  });

  test("commands that create objects", () => {
    const objects: CommandObjects = new Map();
    parseCommandObjects(
      [
        "#xcommand DEFINE FONT <oFont> [ NAME <cName> ] ;",
        "   => <oFont> := TFont():New( <cName> )",
        "#xcommand REDEFINE BTNBMP [<oBtn>] [ ID <nId> ] => [ <oBtn> := ] TBtnBmp():ReDefine( <nId> )",
      ].join("\n"),
      objects,
    );
    expect(objects.get("define font")).toBe("tfont");
    expect(objects.get("redefine btnbmp")).toBe("tbtnbmp");
    expect(
      inferExpression("oF", {
        lines: ['DEFINE FONT oF NAME "Arial"'],
        lookup,
        commandObjects: objects,
      }),
    ).toBe("tfont");
  });
});

describe("allMembers", () => {
  test("members of the class and of its parents", () => {
    const names = allMembers(lookup("tbtnbmp")!, lookup).map((m) => m.name);
    expect(names).toEqual(
      expect.arrayContaining(["lPressed", "ReDefine", "hWnd", "SetFocus"]),
    );
    expect(names).not.toContain("AddColumn");
  });
});

describe("enclosingRoutine", () => {
  test("class of the METHOD around the line", () => {
    const lines = PROJECT.split("\n");
    const inside = lines.findIndex((l) => l.includes("AAdd( ::aColumns"));
    expect(enclosingRoutine(lines, inside).selfClass).toBe("tbrowse");
    const main = lines.findIndex((l) => l.includes("oBrw := TBrowse()"));
    expect(enclosingRoutine(lines, main).selfClass).toBeUndefined();
  });
});
