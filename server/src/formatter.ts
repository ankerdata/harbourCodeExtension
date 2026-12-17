import * as server from "vscode-languageserver/node";
import * as provider from "./provider";

/** How a group of words is written by the formatter. */
export type CaseStyle = "ignore" | "upperCase" | "lowerCase";

/** The `harbour.formatter` settings. Every rule is off when missing. */
export interface FormatterConfig {
  indent?: {
    funcBody?: boolean;
    variables?: boolean;
    logical?: boolean;
    cycle?: boolean;
    switch?: boolean;
    case?: boolean;
  };
  replace?: {
    not?: string;
    asterisk?: string;
    amp?: string;
  };
  case?: {
    commands?: CaseStyle;
    directives?: CaseStyle;
  };
  spaces?: {
    parentheses?: boolean;
    assignment?: boolean;
    comma?: boolean;
  };
  blankLine?: {
    beforeReturn?: boolean;
  };
}

export interface FormatOptions {
  tabSize: number;
  insertSpaces: boolean;
}

/**
 * Fixed words of the `#command` / `#xcommand` rules visible to a document.
 * The key is the first word of the rule (`"redefine"`), and also the first two
 * words when the second one is fixed too (`"redefine exbutton"`). The value is
 * the set of fixed words of those rules, in lower case.
 */
export type CommandWords = Map<string, Set<string>>;

/**
 * A line of source plus a mask of the same length that tells what every
 * character is: `c` code, `s` string, `r` comment.
 */
interface MaskedLine {
  text: string;
  mask: string;
}

interface Insertion {
  start: number;
  end: number;
  text: string;
}

const CODE = "c";
const STRING = "s";
const COMMENT = "r";

/** Words that start a statement of the language itself. */
const STATEMENT_WORDS = new Set([
  "always",
  "announce",
  "begin",
  "case",
  "catch",
  "class",
  "classdata",
  "create",
  "data",
  "declare",
  "default",
  "do",
  "else",
  "elseif",
  "end",
  "endcase",
  "endclass",
  "enddo",
  "endfor",
  "endif",
  "endsequence",
  "endswitch",
  "endwith",
  "exit",
  "external",
  "field",
  "finally",
  "for",
  "function",
  "if",
  "init",
  "local",
  "loop",
  "memvar",
  "method",
  "next",
  "otherwise",
  "parameters",
  "private",
  "procedure",
  "public",
  "recover",
  "request",
  "return",
  "static",
  "switch",
  "try",
  "var",
  "while",
  "with",
]);

/** Section labels inside a CLASS, written as `EXPORTED:`. */
const VISIBILITY_WORDS = new Set([
  "export",
  "exported",
  "hidden",
  "protected",
  "visible",
]);

/** Words that are keywords only inside a statement that starts with the key. */
const CLAUSE_WORDS: Record<string, string[]> = {
  begin: ["sequence"],
  class: ["from", "inherit"],
  classdata: ["init", "as"],
  create: ["class"],
  data: ["init", "as"],
  do: ["while", "case", "with"],
  end: ["sequence", "class", "switch", "with"],
  exit: ["procedure"],
  for: ["each", "in", "to", "step"],
  init: ["procedure", "function"],
  method: ["class"],
  recover: ["using"],
  static: ["function", "procedure"],
  var: ["init", "as"],
  with: ["object"],
};

/** Words followed by `(` that are not a function call. */
const NOT_A_CALL = new Set([
  "and",
  "case",
  "elseif",
  "for",
  "not",
  "or",
  "return",
  "step",
  "to",
  "while",
]);

const ASSIGNMENT_OPERATORS = [":=", "+=", "-=", "*=", "/=", "%=", "^="];

const IDENTIFIER_CHAR = /[A-Za-z0-9_]/;
const WORD = /[A-Za-z_][A-Za-z0-9_]*/g;
const LOGICAL = /\.(and|or|not|t|f|y|n)\./gi;
const WHOLE_LINE_COMMENT = /^\s*(\*|\/\/|&&|note\b)/i;

