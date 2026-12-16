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

/** Every code inside a setting entry: `W0001`, `w0032`... */
const SETTING_CODES = /\b[A-Za-z]\d{4}\b/g;

/**
 * Normalises the `harbour.validation.ignoreWarnings` setting into a set of
 * upper-case codes, compared without regard to case: `"w0001"` and
 * `" W0001 "` both hide `W0001`.
 *
 * Each entry should hold one code, but every code found in an entry is
 * taken, so a list typed into a single item of the Settings editor
 * (`["W0001", "W0032"]` or `W0001, W0032`) still works. A plain string
 * instead of an array is read the same way. Anything else is skipped.
 */
export function ignoredWarningCodes(setting: unknown): Set<string> {
  const codes = new Set<string>();
  const entries = Array.isArray(setting)
    ? setting
    : typeof setting === "string"
      ? [setting]
      : [];
  for (const entry of entries) {
    if (typeof entry !== "string") continue;
    for (const code of entry.match(SETTING_CODES) ?? []) {
      codes.add(code.toUpperCase());
    }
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
