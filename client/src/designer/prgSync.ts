/**
 * The way back, from the `.prg` to the `.rc`: the clauses written by hand in
 * the region of the designer (`// designer:begin` ... `// designer:end`)
 * go to the controls of the screen.
 *
 * The region of the `.prg`, the region the `.rc` would write and the region
 * of the last synchronization (the base) are read the same way: each
 * statement is matched to its control by the page and the ID (`OF oDlg`,
 * `OF oFld:Aba( 2 )` + `ID 101`), to a non-visual component by its variable,
 * or to the dialog. Comparing the three says, clause by clause, what changed
 * only in the `.prg` (it goes to the `.rc`), only in the `.rc` (the `.prg`
 * gets it when the `.rc` is saved) or in both (a conflict, the user chooses).
 */
import {
  componentOf,
  ComponentProperty,
  DesignerComponent,
  DesignerLibrary,
  partsOf,
} from "./library";
import {
  beginMark,
  dialogComponentOf,
  END_MARK,
  regionLines,
  screenGroups,
} from "./prgCode";
import { parseRc, quote, RcControl, RcDialog, setOption, writeDialog } from "./rcModel";

/** What a statement of the region is about. */
interface Target {
  /** the control (the first part of a component of many), or the non-visual component */
  control?: RcControl;
  /** the dialog that has the control, in the list of dialogs of the `.rc` */
  dialogIndex: number;
  /** the dialog itself (DEFINE DIALOG / DEFINE EXDIALOG) */
  isDialog?: boolean;
  component: DesignerComponent | undefined;
}

/** Clause values of a region: key of the statement → clause → code. */
type RegionValues = Map<string, Map<string, string>>;

/** A clause that differs between the `.prg` and the `.rc`. */
export interface ClauseChange {
  /** where: `ID 101`, `oDsCadastro`, the dialog */
  where: string;
  key: string;
  clause: string;
  /** code in the `.rc` (what it writes) and in the `.prg`; "" = absent */
  rcCode: string;
  prgCode: string;
}

/** The lines of the region of a dialog in a `.prg`, or undefined. */
export function regionOf(prgText: string, dialogName: string): string[] | undefined {
  const lines = prgText.split(/\r?\n/);
  const begin = lines.findIndex((l) => l.trim() === beginMark(dialogName));
  if (begin < 0) return undefined;
  const end = lines.findIndex((l, i) => i > begin && l.trim() === END_MARK);
  if (end < 0) return undefined;
  return lines.slice(begin + 1, end);
}

/**
 * The statements of some lines: continuation lines (`;`) joined, comments
 * and blank lines left out.
 */
export function statementsOf(lines: string[]): string[] {
  return statementsWithLines(lines).map((s) => s.text);
}

/**
 * Like statementsOf, with the line (0-based) where each statement starts;
 * `/* ... *\/` comments are left out too.
 */
export function statementsWithLines(lines: string[]): { text: string; line: number }[] {
  const out: { text: string; line: number }[] = [];
  let current = "";
  let first = 0;
  let inBlock = false;
  lines.forEach((raw, index) => {
    let text = raw;
    if (inBlock) {
      const end = text.indexOf("*/");
      if (end < 0) return;
      text = " ".repeat(end + 2) + text.substring(end + 2);
      inBlock = false;
    }
    const open = blockCommentStart(text);
    if (open >= 0) {
      const end = text.indexOf("*/", open + 2);
      if (end < 0) {
        inBlock = true;
        text = text.substring(0, open);
      } else text = text.substring(0, open) + " ".repeat(end + 2 - open) + text.substring(end + 2);
    }
    const line = stripComment(text).trim();
    if (!line && !current) return;
    if (!current) first = index;
    if (line.endsWith(";")) {
      current += line.slice(0, -1) + " ";
      return;
    }
    current += line;
    if (current.trim()) out.push({ text: current.trim(), line: first });
    current = "";
  });
  if (current.trim()) out.push({ text: current.trim(), line: first });
  return out;
}

/** Start of a `/*` comment outside strings, or -1. */
function blockCommentStart(line: string): number {
  let quote = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === "'" || c === '"') quote = c;
    else if (c === "/" && line[i + 1] === "/") return -1;
    else if (c === "/" && line[i + 1] === "*") return i;
  }
  return -1;
}

