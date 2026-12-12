/**
 * Filtering of compiler warnings for the compiler-based validator
 * (`validation.ts`), driven by `harbour.validation.ignoreWarnings`.
 *
 * Kept free of the `vscode` module so it can be unit tested.
 */

/** The code at the start of a compiler message: `W0001  Ambiguous reference: 'X'` → `W0001`. */
const MESSAGE_CODE = /^\s*([A-Za-z]\d{4})\b/;

/**
 * The code of a compiler message (`W0001`, `E0020`, `F0029`), upper case, or
 * `undefined` when the message does not start with one.
 */
export function messageCode(message: string): string | undefined {
  const match = MESSAGE_CODE.exec(message);
  return match ? match[1].toUpperCase() : undefined;
}

/**
 * Normalises the `harbour.validation.ignoreWarnings` setting into a set of
 * upper-case codes. Entries are trimmed and compared without regard to case,
 * so `"w0001"` and `" W0001 "` both hide `W0001`. Anything that is not a
 * string, or is empty, is skipped.
 */
export function ignoredWarningCodes(setting: unknown): Set<string> {
  const codes = new Set<string>();
  if (!Array.isArray(setting)) return codes;
  for (const entry of setting) {
    if (typeof entry !== "string") continue;
    const code = entry.trim().toUpperCase();
    if (code.length > 0) codes.add(code);
  }
  return codes;
}

/**
 * Whether a compiler message is hidden by `harbour.validation.ignoreWarnings`.
 * Only warnings can be hidden: an error stops the compilation, so hiding it
 * would leave a file that does not build looking clean.
 *
 * @param kind The compiler's `Warning` / `Error` word.
 * @param message The message text after that word (`W0001  Ambiguous ...`).
 * @param ignoredCodes The normalised setting (`ignoredWarningCodes()`).
 */
export function isIgnoredWarning(
  kind: string,
  message: string,
  ignoredCodes: Set<string>,
): boolean {
  if (kind !== "Warning" || ignoredCodes.size === 0) return false;
  const code = messageCode(message);
  return code !== undefined && ignoredCodes.has(code);
}
