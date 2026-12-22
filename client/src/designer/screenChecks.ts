import { componentOf, DesignerLibrary, requiredNow } from "./library";
import { isFolder, isVisual, pageNames, RcControl, RcDialog } from "./rcModel";

/**
 * Checks of the screens of a `.rc` that catch, while the screen is drawn,
 * errors that otherwise only show up when the program opens it. Pure code
 * (no `vscode`), used by the designer, by the Problems of the `.rc`, before
 * generating the `.prg` and, for the clauses, by the check of the `.prg`.
 */

/** Kinds of problems; also the code shown in the Problems panel. */
export type ScreenProblemCode = "duplicate-clauses" | "duplicate-id" | "missing-page" | "required-clause" | "required-without";

export interface ScreenProblem {
  code: ScreenProblemCode;
  /** dialog (screen or page) that holds the control */
  dialogIndex: number;
  /** control of that dialog */
  controlIndex: number;
  /** key of the message (`harbour.designer.check.<code>`) and its arguments */
  args: string[];
}

/** Ids that many controls share on purpose (labels). */
const SHARED_IDS = new Set(["-1", "idc_static", "65535"]);

/** Rules of all the libraries, without repeated groups. */
export function uniqueClauseGroups(libraries: DesignerLibrary[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const lib of libraries) {
    // a library written by hand may have the rule wrong: it is left out (validateLibrary says why)
    if (!Array.isArray(lib.uniqueClauses)) continue;
    for (const group of lib.uniqueClauses) {
      if (!Array.isArray(group)) continue;
      const names = group.filter((n) => typeof n === "string").map((n) => n.trim().toUpperCase()).filter((n) => n);
      if (names.length > 0) groups.set(names.join("|"), names);
    }
  }
  return [...groups.values()];
}

/**
 * Value of a clause made comparable: no quotes around it, spaces trimmed,
 * lower case (`'CAD_RAZAO'` and `"cad_razao"` are the same column).
 */
