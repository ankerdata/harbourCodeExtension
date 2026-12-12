import * as fs from "fs";
import * as path from "path";
import {
  compilerMessageCode,
  diagnosticDocPath,
  docsLanguage,
  explanationForHover,
  DOCUMENTED_CODES,
} from "../src/diagnosticDocs";

const clientRoot = path.join(__dirname, "..");

describe("compilerMessageCode", () => {
  it("reads the code of a compiler message", () => {
    expect(compilerMessageCode("W0001  Ambiguous reference: 'X'")).toBe("W0001");
    expect(compilerMessageCode("Ambiguous reference")).toBeUndefined();
  });
});

describe("docsLanguage", () => {
  it("uses the Brazilian Portuguese pages for Portuguese", () => {
    expect(docsLanguage("pt-br")).toBe("pt-br");
    expect(docsLanguage("pt-BR")).toBe("pt-br");
    expect(docsLanguage("pt")).toBe("pt-br");
  });

  it("falls back to English", () => {
    expect(docsLanguage("en")).toBe("en");
    expect(docsLanguage("it")).toBe("en");
  });
});

describe("diagnosticDocPath", () => {
  it("points at the page of a documented code", () => {
    expect(diagnosticDocPath("/ext", "w0032", "pt-br")).toBe(
      path.join("/ext", "docs", "diagnostics", "pt-br", "W0032.md"),
    );
  });

  it("returns undefined for a code without a page", () => {
    expect(diagnosticDocPath("/ext", "W0099", "en")).toBeUndefined();
  });

  it("has a page in every language for every documented code", () => {
    for (const code of DOCUMENTED_CODES)
      for (const language of ["en", "pt-br"]) {
        const page = diagnosticDocPath(clientRoot, code, language) as string;
        expect(fs.existsSync(page)).toBe(true);
        expect(fs.readFileSync(page, "utf8")).toContain(`# ${code}`);
      }
  });
});

describe("explanationForHover", () => {
  it("demotes the headings so they fit a hover", () => {
    expect(explanationForHover("# W0001 — Title\n\ntext\n## Part")).toBe(
      "#### W0001 — Title\n\ntext\n##### Part",
    );
  });

  it("keeps code blocks and other lines unchanged", () => {
    const body = "```\nWarning W0001\n```\n**bold** #not-a-heading";
    expect(explanationForHover(body)).toBe(body);
  });
});
