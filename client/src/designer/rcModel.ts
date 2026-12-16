/**
 * Reads and writes the DIALOG / DIALOGEX resources of a `.rc` file.
 *
 * Only the dialog being edited is written back; the rest of the file
 * (`#include`, other resources, comments) is never touched. Values the
 * designer does not understand (style expressions, `#define` ids, memory
 * flags) are kept as written.
 */

export interface RcControl {
  /**
   * statement: CONTROL, LTEXT, PUSHBUTTON, EDITTEXT..., COMMENT, or
   * NONVISUAL for a component without a window (a dataset), kept in a
   * `// nonvisual: COMPONENT variable {...}` comment; its `id` is the variable
   */
  kind: string;
  text: string;
  /** id as written: `101` or `IDC_SAVE` */
  id: string;
  /** Windows class: Edit, Button, Static, ComboBox, TxBrowse... */
  className: string;
  /** style expression as written (may be empty) */
  style: string;
  exStyle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** component of a designer library, kept in a `// component: NAME` comment */
  component?: string;
  /**
   * values of the REDEFINE clauses of the component (`TYPE`, `DATASET`...),
   * kept as JSON after the component name: `// component: NAME {"TYPE":"2"}`
   */
  props?: Record<string, string>;
  /** the whole line, for COMMENT items */
  raw?: string;
}

export interface RcOption {
  /** STYLE, EXSTYLE, CAPTION, FONT, CLASS, MENU, LANGUAGE... */
  key: string;
  value: string;
}

export interface RcDialog {
  name: string;
  kind: "DIALOG" | "DIALOGEX";
  /** words between DIALOG and the coordinates (DISCARDABLE, MOVEABLE...) */
  flags: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** help id of DIALOGEX, as written */
  helpId: string;
  options: RcOption[];
  controls: RcControl[];
  /**
   * `.prg` files of the screen (relative to the `.rc`), each kept in a
   * `// designer-prg: file` comment inside the dialog; a screen can be
   * generated in more than one file
   */
  prgs?: string[];
  /**
   * component of the dialog itself (CSDIALOG) and the values of its clauses,
   * kept in a `// designer-dialog: NAME {...}` comment inside the dialog
   */
  component?: string;
  props?: Record<string, string>;
  /** offsets of the dialog in the text: [start, end) */
  start: number;
  end: number;
}

/** Statements that are a shortcut for CONTROL, with the class they create. */
const TEXT_SHORTCUTS: Record<string, string> = {
  LTEXT: "Static",
  RTEXT: "Static",
  CTEXT: "Static",
  PUSHBUTTON: "Button",
  DEFPUSHBUTTON: "Button",
  PUSHBOX: "Button",
  CHECKBOX: "Button",
  AUTOCHECKBOX: "Button",
  RADIOBUTTON: "Button",
  AUTORADIOBUTTON: "Button",
  STATE3: "Button",
  AUTO3STATE: "Button",
  GROUPBOX: "Button",
};

const ID_SHORTCUTS: Record<string, string> = {
  EDITTEXT: "Edit",
  COMBOBOX: "ComboBox",
  LISTBOX: "ListBox",
  SCROLLBAR: "ScrollBar",
};

/** Style a shortcut statement gives without writing it. */
const IMPLIED_STYLE: Record<string, string> = {
  LTEXT: "SS_LEFT",
  RTEXT: "SS_RIGHT",
  CTEXT: "SS_CENTER",
  PUSHBUTTON: "BS_PUSHBUTTON",
  DEFPUSHBUTTON: "BS_DEFPUSHBUTTON",
  CHECKBOX: "BS_CHECKBOX",
  AUTOCHECKBOX: "BS_AUTOCHECKBOX",
  RADIOBUTTON: "BS_RADIOBUTTON",
  AUTORADIOBUTTON: "BS_AUTORADIOBUTTON",
  STATE3: "BS_3STATE",
  AUTO3STATE: "BS_AUTO3STATE",
  GROUPBOX: "BS_GROUPBOX",
  ICON: "SS_ICON",
};

