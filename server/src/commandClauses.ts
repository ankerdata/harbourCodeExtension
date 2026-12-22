// Clauses of the commands of the includes (`#xcommand` / `#command`), for
// the completion: inside `REDEFINE EXGET ...` the optional clauses of that
// command (`MAX_LENGTH`, `VALID`, `READONLY`...) are offered.
//
// Works with the rules of any library: the clauses come from the optional
// `[ ... ]` groups of the rules, read as written.

/** An optional clause of a command. */
export interface CommandClause {
  /** the words of the clause: `MAX_LENGTH`, `ON CHANGE`, `READONLY` */
  label: string;
  /** what is inserted, as a snippet: `MAX_LENGTH ${1:nMaxLength}` */
  snippet: string;
}

/** The clauses of the rules of one command. */
export interface CommandRule {
  /** the command as written by the user: `REDEFINE EXGET`, `@ ... EXGET` */
  name: string;
  /** finds the start of a statement of this command */
  head: RegExp;
  clauses: CommandClause[];
}

/** Top-level `[ ... ]` groups of a pattern: their content and what follows them. */
function optionalGroups(pattern: string): { text: string; after: string }[] {
  const groups: { text: string; after: string }[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "[") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (c === "]") {
      depth--;
      if (depth === 0 && start >= 0)
        groups.push({ text: pattern.substring(start, i), after: pattern.substring(i + 1) });
    }
  }
  return groups;
}

/** The pattern without its `[ ... ]` parts (nested). */
function requiredPart(pattern: string): string {
  let out = "";
  let depth = 0;
  for (const c of pattern) {
    if (c === "[") depth++;
    else if (c === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0) out += c;
  }
  return out;
}

const escapeRegExp = (s: string) => s.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");

/** Name of the value of a marker: `<nMaxLength>` → `nMaxLength`, `<c,...>` → `c`. */
const markerName = (marker: string) => marker.replace(/[<>]/g, "").replace(/,\s*\.\.\./, "").trim();

/**
 * The clause of one optional group, or undefined when the group is not a
 * clause (`[<oGet>]`, `[<*rest*>]`, `[, <nClrBack>]`).
 */
function clauseOf(group: string): CommandClause | undefined {
  const core = requiredPart(group).trim();
  if (core === "" || core.includes("<*")) return undefined;
  // <lFlat: FLAT> or <readonly: READONLY, NO MODIFY>: the word alone
  const flag = /^<\w+\s*:\s*([^>]+)>$/.exec(core);
  if (flag) {
    const word = flag[1].split(",")[0].trim();
    return /^[A-Za-z_]/.test(word) ? { label: word, snippet: word } : undefined;
  }
  // <color: COLOR, COLORS> <nClr>: the first word and the value
  const alt = /^<\w+\s*:\s*([^>]+)>\s*(<[^>]+>)/.exec(core);
  if (alt) {
    const word = alt[1].split(",")[0].trim();
    return { label: word, snippet: `${word} \${1:${markerName(alt[2])}}` };
  }
  // MAX_LENGTH <nMaxLength>, ON CHANGE <uChange>, SIZE <nW>, <nH>
  const words = /^((?:[A-Za-z_]\w*\s+)*[A-Za-z_]\w*)\s*(.*)$/.exec(core);
  if (!words) return undefined;
  const label = words[1].replace(/\s+/g, " ");
  let n = 0;
  const rest = words[2].replace(/<[^>]+>/g, (m) => {
    const restricted = /^<\w+\s*:\s*([^>]+)>$/.exec(m);
    n++;
    return restricted
      ? `\${${n}|${restricted[1].split(",").map((w) => w.trim()).join(",")}|}`
      : `\${${n}:${markerName(m)}}`;
  });
  return { label, snippet: rest ? `${label} ${rest.trim()}` : label };
}

/**
 * Regular expression of the start of a statement of the command: its first
 * two words, with the values between them (`@ <nRow>, <nCol> EXGET` →
 * `^\s*@.*?\bCSGET\b`).
 */
