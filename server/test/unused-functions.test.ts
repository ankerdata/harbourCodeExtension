import { fixture, parseFixture } from "./helpers";
import {
  findUnusedStaticFunctions,
  unusedFunctionDiagnostics,
  UNUSED_FUNCTION_CODE,
} from "../src/unused";

const source = fixture("unused-functions.prg").split(/\r?\n/);
const found = findUnusedStaticFunctions(
  parseFixture("unused-functions.prg"),
  (line) => source[line] ?? "",
);
const names = found.map((routine) => routine.name);

describe("findUnusedStaticFunctions", () => {
  it("reports a STATIC FUNCTION that is never called", () => {
    expect(found.find((routine) => routine.name === "NaoUsada")).toEqual({
      name: "NaoUsada",
      kind: "function",
      line: 14,
      col: 16,
    });
  });

  it("reports a STATIC PROCEDURE that only calls itself", () => {
    expect(found.find((routine) => routine.name === "Recursiva")?.kind).toBe("procedure");
  });

  it("does not count strings, comments and method calls as calls", () => {
    expect(names).toContain("NaString");
    expect(names).toContain("Metodo");
  });

  it("reports abbreviated declarations, on the name", () => {
    expect(found.find((routine) => routine.name === "Abreviada")).toMatchObject({ line: 41, col: 10 });
  });

  it("keeps routines called directly, in a codeblock, by @, in a command or from a routine below", () => {
    for (const name of ["Usada", "NoBloco", "PorPonteiro", "PorComando", "Ajudante", "DepoisDoDefine"])
      expect(names).not.toContain(name);
  });

  it("never reports routines that are not STATIC", () => {
    expect(names).not.toContain("Principal");
    expect(names).not.toContain("Publica");
  });

  it("reports exactly the unused ones", () => {
    expect(names.sort()).toEqual(["Abreviada", "Metodo", "NaString", "NaoUsada", "Recursiva"]);
  });
});

describe("unusedFunctionDiagnostics", () => {
  const routines = [
    { name: "NaoUsada", kind: "function" as const, line: 12, col: 16 },
    { name: "Recursiva", kind: "procedure" as const, line: 15, col: 17 },
  ];

  it("returns nothing when off", () => {
    expect(unusedFunctionDiagnostics(routines, "off")).toEqual([]);
  });

  it("marks the name of the declaration, faded, as a hint", () => {
    expect(unusedFunctionDiagnostics(routines, "hint")[0]).toEqual({
      range: { start: { line: 12, character: 16 }, end: { line: 12, character: 24 } },
      severity: 4,
      code: UNUSED_FUNCTION_CODE,
      source: "harbour",
      message: "Static function 'NaoUsada' is never called.",
      tags: [1],
    });
  });

  it("uses warning severity and names procedures", () => {
    const [, procedure] = unusedFunctionDiagnostics(routines, "warning");
    expect(procedure.severity).toBe(2);
    expect(procedure.message).toBe("Static procedure 'Recursiva' is never called.");
  });
});

describe("references after a preprocessor line", () => {
  it("are collected on the line right after a #define", () => {
    const provider = parseFixture("unused-functions.prg");
    expect((provider.references["depoisdodefine"] ?? []).map((ref) => ref.line)).toEqual([8, 38]);
  });
});
