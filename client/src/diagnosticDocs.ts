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

/** Label of the message block at the top of a page, in the page and in the hover. */
const MESSAGE_LABELS: Record<string, { example: string; actual: string }> = {
  en: { example: "**Example of the message:**", actual: "**The message:**" },
  "pt-br": { example: "**Exemplo da mensagem:**", actual: "**A mensagem:**" },
};

/**
 * Puts the message of the diagnostic in place of the example message at the
 * top of a page (`**Example of the message:**` and its code block), so the
 * hover does not show the names of another program (`'LFOUND'`, `LOAD(1010)`)
 * as if they were the user's. The rest of the page keeps its examples. A page
 * without that block is returned as it is.
 */
export function withActualMessage(markdown: string, message: string, language: string): string {
  const labels = MESSAGE_LABELS[docsLanguage(language)] ?? MESSAGE_LABELS.en;
  // a checkout on Windows (core.autocrlf) gives the pages CRLF line endings
  markdown = markdown.replace(/\r\n/g, "\n");
  const start = markdown.indexOf(labels.example + "\n\n```\n");
  if (start < 0) return markdown;
  const blockStart = start + labels.example.length + 2;
  const blockEnd = markdown.indexOf("\n```", blockStart + 3);
  if (blockEnd < 0) return markdown;
  // a ``` inside the message would close the block
  const text = message.trim().replace(/`{3,}/g, "'''");
  return (
    markdown.substring(0, start) +
    labels.actual +
    "\n\n```\n" +
    text +
    markdown.substring(blockEnd)
  );
}

/** Languages of the explanation pages, as chosen in `harbour.diagnostics.explanationLanguage`. */
export const EXPLANATION_LANGUAGES = ["en", "pt-br"];

/**
 * Language of the explanation pages: the one chosen in the setting
 * `harbour.diagnostics.explanationLanguage`, or, with `auto` (default) or an
 * unknown value, the one of the VS Code display language.
 */
export function explanationLanguage(setting: unknown, displayLanguage: string): string {
  return typeof setting === "string" && EXPLANATION_LANGUAGES.includes(setting)
    ? setting
    : docsLanguage(displayLanguage);
}

/** Command of the links that change the language of the explanation in the hover. */
export const SET_EXPLANATION_LANGUAGE_COMMAND = "harbour.setExplanationLanguage";

const LANGUAGE_NAMES: Record<string, string> = { en: "English", "pt-br": "Português" };
const LANGUAGE_LABELS: Record<string, string> = { en: "Language:", "pt-br": "Idioma:" };

/**
 * The line at the top of the explanation in the hover that changes its
 * language: the current one in bold, the others as links that run
 * `SET_EXPLANATION_LANGUAGE_COMMAND` with the language and the place of the
 * hover (to show it again there).
 */
export function languageSwitcher(
  current: string,
  place: { uri: string; line: number; character: number },
): string {
  const items = EXPLANATION_LANGUAGES.map((language) => {
    if (language === current) return `**${LANGUAGE_NAMES[language]}**`;
    const args = encodeURIComponent(JSON.stringify([language, place.uri, place.line, place.character]));
    return `[${LANGUAGE_NAMES[language]}](command:${SET_EXPLANATION_LANGUAGE_COMMAND}?${args})`;
  });
  return `${LANGUAGE_LABELS[current] ?? LANGUAGE_LABELS.en} ${items.join(" | ")}`;
}