/** Style of a control including what its statement implies. */
export function effectiveStyle(control: RcControl): string {
  const implied = IMPLIED_STYLE[control.kind];
  return implied ? (control.style ? control.style + " | " : "") + implied : control.style;
}

const PRG_COMMENT = /^\s*\/\/\s*designer-prg:\s*(.+?)\s*$/;
const DIALOG_COMMENT =
  /^\s*\/\/\s*designer-dialog:\s*([A-Za-z_][\w.]*)\s*(\{.*\})?\s*$/;

const NONVISUAL_COMMENT =
  /^\s*\/\/\s*nonvisual:\s*([A-Za-z_][\w.]*)\s+([A-Za-z_]\w*)\s*(\{.*\})?\s*$/;

/** A control that is drawn in the dialog (not a comment or a non-visual item). */
export function isVisual(c: RcControl): boolean {
  return c.kind !== "COMMENT" && c.kind !== "NONVISUAL";
}

const COMPONENT_COMMENT =
  /\/\/\s*component:\s*([A-Za-z_][\w.]*)\s*(\{.*\})?\s*$/;

function parseProps(json: string | undefined): Record<string, string> | undefined {
  if (!json) return undefined;
  try {
    const value = JSON.parse(json);
    if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
    const props: Record<string, string> = {};
    for (const k of Object.keys(value)) props[k] = String(value[k]);
    return Object.keys(props).length > 0 ? props : undefined;
  } catch {
    return undefined;
  }
}

/** Splits at commas outside strings and parentheses. */
export function splitArgs(text: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      let j = i + 1;
      while (j < text.length) {
        if (text[j] === '"' && text[j + 1] === '"') j += 2;
        else if (text[j] === '"') break;
        else j++;
      }
      current += text.substring(i, j + 1);
      i = j;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") depth--;
    if (c === "," && depth === 0) {
      args.push(current.trim());
      current = "";
      continue;
    }
    current += c;
  }
  if (current.trim().length > 0 || args.length > 0) args.push(current.trim());
  return args;
}

export function unquote(value: string): string {
  const v = value.trim();
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2)
    return v.substring(1, v.length - 1).replace(/""/g, '"');
  return v;
}

export function quote(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"';
}

function num(value: string | undefined): number {
  const n = parseInt((value ?? "").trim(), 10);
  return isNaN(n) ? 0 : n;
}

/** Removes a `//` comment that is not inside a string. */
function stripComment(line: string): { code: string; comment: string } {
  let inString = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') inString = !inString;
    else if (!inString && c === "/" && line[i + 1] === "/")
      return { code: line.substring(0, i), comment: line.substring(i) };
  }
  return { code: line, comment: "" };
}

interface Statement {
  code: string;
  comment: string;
  /** a line that only has a comment */
  commentOnly?: string;
}

/**
 * Joins the lines of a statement written in more than one line: a line that
 * ends with `,` or `|`, or a next line that starts with `,` or `|`.
 */
function statements(lines: string[]): Statement[] {
  const result: Statement[] = [];
  let inBlock = false;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (inBlock) {
      const end = line.indexOf("*/");
      if (end < 0) continue;
      line = line.substring(end + 2);
      inBlock = false;
    }
    const block = line.indexOf("/*");
    if (block >= 0 && line.indexOf("*/", block) < 0) {
      line = line.substring(0, block);
      inBlock = true;
    }
    let { code, comment } = stripComment(line);
    if (code.trim().length === 0) {
      if (comment.trim().length > 0)
        result.push({ code: "", comment, commentOnly: lines[i] });
      continue;
    }
    while (i + 1 < lines.length) {
      const next = stripComment(lines[i + 1]);
      const t = code.trimEnd();
      const n = next.code.trimStart();
      if (t.endsWith(",") || t.endsWith("|") || n.startsWith(",") || n.startsWith("|")) {
        code = t + " " + n;
        if (next.comment) comment = next.comment;
        i++;
      } else break;
    }
    result.push({ code: code.trim(), comment });
  }
  return result;
}

