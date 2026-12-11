import * as path from "path";

/**
 * Explanation pages for compiler diagnostics, bundled with the extension in
 * `docs/diagnostics/<language>/<CODE>.md`. Kept free of the `vscode` module
 * so it can be unit tested.
 */

/** Codes that have an explanation page. */
export const DOCUMENTED_CODES = new Set([
  "W0001",
  "W0002",
  "W0003",
  "W0004",
  "W0032",
  "W0033",
  "F0029",
]);

/** Languages with translated pages; anything else falls back to English. */
const TRANSLATED_LANGUAGES = ["pt-br"];

/** The code at the start of a compiler message: `W0001  Ambiguous reference: 'X'` → `W0001`. */
const MESSAGE_CODE = /^\s*([A-Za-z]\d{4})\b/;

export function compilerMessageCode(message: string): string | undefined {
  const match = MESSAGE_CODE.exec(message);
  return match ? match[1].toUpperCase() : undefined;
}

/** The page language for a VS Code display language (`vscode.env.language`). */
export function docsLanguage(displayLanguage: string): string {
  const language = displayLanguage.toLowerCase();
  if (TRANSLATED_LANGUAGES.includes(language)) return language;
  // pt, pt-pt and other Portuguese variants read the Brazilian page.
  if (language.startsWith("pt")) return "pt-br";
  return "en";
}

/**
 * Path of the explanation page for `code`, or `undefined` when the code has
 * none.
 */
export function diagnosticDocPath(
  extensionPath: string,
  code: string,
  displayLanguage: string,
): string | undefined {
  const upper = code.toUpperCase();
  if (!DOCUMENTED_CODES.has(upper)) return undefined;
  return path.join(
    extensionPath,
    "docs",
    "diagnostics",
    docsLanguage(displayLanguage),
    `${upper}.md`,
  );
}

/** Command that opens the explanation page of a code in the Markdown preview (registered in `codeActions.ts`, used by the Explain quick fix). */
export const EXPLAIN_COMMAND = "harbour.explainDiagnostic";

/**
 * Adapts an explanation page for the hover of a diagnostic: headings are
 * demoted (`#` → `####`), since a hover is a small box and a page-sized title
 * would dominate it. Everything else is kept, so the hover shows the whole
 * page; relative links between pages keep working through the hover's base URI.
 */
export function explanationForHover(markdown: string): string {
  return markdown.replace(/^(#{1,3}) /gm, (_heading, hashes: string) =>
    "#".repeat(Math.min(hashes.length + 3, 6)) + " ",
  );
}