function headOf(required: string): { name: string; head: RegExp } | undefined {
  const tokens = required.match(/<[^>]+>|[A-Za-z_]\w*|[@?]|\S/g) ?? [];
  const words: string[] = [];
  let sawValue = false;
  for (const t of tokens) {
    if (t.startsWith("<") || t === ",") {
      if (words.length > 0) sawValue = true;
      continue;
    }
    if (!/^[A-Za-z_@?]/.test(t)) continue;
    words.push(t);
    if (words.length === 2) break;
  }
  if (words.length === 0) return undefined;
  const word = (w: string) => (/^\w/.test(w) ? `\\b${escapeRegExp(w)}\\b` : escapeRegExp(w));
  const source =
    words.length === 1
      ? `^\\s*${word(words[0])}`
      : `^\\s*${word(words[0])}${sawValue ? ".*?" : "\\s+"}${word(words[1])}`;
  return {
    name: words.length === 1 ? words[0] : words.join(sawValue ? " ... " : " "),
    head: new RegExp(source, "i"),
  };
}

/** Reads the `#xcommand` / `#command` rules of a source. */
export function parseCommandRules(text: string): CommandRule[] {
  const rules: CommandRule[] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*#\s*x?command\b/i.test(lines[i])) continue;
    let rule = lines[i];
    while (rule.trimEnd().endsWith(";") && i + 1 < lines.length)
      rule = rule.trimEnd().slice(0, -1) + " " + lines[++i];
    const arrow = rule.indexOf("=>");
    if (arrow < 0) continue;
    const left = rule.substring(0, arrow).replace(/^\s*#\s*x?command\s+/i, "");
    const head = headOf(requiredPart(left));
    if (!head) continue;
    const clauses: CommandClause[] = [];
    for (const group of optionalGroups(left)) {
      // a word alone before a value the command needs (`[VAR] <uVar>`) is
      // part of that value, not a clause
      if (!group.text.includes("<") && group.after.trimStart().startsWith("<")) continue;
      const clause = clauseOf(group.text);
      if (clause && !clauses.some((c) => c.label.toUpperCase() === clause.label.toUpperCase()))
        clauses.push(clause);
    }
    rules.push({ ...head, clauses });
  }
  return rules;
}

/**
 * The clauses that can still be written in a statement: those of the rules
 * whose start matches it, without the ones the statement already has.
 *
 * @param statement The statement up to the cursor, its continuation lines
 *   (`;`) joined.
 */
export function clausesFor(rules: CommandRule[], statement: string): { rule: string; clause: CommandClause }[] {
  const found: { rule: string; clause: CommandClause }[] = [];
  const seen = new Set<string>();
  for (const rule of rules) {
    const m = rule.head.exec(statement);
    if (!m) continue;
    const after = statement.substring(m[0].length);
    for (const clause of rule.clauses) {
      const key = clause.label.toUpperCase();
      if (seen.has(key)) continue;
      const written = new RegExp(`\\b${escapeRegExp(clause.label).replace(/\s+/g, "\\s+")}\\b`, "i");
      // the word being typed at the end, and strings, do not count as written
      const typed = after.replace(/(["'])(?:(?!\1).)*\1/g, '""').replace(/[A-Za-z_]\w*$/, "");
      if (written.test(typed)) continue;
      seen.add(key);
      found.push({ rule: rule.name, clause });
    }
  }
  return found;
}

/**
 * The statement around a line, up to the cursor: the line and the previous
 * ones that end with `;`. Strings and comments are not removed; a cursor
 * inside a string or after `//` gives undefined.
 */
export function statementBefore(lines: string[], lineNr: number, character: number): string | undefined {
  const current = lines[lineNr].substring(0, character);
  if (/\/\/|&&/.test(current.replace(/(["'])(?:(?!\1).)*\1/g, ""))) return undefined;
  if (((current.replace(/(["'])(?:(?!\1).)*\1/g, "").match(/["']/g) ?? []).length) % 2 === 1) return undefined;
  const parts = [current];
  for (let k = lineNr - 1; k >= 0; k--) {
    const prev = lines[k].replace(/\/\/.*$/, "").trimEnd();
    if (!prev.endsWith(";")) break;
    parts.unshift(prev.slice(0, -1));
  }
  return parts.join(" ");
}
