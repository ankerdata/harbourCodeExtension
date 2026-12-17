/**
 * Builds a designer library from the `#xcommand REDEFINE ...` rules of `.ch`
 * files. What the rules do not say (default size, icon, sometimes the Windows
 * class) gets a default value, and the user completes the JSON afterwards.
 */
import * as fs from "fs";
import * as path from "path";
import type {
  ComponentProperty,
  DesignerComponent,
  DesignerLibrary,
} from "./library";

/** Windows class (and style) behind the usual FiveWin classes. */
const KNOWN_CLASSES: Record<
  string,
  { className: string; style: string; width: number; height: number; icon: string; styleMatch?: string[] }
> = {
  tget: { className: "Edit", style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL", width: 100, height: 12, icon: "symbol-field" },
  tmultiget: { className: "Edit", style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | ES_MULTILINE | ES_WANTRETURN", width: 150, height: 48, icon: "note", styleMatch: ["ES_MULTILINE"] },
  tbutton: { className: "Button", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_PUSHBUTTON", width: 60, height: 16, icon: "debug-stop" },
  tbtnbmp: { className: "Button", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP", width: 92, height: 20, icon: "debug-stop" },
  tcombobox: { className: "ComboBox", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | WS_VSCROLL | CBS_DROPDOWNLIST", width: 100, height: 60, icon: "list-selection" },
  tdbcombo: { className: "ComboBox", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | WS_VSCROLL | CBS_DROPDOWNLIST", width: 100, height: 60, icon: "list-selection" },
  tsay: { className: "Static", style: "WS_CHILD | WS_VISIBLE | SS_LEFT", width: 60, height: 8, icon: "symbol-text" },
  tcheckbox: { className: "Button", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_AUTOCHECKBOX", width: 80, height: 10, icon: "pass", styleMatch: ["BS_AUTOCHECKBOX"] },
  tradio: { className: "Button", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_AUTORADIOBUTTON", width: 80, height: 10, icon: "circle-large-outline", styleMatch: ["BS_AUTORADIOBUTTON"] },
  tradmenu: { className: "Button", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_AUTORADIOBUTTON", width: 80, height: 10, icon: "circle-large-outline", styleMatch: ["BS_AUTORADIOBUTTON"] },
  tgroup: { className: "Button", style: "WS_CHILD | WS_VISIBLE | BS_GROUPBOX", width: 150, height: 60, icon: "symbol-namespace", styleMatch: ["BS_GROUPBOX"] },
  tlistbox: { className: "ListBox", style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | LBS_NOTIFY", width: 100, height: 60, icon: "list-flat" },
  txbrowse: { className: "TxBrowse", style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | WS_HSCROLL", width: 200, height: 100, icon: "table" },
  twbrowse: { className: "TWBrowse", style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | WS_HSCROLL", width: 200, height: 100, icon: "table" },
  tfolder: { className: "TFolder", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP", width: 220, height: 140, icon: "files" },
  tfolderex: { className: "TFolderex", style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP", width: 220, height: 140, icon: "files" },
  tmeter: { className: "msctls_progress32", style: "WS_CHILD | WS_VISIBLE | WS_BORDER", width: 120, height: 10, icon: "loading" },
  tprogress: { className: "msctls_progress32", style: "WS_CHILD | WS_VISIBLE | WS_BORDER", width: 120, height: 10, icon: "loading" },
  tbitmap: { className: "Static", style: "WS_CHILD | WS_VISIBLE | SS_BITMAP", width: 32, height: 32, icon: "file-media" },
  timage: { className: "Static", style: "WS_CHILD | WS_VISIBLE | SS_BITMAP", width: 32, height: 32, icon: "file-media" },
  tscrollbar: { className: "ScrollBar", style: "WS_CHILD | WS_VISIBLE | SBS_VERT", width: 10, height: 60, icon: "arrow-both" },
};

/** Prefix of the variable for a command: GET → oGet, EXBUTTON → oBtn. */
function varPrefixFor(command: string, windowsClass: string): string {
  const byClass: Record<string, string> = {
    edit: "oGet",
    button: "oBtn",
    combobox: "oCbx",
    static: "oSay",
    listbox: "oLbx",
    txbrowse: "oBrw",
    twbrowse: "oBrw",
    tfolder: "oFld",
    tfolderex: "oFld",
    msctls_progress32: "oMeter",
  };
  return (
    byClass[windowsClass.toLowerCase()] ??
    "o" + command[0].toUpperCase() + command.substring(1).toLowerCase()
  );
}

/** Initial value of a value variable by the prefix of its name. */
const VALUE_INIT: Record<string, string | undefined> = {
  l: ".F.",
  n: "0",
  c: '""',
  d: 'CToD( "" )',
  a: "{}",
  h: "Hash()",
};

interface ParsedRule {
  valuePrefix?: string;
  valueInit?: string;
  command: string;
  /** REDEFINE line with the clauses that are not optional */
  redefine: string;
  harbourClass?: string;
  /** optional clauses of the rule, for the properties panel */
  properties: ComponentProperty[];
  /** the object variable is optional and alone (`[<oBtn>]`): the control can go without it */
  varOptional?: boolean;
}

/** Top-level `[ ... ]` groups of a pattern (their content). */
function optionalGroups(pattern: string): string[] {
  const groups: string[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "[") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (c === "]") {
      depth--;
      if (depth === 0 && start >= 0) groups.push(pattern.substring(start, i));
    }
  }
  return groups;
}

function kindOfMarker(marker: string): ComponentProperty["kind"] {
  const first = marker.trim()[0];
  if (marker.includes(",...")) return first === "c" ? "textList" : "list";
  if (first === "b" || first === "u") return "expression";
  if (first === "l") return "logical";
  if (first === "c") return "text";
  return "value";
}

const VALUE_TYPES: Record<string, ComponentProperty["valueType"]> = {
  c: "text",
  n: "number",
  d: "date",
  l: "logical",
  o: "object",
  a: "array",
  b: "block",
  u: "any",
};

/** Clause read from a marker: its kind and what it accepts, by the prefix. */
function markerProperty(name: string, marker: string): ComponentProperty {
  const valueType = VALUE_TYPES[marker.trim()[0]];
  return { name, kind: kindOfMarker(marker), ...(valueType ? { valueType } : {}) };
}

const SKIPPED_CLAUSES = new Set(["ID", "OF", "WINDOW"]);

/** Property of one optional group of a rule, when it is a simple clause. */
function propertyOf(group: string): ComponentProperty | undefined {
  const core = requiredPart(group).trim();
  if (core === "" || core.includes("<*")) return undefined;
  const flag = /^<(\w+)\s*:\s*([^>]+)>$/.exec(core);
  if (flag) {
    const words = flag[2].split(",").map((w) => w.trim().toUpperCase()).filter((w) => w);
    // <layout: TOP, LEFT, ...>: one of the words; <lGDIP: GDIP, GDIPLUS> and
    // <readonly: READONLY, NO MODIFY>: synonyms of a flag
    const isFlag = /^l[A-Z0-9]/.test(flag[1]) || words.includes(flag[1].toUpperCase());
    if (words.length > 1 && !isFlag)
      return { name: flag[1].toUpperCase(), kind: "choice", values: words };
    const name = words.includes(flag[1].toUpperCase()) ? flag[1].toUpperCase() : words[0];
    return { name, kind: "flag" };
  }
  const alt = /^<\w+\s*:\s*([^>]+)>\s*<([^>]+)>$/.exec(core);
  if (alt) {
    const words = alt[1].split(",").map((w) => w.trim().toUpperCase());
    // the usual spelling: OF for the window, DIALOGS for the pages of a folder
    const name = words.includes("OF") ? "OF" : words.includes("DIALOGS") ? "DIALOGS" : words[0];
    return markerProperty(name, alt[2]);
  }
  const words = /^((?:[A-Za-z_]\w*\s+)+)<([^>]+)>$/.exec(core);
  if (words) {
    const name = words[1].trim().replace(/\s+/g, " ").toUpperCase();
    const restricted = /^\w+\s*:\s*(.+)$/.exec(words[2]);
    if (restricted)
      return {
        name,
        kind: "value",
        values: restricted[1]
          .split(",")
          .map((v) => v.trim())
          .filter((v) => v.length > 0),
      };
    return markerProperty(name, words[2]);
  }
  return undefined;
}

/** Text of a rule without its `;` continuations. */
function joinRule(lines: string[], start: number): { text: string; next: number } {
  let text = lines[start];
  let i = start;
  while (text.trimEnd().endsWith(";") && i + 1 < lines.length)
    text = text.trimEnd().slice(0, -1) + " " + lines[++i];
  return { text, next: i };
}

/** Removes the `[ ... ]` optional parts (nested) of a rule pattern. */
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

/** Reads one `#xcommand REDEFINE <NAME> ...` rule. */
export function parseRedefineRule(rule: string): ParsedRule | undefined {
  const m = /^\s*#\s*x?command\s+REDEFINE\s+([A-Za-z_]\w*)\b(.*?)=>(.*)$/is.exec(
    rule,
  );
  if (!m) return undefined;
  const command = m[1].toUpperCase();
  const pattern = m[2];
  const result = m[3];
  const clauses: string[] = [];
  // the object variable: [<oX>], <oX> or [<oX> WORD] right after the name
  let rest = pattern;
  let head = "{var}";
  const objOpt = /^\s*\[\s*<\w+>\s*(?:([A-Za-z_]\w*)\s*)?\]/.exec(rest);
  let valueMarker: string | undefined;
  const objReq = /^\s*<\w+>/.exec(rest);
  if (objOpt) {
    if (objOpt[1]) head += " " + objOpt[1].toUpperCase();
    rest = rest.substring(objOpt[0].length);
  } else if (objReq) rest = rest.substring(objReq[0].length);
  // clauses that must be written: markers outside [], with their word
  const required = requiredPart(rest);
  const re = /(?:([A-Za-z_]\w*)\s*)?<([^>]+)>/g;
  let c: RegExpExecArray | null;
  while ((c = re.exec(required))) {
    const word = (c[1] ?? "").toUpperCase();
    if (word === "ID" || word === "OF") continue;
    const marker = c[2].replace(/[^\w]/g, "");
    // the variable of the value becomes {value}: `VAR <lVar>`, or the bare
    // marker right after `[ <oObj> VAR ]`
    const isValue =
      (word === "VAR" || (!word && clauses.length === 0 && head.endsWith(" VAR"))) &&
      valueMarker === undefined;
    if (isValue) {
      valueMarker = marker;
      clauses.push(word ? `${word} {value}` : "{value}");
    } else clauses.push(word ? `${word} ${marker}` : marker);
  }
  const hasId = /\bID\b/i.test(pattern);
  const hasOf = /\b(OF|WINDOW|DIALOG)\b/i.test(pattern);
  let redefine = `REDEFINE ${command} ${head}`;
  if (clauses.length > 0) redefine += " " + clauses.join(" ");
  if (hasId) redefine += " ID {id}";
  if (hasOf) redefine += " OF {dialog}";
  const cls = /(\w+)\s*\(\s*\)\s*:\s*Re[Dd]efine\b/i.exec(result);
  const valuePrefix = valueMarker ? /^[a-z]/.exec(valueMarker)?.[0] : undefined;
  const properties: ComponentProperty[] = [];
  const inTemplate = new Set(
    redefine
      .replace(/\{\w+\}/g, " ")
      .toUpperCase()
      .split(/[^A-Z0-9_]+/)
      .filter((w) => w),
  );
  for (const group of optionalGroups(rest)) {
    const p = propertyOf(group);
    if (!p || SKIPPED_CLAUSES.has(p.name) || inTemplate.has(p.name)) continue;
    if (!properties.some((x) => x.name === p.name)) properties.push(p);
  }
  return {
    command,
    redefine,
    harbourClass: cls?.[1],
    properties,
    // [<oX> VAR] <uVar> is not: without the object, VAR goes too
    ...(objOpt && !objOpt[1] ? { varOptional: true } : {}),
    ...(valuePrefix ? { valuePrefix } : {}),
    ...(valuePrefix && VALUE_INIT[valuePrefix] ? { valueInit: VALUE_INIT[valuePrefix] } : {}),
  };
}

/** True when a Harbour class is `ancestor` or comes from it. */
function inheritsFrom(
  harbourClass: string | undefined,
  ancestor: string,
  parentOf: (harbourClass: string) => string | undefined,
): boolean {
  let cls = harbourClass?.toLowerCase();
  const seen = new Set<string>();
  while (cls && !seen.has(cls)) {
    if (cls === ancestor) return true;
    seen.add(cls);
    cls = parentOf(cls)?.toLowerCase();
  }
  return false;
}

/** Windows and dialogs are not components of a dialog. */
const NOT_COMPONENTS = new Set(["DIALOG", "WINDOW", "MDICHILD", "MDIWINDOW"]);

/**
 * Reads one `#xcommand DEFINE <NAME> <oObj> ...` rule: a component without
 * a window (a dataset, a search), created by a function.
 */
export function parseDefineRule(rule: string):
  | {
      command: string;
      define: string;
      varPrefix: string;
      properties: ComponentProperty[];
      harbourClass?: string;
    }
  | undefined {
  const m = /^\s*#\s*x?command\s+DEFINE\s+([A-Za-z_]\w*)\s+<(\w+)>(.*?)=>/is.exec(rule);
  if (!m) return undefined;
  const command = m[1].toUpperCase();
  if (NOT_COMPONENTS.has(command)) return undefined;
  const pattern = m[3];
  const properties: ComponentProperty[] = [];
  // clauses outside [] must be written: `TABLE <cTabela> COLUMNS <aColunas>`
  const re = /([A-Za-z_]\w*)\s*<([^>]+)>/g;
  let c: RegExpExecArray | null;
  while ((c = re.exec(requiredPart(pattern)))) {
    const name = c[1].toUpperCase();
    if (SKIPPED_CLAUSES.has(name) || properties.some((x) => x.name === name)) continue;
    const marker = c[2].replace(/[^\w]/g, "");
    const p = markerProperty(name, c[2]);
    const emptyValue = p.kind?.startsWith("text") || p.kind === "list" ? '""' : p.kind === "expression" ? "NIL" : VALUE_INIT[marker[0]] ?? "NIL";
    properties.push({ ...p, required: true, emptyValue });
  }
  for (const group of optionalGroups(pattern)) {
    const p = propertyOf(group);
    if (p && !properties.some((x) => x.name === p.name)) properties.push(p);
  }
  // prefix of the variable from the marker: <oDs> -> oDs
  const marker = m[2];
  const prefix = /^[a-z]+[A-Z]?[a-z]*/.exec(marker)?.[0] ?? "o";
  const created = /(\w+)\s*\(\s*\)\s*:\s*New\b/i.exec(rule.substring(rule.indexOf("=>")));
  return {
    command,
    define: `DEFINE ${command} {var} {clauses}`,
    varPrefix: prefix,
    properties,
    harbourClass: created?.[1],
  };
}

/**
 * Image of a component, from a `// designer-image: file` line in the comments
 * just above its `#xcommand`; the path is relative to the `.ch`.
 */
function imageMarker(lines: string[], ruleLine: number, file: string): string | undefined {
  for (let k = ruleLine - 1; k >= 0 && k >= ruleLine - 8; k--) {
    const line = lines[k].trim();
    if (line === "") continue;
    const m = /^(?:\/\/|\*|&&)\s*designer-image:\s*(.+?)\s*$/i.exec(line);
    if (m) return path.isAbsolute(m[1]) ? m[1] : path.join(path.dirname(file), m[1].replace(/\\/g, path.sep));
    if (!/^(\/\/|\*|&&|\/\*)/.test(line)) break;
  }
  return undefined;
}

/** Names of the `#define` of a source, in order. */
function defineNames(text: string): string[] {
  const names: string[] = [];
  const re = /^\s*#\s*define\s+([A-Za-z_]\w*)\s+\S/gim;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) names.push(m[1]);
  return names;
}

/**
 * Values for a clause from the `#define` of the same file: for `TYPE`, the
 * constants named `<prefix>_TYPE_<value>` or `TYPE_<value>`
 * (`BTN_TYPE_SAVE`, `BTN_TYPE_EXIT`...), with at most one prefix. They are
 * suggestions: the user removes the wrong ones in the JSON.
 */
function definesFor(clause: string, defines: string[]): string[] {
  if (!/^[A-Z][A-Z0-9_]*$/.test(clause)) return [];
  const re = new RegExp(`^(?:[A-Z0-9]+_)?${clause}_[A-Z0-9_]+$`);
  return defines.filter((d) => re.test(d));
}

/**
 * Builds a library from the text of `.ch` files.
 * @param parentOf parent class of a Harbour class (from `CLASS X FROM Y` in
 *        the workspace), to find the Windows class of project components
 */
export function libraryFromCh(
  name: string,
  files: { file: string; text: string }[],
  parentOf: (harbourClass: string) => string | undefined,
): DesignerLibrary {
  const components: DesignerComponent[] = [];
  const byCommand = new Map<string, DesignerComponent>();
  for (const { file, text } of files) {
    const defines = defineNames(text);
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const start = i;
      if (/^\s*#\s*x?command\s+DEFINE\b/i.test(lines[i])) {
        const { text: rule, next } = joinRule(lines, i);
        i = next;
        const parsed = parseDefineRule(rule);
        if (!parsed) continue;
        for (const p of parsed.properties)
          if (!p.values && p.kind === "value") {
            const values = definesFor(p.name, defines);
            if (values.length > 0) p.values = values;
          }
        const existing = byCommand.get(parsed.command);
        if (existing) {
          for (const p of parsed.properties)
            if (!existing.properties!.some((x) => x.name === p.name))
              existing.properties!.push(p);
          continue;
        }
        // a class that comes from TDialog is the dialog of the screen, not
        // a component of the tray
        const isDialog = inheritsFrom(parsed.harbourClass, "tdialog", parentOf);
        const component: DesignerComponent = isDialog
          ? {
              name: parsed.command,
              label: parsed.command,
              className: "",
              dialog: true,
              define: parsed.define,
              activate: `ACTIVATE ${parsed.command} {var} CENTERED`,
              varPrefix: parsed.varPrefix,
              // RESOURCE (NAME) comes from the dialog of the .rc
              properties: parsed.properties.filter((p) => p.name !== "NAME"),
            }
          : {
              name: parsed.command,
              label: parsed.command,
              className: "",
              nonVisual: true,
              define: parsed.define,
              varPrefix: parsed.varPrefix,
              properties: parsed.properties,
            };
        const image = imageMarker(lines, start, file);
        if (image) component.image = image;
        byCommand.set(parsed.command, component);
        components.push(component);
        continue;
      }
      if (!/^\s*#\s*x?command\s+REDEFINE\b/i.test(lines[i])) continue;
      const { text: rule, next } = joinRule(lines, i);
      i = next;
      const parsed = parseRedefineRule(rule);
      if (!parsed) continue;
      for (const p of parsed.properties)
        if (!p.values && p.kind === "value") {
          const values = definesFor(p.name, defines);
          if (values.length > 0) p.values = values;
        }
      const existing = byCommand.get(parsed.command);
      if (existing) {
        // more rules of the same command: add the clauses they have
        for (const p of parsed.properties)
          if (!existing.properties!.some((x) => x.name === p.name))
            existing.properties!.push(p);
        continue;
      }
      let known: (typeof KNOWN_CLASSES)[string] | undefined;
      let cls = parsed.harbourClass?.toLowerCase();
      const seen = new Set<string>();
      while (cls && !known && !seen.has(cls)) {
        seen.add(cls);
        known = KNOWN_CLASSES[cls];
        if (!known) cls = parentOf(cls)?.toLowerCase();
      }
      const className = known?.className ?? "";
      const component: DesignerComponent = {
        name: parsed.command,
        label: parsed.command,
        className,
        style: known?.style ?? "WS_CHILD | WS_VISIBLE | WS_TABSTOP",
        width: known?.width ?? 100,
        height: known?.height ?? 14,
        icon: known?.icon ?? "symbol-misc",
        redefine: parsed.redefine,
        varPrefix: varPrefixFor(parsed.command, className),
      };
      if (known?.styleMatch) component.styleMatch = known.styleMatch;
      if (parsed.varOptional) component.varOptional = true;
      if (parsed.valuePrefix) {
        component.valuePrefix = parsed.valuePrefix;
        if (parsed.valueInit) component.valueInit = parsed.valueInit;
      }
      if (className === "Static") component.skeleton = false;
      component.properties = parsed.properties;
      const image = imageMarker(lines, start, file);
      if (image) component.image = image;
      byCommand.set(parsed.command, component);
      components.push(component);
    }
  }
  return { name, components };
}

/** Files of a pattern where only the file name may have `*` and `?`. */
export function expandPattern(pattern: string): string[] {
  const dir = path.dirname(pattern);
  const name = path.basename(pattern);
  if (!/[*?]/.test(name)) return fs.existsSync(pattern) ? [pattern] : [];
  const re = new RegExp(
    "^" +
      name
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/\?/g, ".") +
      "$",
    "i",
  );
  let entries: string[];
  try {
    entries = fs.readdirSync(dir);
  } catch {
    return [];
  }
  return entries
    .filter((e) => re.test(e))
    .sort()
    .map((e) => path.join(dir, e));
}