function parseControl(st: Statement): RcControl | undefined {
  const m = /^([A-Za-z_]\w*)\s+(.*)$/.exec(st.code);
  if (!m) return undefined;
  const kind = m[1].toUpperCase();
  const args = splitArgs(m[2]);
  const marker = COMPONENT_COMMENT.exec(st.comment);
  const base = {
    kind,
    component: marker?.[1],
    props: parseProps(marker?.[2]),
  };
  if (kind === "CONTROL") {
    return {
      ...base,
      text: unquote(args[0] ?? ""),
      id: args[1] ?? "",
      className: unquote(args[2] ?? ""),
      style: args[3] ?? "",
      x: num(args[4]),
      y: num(args[5]),
      width: num(args[6]),
      height: num(args[7]),
      exStyle: args[8] ?? "",
    };
  }
  if (kind in TEXT_SHORTCUTS) {
    return {
      ...base,
      text: unquote(args[0] ?? ""),
      id: args[1] ?? "",
      className: TEXT_SHORTCUTS[kind],
      x: num(args[2]),
      y: num(args[3]),
      width: num(args[4]),
      height: num(args[5]),
      style: args[6] ?? "",
      exStyle: args[7] ?? "",
    };
  }
  if (kind in ID_SHORTCUTS) {
    return {
      ...base,
      text: "",
      id: args[0] ?? "",
      className: ID_SHORTCUTS[kind],
      x: num(args[1]),
      y: num(args[2]),
      width: num(args[3]),
      height: num(args[4]),
      style: args[5] ?? "",
      exStyle: args[6] ?? "",
    };
  }
  if (kind === "ICON") {
    return {
      ...base,
      text: unquote(args[0] ?? ""),
      id: args[1] ?? "",
      className: "Static",
      x: num(args[2]),
      y: num(args[3]),
      width: num(args[4]),
      height: num(args[5]),
      style: args[6] ?? "",
      exStyle: args[7] ?? "",
    };
  }
  return undefined;
}

const DIALOG_HEADER =
  /^\s*([A-Za-z_]\w*|\d+)\s+(DIALOGEX|DIALOG)\b((?:\s+(?:DISCARDABLE|MOVEABLE|FIXED|PURE|IMPURE|PRELOAD|LOADONCALL))*)\s*(.*)$/i;

/** Dialogs of a `.rc` text. */
export function parseRc(text: string): RcDialog[] {
  const dialogs: RcDialog[] = [];
  const lineStarts: number[] = [0];
  for (let i = 0; i < text.length; i++)
    if (text[i] === "\n") lineStarts.push(i + 1);
  const lines = text.split("\n").map((l) => l.replace(/\r$/, ""));
  let inBlockComment = false;
  for (let l = 0; l < lines.length; l++) {
    const line = lines[l];
    if (inBlockComment) {
      if (line.includes("*/")) inBlockComment = false;
      continue;
    }
    if (/^\s*\/\*/.test(line) && !line.includes("*/")) {
      inBlockComment = true;
      continue;
    }
    const header = DIALOG_HEADER.exec(stripComment(line).code);
    if (!header) continue;
    // find BEGIN / { and the matching END / }
    let open = -1;
    for (let k = l + 1; k < lines.length; k++) {
      const code = stripComment(lines[k]).code.trim().toUpperCase();
      if (code === "BEGIN" || code === "{") {
        open = k;
        break;
      }
    }
    if (open < 0) continue;
    let close = -1;
    let depth = 0;
    for (let k = open; k < lines.length; k++) {
      const code = stripComment(lines[k]).code.trim().toUpperCase();
      if (code === "BEGIN" || code === "{") depth++;
      else if (code === "END" || code === "}") {
        depth--;
        if (depth === 0) {
          close = k;
          break;
        }
      }
    }
    if (close < 0) continue;
    const coords = splitArgs(header[4]);
    const dialog: RcDialog = {
      name: header[1],
      kind: header[2].toUpperCase() as "DIALOG" | "DIALOGEX",
      flags: header[3].trim(),
      x: num(coords[0]),
      y: num(coords[1]),
      width: num(coords[2]),
      height: num(coords[3]),
      helpId: coords[4] ?? "",
      options: [],
      controls: [],
      start: lineStarts[l],
      end: close + 1 < lineStarts.length ? lineStarts[close + 1] : text.length,
    };
    for (const st of statements(lines.slice(l + 1, open))) {
      if (st.commentOnly !== undefined) continue;
      const m = /^([A-Za-z_]\w*)\s*(.*)$/.exec(st.code);
      if (m) dialog.options.push({ key: m[1].toUpperCase(), value: m[2] });
    }
    for (const st of statements(lines.slice(open + 1, close))) {
      const prgLink =
        st.commentOnly !== undefined ? PRG_COMMENT.exec(st.commentOnly) : null;
      if (prgLink) {
        dialog.prgs = [...(dialog.prgs ?? []), prgLink[1]];
        continue;
      }
      const dialogComponent =
        st.commentOnly !== undefined ? DIALOG_COMMENT.exec(st.commentOnly) : null;
      if (dialogComponent) {
        dialog.component = dialogComponent[1];
        dialog.props = parseProps(dialogComponent[2]);
        continue;
      }
      const nonVisual =
        st.commentOnly !== undefined ? NONVISUAL_COMMENT.exec(st.commentOnly) : null;
      if (nonVisual) {
        dialog.controls.push({
          kind: "NONVISUAL",
          component: nonVisual[1],
          id: nonVisual[2],
          props: parseProps(nonVisual[3]),
          text: "",
          className: "",
          style: "",
          exStyle: "",
          x: 0,
          y: 0,
          width: 0,
          height: 0,
        });
        continue;
      }
      if (st.commentOnly !== undefined) {
        dialog.controls.push({
          kind: "COMMENT",
          raw: st.commentOnly,
          text: "",
          id: "",
          className: "",
          style: "",
          exStyle: "",
          x: 0,
          y: 0,
          width: 0,
          height: 0,
        });
        continue;
      }
      const control = parseControl(st);
      if (control) dialog.controls.push(control);
    }
    dialogs.push(dialog);
    l = close;
  }
  return dialogs;
}

