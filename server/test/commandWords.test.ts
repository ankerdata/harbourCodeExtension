import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  CommandWordsCache,
  includedNames,
  parseCommandRules,
  ruleWords,
} from "../src/commandWords";
import type { CommandWords } from "../src/formatter";

describe("ruleWords", () => {
  test("fixed words, restricted markers and the first two words", () => {
    const r = ruleWords(
      "REDEFINE EXBUTTON [<oBtn>] [ ID <nId> ] [ <bar: OF, BUTTONBAR> <oBar> ]",
    );
    expect(r?.first).toBe("redefine");
    expect(r?.second).toBe("exbutton");
    expect([...(r?.words ?? [])].sort()).toEqual(
      ["buttonbar", "exbutton", "id", "of", "redefine"].sort(),
    );
  });

  test("rules that start with a symbol", () => {
    const r = ruleWords("@ <nRow>, <nCol> SAY <cText>");
    expect(r?.first).toBe("@");
    expect(r?.second).toBeUndefined();
    expect(r?.words.has("say")).toBe(true);
    expect(r?.words.has("nrow")).toBe(false);
  });
});

describe("parseCommandRules", () => {
  test("joins rules written in many lines and ignores #translate", () => {
    const words: CommandWords = new Map();
    parseCommandRules(
      [
        "#xcommand DEFINE EXDATASET <o> ;",
        "      [ TABLE <cTable> ] ;",
        "   => <o> := TEXDataSet():New( <cTable> )",
        "#xtranslate FOO <x> => Bar( <x> )",
        "#command SET DELETED <x:ON,OFF> => Set( _SET_DELETED, <(x)> )",
      ].join("\n"),
      words,
    );
    expect(words.get("define exdataset")?.has("table")).toBe(true);
    expect(words.get("define")?.has("exdataset")).toBe(true);
    expect(words.has("foo")).toBe(false);
    expect(words.get("set deleted")?.has("off")).toBe(true);
  });
});

describe("includedNames", () => {
  test("finds the includes of a source", () => {
    expect(
      includedNames('#include "fivewin.ch"\n  # include <common.ch>\nx := 1'),
    ).toEqual(["fivewin.ch", "common.ch"]);
  });
});

describe("CommandWordsCache", () => {
  test("follows nested includes in the search folders", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "cmdwords-"));
    const inc = path.join(root, "include");
    fs.mkdirSync(inc);
    fs.writeFileSync(
      path.join(inc, "a.ch"),
      '#include "b.ch"\n#xcommand MYCMD <x> WITH <y> => Foo( <x>, <y> )\n',
    );
    fs.writeFileSync(
      path.join(inc, "b.ch"),
      "#xcommand OTHER <x> => Bar( <x> )\n",
    );
    const words = new CommandWordsCache().collect(["a.ch"], root, [inc]);
    expect(words.get("mycmd")?.has("with")).toBe(true);
    expect(words.has("other")).toBe(true);
    fs.rmSync(root, { recursive: true });
  });
});
