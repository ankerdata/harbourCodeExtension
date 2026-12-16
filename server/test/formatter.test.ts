import * as server from "vscode-languageserver/node";
import { Provider } from "../src/provider";
import {
  CommandWords,
  FormatterConfig,
  formatDocument,
  maskLine,
} from "../src/formatter";
import { parseCommandRules } from "../src/commandWords";

const OPTIONS = { tabSize: 4, insertSpaces: true };

function parse(text: string): Provider {
  const p = new Provider();
  p.doGroups = true;
  p.parseString(text, "file:///test.prg");
  return p;
}

/** Formats `lines` and returns the resulting lines. */
function format(
  lines: string[],
  config: FormatterConfig,
  commandWords?: CommandWords,
  range?: server.Range,
): string[] {
  const text = lines.join("\n");
  const edits = formatDocument(
    text,
    parse(text),
    config,
    OPTIONS,
    commandWords,
    range,
  );
  const result = text.split("\n");
  for (const edit of [...edits].reverse()) {
    const l = edit.range.start.line;
    result.splice(l, 1, ...edit.newText.split("\n"));
  }
  return result;
}

describe("maskLine", () => {
  test("marks strings and comments", () => {
    const line = `x := "a//b" + 'c' // end`;
    const mask = maskLine(line, false);
    expect(mask.substring(5, 11)).toBe("ssssss");
    expect(mask.substring(14, 17)).toBe("sss");
    expect(mask.substring(18)).toBe("rrrrrr");
    expect(mask.substring(0, 5)).toBe("ccccc");
  });

  test("whole line comments", () => {
    expect(maskLine("* comment", false)).toBe("rrrrrrrrr");
    expect(maskLine("NOTE comment", false)).toBe("rrrrrrrrrrrr");
  });

  test("square brackets are a string only after an operator", () => {
    expect(maskLine("x := [a]", false).substring(5)).toBe("sss");
    expect(maskLine("x := a[1]", false).substring(5)).toBe("cccc");
  });
});

describe("replace", () => {
  test("! to .not. keeps !=", () => {
    expect(
      format(["IF !lOk .AND. nX != 1", "ENDIF"], {
        replace: { not: "use .not." },
      })[0],
    ).toBe("IF .not.lOk .AND. nX != 1");
  });

  test(".NOT. in upper case is replaced", () => {
    expect(
      format(["IF .NOT. lOk", "ENDIF"], { replace: { not: "use !" } })[0],
    ).toBe("IF ! lOk");
  });

  test("strings are not changed", () => {
    expect(
      format([`cX := "!x .not. y"`], { replace: { not: "use .not." } })[0],
    ).toBe(`cX := "!x .not. y"`);
  });

  test("replace.amp is read from its own setting", () => {
    expect(
      format(["x := 1 && note"], {
        replace: { asterisk: "ignore", amp: "use //" },
      })[0],
    ).toBe("x := 1 // note");
  });

  test("whole line comment marker", () => {
    expect(format(["* text"], { replace: { asterisk: "use //" } })[0]).toBe(
      "// text",
    );
  });

  test("nothing changes without settings", () => {
    expect(format(["IF !lOk // x", "ENDIF"], {})).toEqual([
      "IF !lOk // x",
      "ENDIF",
    ]);
  });
});