/**
 * Splits the text of a document in lines, keeping the line break used by it.
 */
export function splitLines(text: string): { lines: string[]; eol: string } {
  const eol = text.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
  return { lines: text.split(/\r?\n/), eol };
}

/**
 * Builds the mask of a line: which characters are code, string or comment.
 * `continuation` is true when the line continues the statement of the line
 * above (that one ended with `;`).
 */
export function maskLine(line: string, continuation: boolean): string {
  const mask: string[] = new Array(line.length).fill(CODE);
  const fill = (from: number, to: number, kind: string) => {
    for (let k = from; k < to && k < line.length; k++) mask[k] = kind;
  };
  if (!continuation && WHOLE_LINE_COMMENT.test(line)) {
    fill(0, line.length, COMMENT);
    return mask.join("");
  }
  let prevNoSpace = "";
  let i = 0;
  while (i < line.length) {
    const c = line[i];
    const next = line[i + 1];
    if ((c === "/" && next === "/") || (c === "&" && next === "&")) {
      fill(i, line.length, COMMENT);
      break;
    }
    if (c === "/" && next === "*") {
      const end = line.indexOf("*/", i + 2);
      const stop = end < 0 ? line.length : end + 2;
      fill(i, stop, COMMENT);
      i = stop;
      continue;
    }
    const bracketString =
      c === "[" && prevNoSpace !== "" && !/[A-Za-z0-9_\]\)\}]/.test(prevNoSpace);
    if (c === '"' || c === "'" || bracketString) {
      const close = c === "[" ? "]" : c;
      let end = line.indexOf(close, i + 1);
      if (c === '"' && (line[i - 1] === "e" || line[i - 1] === "E")) {
        while (end > 0 && line[end - 1] === "\\")
          end = line.indexOf('"', end + 1);
      }
      const stop = end < 0 ? line.length : end + 1;
      fill(i, stop, STRING);
      prevNoSpace = close;
      i = stop;
      continue;
    }
    if (c !== " " && c !== "\t") prevNoSpace = c;
    i++;
  }
  return mask.join("");
}

function applyInsertions(
  line: MaskedLine,
  insertions: Insertion[],
): MaskedLine {
  if (insertions.length === 0) return line;
  insertions.sort((a, b) => b.start - a.start);
  let { text, mask } = line;
  for (const ins of insertions) {
    text = text.substring(0, ins.start) + ins.text + text.substring(ins.end);
    mask =
      mask.substring(0, ins.start) +
      CODE.repeat(ins.text.length) +
      mask.substring(ins.end);
  }
  return { text, mask };
}

function isCode(line: MaskedLine, from: number, to: number): boolean {
  for (let k = from; k < to; k++) if (line.mask[k] !== CODE) return false;
  return true;
}

function nextNonSpace(text: string, from: number): number {
  let k = from;
  while (k < text.length && (text[k] === " " || text[k] === "\t")) k++;
  return k;
}

function startsAssignment(text: string, at: number): boolean {
  const rest = text.substring(at, at + 3);
  if (ASSIGNMENT_OPERATORS.some((op) => rest.startsWith(op))) return true;
  if (rest.startsWith("++") || rest.startsWith("--")) return true;
  return rest[0] === "=" && rest[1] !== "=";
}

/**
 * True when the word at [start, end) is used as a plain word: not a message
 * (`oObj:word`), an alias field (`alias->word`), a call (`word(`), an array
 * (`word[`), an object (`word:`) or the target of an assignment.
 */
function isPlainWord(text: string, start: number, end: number): boolean {
  if (start > 0 && text[start - 1] === ":") return false;
  if (start > 1 && text.substring(start - 2, start) === "->") return false;
  const after = text[end];
  if (after === "(" || after === "[" || after === ":") return false;
  if (text.substring(end, end + 2) === "->") return false;
  return !startsAssignment(text, nextNonSpace(text, end));
}