export function comparableValue(value: string | undefined): string {
  let v = (value ?? "").trim();
  if (v.startsWith("=")) v = v.slice(1).trim();
  const quoted = /^(['"])(.*)\1$/.exec(v);
  if (quoted) v = quoted[2];
  return v.trim().toLowerCase();
}

/**
 * Key of a control for a group of clauses: the comparable values joined, or
 * undefined when one of them is missing.
 */
export function clauseKey(values: (name: string) => string | undefined, group: string[]): string | undefined {
  const parts: string[] = [];
  for (const name of group) {
    const v = comparableValue(values(name));
    if (!v) return undefined;
    parts.push(v);
  }
  return parts.join("\u0000");
}

/** Pages of the folders of a dialog, and of the folders inside those pages. */
function screenScope(dialogs: RcDialog[], screen: number): number[] {
  const scope: number[] = [screen];
  for (let k = 0; k < scope.length; k++) {
    const owner = dialogs[scope[k]];
    for (const c of owner.controls) {
      if (!isFolder(c)) continue;
      for (const name of pageNames(c, owner.name)) {
        const page = dialogs.findIndex((d) => d.name.toLowerCase() === name.toLowerCase());
        if (page >= 0 && !scope.includes(page)) scope.push(page);
      }
    }
  }
  return scope;
}

/** Dialogs that are pages of a folder (of any dialog of the file). */
function pageIndexes(dialogs: RcDialog[]): Set<number> {
  const pages = new Set<number>();
  dialogs.forEach((owner, i) => {
    for (const page of screenScope(dialogs, i)) if (page !== i) pages.add(page);
  });
  return pages;
}

/** Problems of the screen `screen` (a dialog that is not a page) and of its pages. */
export function checkScreen(dialogs: RcDialog[], screen: number, libraries: DesignerLibrary[]): ScreenProblem[] {
  const problems: ScreenProblem[] = [];
  const scope = screenScope(dialogs, screen);
  const controlsOf = (d: number) =>
    dialogs[d].controls.map((c, i) => ({ c, d, i })).filter((x) => isVisual(x.c));

  // the same values of a group of clauses in two controls of the screen
  for (const group of uniqueClauseGroups(libraries)) {
    const seen = new Map<string, { d: number; i: number; c: RcControl }[]>();
    for (const d of scope)
      for (const x of controlsOf(d)) {
        const key = clauseKey((name) => propOf(x.c, name), group);
        if (key !== undefined) seen.set(key, [...(seen.get(key) ?? []), x]);
      }
    for (const same of seen.values()) {
      if (same.length < 2) continue;
      const clauses = group.map((n) => `${n} ${propOf(same[0].c, n)}`).join(" ");
      for (const x of same) {
        const others = same.filter((o) => o !== x).map((o) => o.c.id).join(", ");
        problems.push({ code: "duplicate-clauses", dialogIndex: x.d, controlIndex: x.i, args: [clauses, others] });
      }
    }
  }

  // the same ID twice in one dialog: REDEFINE finds only the first one
  for (const d of scope) {
    const byId = new Map<string, { d: number; i: number; c: RcControl }[]>();
    for (const x of controlsOf(d)) {
      const id = x.c.id.trim().toLowerCase();
      if (!id || SHARED_IDS.has(id)) continue;
      byId.set(id, [...(byId.get(id) ?? []), x]);
    }
    for (const same of byId.values())
      if (same.length > 1)
        for (const x of same)
          problems.push({ code: "duplicate-id", dialogIndex: x.d, controlIndex: x.i, args: [x.c.id, dialogs[d].name] });
  }

  // a folder whose pages are not in the .rc: FiveWin stops when the screen opens
  for (const d of scope)
    for (const x of controlsOf(d)) {
      if (!isFolder(x.c)) continue;
      const missing = pageNames(x.c, dialogs[d].name).filter(
        (name) => !dialogs.some((o) => o.name.toLowerCase() === name.toLowerCase()),
      );
      if (missing.length > 0)
        problems.push({ code: "missing-page", dialogIndex: x.d, controlIndex: x.i, args: [x.c.id, missing.join(", ")] });
    }

  // a clause needed by the values of other clauses (requiredWhen), left empty
  for (const d of scope)
    dialogs[d].controls.forEach((c, i) => {
      if (c.kind === "COMMENT") return;
      const props = c.props ?? {};
      for (const p of componentOf(c, libraries)?.properties ?? []) {
        if ((!p.requiredWhen && !p.requiredWithout) || (propOf(c, p.name) ?? "").trim() !== "" || !requiredNow(p, props)) continue;
        if (p.required !== true && !(p.requiredWhen && requiredNow({ name: p.name, requiredWhen: p.requiredWhen }, props))) {
          // needed because the clauses of requiredWithout are empty
          problems.push({ code: "required-without", dialogIndex: d, controlIndex: i, args: [p.name, c.id, (p.requiredWithout ?? []).join(", ")] });
          continue;
        }
        const because = Object.entries(p.requiredWhen ?? {}).map(([k, v]) => `${k} ${v}`).join(", ");
        problems.push({ code: "required-clause", dialogIndex: d, controlIndex: i, args: [p.name, c.id, because] });
      }
    });
  return problems;
}

/** Problems of every screen of the `.rc`. */
export function checkRc(dialogs: RcDialog[], libraries: DesignerLibrary[]): ScreenProblem[] {
  const pages = pageIndexes(dialogs);
  const all: ScreenProblem[] = [];
  const seen = new Set<string>();
  dialogs.forEach((_d, i) => {
    if (pages.has(i)) return;
    for (const p of checkScreen(dialogs, i, libraries)) {
      // a page shared by two screens would report its problems twice
      const key = `${p.code}|${p.dialogIndex}|${p.controlIndex}|${p.args.join("|")}`;
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(p);
    }
  });
  return all;
}

/** Value of a clause of a control, by name (any case). */
function propOf(c: RcControl, name: string): string | undefined {
  const props = c.props ?? {};
  const key = Object.keys(props).find((k) => k.toUpperCase() === name.toUpperCase());
  return key === undefined ? undefined : props[key];
}

/**
 * Line (0-based) of a control in the text of the `.rc`: the n-th statement of
 * its kind with its id inside the block of its dialog. -1 when not found.
 */
export function controlLine(text: string, dialogs: RcDialog[], dialogIndex: number, controlIndex: number): number {
  const dialog = dialogs[dialogIndex];
  const control = dialog?.controls[controlIndex];
  if (!control) return -1;
  const lines = text.split(/\r?\n/);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const header = new RegExp(`^\\s*${escape(dialog.name)}\\s+DIALOG(EX)?\\b`, "i");
  const start = lines.findIndex((l) => header.test(l));
  if (start < 0) return -1;
  const sameBefore = dialog.controls
    .slice(0, controlIndex)
    .filter((c) => c.kind === control.kind && c.id === control.id).length;
  // a non-visual component is the comment `// nonvisual: NAME var {...}`
  const statement =
    control.kind === "NONVISUAL"
      ? new RegExp(`^\\s*//\\s*nonvisual:\\s*\\S+\\s+${escape(control.id)}\\b`, "i")
      : new RegExp(`^\\s*${escape(control.kind)}\\b.*[\\s,]${escape(control.id)}\\s*,`, "i");
  let found = 0;
  for (let k = start + 1; k < lines.length; k++) {
    if (/^\s*END\b/i.test(lines[k])) break;
    if (statement.test(lines[k]) && found++ === sameBefore) return k;
  }
  return start;
}
