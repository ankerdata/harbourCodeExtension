/**
 * Keeps the compiler-based validator (`validation.ts`) from repeating an
 * unused-variable warning that the language server already shows.
 *
 * The language server reports unused variables while typing (codes below);
 * the compiler reports them again on save (W0003, W0032...). When both point
 * at the same identifier on the same line, the compiler's copy is dropped.
 * Cases only the compiler finds — e.g. an initial value overwritten before it
 * is read — have no language-server counterpart and are kept.
 *
 * Kept free of the `vscode` module so it can be unit tested.
 */

/** Codes of the language server's unused-variable diagnostics (server/src/unused.ts). */
export const SERVER_UNUSED_CODES = new Set(["unused-variable", "unread-variable"]);

/** A diagnostic `code` as VS Code exposes it: a value, or `{ value, target }`. */
export type DiagnosticCode =
  | string
  | number
  | { value: string | number }
  | undefined;

export function codeValue(code: DiagnosticCode): string | undefined {
  if (code === undefined) return undefined;
  if (typeof code === "object") return String(code.value);
  return String(code);
}

/** True for a diagnostic published by the language server's unused-variable check. */
export function isServerUnusedDiagnostic(code: DiagnosticCode): boolean {
  const value = codeValue(code);
  return value !== undefined && SERVER_UNUSED_CODES.has(value);
}

/** Identifies an identifier occurrence: its line and its name, without regard to case. */
export function identifierKey(line: number, identifier: string): string {
  return `${line}:${identifier.trim().toLowerCase()}`;
}