function changeCase(word: string, style: CaseStyle): string {
  return style === "upperCase" ? word.toUpperCase() : word.toLowerCase();
}

/** State of the statement being formatted; it spans continuation lines. */
interface StatementState {
  /** first word, lower case ("" when the statement starts with a symbol) */
  first: string;
  /** words that are keywords anywhere in this statement */
  keywords: Set<string>;
  /** fixed words of the `#command` rules that match this statement */
  clauseWords: Set<string>;
  /** for each open parenthesis: true when it belongs to a call */
  parens: boolean[];
}

function newStatement(
  line: MaskedLine,
  commandWords: CommandWords | undefined,
): StatementState {
  const state: StatementState = {
    first: "",
    keywords: new Set(),
    clauseWords: new Set(),
    parens: [],
  };
  const start = nextNonSpace(line.text, 0);
  if (start >= line.text.length || line.mask[start] !== CODE) return state;
  const firstMatch = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.text.substring(start));
  let firstKey: string;
  let firstEnd: number;
  if (firstMatch) {
    firstKey = firstMatch[0].toLowerCase();
    firstEnd = start + firstMatch[0].length;
  } else {
    firstKey = line.text[start];
    firstEnd = start + 1;
  }
  const after = line.text[firstEnd];
  if (firstMatch && after === ":" && VISIBILITY_WORDS.has(firstKey)) {
    if (line.text.substring(firstEnd + 1).trim().length === 0) {
      state.first = firstKey;
      state.keywords.add(firstKey);
      return state;
    }
  }
  const usedAsStatement =
    !startsAssignment(line.text, nextNonSpace(line.text, firstEnd)) &&
    after !== "[" &&
    line.text.substring(firstEnd, firstEnd + 2) !== "->" &&
    (after !== ":" || line.text[firstEnd + 1] === ":");
  if (!usedAsStatement) return state;
  if (firstMatch) state.first = firstKey;
  if (firstMatch && STATEMENT_WORDS.has(firstKey)) {
    state.keywords.add(firstKey);
    for (const w of CLAUSE_WORDS[firstKey] ?? []) state.keywords.add(w);
  }
  if (commandWords && after !== "(") {
    const secondStart = nextNonSpace(line.text, firstEnd);
    const secondMatch = /^[A-Za-z_][A-Za-z0-9_]*/.exec(
      line.text.substring(secondStart),
    );
    let words: Set<string> | undefined;
    if (secondMatch && secondStart > firstEnd)
      words = commandWords.get(
        firstKey + " " + secondMatch[0].toLowerCase(),
      );
    if (!words) words = commandWords.get(firstKey);
    if (words) for (const w of words) state.clauseWords.add(w);
  }
  return state;
}

function caseCommands(
  line: MaskedLine,
  statement: StatementState,
  style: CaseStyle,
  isFirstLine: boolean,
): MaskedLine {
  const insertions: Insertion[] = [];
  const firstWordAt = isFirstLine ? nextNonSpace(line.text, 0) : -1;
  WORD.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = WORD.exec(line.text))) {
    const start = m.index;
    const end = start + m[0].length;
    if (start > 0 && IDENTIFIER_CHAR.test(line.text[start - 1])) continue;
    if (!isCode(line, start, end)) continue;
    const lower = m[0].toLowerCase();
    let isKeyword = false;
    if (
      start === firstWordAt &&
      (statement.keywords.has(lower) || statement.clauseWords.has(lower))
    ) {
      isKeyword = true;
    } else if (lower === "nil") {
      isKeyword = isPlainWord(line.text, start, end);
    } else if (
      (lower === "if" || lower === "iif") &&
      line.text[end] === "("
    ) {
      isKeyword = !(start > 0 && line.text[start - 1] === ":");
    } else if (start !== firstWordAt && statement.keywords.has(lower)) {
      isKeyword = isPlainWord(line.text, start, end);
    } else if (start !== firstWordAt && statement.clauseWords.has(lower)) {
      isKeyword = isPlainWord(line.text, start, end);
    }
    if (!isKeyword) continue;
    const changed = changeCase(m[0], style);
    if (changed !== m[0]) insertions.push({ start, end, text: changed });
  }
  LOGICAL.lastIndex = 0;
  while ((m = LOGICAL.exec(line.text))) {
    const start = m.index;
    const end = start + m[0].length;
    if (!isCode(line, start, end)) continue;
    const changed = changeCase(m[0], style);
    if (changed !== m[0]) insertions.push({ start, end, text: changed });
  }
  return applyInsertions(line, insertions);
}

