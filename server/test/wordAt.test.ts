import { Position } from "vscode-languageserver/node";
import { TextDocument } from "vscode-languageserver-textdocument";
import { wordAt } from "../src/wordAt";

const doc = (text: string) =>
  TextDocument.create("file:///test.prg", "harbour", 1, text);

/** Word at a column of the first line. */
const at = (text: string, column: number, withPrev?: boolean) =>
  wordAt(doc(text), Position.create(0, column), withPrev);

describe("wordAt", () => {
  // Each of these used to loop forever: the word touches the start of the document.
  it("finds the first word of a file", () => {
    expect(at("FUNCTION Main()\nRETURN NIL\n", 0)).toBe("FUNCTION");
    expect(at("FUNCTION Main()\nRETURN NIL\n", 4)).toBe("FUNCTION");
    expect(at("FUNCTION Main()\n", 0, true)).toEqual(["FUNCTION", "", 0]);
  });

  it("finds a word that fills the whole document", () => {
    expect(at("RETURN", 3)).toBe("RETURN");
    expect(at("  RETURN", 8, true)).toEqual(["RETURN", "", 2]);
  });

  it("returns the whole word when it is longer than the first window", () => {
    const name = "a".repeat(80);
    expect(at(`   ? ${name} + 1`, 45)).toBe(name);
  });

  it("returns what precedes the word", () => {
    expect(at("oInvoice:Total()", 10, true)).toEqual(["Total", ":", 9]);
    expect(at("? cust->name", 9, true)).toEqual(["name", "->", 8]);
    expect(at(">name", 2, true)).toEqual(["name", ">", 1]);
  });

  it("returns nothing where there is no identifier", () => {
    expect(at("   := 1", 1)).toEqual([]);
    expect(at("", 0)).toEqual([]);
  });
});