describe("case.commands", () => {
  const upper: FormatterConfig = { case: { commands: "upperCase" } };

  test("language keywords, logical values and NIL", () => {
    const result = format(
      [
        "function Test( nX )",
        "local cNome := nil",
        "if nX > 1 .and. .t.",
        'cNome := iif( nX > 2, "if", "b" )',
        "elseif nX == 0",
        "endif",
        "for nI := 1 to 10 step 2",
        "next",
        "for each cItem in aItens",
        "next",
        "do case",
        "case nX == 1",
        "otherwise",
        "endcase",
        "do while .f.",
        "enddo",
        "return nil",
      ],
      upper,
    );
    expect(result).toEqual([
      "FUNCTION Test( nX )",
      "LOCAL cNome := NIL",
      "IF nX > 1 .AND. .T.",
      'cNome := IIF( nX > 2, "if", "b" )',
      "ELSEIF nX == 0",
      "ENDIF",
      "FOR nI := 1 TO 10 STEP 2",
      "NEXT",
      "FOR EACH cItem IN aItens",
      "NEXT",
      "DO CASE",
      "CASE nX == 1",
      "OTHERWISE",
      "ENDCASE",
      "DO WHILE .F.",
      "ENDDO",
      "RETURN NIL",
    ]);
  });

  test("names that are not used as keywords stay", () => {
    expect(
      format(
        [
          "static function Test()",
          "local data := 1",
          "data := 2",
          "next := data + 1",
          "::end()",
          "oObj:return()",
          "aTo[ 1 ] := 1",
          "return data",
        ],
        upper,
      ),
    ).toEqual([
      "STATIC FUNCTION Test()",
      "LOCAL data := 1",
      "data := 2",
      "next := data + 1",
      "::end()",
      "oObj:return()",
      "aTo[ 1 ] := 1",
      "RETURN data",
    ]);
  });

  test("lower case", () => {
    expect(
      format(["IF .T.", "ENDIF"], { case: { commands: "lowerCase" } }),
    ).toEqual(["if .t.", "endif"]);
  });

  test("command words from #xcommand rules", () => {
    const words: CommandWords = new Map();
    parseCommandRules(
      [
        "#xcommand REDEFINE CSBUTTON [<oBtn>] ;",
        "            [ ID <nId> ] ;",
        "            [ <bar: OF, BUTTONBAR > <oBar> ] ;",
        "            [ TYPE <nType> ] => <oBtn> := Nil",
      ].join("\n"),
      words,
    );
    expect(
      format(
        [
          "redefine csbutton oBtn type 1 ;",
          "    id 501 of oDlg",
          "redefine := 1",
        ],
        upper,
        words,
      ),
    ).toEqual([
      "REDEFINE CSBUTTON oBtn TYPE 1 ;",
      "    ID 501 OF oDlg",
      "redefine := 1",
    ]);
  });

  test("words followed by a parenthesis are calls and keep their case", () => {
    const words: CommandWords = new Map();
    parseCommandRules(
      [
        "#xcommand REDEFINE GET <oGet> VAR <uVar> [ VALID <uValid> ] => x",
        "#xcommand METHOD <m> BLOCK <b> => x",
      ].join("\n"),
      words,
    );
    expect(
      format(
        [
          "redefine get oGet var cNome valid( Valida() )",
          "METHOD Block( bBlock ) CLASS TFoo",
          "RETURN Self",
        ],
        upper,
        words,
      ).slice(0, 2),
    ).toEqual([
      "REDEFINE GET oGet VAR cNome valid( Valida() )",
      "METHOD Block( bBlock ) CLASS TFoo",
    ]);
  });
});

describe("case.directives", () => {
  test("only the directive word changes", () => {
    expect(
      format([`#include "fivewin.ch"`], { case: { directives: "upperCase" } })[0],
    ).toBe(`#INCLUDE "fivewin.ch"`);
  });
});

describe("spaces", () => {
  const spaces: FormatterConfig = {
    spaces: { parentheses: true, assignment: true, comma: true },
  };

  test("calls, assignments and commas", () => {
    expect(format(["x:=Foo(a,b)"], spaces)[0]).toBe("x := Foo( a, b )");
  });

  test("expressions and empty calls keep their parentheses", () => {
    expect(format(["y := (a+b)*Foo()"], spaces)[0]).toBe("y := (a+b)*Foo()");
  });

  test("nested calls and empty arguments", () => {
    expect(format(["Foo(Bar(x),,c)"], spaces)[0]).toBe(
      "Foo( Bar( x ),, c )",
    );
  });

  test("strings are not changed", () => {
    expect(format([`x := Foo("a,b(c)")`], spaces)[0]).toBe(
      `x := Foo( "a,b(c)" )`,
    );
  });

  test("calls that span lines", () => {
    expect(format(["Foo(a,;", "    b)"], spaces)).toEqual([
      "Foo( a,;",
      "    b )",
    ]);
  });

  test("declarations", () => {
    expect(
      format(["FUNCTION Soma(nA,nB)", "RETURN nA+nB"], {
        spaces: { parentheses: true, comma: true },
      })[0],
    ).toBe("FUNCTION Soma( nA, nB )");
  });
});