function caseDirective(line: MaskedLine, style: CaseStyle): MaskedLine {
  const m = /^(\s*#\s*)([A-Za-z]+)/.exec(line.text);
  if (!m) return line;
  const start = m[1].length;
  const changed = changeCase(m[2], style);
  if (changed === m[2]) return line;
  return applyInsertions(line, [
    { start, end: start + m[2].length, text: changed },
  ]);
}

function replaceNot(line: MaskedLine, mode: string | undefined): MaskedLine {
  const insertions: Insertion[] = [];
  if (mode === "use .not.") {
    for (let k = 0; k < line.text.length; k++) {
      if (line.text[k] !== "!" || line.mask[k] !== CODE) continue;
      if (line.text[k + 1] === "=") continue;
      insertions.push({ start: k, end: k + 1, text: ".not." });
    }
  } else if (mode === "use !") {
    const re = /\.not\./gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line.text))) {
      if (!isCode(line, m.index, m.index + 5)) continue;
      insertions.push({ start: m.index, end: m.index + 5, text: "!" });
    }
  }
  return applyInsertions(line, insertions);
}

function replaceComments(
  line: MaskedLine,
  config: FormatterConfig,
  continuation: boolean,
): MaskedLine {
  const asterisk = config.replace?.asterisk;
  const amp = config.replace?.amp;
  const wholeLine = !continuation && WHOLE_LINE_COMMENT.exec(line.text);
  if (wholeLine) {
    if (!asterisk || asterisk === "ignore") return line;
    const start = wholeLine[0].length - wholeLine[1].length;
    const marker = wholeLine[1];
    const wanted = asterisk.substring(4);
    if (marker.toLowerCase() === wanted.toLowerCase()) return line;
    return applyInsertions(line, [
      { start, end: start + marker.length, text: wanted },
    ]);
  }
  if (!amp || amp === "ignore") return line;
  const commentAt = line.mask.indexOf(COMMENT);
  if (commentAt < 0) return line;
  const marker = line.text.substring(commentAt, commentAt + 2);
  const wanted = amp.substring(4);
  if ((marker === "&&" || marker === "//") && marker !== wanted)
    return applyInsertions(line, [
      { start: commentAt, end: commentAt + 2, text: wanted },
    ]);
  return line;
}

function spaceAssignments(line: MaskedLine): MaskedLine {
  const insertions: Insertion[] = [];
  for (let k = 0; k < line.text.length - 1; k++) {
    if (line.mask[k] !== CODE || line.mask[k + 1] !== CODE) continue;
    const op = line.text.substring(k, k + 2);
    if (ASSIGNMENT_OPERATORS.indexOf(op) < 0) continue;
    const before = line.text[k - 1];
    const after = line.text[k + 2];
    if (k > 0 && before !== " " && before !== "\t")
      insertions.push({ start: k, end: k, text: " " });
    if (after !== undefined && after !== " " && after !== "\t")
      insertions.push({ start: k + 2, end: k + 2, text: " " });
    k++;
  }
  return applyInsertions(line, insertions);
}

function spaceCommas(line: MaskedLine): MaskedLine {
  const insertions: Insertion[] = [];
  for (let k = 0; k < line.text.length; k++) {
    if (line.text[k] !== "," || line.mask[k] !== CODE) continue;
    const after = line.text[k + 1];
    if (after === undefined || after === " " || after === "\t") continue;
    if (after === "," || line.text.substring(k + 1).trim() === ";") continue;
    insertions.push({ start: k + 1, end: k + 1, text: " " });
  }
  return applyInsertions(line, insertions);
}

