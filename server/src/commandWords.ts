import * as fs from "fs";
import * as path from "path";
import type { CommandWords } from "./formatter";

const RULE_START = /^\s*#\s*x?command\b/i;
const INCLUDE_LINE = /^\s*#\s*include\s+["<]([^">]+)[">]/i;
const WORD = /[A-Za-z_][A-Za-z0-9_]*/g;

function addWords(target: CommandWords, key: string, words: Set<string>) {
  let set = target.get(key);
  if (!set) target.set(key, (set = new Set()));
  for (const w of words) set.add(w);
}

/**
 * The fixed words of the left side of a `#command` rule (the part before
 * `=>`): words outside the `<markers>`, plus the words listed by restricted
 * markers like `<bar: OF, BUTTONBAR>`.
 */
export function ruleWords(
  pattern: string,
): { first: string; second?: string; words: Set<string> } | undefined {
  const words = new Set<string>();
  const outside = pattern.replace(/<([^<>]*)>/g, (_all, inner: string) => {
    const colon = inner.indexOf(":");
    if (colon >= 0) {
      const listed = inner.substring(colon + 1).match(WORD) ?? [];
      for (const w of listed) words.add(w.toLowerCase());
    }
    return " \u0000 ";
  });
  for (const w of outside.match(WORD) ?? []) words.add(w.toLowerCase());
  const head = /^\s*([A-Za-z_][A-Za-z0-9_]*|[^\s\[\u0000])(?:\s+([A-Za-z_][A-Za-z0-9_]*))?/.exec(
    outside,
  );
  if (!head) return undefined;
  return {
    first: head[1].toLowerCase(),
    second: head[2]?.toLowerCase(),
    words,
  };
}

/**
 * Reads the `#command` / `#xcommand` rules of a source and adds their fixed
 * words to `target`. Rules written in more than one line (ending with `;`) are
 * joined first. `#translate` rules are ignored: they can match anywhere in a
 * line, so their words are not safe to change.
 */
export function parseCommandRules(text: string, target: CommandWords): void {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    if (!RULE_START.test(lines[i])) continue;
    let rule = lines[i];
    while (rule.trimEnd().endsWith(";") && i + 1 < lines.length) {
      rule = rule.trimEnd().slice(0, -1) + " " + lines[++i];
    }
    const arrow = rule.indexOf("=>");
    const left = rule
      .substring(0, arrow < 0 ? rule.length : arrow)
      .replace(RULE_START, "");
    const parsed = ruleWords(left);
    if (!parsed) continue;
    addWords(target, parsed.first, parsed.words);
    if (parsed.second)
      addWords(target, parsed.first + " " + parsed.second, parsed.words);
  }
}

/** Names of the files included by a source (`#include "name"`). */
export function includedNames(text: string): string[] {
  const names: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = INCLUDE_LINE.exec(line);
    if (m) names.push(m[1].trim());
  }
  return names;
}

interface CachedInclude {
  mtimeMs: number;
  words: CommandWords;
  includes: string[];
}

/**
 * Collects the command words of the includes of a document, following nested
 * includes. Files are read once and kept while their date does not change.
 */
export class CommandWordsCache {
  private files = new Map<string, CachedInclude>();

  /**
   * @param names include names used by the document (plus `std.ch`, which the
   *        compiler always reads)
   * @param documentDir folder of the document
   * @param searchDirs other folders where includes are searched
   */
  collect(
    names: string[],
    documentDir: string,
    searchDirs: string[],
  ): CommandWords {
    const result: CommandWords = new Map();
    const visited = new Set<string>();
    const pending = names.map((name) => ({ name, dir: documentDir }));
    while (pending.length > 0) {
      const { name, dir } = pending.shift()!;
      const file = this.resolve(name, dir, searchDirs);
      if (!file || visited.has(file)) continue;
      visited.add(file);
      const cached = this.read(file);
      if (!cached) continue;
      for (const [key, words] of cached.words) addWords(result, key, words);
      for (const inc of cached.includes)
        pending.push({ name: inc, dir: path.dirname(file) });
    }
    return result;
  }

  private resolve(
    name: string,
    fromDir: string,
    searchDirs: string[],
  ): string | undefined {
    const candidates = path.isAbsolute(name)
      ? [name]
      : [fromDir, ...searchDirs].map((d) => path.join(d, name));
    for (const c of candidates) {
      try {
        if (fs.statSync(c).isFile()) return path.normalize(c);
      } catch {
        /* not here */
      }
    }
    return undefined;
  }

  private read(file: string): CachedInclude | undefined {
    let mtimeMs: number;
    try {
      mtimeMs = fs.statSync(file).mtimeMs;
    } catch {
      return undefined;
    }
    const cached = this.files.get(file);
    if (cached && cached.mtimeMs === mtimeMs) return cached;
    let text: string;
    try {
      text = fs.readFileSync(file, "latin1");
    } catch {
      return undefined;
    }
    const words: CommandWords = new Map();
    parseCommandRules(text, words);
    const entry = { mtimeMs, words, includes: includedNames(text) };
    this.files.set(file, entry);
    return entry;
  }
}