describe("blankLine.beforeReturn", () => {
  test("adds an empty line before the final RETURN", () => {
    expect(
      format(
        [
          "FUNCTION A()",
          "LOCAL x := 1",
          "RETURN x",
          "",
          "FUNCTION B()",
          "RETURN .T.",
          "",
          "FUNCTION C()",
          "LOCAL y := 2",
          "",
          "RETURN y",
        ],
        { blankLine: { beforeReturn: true } },
      ),
    ).toEqual([
      "FUNCTION A()",
      "LOCAL x := 1",
      "",
      "RETURN x",
      "",
      "FUNCTION B()",
      "RETURN .T.",
      "",
      "FUNCTION C()",
      "LOCAL y := 2",
      "",
      "RETURN y",
    ]);
  });
});

describe("indent", () => {
  const indent: FormatterConfig = {
    indent: {
      funcBody: true,
      logical: true,
      cycle: true,
      switch: true,
      case: true,
    },
  };

  test("routine body, IF, FOR and DO CASE", () => {
    expect(
      format(
        [
          "FUNCTION A( x )",
          "LOCAL n",
          "IF x",
          "n := 1",
          "ELSE",
          "n := 2",
          "ENDIF",
          "FOR n := 1 TO 2",
          "x := n",
          "NEXT",
          "DO CASE",
          "CASE x == 1",
          "n := 3",
          "ENDCASE",
          "RETURN n",
        ],
        indent,
      ),
    ).toEqual([
      "FUNCTION A( x )",
      "    LOCAL n",
      "    IF x",
      "        n := 1",
      "    ELSE",
      "        n := 2",
      "    ENDIF",
      "    FOR n := 1 TO 2",
      "        x := n",
      "    NEXT",
      "    DO CASE",
      "        CASE x == 1",
      "            n := 3",
      "    ENDCASE",
      "RETURN n",
    ]);
  });
});

