import {
  codeValue,
  identifierKey,
  isServerUnusedDiagnostic,
} from "../src/validationDedup";

describe("codeValue", () => {
  it("reads plain and object codes", () => {
    expect(codeValue("unused-variable")).toBe("unused-variable");
    expect(codeValue(42)).toBe("42");
    expect(codeValue({ value: "unread-variable" })).toBe("unread-variable");
    expect(codeValue(undefined)).toBeUndefined();
  });
});

describe("isServerUnusedDiagnostic", () => {
  it("recognises the language server's unused-variable codes", () => {
    expect(isServerUnusedDiagnostic("unused-variable")).toBe(true);
    expect(isServerUnusedDiagnostic({ value: "unread-variable" })).toBe(true);
  });

  it("does not match compiler diagnostics or other codes", () => {
    expect(isServerUnusedDiagnostic(undefined)).toBe(false);
    expect(isServerUnusedDiagnostic("W0032")).toBe(false);
  });
});

describe("identifierKey", () => {
  it("matches the same identifier on the same line regardless of case", () => {
    expect(identifierKey(5, "nTotal")).toBe(identifierKey(5, "NTOTAL"));
  });

  it("tells different lines and names apart", () => {
    expect(identifierKey(5, "nTotal")).not.toBe(identifierKey(6, "nTotal"));
    expect(identifierKey(5, "nTotal")).not.toBe(identifierKey(5, "nSoma"));
  });
});