function spaceParentheses(
  line: MaskedLine,
  statement: StatementState,
): MaskedLine {
  const insertions: Insertion[] = [];
  const text = line.text;
  for (let k = 0; k < text.length; k++) {
    if (line.mask[k] !== CODE) continue;
    const c = text[k];
    if (c === "(") {
      let wordStart = k;
      while (wordStart > 0 && IDENTIFIER_CHAR.test(text[wordStart - 1]))
        wordStart--;
      const word = text.substring(wordStart, k).toLowerCase();
      const isCall =
        word.length > 0 && /[A-Za-z_]/.test(word[0]) && !NOT_A_CALL.has(word);
      statement.parens.push(isCall);
      const after = text[k + 1];
      if (
        isCall &&
        after !== undefined &&
        after !== " " &&
        after !== "\t" &&
        after !== ")"
      )
        insertions.push({ start: k + 1, end: k + 1, text: " " });
    } else if (c === ")") {
      const isCall = statement.parens.pop();
      const before = text[k - 1];
      if (
        isCall &&
        k > 0 &&
        before !== " " &&
        before !== "\t" &&
        before !== "("
      )
        insertions.push({ start: k, end: k, text: " " });
    }
  }
  return applyInsertions(line, insertions);
}

/**
 * Indent level of every line, from the routines and the groups
 * (IF, FOR, DO CASE...) found by the parser.
 */
export function indentLevels(
  lines: string[],
  pThis: provider.Provider,
  config: FormatterConfig,
): { tabs: number[]; branchLines: Set<number> } {
  const tabs: number[] = new Array(lines.length).fill(0);
  const branchLines = new Set<number>();
  for (const info of pThis.funcList) {
    if (info.endLine === undefined || info.startLine === info.endLine)
      continue;
    if (insideClassBody(pThis, info)) continue;
    const isRoutine =
      [
        "class",
        "method",
        "function",
        "procedure",
        "function*",
        "procedure*",
      ].indexOf(info.kind) >= 0;
    if (!config.indent?.funcBody || !isRoutine) continue;
    const isDefinition =
      (info.kind.startsWith("func") ||
        info.kind.startsWith("proc") ||
        info.kind === "method") &&
      info.foundLike === "definition";
    const returnLine = isDefinition
      ? finalReturnLine(lines, pThis, info)
      : undefined;
    const bodyEnd = isDefinition
      ? (returnLine ?? info.endLine + 1)
      : info.endLine;
    for (let l = info.startLine + 1; l < bodyEnd; ++l) tabs[l] += 1;
  }
  for (const group of pThis.groups) {
    let doTab: boolean | undefined = false;
    let checkInside = false;
    switch (group.type) {
      case "if":
      case "try":
      case "sequence":
        doTab = config.indent?.logical;
        checkInside = true;
        break;
      case "for":
      case "while":
        doTab = config.indent?.cycle;
        break;
      case "case":
        doTab = config.indent?.switch && !config.indent?.case;
        break;
    }
    const startLine = group.positions[0].line + 1;
    const endLine = group.positions[group.positions.length - 1].line;
    for (let p = 1; p < group.positions.length - 1; ++p)
      branchLines.add(group.positions[p].line);
    if (doTab) {
      for (let l = startLine; l < endLine; ++l) tabs[l] += 1;
      if (checkInside) {
        for (let p = 1; p < group.positions.length - 1; ++p)
          tabs[group.positions[p].line] -= 1;
      }
    }
    if (config.indent?.switch && config.indent?.case && group.type === "case") {
      for (let l = startLine; l < endLine; ++l) tabs[l] += 2;
      for (let p = 1; p < group.positions.length; ++p) {
        const t = group.positions[p].text;
        const word =
          typeof t === "string" ? t : Array.isArray(t) ? t[0] : undefined;
        const lower = typeof word === "string" ? word.toLowerCase() : "";
        if (lower.startsWith("case") || lower.startsWith("otherwise"))
          tabs[group.positions[p].line] -= 1;
      }
    }
  }
  return { tabs, branchLines };
}