function stripComment(line: string): string {
  let quote = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === "'" || c === '"') quote = c;
    else if ((c === "/" && line[i + 1] === "/") || (c === "&" && line[i + 1] === "&"))
      return line.substring(0, i);
  }
  return line;
}

/** The statement with strings and the content of (), {}, [] turned into spaces. */
function masked(statement: string): string {
  let out = "";
  let quote = "";
  let depth = 0;
  for (const c of statement) {
    if (quote) {
      out += " ";
      if (c === quote) quote = "";
    } else if (c === "'" || c === '"') {
      quote = c;
      out += " ";
    } else if ("({[".includes(c)) {
      depth++;
      out += depth === 1 ? c : " ";
    } else if (")}]".includes(c)) {
      depth = Math.max(0, depth - 1);
      out += depth === 0 ? c : " ";
    } else out += depth > 0 ? " " : c;
  }
  return out;
}

const normalize = (code: string) => code.replace(/\s+/g, " ").trim();
const words = (name: string) => new RegExp(`\\b${name.trim().replace(/\s+/g, "\\s+")}\\b`, "gi");

/**
 * The values of the clauses of a component in a statement, read where the
 * clause names are (outside strings and parentheses): `MAX_LENGTH 40` → 40,
 * a flag → "true", a choice → the word.
 */
