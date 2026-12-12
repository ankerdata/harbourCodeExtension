import { fixture, parseFixture } from "./helpers";
import { findUnusedVariables, isPlainWrite } from "../src/unused";

const source = fixture("unused.prg").split(/\r?\n/);
const provider = parseFixture("unused.prg");
const found = findUnusedVariables(provider, (line) => source[line] ?? "");
const byName = (name: string) =>
  found.filter((v) => v.name.toLowerCase() === name.toLowerCase());

describe("findUnusedVariables", () => {
  it("reports a LOCAL that is never referenced", () => {
    expect(byName("nNunca")).toEqual([
      { name: "nNunca", kind: "local", problem: "unused", line: 7, col: 9 },
    ]);
  });

  it("does not count strings and comments as uses", () => {
    expect(byName("nNunca")[0].problem).toBe("unused");
  });

  it("reports a LOCAL that is only ever assigned", () => {
    expect(byName("nSoEscrita")).toEqual([
      { name: "nSoEscrita", kind: "local", problem: "neverRead", line: 6, col: 9 },
    ]);
  });

  it("reports an unused parameter", () => {
    expect(byName("cNaoUsado")).toEqual([
      { name: "cNaoUsado", kind: "param", problem: "unused", line: 4, col: 28 },
    ]);
  });

  it("reports unused file-level and routine-level STATICs", () => {
    expect(byName("sNaoUsada").map((v) => v.problem)).toEqual(["unused"]);
    expect(byName("sDaFuncao").map((v) => v.problem)).toEqual(["unused"]);
  });

  it("keeps variables that are read", () => {
    for (const name of ["nTotal", "nUsado", "sUsada", "cTexto", "aLista"])
      expect(byName(name)).toEqual([]);
  });

  it("treats compound assignment as a read", () => {
    expect(byName("nComposta")).toEqual([]);
  });

  it("treats FOR, FOR EACH, DEFAULT and @ as uses", () => {
    for (const name of ["nI", "xItem", "nPadrao", "nPorReferencia"])
      expect(byName(name)).toEqual([]);
  });

  it("does not let a shadowing LOCAL's uses count for the file STATIC", () => {
    const shadowed = byName("sSombreada");
    expect(shadowed).toHaveLength(1);
    expect(shadowed[0]).toMatchObject({ kind: "static", line: 2, problem: "neverRead" });
  });

  it("counts a use inside a codeblock", () => {
    expect(byName("nNoBloco")).toEqual([]);
  });

  it("ignores the parameters of a method declared in CLASS ... ENDCLASS", () => {
    const nB = byName("nB");
    expect(nB).toHaveLength(1);
    expect(nB[0].line).toBe(41);
    expect(byName("nA")).toEqual([]);
  });

  it("reports a LOCAL with an initial value and no other use as never read", () => {
    expect(byName("lInicial").map((v) => v.problem)).toEqual(["neverRead"]);
  });

  it("does not report a parameter that is only assigned (output parameter)", () => {
    expect(byName("lSaida")).toEqual([]);
  });

  it("still reports a parameter that is never used", () => {
    expect(byName("nDefinido").map((v) => v.problem)).toEqual(["unused"]);
  });

  it("never reports PRIVATE or PUBLIC variables", () => {
    expect(byName("cPrivada")).toEqual([]);
    expect(byName("cPublica")).toEqual([]);
  });
});

describe("isPlainWrite", () => {
  it("is true for a plain assignment", () => {
    expect(isPlainWrite("   x := 1", 3, 1)).toBe(true);
  });

  it("is false for reads, comparisons and compound assignments", () => {
    expect(isPlainWrite("   ? x", 5, 1)).toBe(false);
    expect(isPlainWrite("   IF x == 1", 6, 1)).toBe(false);
    expect(isPlainWrite("   IF x = 1", 6, 1)).toBe(false);
    expect(isPlainWrite("   x += 1", 3, 1)).toBe(false);
    expect(isPlainWrite("   x++", 3, 1)).toBe(false);
  });

  it("is false for FOR and DEFAULT, which also read the variable", () => {
    expect(isPlainWrite("   FOR x := 1 TO 3", 7, 1)).toBe(false);
    expect(isPlainWrite("   DEFAULT x := 1", 11, 1)).toBe(false);
  });
});

import {
  parseUnusedVariablesSetting,
  unusedVariableDiagnostics,
  UNREAD_VARIABLE_CODE,
  UNUSED_VARIABLE_CODE,
} from "../src/unused";

describe("parseUnusedVariablesSetting", () => {
  it("accepts the three values", () => {
    expect(parseUnusedVariablesSetting("off")).toBe("off");
    expect(parseUnusedVariablesSetting("hint")).toBe("hint");
    expect(parseUnusedVariablesSetting("warning")).toBe("warning");
  });

  it("falls back to hint for anything else", () => {
    expect(parseUnusedVariablesSetting(undefined)).toBe("hint");
    expect(parseUnusedVariablesSetting("error")).toBe("hint");
    expect(parseUnusedVariablesSetting(true)).toBe("hint");
  });
});

describe("unusedVariableDiagnostics", () => {
  const variables = [
    { name: "nNunca", kind: "local", problem: "unused" as const, line: 7, col: 9 },
    { name: "nSoEscrita", kind: "local", problem: "neverRead" as const, line: 6, col: 9 },
    { name: "cNaoUsado", kind: "param", problem: "unused" as const, line: 4, col: 28 },
  ];

  it("returns nothing when off", () => {
    expect(unusedVariableDiagnostics(variables, "off")).toEqual([]);
  });

  it("marks the declaration's name, faded, as a hint", () => {
    const [first] = unusedVariableDiagnostics(variables, "hint");
    expect(first).toEqual({
      range: { start: { line: 7, character: 9 }, end: { line: 7, character: 15 } },
      severity: 4,
      code: UNUSED_VARIABLE_CODE,
      source: "harbour",
      message: "Local variable 'nNunca' is declared but never used.",
      tags: [1],
    });
  });

  it("uses warning severity and the right message and code for each case", () => {
    const [, unread, param] = unusedVariableDiagnostics(variables, "warning");
    expect(unread.severity).toBe(2);
    expect(unread.code).toBe(UNREAD_VARIABLE_CODE);
    expect(unread.message).toBe(
      "Local variable 'nSoEscrita' is assigned but its value is never read.",
    );
    expect(param.message).toBe("Parameter 'cNaoUsado' is declared but never used.");
  });
});
