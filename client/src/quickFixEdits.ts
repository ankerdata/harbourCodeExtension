/**
 * Text edits behind the quick fixes for compiler diagnostics
 * (`codeActions.ts`). Kept free of the `vscode` module so they can be unit
 * tested: the document is read through a `getLine` callback and every edit
 * is described as plain line/column data.
 */

export interface LineInsertion {
  /** Zero-based line the text is inserted before. */
  line: number;
  /** Full line to insert, including its indentation, without line break. */
  text: string;
}

export interface LineReplacement {
  line: number;
  /** New text of the whole line, or `undefined` to delete the line. */
  text: string | undefined;
}

/** `FUNCTION`, `PROCEDURE`, `METHOD` (optionally `STATIC`, `INIT`, `EXIT`), with the usual abbreviations. */
const ROUTINE_HEADER =
  /^\s*(?:(?:static|init|exit)\s+)?(?:func(?:t(?:i(?:o(?:n)?)?)?)?|proc(?:e(?:d(?:u(?:r(?:e)?)?)?)?)?|method)\s+\w/i;

/** `CLASS Foo` / `CREATE CLASS Foo`: no MEMVAR between it and its methods. */
const CLASS_HEADER = /^\s*(?:create\s+)?class\s+\w/i;

/** A line ending in `;` (optionally followed by a comment) continues on the next one. */
const LINE_CONTINUATION = /;\s*(?:\/\/.*|&&.*|\/\*.*)?$/;

export function isRoutineHeader(lineText: string): boolean {
  return ROUTINE_HEADER.test(lineText) && !CLASS_HEADER.test(lineText);
}

function indentationOf(lineText: string): string {
  return /^\s*/.exec(lineText)?.[0] ?? "";
}

/**
 * Where to declare `MEMVAR name` for the routine that contains `line`: on
 * the line after the routine header (and its `;` continuation lines),
 * indented like the routine body. `undefined` when `line` is not inside a
 * routine (code before the first FUNCTION/PROCEDURE).
 */
export function routineMemvarInsertion(
  getLine: (line: number) => string,
  lineCount: number,
  line: number,
  name: string,
): LineInsertion | undefined {
  let header = -1;
  for (let i = Math.min(line, lineCount - 1); i >= 0; i--) {
    if (isRoutineHeader(getLine(i))) {
      header = i;
      break;
    }
  }
  if (header < 0) return undefined;
  let headerEnd = header;
  while (headerEnd + 1 < lineCount && LINE_CONTINUATION.test(getLine(headerEnd)))
    headerEnd++;
  let indentation = "   ";
  for (let i = headerEnd + 1; i < lineCount; i++) {
    const text = getLine(i);
    if (text.trim().length === 0) continue;
    if (!isRoutineHeader(text)) indentation = indentationOf(text) || indentation;
    break;
  }
  return { line: headerEnd + 1, text: `${indentation}MEMVAR ${name}` };
}

/**
 * Where to declare `MEMVAR name` for the whole file: just before the first
 * routine, where a file-wide declaration is allowed. `undefined` when the
 * file has no routine.
 */
export function fileMemvarInsertion(
  getLine: (line: number) => string,
  lineCount: number,
  name: string,
): LineInsertion | undefined {
  for (let i = 0; i < lineCount; i++) {
    if (isRoutineHeader(getLine(i)) || CLASS_HEADER.test(getLine(i)))
      return { line: i, text: `MEMVAR ${name}` };
  }
  return undefined;
}

/** Splits a declaration list at the commas that are not inside brackets or strings. */
function splitTopLevel(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | undefined;
  let start = 0;
  for (let i = 0; i < list.length; i++) {
    const char = list[i];
    if (quote) {
      if (char === quote) quote = undefined;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "(" || char === "{" || char === "[") depth++;
    else if (char === ")" || char === "}" || char === "]") depth--;
    else if (char === "," && depth === 0) {
      parts.push(list.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(list.slice(start));
  return parts;
}

/** `LOCAL a, b := 1` → declaration keyword, list and trailing comment. */
const DECLARATION =
  /^(\s*)(local|static)(\s+)(.*?)(\s*(?:\/\/.*|&&.*))?$/i;

function declaredName(item: string): string {
  return item.trim().split(/\s|:=/)[0];
}

/**
 * Removes the declaration of `name` from a `LOCAL` / `STATIC` line, with its
 * initial value: `LOCAL a, b := f( 1, 2 ), c` without `b` becomes
 * `LOCAL a, c`. When it is the only variable on the line, the line is
 * deleted. `undefined` when the line does not declare `name` (e.g. it is
 * continued with `;`, which is left to the programmer).
 */
export function removeDeclaration(
  lineText: string,
  name: string,
): { text: string | undefined } | undefined {
  const match = DECLARATION.exec(lineText);
  if (!match) return undefined;
  const [, indentation, keyword, gap, list, comment = ""] = match;
  if (LINE_CONTINUATION.test(list)) return undefined;
  const items = splitTopLevel(list);
  const wanted = name.toLowerCase();
  const remaining = items.filter(
    (item) => declaredName(item).toLowerCase() !== wanted,
  );
  if (remaining.length === items.length) return undefined;
  if (remaining.length === 0) return { text: undefined };
  const rebuilt = remaining.map((item) => item.trim()).join(", ");
  return { text: `${indentation}${keyword}${gap}${rebuilt}${comment}` };
}

/**
 * Removes the initial value of `name` in a `LOCAL` / `STATIC` declaration:
 * `LOCAL lFound := .F.` becomes `LOCAL lFound`. `undefined` when the line
 * does not declare `name` with an initial value.
 */
export function removeInitialValue(
  lineText: string,
  name: string,
): string | undefined {
  const match = DECLARATION.exec(lineText);
  if (!match) return undefined;
  const [, indentation, keyword, gap, list, comment = ""] = match;
  if (LINE_CONTINUATION.test(list)) return undefined;
  const items = splitTopLevel(list);
  const wanted = name.toLowerCase();
  let changed = false;
  const rebuilt = items.map((item) => {
    if (declaredName(item).toLowerCase() !== wanted || !/:=/.test(item))
      return item.trim();
    changed = true;
    return declaredName(item);
  });
  if (!changed) return undefined;
  return `${indentation}${keyword}${gap}${rebuilt.join(", ")}${comment}`;
}