export function clauseValues(statement: string, properties: ComponentProperty[], stops: string[] = []): Map<string, string> {
  const m = masked(statement);
  const found: { name: string; start: number; end: number; p?: ComponentProperty; word?: string }[] = [];
  for (const p of properties) {
    if (p.kind === "raw") continue;
    const names = p.kind === "choice" ? p.values ?? [] : [p.name];
    for (const name of names) {
      const re = words(name);
      let hit: RegExpExecArray | null;
      while ((hit = re.exec(m))) found.push({ name, start: hit.index, end: hit.index + hit[0].length, p, word: name });
    }
  }
  for (const stop of stops) {
    const re = words(stop);
    let hit: RegExpExecArray | null;
    while ((hit = re.exec(m))) found.push({ name: stop, start: hit.index, end: hit.index + hit[0].length });
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  // a name inside another one (ON CHANGE / CHANGE) counts once
  const kept = found.filter((f, i) => !found.some((g, j) => j !== i && g.start <= f.start && g.end >= f.end && (g.end - g.start) > (f.end - f.start)));
  const values = new Map<string, string>();
  kept.forEach((f, i) => {
    if (!f.p) return;
    const next = kept[i + 1];
    const value = statement.substring(f.end, next ? next.start : statement.length).trim();
    if (f.p.kind === "flag") values.set(f.p.name, "true");
    else if (f.p.kind === "choice") values.set(f.p.name, f.word!);
    else values.set(f.p.name, value);
  });
  return values;
}

/** The value kept in the `.rc` for the code of a clause (the opposite of codeOf). */
export function storedValueOf(p: ComponentProperty, code: string): string {
  const c = code.trim();
  if (c === "") return "";
  if (p.kind === "flag") return "true";
  const literal = (s: string) => /^(['"])((?:(?!\1).)*)\1$/.exec(s.trim());
  if (p.kind === "text") {
    const l = literal(c);
    return l ? l[2] : "=" + c;
  }
  if (p.kind === "textList" || p.kind === "textArray") {
    let inner = c;
    if (p.kind === "textArray") {
      if (!(c.startsWith("{") && c.endsWith("}"))) return "=" + c;
      inner = c.substring(1, c.length - 1);
    }
    const items = splitTop(inner);
    const texts = items.map((i) => literal(i));
    if (texts.every((t) => t) && !texts.some((t) => t![2].includes(","))) return texts.map((t) => t![2]).join(", ");
    return "=" + c;
  }
  return c;
}

/** Items of a list separated by commas outside strings and parentheses. */
function splitTop(text: string): string[] {
  const m = masked(text);
  const items: string[] = [];
  let start = 0;
  for (let i = 0; i <= m.length; i++)
    if (i === m.length || m[i] === ",") {
      if (text.substring(start, i).trim()) items.push(text.substring(start, i).trim());
      start = i + 1;
    }
  return items;
}

/** Where each statement of the region goes: page expression + ID, variable, dialog. */
function targetsOf(dialogIndex: number, allDialogs: RcDialog[], libraries: DesignerLibrary[], dialogVar: string): Map<string, Target> {
  const dialog = allDialogs[dialogIndex];
  const targets = new Map<string, Target>();
  const groups = screenGroups(dialog, allDialogs, libraries);
  const add = (controls: RcControl[], of: string) => {
    const index = allDialogs.findIndex((d) => d.controls === controls);
    for (const c of controls) {
      const component = componentOf(c, libraries);
      if (c.kind === "NONVISUAL") {
        targets.set(`nv|${c.id.toLowerCase()}`, { control: c, dialogIndex: index, component });
        continue;
      }
      const leader = component?.parts ? partsOf(c, controls)[0] : c;
      if (leader !== c) continue;
      targets.set(`${of.replace(/\s/g, "").toLowerCase()}|${c.id.toLowerCase()}`, { control: c, dialogIndex: index, component });
    }
  };
  add(dialog.controls, dialogVar);
  for (const page of groups.pages) add(page.source ?? page.controls, page.dialogVar);
  targets.set("dialog", { dialogIndex, isDialog: true, component: dialogComponentOf(dialog, libraries) });
  return targets;
}

/** Key of a statement: `dialog`, `nv|var` or `of|id`. */
function keyOf(statement: string, dialogVar: string): string | undefined {
  const m = masked(statement);
  if (/^DEFINE\s+\w+\s+\w+\s+(RESOURCE|NAME|RESNAME)\b/i.test(m) && new RegExp(`^DEFINE\\s+\\w+\\s+${dialogVar}\\b`, "i").test(m))
    return "dialog";
  const define = /^DEFINE\s+\w+\s+(\w+)/i.exec(m);
  if (define) return `nv|${define[1].toLowerCase()}`;
  if (!/^REDEFINE\b/i.test(m)) return undefined;
  const id = /\bID\s+([A-Za-z0-9_]+)/i.exec(m);
  // the window: a variable, a method or an array item (oFld:Aba( 2 ), oFld:aDialogs[ 2 ])
  const of = /\bOF\s+([\w:]+(?:\([^)]*\))?(?:\[[^\]]*\])?)/i.exec(m);
  if (!id) return undefined;
  const ofText = of ? statement.substring(of.index + of[0].length - of[1].length, of.index + of[0].length) : dialogVar;
  return `${ofText.replace(/\s/g, "").toLowerCase()}|${id[1].toLowerCase()}`;
}

/** The clause values of the statements of a region, by key. */
function valuesOf(lines: string[], targets: Map<string, Target>, dialogVar: string): { values: RegionValues; unknown: string[] } {
  const values: RegionValues = new Map();
  const unknown: string[] = [];
  for (const statement of statementsOf(lines)) {
    const key = keyOf(statement, dialogVar);
    if (!key) continue;
    const target = targets.get(key);
    if (!target) {
      // a REDEFINE of an ID the screen does not have: its position and size are unknown
      if (/^REDEFINE\b/i.test(statement)) unknown.push(statement);
      continue;
    }
    const properties = (target.component?.properties ?? []).filter(
      (p) => !(target.control && target.control.kind !== "NONVISUAL" && /^(ID|OF)$/i.test(p.name)),
    );
    const stops = target.isDialog ? ["RESOURCE", "NAME", "RESNAME", "TITLE"] : ["ID", "OF", "VAR"];
    const read = clauseValues(statement, properties, stops.filter((s) => !properties.some((p) => p.name.toUpperCase() === s)));
    // TITLE of the dialog: read even when the component does not list it
    if (target.isDialog && !read.has("TITLE")) {
      const title = clauseValues(statement, [{ name: "TITLE" }], ["RESOURCE", "NAME", "RESNAME", ...properties.map((p) => p.name)]);
      if (title.has("TITLE")) read.set("TITLE", title.get("TITLE")!);
    }
    values.set(key, read);
  }
  return { values, unknown };
}

/** Name of the dialog variable in a region: `DEFINE DIALOG oDlg RESOURCE ...`. */
export function dialogVarOf(lines: string[]): string {
  for (const statement of statementsOf(lines)) {
    const m = /^DEFINE\s+\w+\s+(\w+)\s+(?:RESOURCE|NAME|RESNAME)\b/i.exec(statement);
    if (m) return m[1];
  }
  return "oDlg";
}

/**
 * Compares the region of the `.prg` with what the `.rc` writes and with the
 * base (the region of the last synchronization; undefined when there is
 * none, then the `.rc` counts as not changed).
 */
export function compareRegion(
  rcText: string,
  dialogIndex: number,
  libraries: DesignerLibrary[],
  prgRegion: string[],
  baseRegion: string[] | undefined,
): { toRc: ClauseChange[]; conflicts: ClauseChange[]; unknown: string[] } {
  const all = parseRc(rcText);
  const dialogVar = dialogVarOf(prgRegion);
  const targets = targetsOf(dialogIndex, all, libraries, dialogVar);
  const prg = valuesOf(prgRegion, targets, dialogVar);
  const rc = valuesOf(regionLines(all[dialogIndex], libraries, dialogVar, all), targets, dialogVar).values;
  const base = baseRegion ? valuesOf(baseRegion, targets, dialogVar).values : rc;
  const toRc: ClauseChange[] = [];
  const conflicts: ClauseChange[] = [];
  for (const [key, prgValues] of prg.values) {
    const target = targets.get(key)!;
    const names = new Set<string>([...(target.component?.properties ?? []).map((p) => p.name), ...prgValues.keys()]);
    if (target.isDialog) names.add("TITLE");
    for (const clause of names) {
      const p = (target.component?.properties ?? []).find((x) => x.name === clause);
      if (p?.kind === "raw") continue;
      const empty = (v: string | undefined) => {
        const n = normalize(v ?? "");
        return p?.emptyValue !== undefined && n === normalize(p.emptyValue) ? "" : n;
      };
      const pv = empty(prgValues.get(clause));
      const rv = empty(rc.get(key)?.get(clause));
      const bv = base.has(key) ? empty(base.get(key)!.get(clause)) : rv;
      if (pv === rv) continue;
      const change: ClauseChange = {
        where: target.isDialog ? "DIALOG" : target.control!.kind === "NONVISUAL" ? target.control!.id : `ID ${target.control!.id}`,
        key,
        clause,
        rcCode: rv,
        prgCode: pv,
      };
      if (rv === bv) toRc.push(change);
      else if (pv !== bv) conflicts.push(change);
    }
  }
  return { toRc, conflicts, unknown: prg.unknown };
}

/** The `.rc` with the clauses of `changes` taken from the `.prg`. */
export function applyToRc(
  rcText: string,
  dialogIndex: number,
  libraries: DesignerLibrary[],
  dialogVar: string,
  changes: ClauseChange[],
  eol = "\r\n",
): string {
  const all = parseRc(rcText);
  const targets = targetsOf(dialogIndex, all, libraries, dialogVar);
  const touched = new Set<number>();
  for (const change of changes) {
    const target = targets.get(change.key);
    if (!target) continue;
    const owner = all[target.dialogIndex];
    const props: Record<string, string> = target.isDialog ? (owner.props = owner.props ?? {}) : (target.control!.props = target.control!.props ?? {});
    const p = (target.component?.properties ?? []).find((x) => x.name === change.clause) ?? {
      name: change.clause,
      kind: change.clause === "TITLE" && target.isDialog ? ("text" as const) : undefined,
    };
    const stored = storedValueOf(p, change.prgCode);
    if (target.isDialog && change.clause === "TITLE" && !target.component) {
      // a dialog of FiveWin: a text title is the CAPTION of the .rc; an
      // expression is kept as a clause of the DIALOG
      if (stored && !stored.startsWith("=")) {
        setOption(owner, "CAPTION", quote(stored));
        delete props.TITLE;
      } else if (stored) {
        owner.component = "DIALOG";
        props.TITLE = stored;
      } else delete props.TITLE;
      if (Object.keys(props).length === 0) delete owner.props;
      touched.add(target.dialogIndex);
      continue;
    }
    if (stored === "") delete props[change.clause];
    else props[change.clause] = stored;
    touched.add(target.dialogIndex);
  }
  // write the touched dialogs, from the last one so the offsets stay right
  let text = rcText;
  for (const index of [...touched].sort((a, b) => all[b].start - all[a].start)) {
    const d = all[index];
    text = text.substring(0, d.start) + writeDialog(d, eol) + text.substring(d.end);
  }
  return text;
}

/** The text shown for a value in a question: the code, or "(nothing)". */
export const shownCode = (code: string, nothing: string): string => (code ? code : nothing);