function controlLine(c: RcControl): string {
  const coords = `${c.x}, ${c.y}, ${c.width}, ${c.height}`;
  const tail = (values: string[]) => {
    while (values.length > 0 && values[values.length - 1] === "") values.pop();
    return values.length > 0 ? ", " + values.join(", ") : "";
  };
  let line: string;
  if (c.kind in TEXT_SHORTCUTS || c.kind === "ICON")
    line = `${c.kind} ${quote(c.text)}, ${c.id}, ${coords}${tail([c.style, c.exStyle])}`;
  else if (c.kind in ID_SHORTCUTS)
    line = `${c.kind} ${c.id}, ${coords}${tail([c.style, c.exStyle])}`;
  else
    line = `CONTROL ${quote(c.text)}, ${c.id}, ${quote(c.className)}, ${c.style || "WS_CHILD | WS_VISIBLE"}, ${coords}${c.exStyle ? ", " + c.exStyle : ""}`;
  if (c.component) {
    line += ` // component: ${c.component}`;
    const props = Object.entries(c.props ?? {}).filter(([, v]) => v !== "");
    if (props.length > 0) line += " " + JSON.stringify(Object.fromEntries(props));
  }
  return line;
}

/** Text of a dialog, from its header line to END. */
export function writeDialog(d: RcDialog, eol = "\r\n"): string {
  const out: string[] = [];
  const coords = [d.x, d.y, d.width, d.height].join(", ");
  out.push(
    `${d.name} ${d.kind}${d.flags ? " " + d.flags : ""} ${coords}${d.helpId ? ", " + d.helpId : ""}`,
  );
  for (const o of d.options) out.push(`${o.key} ${o.value}`.trimEnd());
  out.push("BEGIN");
  for (const prg of d.prgs ?? []) out.push(`    // designer-prg: ${prg}`);
  if (d.component) {
    const props = Object.entries(d.props ?? {}).filter(([, v]) => v !== "");
    out.push(
      `    // designer-dialog: ${d.component}` +
        (props.length > 0 ? " " + JSON.stringify(Object.fromEntries(props)) : ""),
    );
  }
  for (const c of d.controls) {
    if (c.kind === "COMMENT") out.push(c.raw ?? "");
    else if (c.kind === "NONVISUAL") {
      const props = Object.entries(c.props ?? {}).filter(([, v]) => v !== "");
      out.push(
        `    // nonvisual: ${c.component ?? ""} ${c.id}` +
          (props.length > 0 ? " " + JSON.stringify(Object.fromEntries(props)) : ""),
      );
    } else out.push("    " + controlLine(c));
  }
  out.push("END");
  return out.join(eol) + eol;
}