function indentWidth(line: string, tabSize: number): number {
  let width = 0;
  for (const c of line) {
    if (c === " ") width++;
    else if (c === "\t") width += tabSize - (width % tabSize);
    else break;
  }
  return width;
}

function indentText(width: number, options: FormatOptions): string {
  if (options.insertSpaces) return " ".repeat(width);
  return (
    "\t".repeat(Math.floor(width / options.tabSize)) +
    " ".repeat(width % options.tabSize)
  );
}

/**
 * True when a statement opens a block of commands that ends with
 * `END<word>`, like `MENU` ... `ENDMENU` of FiveWin: the include defines a
 * command `END<word>`. Blocks of the language itself come from the parser.
 */
function opensCommandBlock(
  first: string,
  commandWords: CommandWords | undefined,
): boolean {
  if (!commandWords || first === "" || first === "text") return false;
  if (STATEMENT_WORDS.has(first)) return false;
  return commandWords.has("end" + first);
}

/** True for a method declared inside the CLASS ... ENDCLASS body. */
function insideClassBody(pThis: provider.Provider, info: provider.Info) {
  if (info.kind !== "method") return false;
  return pThis.funcList.some(
    (c) =>
      c.kind === "class" &&
      c.endLine !== undefined &&
      c.startLine < info.startLine &&
      info.startLine <= c.endLine,
  );
}

/**
 * First line of the RETURN statement that ends a routine (it can span
 * lines), or undefined when the routine does not end with RETURN.
 */
function finalReturnLine(
  lines: string[],
  pThis: provider.Provider,
  info: provider.Info,
): number | undefined {
  if (info.endLine === undefined) return undefined;
  let l = info.endLine;
  while (l > info.startLine + 1 && pThis.lineStates[l - 1]?.state === 2) l--;
  return /^\s*return\b/i.test(lines[l] ?? "") ? l : undefined;
}

/** Lines that get an empty line above: the final RETURN of each routine. */
function linesNeedingBlankAbove(
  lines: string[],
  pThis: provider.Provider,
): Set<number> {
  const result = new Set<number>();
  for (const info of pThis.funcList) {
    if (info.foundLike !== "definition" || info.endLine === undefined)
      continue;
    if (
      !info.kind.startsWith("func") &&
      !info.kind.startsWith("proc") &&
      info.kind !== "method"
    )
      continue;
    if (insideClassBody(pThis, info)) continue;
    const l = finalReturnLine(lines, pThis, info);
    if (l === undefined || l - 1 <= info.startLine) continue;
    if ((lines[l - 1] ?? "").trim().length === 0) continue;
    if (pThis.lineStates[l - 1]?.state !== 0) continue;
    result.add(l);
  }
  return result;
}

/**
 * Formats a document. Returns one edit for every line that changes; with
 * `range`, only the lines inside it.
 *
 * Strings and comments are never changed (only the comment marker, when
 * `replace.asterisk` / `replace.amp` ask for it).
 */
