/**
 * The `.prg` of a screen: the function that opens the dialog of a `.rc`
 * (DEFINE DIALOG ... RESOURCE, the REDEFINE of the controls) and the
 * functions that create its non-visual components (datasets).
 *
 * The part written by the designer is between two marks, so it can be
 * written again when the screen changes; the code around it is the user's:
 *
 *     FUNCTION TELA_CADASTRO()
 *
 *         // designer:begin TELA_CADASTRO
 *         LOCAL oDlg
 *         ...
 *         REDEFINE EXGET ... ID 101 OF oDlg
 *         // designer:end
 *
 *         ACTIVATE DIALOG oDlg CENTERED
 *
 *     RETURN NIL
 */
import {
  allComponents,
  clauseList,
  clausesMatch,
  codeOf,
  componentOf,
  ControlGroup,
  createdInFunction,
  DesignerComponent,
  DesignerLibrary,
  dialogCode,
  EntryPoint,
  functionNameOf,
  ScreenNames,
  variableName,
} from "./library";
import {
  isFolder,
  listValues,
  option,
  pageNames,
  RcControl,
  RcDialog,
  unquote,
} from "./rcModel";

export interface PrgOptions {
  /** name of the function that opens the dialog */
  functionName: string;
  /** lines of the comment above the function (already translated) */
  comment: string[];
  /** variable of the dialog */
  dialogVar: string;
  eol: string;
  /** word of the comment above the controls of each tab (`// Tab 2 - Address`), already translated */
  pageLabel?: string;
}

const INDENT = "    ";

export function beginMark(dialogName: string): string {
  return `// designer:begin ${dialogName}`;
}

export const END_MARK = "// designer:end";

/** `#include` lines needed by the components of the dialog. */
export function includesOf(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  allDialogs: RcDialog[] = [dialog],
): string[] {
  const used = new Set<string>();
  for (const c of screenControls(dialog, allDialogs)) if (c.component) used.add(c.component.toLowerCase());
  const includes: string[] = [];
  const add = (inc: string) => {
    if (!includes.some((i) => i.toLowerCase() === inc.toLowerCase())) includes.push(inc);
  };
  for (const lib of libraries) {
    if (!lib.components.some((c) => used.has(c.name.toLowerCase()))) continue;
    for (const inc of lib.includes ?? []) add(inc);
  }
  // the include of a library usually brings FiveWin; without one, FiveWin
  if (includes.length === 0) includes.push("fivewin.ch");
  // then the includes of the components themselves (dtpicker.ch, richedit.ch)
  for (const c of allComponents(libraries).map((x) => x.component))
    if (used.has(c.name.toLowerCase())) for (const inc of c.includes ?? []) add(inc);
  return includes;
}

/** Controls of the screen: the dialog and the pages of its folders (and of the folders inside them). */
function screenControls(dialog: RcDialog, allDialogs: RcDialog[]): RcControl[] {
  const seen = new Set<RcDialog>([dialog]);
  const queue = [dialog];
  const controls: RcControl[] = [];
  while (queue.length > 0) {
    const owner = queue.shift()!;
    for (const c of owner.controls) {
      controls.push(c);
      if (!isFolder(c)) continue;
      for (const name of pageNames(c, owner.name)) {
        const page = allDialogs.find((d) => d.name.toLowerCase() === name.toLowerCase());
        if (page && !seen.has(page)) {
          seen.add(page);
          queue.push(page);
        }
      }
    }
  }
  return controls;
}

/** Setup lines of the components of the screen (`setup`), once each, before the dialog is created. */
function setupLines(dialog: RcDialog, libraries: DesignerLibrary[], allDialogs: RcDialog[]): string[] {
  const lines: string[] = [];
  for (const c of screenControls(dialog, allDialogs)) {
    if (!c.component) continue;
    for (const line of componentOf(c, libraries)?.setup ?? []) if (!lines.includes(line)) lines.push(line);
  }
  return lines;
}

/**
 * Component of the dialog itself: the one chosen in the designer, or the
 * `default` dialog component of the libraries (EXDIALOG), or none (DIALOG).
 */
export function dialogComponentOf(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
): DesignerComponent | undefined {
  const all = allComponents(libraries).map((c) => c.component).filter((c) => c.dialog);
  if (dialog.component === "DIALOG") return undefined;
  if (dialog.component)
    return all.find((c) => c.name.toLowerCase() === dialog.component!.toLowerCase());
  return all.find((c) => c.default);
}