/** Value of a dialog option (CAPTION, FONT, STYLE...). */
export function option(d: RcDialog, key: string): string | undefined {
  return d.options.find((o) => o.key === key)?.value;
}

/** Sets (or adds, before FONT/BEGIN) a dialog option. */
export function setOption(d: RcDialog, key: string, value: string): void {
  const found = d.options.find((o) => o.key === key);
  if (found) found.value = value;
  else d.options.push({ key, value });
}

/**
 * Id for a new control: next number after the largest one. Labels (Static)
 * get ids from 4001 up, the way dialogs of FiveWin projects usually number
 * the texts that are not redefined.
 */
export function nextId(d: RcDialog, className: string): string {
  const isLabel = className.toLowerCase() === "static";
  let max = isLabel ? 4000 : 100;
  for (const c of d.controls) {
    const n = parseInt(c.id, 10);
    if (isNaN(n) || String(n) !== c.id.trim()) continue;
    if (isLabel ? n > 4000 : n < 4000) max = Math.max(max, n);
  }
  return String(max + 1);
}

/**
 * Text of an empty page of a folder (a child dialog), with the style FiveWin
 * pages use: `WS_CHILD | DS_SETFONT`. No `DS_CONTROL`: it gives the page
 * `WS_EX_CONTROLPARENT`, and then the Windows dialog manager also walks the
 * hidden pages looking for the next control; a hidden page has no control
 * that can take the focus, and the search never ends (the program stops
 * responding when a button is clicked). FiveWin moves the focus between the
 * pages itself.
 */
export function newPageText(
  name: string,
  width: number,
  height: number,
  font: string | undefined,
  eol = "\r\n",
): string {
  return [
    `${name} DIALOGEX 0, 0, ${width}, ${height}`,
    "STYLE DS_SETFONT | WS_CHILD",
    `FONT ${font ?? '8, "Tahoma"'}`,
    "BEGIN",
    "END",
    "",
  ].join(eol);
}

