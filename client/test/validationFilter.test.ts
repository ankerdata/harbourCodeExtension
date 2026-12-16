import {
  ignoredWarningCodes,
  isIgnoredWarning,
  messageCode,
} from "../src/validationFilter";

describe("messageCode", () => {
  it("reads the code at the start of the message", () => {
    expect(messageCode("W0001  Ambiguous reference: 'ROT2'")).toBe("W0001");
    expect(messageCode("F0029  Can't open #include file: 'cs.ch'")).toBe(
      "F0029",
    );
  });

  it("upper-cases the code", () => {
    expect(messageCode("w0032  Variable 'X' is assigned but not used")).toBe(
      "W0032",
    );
  });

  it("returns undefined when the message has no code", () => {
    expect(messageCode("Ambiguous reference: 'ROT2'")).toBeUndefined();
    expect(messageCode("W00011 too many digits")).toBeUndefined();
  });
});

describe("ignoredWarningCodes", () => {
  it("trims and upper-cases the entries", () => {
    expect([...ignoredWarningCodes([" w0001 ", "W0032"])]).toEqual([
      "W0001",
      "W0032",
    ]);
  });

  it("skips empty and non-string entries", () => {
    expect([...ignoredWarningCodes(["", "  ", 1, null, "W0001"])]).toEqual([
      "W0001",
    ]);
  });

  it("takes every code of an entry that holds a whole list", () => {
    expect([...ignoredWarningCodes(['["W0001", "W0032"]'])]).toEqual([
      "W0001",
      "W0032",
    ]);
    expect([...ignoredWarningCodes(["W0001, w0032;W0004"])]).toEqual([
      "W0001",
      "W0032",
      "W0004",
    ]);
  });

  it("reads a plain string instead of an array", () => {
    expect([...ignoredWarningCodes("W0001 W0032")]).toEqual(["W0001", "W0032"]);
  });

  it("ignores text that is not a code", () => {
    expect([...ignoredWarningCodes(["W00011", "all", "0001"])]).toEqual([]);
  });

  it("treats other values as no codes", () => {
    expect(ignoredWarningCodes(undefined).size).toBe(0);
    expect(ignoredWarningCodes(42).size).toBe(0);
  });
});

describe("isIgnoredWarning", () => {
  const ignored = ignoredWarningCodes(["W0001"]);

  it("hides a warning whose code is listed", () => {
    expect(
      isIgnoredWarning("Warning", "W0001  Ambiguous reference: 'ROT2'", ignored),
    ).toBe(true);
  });

  it("keeps a warning whose code is not listed", () => {
    expect(
      isIgnoredWarning(
        "Warning",
        "W0032  Variable 'X' is assigned but not used in function 'MAIN(3)'",
        ignored,
      ),
    ).toBe(false);
  });

  it("never hides an error, even when its code is listed", () => {
    expect(
      isIgnoredWarning(
        "Error",
        "E0030  Syntax error",
        ignoredWarningCodes(["E0030"]),
      ),
    ).toBe(false);
  });

  it("hides nothing with an empty setting", () => {
    expect(
      isIgnoredWarning(
        "Warning",
        "W0001  Ambiguous reference: 'ROT2'",
        ignoredWarningCodes([]),
      ),
    ).toBe(false);
  });
});