export function formatDocument(
  text: string,
  pThis: provider.Provider,
  config: FormatterConfig,
  options: FormatOptions,
  commandWords?: CommandWords,
  range?: server.Range,
): server.TextEdit[] {
  const { lines, eol } = splitLines(text);
  const { tabs, branchLines } = indentLevels(lines, pThis, config);
  const isComment = (l: number) => WHOLE_LINE_COMMENT.test(lines[l] ?? "");
  const blankAbove = config.blankLine?.beforeReturn
    ? linesNeedingBlankAbove(lines, pThis)
    : new Set<number>();
  const commandsCase = config.case?.commands ?? "ignore";
  const directivesCase = config.case?.directives ?? "ignore";
  let firstLine = 0;
  let lastLine = lines.length - 1;
  if (range) {
    firstLine = range.start.line;
    lastLine = range.end.line;
    if (range.end.character === 0 && lastLine > firstLine) lastLine--;
  }
  /**
   * A comment just above a branch (CASE, ELSE...) documents that branch, so it
   * gets the indentation of the branch and not of the code above it.
   */
  const commentLevel = (l: number): number => {
    let next = l + 1;
    while (
      next < lines.length &&
      (isComment(next) || lines[next].trim().length === 0)
    )
      next++;
    return branchLines.has(next) ? tabs[next] : tabs[l];
  };
  const edits: server.TextEdit[] = [];
  let statement: StatementState = {
    first: "",
    keywords: new Set(),
    clauseWords: new Set(),
    parens: [],
  };
  let statementOldIndent = 0;
  let insideText = false;
  /** open blocks of commands, like MENU ... ENDMENU */
  const commandBlocks: string[] = [];
  let openedBlock: string | undefined;
  let statementNewIndent = 0;
  for (let i = 0; i < lines.length && i <= lastLine; ++i) {
    const state = pThis.lineStates[i] ?? new provider.lineState();
    const precState =
      i === 0 ? state : (pThis.lineStates[i - 1] ?? new provider.lineState());
    if (state.type !== 0 || (i > 0 && precState.state === 1)) continue;
    const original = lines[i];
    const continuation = i > 0 && precState.state === 2;
    let line: MaskedLine = {
      text: original,
      mask: maskLine(original, continuation),
    };
    if (insideText) {
      // TEXT ... ENDTEXT holds literal text: it is never changed
      if (/^\s*endtext\b/i.test(original)) insideText = false;
      else continue;
    }
    const isDirective = !continuation && /^\s*#/.test(original);
    if (isDirective) {
      line.mask = COMMENT.repeat(original.length);
      if (directivesCase !== "ignore") line = caseDirective(line, directivesCase);
    } else {
      if (!continuation) {
        statement = newStatement(line, commandWords);
        if (statement.first === "text") insideText = true;
        const top = commandBlocks[commandBlocks.length - 1];
        if (top !== undefined && statement.first === "end" + top)
          commandBlocks.pop();
        else if (opensCommandBlock(statement.first, commandWords))
          openedBlock = statement.first;
      }
      const notMode = config.replace?.not;
      if (notMode && notMode !== "ignore") line = replaceNot(line, notMode);
      line = replaceComments(line, config, continuation);
      if (commandsCase !== "ignore")
        line = caseCommands(line, statement, commandsCase, !continuation);
      if (config.spaces?.assignment) line = spaceAssignments(line);
      if (config.spaces?.comma) line = spaceCommas(line);
      if (config.spaces?.parentheses) line = spaceParentheses(line, statement);
    }
    let newText = line.text;
    const unspaced = newText.trimStart();
    if (unspaced.length > 0 && !isDirective) {
      const oldIndent = indentWidth(original, options.tabSize);
      let width: number;
      if (!continuation) {
        let level = tabs[i];
        if (isComment(i)) level = commentLevel(i);
        if (config.indent?.logical) level += commandBlocks.length;
        width = level * options.tabSize;
        statementOldIndent = oldIndent;
        statementNewIndent = width;
      } else if (
        oldIndent === statementOldIndent &&
        /^[)\]}]/.test(unspaced)
      ) {
        // a closing bracket lined up with the start of the statement
        width = statementNewIndent;
      } else if (oldIndent > statementOldIndent) {
        // keep the alignment of the line with the start of the statement
        width = statementNewIndent + oldIndent - statementOldIndent;
      } else {
        width = statementNewIndent + options.tabSize;
      }
      newText = indentText(width, options) + unspaced;
    }
    if (openedBlock !== undefined) {
      commandBlocks.push(openedBlock);
      openedBlock = undefined;
    }
    if (blankAbove.has(i)) newText = eol + newText;
    if (i < firstLine || newText === original) continue;
    edits.push(
      server.TextEdit.replace(
        server.Range.create(i, 0, i, original.length),
        newText,
      ),
    );
  }
  return edits;
}