/** `DEFINE DIALOG` line of the dialog, or the `DEFINE` of its dialog component. */
export function defineLine(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  dialogVar: string,
): string {
  const component = dialogComponentOf(dialog, libraries);
  const caption = unquote(option(dialog, "CAPTION") ?? "");
  const props = { ...(dialog.props ?? {}) };
  // TITLE is a text clause (typed without quotes) unless the library says otherwise
  const titleProperty = component?.properties?.find((p) => p.name.toUpperCase() === "TITLE") ?? {
    name: "TITLE",
    kind: "text" as const,
  };
  const title = props.TITLE
    ? codeOf(titleProperty, props.TITLE.trim())
    : caption
      ? `"${caption.replace(/"/g, "'")}"`
      : "";
  delete props.TITLE;
  const head = `RESOURCE "${dialog.name}"` + (title ? ` TITLE ${title}` : "");
  if (!component) return `DEFINE DIALOG ${dialogVar} ${head}`;
  const fake = { props } as unknown as RcControl;
  const clauses = [head, ...clauseList(fake, component)].join(" ");
  const template = component.define ?? `DEFINE ${component.name} {var} {clauses}`;
  return template.replace(/\{var\}/g, dialogVar).replace("{clauses}", clauses).replace(/\s{2,}/g, " ").trim();
}

/** `ACTIVATE DIALOG` line of the dialog, or the `ACTIVATE` of its dialog component. */
export function activateLine(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  dialogVar: string,
): string {
  const component = dialogComponentOf(dialog, libraries);
  return (component?.activate ?? "ACTIVATE DIALOG {var} CENTERED").replace(/\{var\}/g, dialogVar);
}

/**
 * Controls of the dialog, with the DIALOGS of the folders that do not find
 * their pages by name, and the groups of the controls of each page. A folder
 * inside a page is handled the same way: its pages come right after the page
 * that holds it, so the folder exists before its pages are used.
 */
export function screenGroups(
  dialog: RcDialog,
  allDialogs: RcDialog[],
  libraries: DesignerLibrary[],
  pageLabel = "Tab",
  names: ScreenNames = new ScreenNames(),
): { controls: RcControl[]; pages: ControlGroup[] } {
  const pages: ControlGroup[] = [];
  const seen = new Set<string>([dialog.name.toLowerCase()]);
  const withPages = (owner: RcDialog, ownerControls: RcControl[], titlePrefix: string): RcControl[] =>
    ownerControls.map((c) => {
      if (!isFolder(c)) return c;
      const component = componentOf(c, libraries);
      const pageList = pageNames(c, owner.name);
      const prompts = listValues(c.props?.PROMPT ?? c.props?.PROMPTS ?? c.props?.ITEMS);
      const folderVar = names.varOf(c, component);
      pageList.forEach((name, i) => {
        const page = allDialogs.find((d) => d.name.toLowerCase() === name.toLowerCase());
        // a page used twice (or the dialog itself) would loop forever
        if (!page || seen.has(page.name.toLowerCase())) return;
        seen.add(page.name.toLowerCase());
        const title =
          titlePrefix + `${pageLabel} ${i + 1}` + (prompts[i] ? ` - ${prompts[i].replace(/&/g, "")}` : "");
        const group: ControlGroup = {
          controls: [],
          dialogVar: (component?.pageExpression ?? "{var}:aDialogs[ {n} ]")
            .replace(/\{var\}/g, folderVar)
            .replace(/\{n\}/g, String(i + 1)),
          title,
        };
        pages.push(group);
        group.controls = withPages(page, page.controls, title + " / ");
        group.source = page.controls;
      });
      const hasDialogs = !!(c.props?.DIALOGS || c.props?.DIALOG || c.props?.PAGES);
      if (component?.pagesByName || hasDialogs || pageList.length === 0) return c;
      const copy = { ...c, props: { ...(c.props ?? {}), DIALOGS: pageList.map((n) => `'${n}'`).join(", ") } };
      names.same(copy, c);
      return copy;
    });
  const controls = withPages(dialog, dialog.controls, "");
  return { controls, pages };
}

/** The non-visual component that opens the screen: its `entryPoint` with `when` matched. */
export function entryPointOf(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
): { item: RcControl; component: DesignerComponent; rule: EntryPoint } | undefined {
  for (const item of dialog.controls) {
    if (item.kind !== "NONVISUAL") continue;
    const component = componentOf(item, libraries);
    const rule = component?.entryPoint;
    if (component && rule && clausesMatch(rule.when, item.props ?? {})) return { item, component, rule };
  }
  return undefined;
}