/** Splits a list clause written in code: `'&1-Dados', '&2-Endereço'` → texts. */
export function listValues(value: string | undefined): string[] {
  if (!value) return [];
  const parts: string[] = [];
  let current = "";
  let quote = "";
  let depth = 0;
  for (const c of value) {
    if (quote) {
      if (c === quote) quote = "";
      else current += c;
      continue;
    }
    if (c === "'" || c === '"') quote = c;
    else if (c === "(" || c === "{" || c === "[") {
      depth++;
      current += c;
    } else if (c === ")" || c === "}" || c === "]") {
      depth--;
      current += c;
    } else if (c === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += c;
  }
  if (current.trim() || parts.length) parts.push(current.trim());
  return parts.filter((p) => p.length > 0);
}

/**
 * Names of the pages of a folder control: its DIALOGS clause, or the name of
 * the dialog + A, B, C... (one per PROMPT), as the CSFOLDER does.
 */
export function pageNames(folder: RcControl, dialogName: string): string[] {
  const props = folder.props ?? {};
  const explicit = listValues(props.DIALOGS ?? props.DIALOG ?? props.PAGES);
  if (explicit.length > 0) return explicit;
  return listValues(props.PROMPT ?? props.PROMPTS ?? props.ITEMS).map(
    (_p, i) => dialogName + String.fromCharCode(65 + i),
  );
}

/**
 * A folder control: the Windows class of the folders of FiveWin (TFolder,
 * TFolderEx), which components built on them also use in the `.rc`.
 */
export function isFolder(c: RcControl): boolean {
  return isVisual(c) && /^tfolder(ex)?$/i.test(c.className);
}

/** A new dialog, as written by the "new screen" command. */
export function newDialogText(name: string, caption: string, eol = "\r\n"): string {
  return [
    "#include <windows.h>",
    "",
    `${name} DIALOGEX 6, 18, 320, 200`,
    "STYLE DS_MODALFRAME | DS_SETFONT | WS_POPUP | WS_CAPTION | WS_SYSMENU",
    `CAPTION ${quote(caption)}`,
    'FONT 8, "Tahoma"',
    "BEGIN",
    "END",
    "",
  ].join(eol);
}

/** Writes a list clause in the style of its current value: quoted items or not. */
function listText(items: string[], current: string | undefined): string {
  const quoted = /['"]/.test(current ?? "") || items.some((i) => i.includes(","));
  if (!quoted) return items.join(", ");
  return items.map((i) => (i.includes("'") ? `"${i}"` : `'${i}'`)).join(", ");
}

/** Key of the clause of a folder that holds the tabs, or the pages. */
function folderKey(props: Record<string, string>, keys: string[]): string | undefined {
  return keys.find((k) => props[k] !== undefined);
}

/**
 * Removes the tab `tab` (0-based) of the folder `controlIndex` of the dialog
 * `dialogIndex`: its text leaves PROMPT (and its page leaves DIALOGS), its
 * page dialog is deleted from the `.rc` and, when the pages are named after
 * the dialog (NAME + A, B, C...), the next pages are renamed so the names
 * stay in sequence. Works with any folder component: the clauses are the
 * ones the folder already uses (PROMPT / PROMPTS / ITEMS, DIALOGS / DIALOG /
 * PAGES). Returns undefined when the tab cannot be removed (the last one).
 */
export function removeFolderTab(
  text: string,
  dialogIndex: number,
  controlIndex: number,
  tab: number,
  eol = "\r\n",
): { text: string; tabName: string; pageControls: number } | undefined {
  const dialogs = parseRc(text);
  const main = dialogs[dialogIndex];
  const folder = main?.controls[controlIndex];
  if (!main || !folder || !isFolder(folder)) return undefined;
  const props = { ...(folder.props ?? {}) };
  const promptKey = folderKey(props, ["PROMPT", "PROMPTS", "ITEMS"]) ?? "PROMPT";
  const prompts = listValues(props[promptKey]);
  if (prompts.length <= 1 || tab < 0 || tab >= prompts.length) return undefined;
  const names = pageNames(folder, main.name);
  const pagesKey = folderKey(props, ["DIALOGS", "DIALOG", "PAGES"]);
  props[promptKey] = listText(prompts.filter((_p, i) => i !== tab), props[promptKey]);
  if (pagesKey)
    props[pagesKey] = listText(listValues(props[pagesKey]).filter((_p, i) => i !== tab), props[pagesKey]);

  const byName = (name: string | undefined) =>
    name === undefined ? undefined : dialogs.find((d) => d.name.toLowerCase() === name.toLowerCase());
  const edits: { start: number; end: number; text: string }[] = [];
  const updated = { ...main, controls: main.controls.map((c, i) => (i === controlIndex ? { ...c, props } : c)) };
  edits.push({ start: main.start, end: main.end, text: writeDialog(updated, eol) });
  const removed = byName(names[tab]);
  if (removed) {
    // the page and the blank lines after it
    let end = removed.end;
    while (end < text.length && (text[end] === "\r" || text[end] === "\n")) end++;
    edits.push({ start: removed.start, end, text: "" });
  }
  if (!pagesKey)
    for (let j = tab + 1; j < names.length; j++) {
      const page = byName(names[j]);
      if (page && text.substr(page.start, page.name.length).toLowerCase() === page.name.toLowerCase())
        edits.push({ start: page.start, end: page.start + page.name.length, text: names[j - 1] });
    }

  let result = text;
  for (const e of edits.sort((a, b) => b.start - a.start))
    result = result.substring(0, e.start) + e.text + result.substring(e.end);
  return {
    text: result,
    tabName: prompts[tab].replace(/&/g, ""),
    pageControls: removed ? removed.controls.filter((c) => c.kind !== "COMMENT").length : 0,
  };
}