describe("indent keeps what the author aligned", () => {
  const indent: FormatterConfig = {
    indent: { funcBody: true, logical: true, switch: true, case: true },
  };

  test("continuation lines keep their alignment", () => {
    expect(
      format(
        [
          "FUNCTION A()",
          "  x := Foo( 1, ;",
          "            2 )",
          "  y := 1 + ;",
          "  2",
          "  IF ( Foo( ;",
          "         1 ) ;",
          "  )",
          "  ENDIF",
          "RETURN x",
        ],
        indent,
      ),
    ).toEqual([
      "FUNCTION A()",
      "    x := Foo( 1, ;",
      "              2 )",
      "    y := 1 + ;",
      "        2",
      "    IF ( Foo( ;",
      "           1 ) ;",
      "    )",
      "    ENDIF",
      "RETURN x",
    ]);
  });

  test("inline IF( ) at the start of a line is not an IF block", () => {
    expect(
      format(
        [
          "FUNCTION A()",
          "TRY",
          "x := 1",
          "CATCH oErr",
          "IF ( Select( 'a' ) > 0, a->( dbCloseArea() ), NIL )",
          "FINALLY",
          "x := 2",
          "END",
          "RETURN x",
        ],
        indent,
      ),
    ).toEqual([
      "FUNCTION A()",
      "    TRY",
      "        x := 1",
      "    CATCH oErr",
      "        IF ( Select( 'a' ) > 0, a->( dbCloseArea() ), NIL )",
      "    FINALLY",
      "        x := 2",
      "    END",
      "RETURN x",
    ]);
  });

  test("OTHERWISE and comments above a CASE", () => {
    expect(
      format(
        [
          "FUNCTION A( x )",
          "DO CASE",
          "CASE x == 1",
          "x := 2",
          "",
          "// second branch",
          "CASE x == 2",
          "x := 3",
          "OTHERWISE",
          "x := 4",
          "ENDCASE",
          "RETURN x",
        ],
        indent,
      ),
    ).toEqual([
      "FUNCTION A( x )",
      "    DO CASE",
      "        CASE x == 1",
      "            x := 2",
      "",
      "        // second branch",
      "        CASE x == 2",
      "            x := 3",
      "        OTHERWISE",
      "            x := 4",
      "    ENDCASE",
      "RETURN x",
    ]);
  });

  test("RETURN that spans lines ends the routine", () => {
    expect(
      format(
        [
          "METHOD Cor() CLASS TFoo",
          "LOCAL n := 1",
          "RETURN IF( n == 1, ;",
          "       1, 2 )",
        ],
        indent,
      ),
    ).toEqual([
      "METHOD Cor() CLASS TFoo",
      "    LOCAL n := 1",
      "RETURN IF( n == 1, ;",
      "       1, 2 )",
    ]);
  });

  test("declarations inside CLASS keep one level", () => {
    expect(
      format(
        [
          "CLASS TFoo",
          "METHOD Dados() INLINE ::aDados",
          "",
          "// columns",
          "ACCESS Column INLINE ::Colunas()",
          "METHOD New()",
          "ENDCLASS",
        ],
        indent,
      ),
    ).toEqual([
      "CLASS TFoo",
      "    METHOD Dados() INLINE ::aDados",
      "",
      "    // columns",
      "    ACCESS Column INLINE ::Colunas()",
      "    METHOD New()",
      "ENDCLASS",
    ]);
  });

  test("blocks of commands that end with END<word>", () => {
    const words: CommandWords = new Map();
    parseCommandRules(
      [
        "#xcommand MENU [<oMenu>] [<popup: POPUP>] => x",
        "#xcommand MENUITEM <cPrompt> => x",
        "#xcommand ENDMENU => x",
      ].join("\n"),
      words,
    );
    expect(
      format(
        [
          "FUNCTION A()",
          "MENU oMenu POPUP",
          "MENUITEM 'One'",
          "IF lX",
          "MENUITEM 'Two'",
          "ENDIF",
          "ENDMENU",
          "RETURN oMenu",
        ],
        { indent: { funcBody: true, logical: true } },
        words,
      ),
    ).toEqual([
      "FUNCTION A()",
      "    MENU oMenu POPUP",
      "        MENUITEM 'One'",
      "        IF lX",
      "            MENUITEM 'Two'",
      "        ENDIF",
      "    ENDMENU",
      "RETURN oMenu",
    ]);
  });

  test("TEXT ... ENDTEXT is never changed", () => {
    expect(
      format(
        ["FUNCTION A()", "TEXT", "if x:=1", "  keep", "ENDTEXT", "RETURN NIL"],
        {
          indent: { funcBody: true },
          case: { commands: "upperCase" },
          spaces: { assignment: true },
        },
      ),
    ).toEqual([
      "FUNCTION A()",
      "    TEXT",
      "if x:=1",
      "  keep",
      "    ENDTEXT",
      "RETURN NIL",
    ]);
  });

  test("directives keep their indentation", () => {
    expect(
      format(["#ifndef X", "    #define X 1", "#endif"], indent),
    ).toEqual(["#ifndef X", "    #define X 1", "#endif"]);
  });
});

describe("range", () => {
  test("only the lines inside the range change", () => {
    const result = format(
      ["x:=1", "y:=2", "z:=3"],
      { spaces: { assignment: true } },
      undefined,
      server.Range.create(1, 0, 2, 0),
    );
    expect(result).toEqual(["x:=1", "y := 2", "z:=3"]);
  });
});