/** Names of the parameters of the function of the screen (`nAcao, hDados` -> both). */
export const entryParameters = (rule: EntryPoint): string[] =>
  rule.parameters.split(",").map((p) => p.trim()).filter((p) => p);

/**
 * The dialog with the empty clauses filled by the entry point: the clauses
 * of the component (`fill`) and of the dialog (`dialog`). `{function}` is the
 * function of the screen and `{CLAUSE}` a clause of the component; a value
 * that needs one of them while it is empty is left out.
 */
function withEntryPoint(
  dialog: RcDialog,
  entry: { item: RcControl; rule: EntryPoint },
  functionName: string,
): RcDialog {
  const valueOf = (props: Record<string, string>, name: string) => {
    const key = Object.keys(props).find((k) => k.toUpperCase() === name.toUpperCase());
    return key === undefined ? "" : (props[key] ?? "").trim();
  };
  const expand = (template: string): string | undefined => {
    let missing = false;
    const value = template.replace(/\{(\w+)\}/g, (_m, name: string) => {
      const found = name === "function" ? functionName : valueOf(entry.item.props ?? {}, name);
      if (!found) missing = true;
      return found;
    });
    return missing ? undefined : value;
  };
  const filled = (props: Record<string, string>, fill: Record<string, string> | undefined) => {
    const out = { ...props };
    for (const [clause, template] of Object.entries(fill ?? {})) {
      if (valueOf(out, clause)) continue;
      const value = expand(template);
      if (value !== undefined) out[clause] = value;
    }
    return out;
  };
  const item = { ...entry.item, props: filled(entry.item.props ?? {}, entry.rule.fill) };
  return {
    ...dialog,
    props: filled(dialog.props ?? {}, entry.rule.dialog),
    controls: dialog.controls.map((c) => (c === entry.item ? item : c)),
  };
}

/**
 * Lines of the region written by the designer (without indentation). With a
 * non-visual component that opens the screen (`entryPoint`), the region
 * activates it and returns when the first parameter of the function is NIL;
 * `functionName` fills the clauses that call the function again.
 */
export function regionLines(
  original: RcDialog,
  libraries: DesignerLibrary[],
  dialogVar: string,
  allDialogs: RcDialog[] = [original],
  pageLabel = "Tab",
  functionName = "",
): string[] {
  const entry = entryPointOf(original, libraries);
  const dialog = entry ? withEntryPoint(original, entry, functionName) : original;
  // one set of names for the whole screen: the dialog and its pages
  const names = new ScreenNames();
  if (entry) names.reserve(...entryParameters(entry.rule));
  const groups = screenGroups(dialog, allDialogs, libraries, pageLabel, names);
  const code = dialogCode(groups.controls, libraries, dialogVar, groups.pages, names);
  const locals: string[] = [`LOCAL ${dialogVar}`];
  const rest: string[] = [];
  let inLocals = true;
  for (const line of code.lines) {
    if (inLocals && (line.startsWith("LOCAL ") || line === "")) {
      if (line) locals.push(line);
      continue;
    }
    inLocals = false;
    rest.push(line);
  }
  const define = defineLine(dialog, libraries, dialogVar);
  // the non-visual components are created before the dialog, which may use them
  const defines = code.defines.flatMap((d) => [...d, ""]);
  // called without the parameters: the component (a search) is the entry of the screen
  const entryLines = entry
    ? [
        `IF ${entryParameters(entry.rule)[0]} == NIL`,
        INDENT + entry.rule.activate.replace(/\{var\}/g, entry.item.id),
        INDENT + "RETURN NIL",
        "ENDIF",
        "",
      ]
    : [];
  // the class of some controls must exist before the dialog is created (RICHEDIT)
  const setup = setupLines(dialog, libraries, allDialogs);
  return [...locals, "", ...defines, ...entryLines, ...(setup.length ? [...setup, ""] : []), define, ...(rest.length ? ["", ...rest] : [])];
}

/** Functions that create the non-visual components. */
export function functionsOf(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  dialogVar: string,
): { name: string; lines: string[] }[] {
  // the non-visual components are in the dialog, not in the pages
  const all = allComponents(libraries).map((c) => c.component);
  const code = dialogCode(dialog.controls, libraries, dialogVar);
  const componentOfItem = (item: RcControl) =>
    all.find((c) => c.name.toLowerCase() === (item.component ?? "").toLowerCase());
  const items = dialog.controls.filter(
    (c) => c.kind === "NONVISUAL" && createdInFunction(componentOfItem(c)),
  );
  return code.functions.map((lines, i) => ({
    name: functionNameOf(
      items[i],
      all.find((c) => c.name.toLowerCase() === (items[i].component ?? "").toLowerCase()),
    ),
    lines,
  }));
}

