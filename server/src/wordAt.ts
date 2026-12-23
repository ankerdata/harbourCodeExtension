import { Position, Range } from "vscode-languageserver/node";
import type { TextDocument } from "vscode-languageserver-textdocument";

/** The word, or with `withPrev` the word, what precedes it and its offset. */
export type WordAt = string | [string, string, number] | [];

/**
 * The identifier at a position of a document.
 *
 * Reads a small window around the position and widens it only while the window
 * cuts the word (or what precedes it). The start and the end of the document are
 * not cuts: treating them as such widened the window forever and hung the server
 * on the first word of a file.
 */
export function wordAt(
  doc: TextDocument,
  position: Position,
  withPrev?: boolean,
): WordAt {
  const pos = doc.offsetAt(position);
  const length = doc.getText().length;
  const identifier = /\b[a-z_][a-z0-9_]*\b/gi;
  for (let delta = 20; ; delta += 10) {
    const start = Math.max(pos - delta, 0);
    const text = doc.getText(
      Range.create(doc.positionAt(start), doc.positionAt(pos + delta)),
    );
    const atPos = pos - start;
    identifier.lastIndex = 0;
    let word: RegExpExecArray | null;
    while ((word = identifier.exec(text))) {
      if (word.index <= atPos && word.index + word[0].length >= atPos) break;
    }
    if (!word) return [];
    const cutLeft = word.index === 0 && start > 0;
    const cutRight =
      word.index + word[0].length === text.length &&
      start + text.length < length;
    if (cutLeft || cutRight) continue;
    if (!withPrev) return word[0];
    let idx = word.index - 1;
    let prev: string | undefined = text[idx];
    while (idx >= 0 && (prev === " " || prev === "\t")) prev = text[--idx];
    // only blanks (or `>` of a possible `->`) up to the edge of the window
    if (start > 0 && (idx < 0 || (prev === ">" && idx === 0))) continue;
    if (prev === ">" && idx > 0) prev = text[idx - 1] + prev;
    return [word[0], prev ?? "", start + word.index];
  }
}
