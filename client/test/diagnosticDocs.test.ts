import * as fs from "fs";
import * as path from "path";
import {
  compilerMessageCode,
  diagnosticDocPath,
  docsLanguage,
  explanationForHover,
  DOCUMENTED_CODES,
  withActualMessage,
  explanationLanguage,
  languageSwitcher,
  SET_EXPLANATION_LANGUAGE_COMMAND,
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

describe("withActualMessage", () => {
  const page = [
    "#### W0032 — Variable is assigned but not used",
    "",
    "**Example of the message:**",
    "",
    "```",
    "Warning W0032  Variable 'LFOUND' is assigned but not used in function 'LOAD(1010)'",
    "```",
    "",
    "**What it means:** ...",
  ].join("\n");
  const message = "W0032  Variable 'DINICIAL' is assigned but not used in function 'TELA_CADASTRO(11)'";

  it("shows the message of the diagnostic instead of the example", () => {
    const shown = withActualMessage(page, message, "en");
    expect(shown).toContain("**The message:**\n\n```\n" + message + "\n```");
    expect(shown).not.toContain("LFOUND");
    expect(shown).toContain("**What it means:** ...");
  });

  it("uses the label of the language of the page", () => {
    const pt = page.replace("**Example of the message:**", "**Exemplo da mensagem:**");
    expect(withActualMessage(pt, message, "pt-br")).toContain("**A mensagem:**");
  });

  it("keeps a page without the example block, and a message with ``` inside the block", () => {
    expect(withActualMessage("# X\n\ntext", message, "en")).toBe("# X\n\ntext");
    expect(withActualMessage(page, "a ``` b", "en")).toContain("```\na \'\'\' b\n```");
  });

  it("replaces the example also in a page with CRLF line endings (checkout on Windows)", () => {
    const text = fs.readFileSync(diagnosticDocPath(clientRoot, "W0001", "en") as string, "utf8").replace(/\r?\n/g, "\r\n");
    expect(withActualMessage(text, "MY MESSAGE", "en")).toContain("```\nMY MESSAGE\n```");
  });

  it("every page has the example block the hover replaces", () => {
    for (const code of DOCUMENTED_CODES)
      for (const language of ["en", "pt-br"]) {
        const text = fs.readFileSync(diagnosticDocPath(clientRoot, code, language) as string, "utf8");
        expect(withActualMessage(text, "MY MESSAGE", language)).toContain("```\nMY MESSAGE\n```");
      }
  });
});

describe("explanationLanguage", () => {
  it("uses the language chosen in the setting", () => {
    expect(explanationLanguage("en", "pt-br")).toBe("en");
    expect(explanationLanguage("pt-br", "en")).toBe("pt-br");
  });

  it("follows VS Code with auto, nothing or an unknown value", () => {
    expect(explanationLanguage("auto", "pt-br")).toBe("pt-br");
    expect(explanationLanguage(undefined, "en")).toBe("en");
    expect(explanationLanguage("fr", "it")).toBe("en");
  });

  it("every page links to the same page in the other language", () => {
    for (const code of DOCUMENTED_CODES)
      for (const [language, other] of [["en", "pt-br"], ["pt-br", "en"]]) {
        const page = diagnosticDocPath(clientRoot, code, language) as string;
        const link = `../${other}/${code}.md`;
        expect(fs.readFileSync(page, "utf8")).toContain(`(${link})`);
        expect(fs.existsSync(path.join(path.dirname(page), link))).toBe(true);
      }
  });
});

describe("languageSwitcher", () => {
  const place = { uri: "file:///c%3A/x.prg", line: 10, character: 4 };

  it("shows the current language in bold and links to the other one", () => {
    const line = languageSwitcher("pt-br", place);
    expect(line.startsWith("Idioma: ")).toBe(true);
    expect(line).toContain("**Português**");
    const link = /\[English\]\(command:([^?]+)\?([^)]+)\)/.exec(line)!;
    expect(link[1]).toBe(SET_EXPLANATION_LANGUAGE_COMMAND);
    expect(JSON.parse(decodeURIComponent(link[2]))).toEqual(["en", place.uri, 10, 4]);
  });

  it("uses the label of the current language", () => {
    expect(languageSwitcher("en", place).startsWith("Language: ")).toBe(true);
    expect(languageSwitcher("en", place)).toContain("**English**");
  });
});