/** A whole new `.prg` for the dialog. */
export function newPrg(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  opts: PrgOptions,
  allDialogs: RcDialog[] = [dialog],
): string {
  const out: string[] = [];
  for (const inc of includesOf(dialog, libraries, allDialogs)) out.push(`#include "${inc}"`);
  out.push("", ...screenFunctionLines(dialog, libraries, opts, allDialogs));
  for (const f of functionsOf(dialog, libraries, opts.dialogVar)) out.push("", ...f.lines);
  out.push("");
  return out.join(opts.eol);
}

/** The function that opens the screen: comment, `FUNCTION`, the region of the designer, ACTIVATE. */
function screenFunctionLines(
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  opts: PrgOptions,
  allDialogs: RcDialog[],
): string[] {
  return [
    "/**",
    ...opts.comment.map((l) => (l ? INDENT + l : l)),
    "*/",
    `FUNCTION ${opts.functionName}(${parametersText(dialog, libraries)})`,
    "",
    INDENT + beginMark(dialog.name),
    ...regionLines(dialog, libraries, opts.dialogVar, allDialogs, opts.pageLabel, opts.functionName).map((l) => (l ? INDENT + l : l)),
    INDENT + END_MARK,
    "",
    INDENT + activateLine(dialog, libraries, opts.dialogVar),
    "",
    "RETURN NIL",
  ];
}

/** Parameters of the function of the screen, as written between the parentheses: ` nAcao, hDados ` or empty. */
function parametersText(dialog: RcDialog, libraries: DesignerLibrary[]): string {
  const entry = entryPointOf(dialog, libraries);
  return entry ? ` ${entryParameters(entry.rule).join(", ")} ` : "";
}

/** A `FUNCTION` / `PROCEDURE` (static or not) with this name in the text. */
export function hasRoutine(text: string, name: string): boolean {
  const re = new RegExp(`^\\s*(?:static\\s+)?(?:function|procedure)\\s+${name}\\b`, "im");
  return re.test(text);
}

/**
 * Adds the screen to an existing `.prg` that has no region of it: the
 * `#include` lines it is missing (after the ones of the file), the function
 * that opens the screen at the end, and the functions of the non-visual
 * components (a function of the file with the same name is written again,
 * as an update does). The code already in the file is kept.
 */
export function addScreenFunction(
  text: string,
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  opts: PrgOptions,
  allDialogs: RcDialog[] = [dialog],
): string {
  const lines = text.split(/\r?\n/);
  addMissingIncludes(lines, includesOf(dialog, libraries, allDialogs));
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();
  if (lines.length > 0) lines.push("");
  lines.push(...screenFunctionLines(dialog, libraries, opts, allDialogs), "");
  return updatePrg(lines.join(opts.eol), dialog, libraries, opts, allDialogs) ?? lines.join(opts.eol);
}

/**
 * Adds, in place, the `#include` lines the text does not have yet: after its
 * last `#include`, or at the top.
 */
