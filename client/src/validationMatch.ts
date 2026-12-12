/**
 * Matching of compiler messages against the source text, for the
 * compiler-based validator (`validation.ts`).
 *
 * Kept free of the `vscode` module so it can be unit tested: the document is
 * read through a `getLine` callback.
 */

/** A line ending in `;` (optionally followed by a comment) continues on the next one. */
const LINE_CONTINUATION = /;(\s*(\/\/|&&|\/\*))?/;

/** Messages about something declared or assigned and never used (W0003, W0004, W0032, W0033...). */
const UNUSED_MESSAGE = /\bnot used\b/i;

export interface SubjectOccurrence {
  /** Zero-based line. */
  line: number;
  /** Zero-based column where the identifier starts. */
  start: number;
  /** Zero-based column just past the identifier. */
  end: number;
}

/**
 * Finds every occurrence of `subject` (the identifier the message is about,
 * without quotes) as a whole word, case-insensitively, in the statement that
 * ends on `lineNr`: that line plus the lines before it that end in `;`.
 */
export function findSubjectInStatement(
  getLine: (lineNr: number) => string,
  lineNr: number,
  subject: string,
): SubjectOccurrence[] {
  const occurrences: SubjectOccurrence[] = [];
  const wholeWord = new RegExp(
    "\\b" + subject.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&") + "\\b",
    "ig",
  );
  let currentLine = lineNr;
  let text = getLine(currentLine);
  for (;;) {
    let match: RegExpExecArray | null;
    while ((match = wholeWord.exec(text))) {
      occurrences.push({
        line: currentLine,
        start: match.index,
        end: match.index + subject.length,
      });
    }
    if (currentLine === 0) break;
    text = getLine(--currentLine);
    if (!LINE_CONTINUATION.test(text)) break;
  }
  return occurrences;
}

/** `{|a, b|` — the parameter list of a codeblock written in the source. */
const CODEBLOCK_PARAMETERS = /\{\s*\|([^|]*)\|/g;

/** W0004 and friends: a message about a codeblock parameter. */
const CODEBLOCK_PARAMETER_MESSAGE = /\bcodeblock parameter\b/i;

/**
 * True for a message about a codeblock parameter
 * (`W0004 Codeblock parameter: 'X' declared but not used`).
 */
export function isCodeblockParameterMessage(message: string): boolean {
  return CODEBLOCK_PARAMETER_MESSAGE.test(message);
}

/**
 * Keeps only the occurrences that sit inside the parameter list of a
 * codeblock written in the source (`{|a, b| ... }`).
 *
 * A message about a codeblock parameter is about that declaration, not about
 * any other use of the name. A command can generate a codeblock whose
 * parameter has the same name as a variable of the statement, e.g. a
 * `DEFINE ... oSearch ... ON ACTION <expr>` that expands to
 * `{|nAction, hData, oSearch| <expr> }`: the `oSearch` written in the source
 * is the variable, and underlining it as unused would be wrong.
 */
export function filterCodeblockParameters(
  occurrences: SubjectOccurrence[],
  getLine: (lineNr: number) => string,
): SubjectOccurrence[] {
  return occurrences.filter((occurrence) => {
    const text = getLine(occurrence.line);
    CODEBLOCK_PARAMETERS.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = CODEBLOCK_PARAMETERS.exec(text))) {
      const listStart = match.index + match[0].indexOf("|") + 1;
      const listEnd = listStart + match[1].length;
      if (occurrence.start >= listStart && occurrence.end <= listEnd) {
        return true;
      }
    }
    return false;
  });
}

/**
 * Finds where the identifier of a compiler message is written in the
 * statement that ends on `lineNr`. For a codeblock parameter message only a
 * declaration in a codeblock written in the source counts.
 */
export function findMessageSubject(
  getLine: (lineNr: number) => string,
  lineNr: number,
  subject: string,
  message: string,
): SubjectOccurrence[] {
  const occurrences = findSubjectInStatement(getLine, lineNr, subject);
  return isCodeblockParameterMessage(message)
    ? filterCodeblockParameters(occurrences, getLine)
    : occurrences;
}

/**
 * True for a "declared but not used" / "assigned but not used" message.
 */
export function isUnusedWarning(message: string): boolean {
  return UNUSED_MESSAGE.test(message);
}

/**
 * Whether a message should be dropped instead of shown.
 *
 * A preprocessor command (`#command` / `#xcommand`) can expand to code with
 * identifiers that are not in the source, the usual case being a codeblock
 * parameter such as the `Self` of FiveWin's `ON INIT` / `ACTION` clauses
 * (`{|Self| ... }`). The compiler then warns that the parameter is not used,
 * but the identifier exists only in the expansion: the programmer has nothing
 * to fix. An "unused" message whose identifier is not written in the
 * statement (for a codeblock parameter: not in a codeblock's parameter list,
 * see `findMessageSubject()`) is one of those.
 */
export function isUnusedWarningForGeneratedCode(
  message: string,
  occurrencesInSource: number,
): boolean {
  return occurrencesInSource === 0 && isUnusedWarning(message);
}