function addMissingIncludes(lines: string[], includes: string[]): void {
  const has = (inc: string) =>
    lines.some((l) => new RegExp(`^\\s*#\\s*include\\s*["<]${inc.replace(/[.\\]/g, "\\$&")}[">]`, "i").test(l));
  const missing = includes.filter((inc) => !has(inc)).map((inc) => `#include "${inc}"`);
  if (missing.length === 0) return;
  let last = -1;
  lines.forEach((l, i) => {
    if (/^\s*#\s*include\b/i.test(l)) last = i;
  });
  if (last >= 0) lines.splice(last + 1, 0, ...missing);
  else lines.unshift(...missing, "");
}

/** `#include` lines of the components of the screen themselves (`includes`), without those of the libraries. */
function componentIncludes(dialog: RcDialog, libraries: DesignerLibrary[], allDialogs: RcDialog[]): string[] {
  const includes: string[] = [];
  for (const c of screenControls(dialog, allDialogs)) {
    if (!c.component) continue;
    for (const inc of componentOf(c, libraries)?.includes ?? [])
      if (!includes.some((i) => i.toLowerCase() === inc.toLowerCase())) includes.push(inc);
  }
  return includes;
}

const ROUTINE = /^\s*(?:static\s+|init\s+|exit\s+)?(?:function|procedure|method|class)\b/i;

/** Lines [start, end] of a `FUNCTION name(` in the text, or undefined. */
function findFunction(lines: string[], name: string): [number, number] | undefined {
  const re = new RegExp(`^\\s*(?:static\\s+)?function\\s+${name}\\s*\\(`, "i");
  const start = lines.findIndex((l) => re.test(l));
  if (start < 0) return undefined;
  let end = lines.length - 1;
  for (let k = start + 1; k < lines.length; k++)
    if (ROUTINE.test(lines[k])) {
      end = k - 1;
      break;
    }
  // the function ends at its last RETURN; blank lines and comments after it stay
  while (end > start && !/^\s*return\b/i.test(lines[end])) end--;
  return [start, end];
}

/**
 * Writes the region and the functions of the designer again in an existing
 * `.prg`. Returns undefined when the text has no region of this dialog.
 */
export function updatePrg(
  text: string,
  dialog: RcDialog,
  libraries: DesignerLibrary[],
  opts: PrgOptions,
  allDialogs: RcDialog[] = [dialog],
): string | undefined {
  const lines = text.split(/\r?\n/);
  const begin = lines.findIndex((l) => l.trim() === beginMark(dialog.name));
  if (begin < 0) return undefined;
  let end = -1;
  for (let k = begin + 1; k < lines.length; k++)
    if (lines[k].trim() === END_MARK) {
      end = k;
      break;
    }
  if (end < 0) return undefined;
  const indent = /^\s*/.exec(lines[begin])?.[0] ?? INDENT;
  // the function that holds the region: its name fills the clauses that call it again,
  // and a function without parameters gets the ones of the entry point
  let functionName = opts.functionName;
  for (let k = begin - 1; k >= 0; k--) {
    const header = /^(\s*(?:static\s+)?function\s+)(\w+)\s*\(([^)]*)\)/i.exec(lines[k]);
    if (!header && !ROUTINE.test(lines[k])) continue;
    if (header) {
      functionName = functionName || header[2];
      const parameters = parametersText(dialog, libraries);
      if (parameters && header[3].trim() === "") lines[k] = lines[k].replace(/\(\s*\)/, `(${parameters})`);
    }
    break;
  }
  const region = regionLines(dialog, libraries, opts.dialogVar, allDialogs, opts.pageLabel, functionName).map((l) =>
    l ? indent + l : l,
  );
  lines.splice(begin + 1, end - begin - 1, ...region);
  // a component now created in the screen function: its old generated function goes away
  for (const item of dialog.controls.filter((c) => c.kind === "NONVISUAL"))
    if (!createdInFunction(componentOf(item, libraries))) removeGeneratedFunction(lines, item.id);
  for (const f of functionsOf(dialog, libraries, opts.dialogVar)) {
    const found = findFunction(lines, f.name);
    if (found) lines.splice(found[0], found[1] - found[0] + 1, ...f.lines);
    else {
      while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();
      lines.push("", ...f.lines, "");
    }
  }
  // a component dropped after the .prg was made may need an include of its own (dtpicker.ch)
  addMissingIncludes(lines, componentIncludes(dialog, libraries, allDialogs));
  return lines.join(opts.eol);
}

/**
 * Removes, in place, a STATIC FUNCTION written by an older designer to create
 * the non-visual component `variable`: only when it has exactly that shape
 * (`LOCAL var`, `DEFINE ... var ...` with its continuation lines,
 * `RETURN var`), so a function written by hand is never touched.
 */
export function removeGeneratedFunction(lines: string[], variable: string): void {
  const v = variable.toLowerCase();
  for (let start = 0; start < lines.length; start++) {
    if (!/^\s*static\s+function\s+\w+\s*\(\s*\)\s*$/i.test(lines[start])) continue;
    let k = start + 1;
    const next = () => {
      while (k < lines.length && lines[k].trim() === "") k++;
      return k < lines.length ? lines[k].trim() : "";
    };
    if (next().toLowerCase() !== `local ${v}`) continue;
    k++;
    const define = next();
    if (!/^define\s/i.test(define) || !new RegExp(`\\b${v}\\b`, "i").test(define)) continue;
    while (k < lines.length && lines[k].trimEnd().endsWith(";")) k++;
    k++;
    if (next().toLowerCase() !== `return ${v}`) continue;
    let from = start;
    // the blank line before the function goes too
    if (from > 0 && lines[from - 1].trim() === "") from--;
    lines.splice(from, k - from + 1);
    return;
  }
}

/** Default name of the function of a dialog: the dialog name. */
export function defaultFunctionName(dialogName: string): string {
  return /^[A-Za-z_]\w*$/.test(dialogName) ? dialogName : "Screen" + dialogName.replace(/\W/g, "");
}
