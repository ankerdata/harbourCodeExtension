import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { localize } from "../messageBundle";
import { applyToRc, ClauseChange, compareRegion, dialogVarOf, regionOf, shownCode } from "./prgSync";
import { checkRc, checkScreen } from "./screenChecks";
import { controlProblems, problemMessage, ScreenDiagnostics } from "./screenDiagnostics";
import {
  newDialogText,
  newPageText,
  parseRc,
  RcDialog,
  removeFolderTab,
  writeDialog,
} from "./rcModel";
import {
  ScreenNames,
  BUILTIN_LIBRARIES,
  codeWithDefines,
  DesignerLibrary,
  dialogCode,
  mergeGenerated,
  validateLibrary,
} from "./library";
import { expandPattern, libraryFromCh } from "./chLibrary";
import {
  addScreenFunction,
  beginMark,
  defaultFunctionName,
  hasRoutine,
  END_MARK,
  functionsOf,
  newPrg,
  regionLines,
  screenGroups,
  updatePrg,
} from "./prgCode";
import { idNumbering, normalizeIdGroups } from "./idGroups";

const VIEW_TYPE = "harbour.rcDesigner";

/** Keys of the texts used by the designer page. */
/** Order of a panel of the designer: `original`, `ascending` or `descending`. */
function panelOrder(value: unknown): "original" | "ascending" | "descending" {
  return value === "ascending" || value === "descending" ? value : "original";
}

/** When the designer shows the measurements: `drag` (the default), `selected`, `alt` or `off`. */
export function measurementMode(value: unknown): "drag" | "selected" | "alt" | "off" {
  return value === "selected" || value === "alt" || value === "off" ? value : "drag";
}

/** Unit of the measurements: `pixels` of the program (the default) or `dialog` units of the .rc. */
export function measurementUnit(value: unknown): "pixels" | "dialog" {
  return value === "dialog" ? "dialog" : "pixels";
}

const UI_KEYS = [
  "goTo",
  "goToHint",
  "order",
  "orderOriginal",
  "orderAscending",
  "orderDescending",
  "paletteGroups",
  "measurements",
  "measureDrag",
  "measureSelected",
  "measureAlt",
  "measureOff",
  "measureUnit",
  "measureUnitPixels",
  "measureUnitDialog",
  "dialog",
  "problems",
  "palette",
  "properties",
  "search",
  "noDialog",
  "alignLeft",
  "alignRight",
  "alignTop",
  "alignBottom",
  "sameWidth",
  "sameHeight",
  "centerHorizontally",
  "grid",
  "tabOrder",
  "tabOrderHint",
  "zoomIn",
  "zoomOut",
  "copyRedefine",
  "insertRedefine",
  "dialogVariable",
  "component",
  "text",
  "id",
  "className",
  "style",
  "exStyle",
  "left",
  "top",
  "width",
  "height",
  "name",
  "caption",
  "font",
  "variable",
  "redefine",
  "none",
  "selectedControls",
  "delete",
  "libraries",
  "clauses",
  "nonVisual",
  "functionName",
  "define",
  "generatePrg",
  "openPrg",
  "prgFiles",
  "newPrgFile",
  "orderedAdd",
  "orderedType",
  "moveUp",
  "moveDown",
  "removeItem",
  "noVariable",
  "page",
  "pageHint",
  "automatic",
  "screenComponent",
  "typeText",
  "typeTextList",
  "typeNumber",
  "typeDate",
  "typeLogical",
  "typeObject",
  "typeArray",
  "typeBlock",
  "typeAny",
  "tabs",
  "clearSearch",
  "tabOrderListHint",
  "moveUp",
  "moveDown",
  "textAlign",
  "textAlignDefault",
  "textAlignLeft",
  "textAlignCenter",
  "textAlignRight",
  "panelsLeft",
  "panelsRight",
  "panelsStacked",
  "panelsTabs",
  "tabTextHint",
  "editPage",
  "removeTab",
  "addTab",
  "newTab",
  "typeList",
  "textHint",
  "textListHint",
  "textTip",
];

function uiStrings(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const k of UI_KEYS) result[k] = localize("harbour.designer.ui." + k);
  return result;
}

function workspaceFolderOf(uri: vscode.Uri): string | undefined {
  return (
    vscode.workspace.getWorkspaceFolder(uri)?.uri.fsPath ??
    vscode.workspace.workspaceFolders?.[0]?.uri.fsPath
  );
}

/**
 * Text of a JSON file saved as UTF-8 or, in workspaces that use another
 * encoding (`files.encoding: windows1252`), as Latin-1.
 */
function readJsonText(file: string): string {
  const bytes = fs.readFileSync(file);
  const utf8 = bytes.toString("utf8");
  return utf8.includes("\uFFFD") ? bytes.toString("latin1") : utf8;
}

/**
 * JSON with the characters outside ASCII written as `\u00e9`, so the file
 * reads the same whatever the encoding of the workspace.
 */
export function asciiJson(value: unknown): string {
  return (
    JSON.stringify(value, null, 2).replace(
      /[\u0080-\uffff]/g,
      (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
    ) + "\n"
  );
}

/** A path of a setting or library: absolute, or relative to `base`. */
function resolvePath(p: string, base: string | undefined, root: string | undefined): string {
  const expanded = p.replace(/\$\{workspaceFolder\}/g, root ?? "");
  return path.isAbsolute(expanded) || !base ? expanded : path.join(base, expanded);
}

/** `CLASS X FROM Y` of the `.prg` files of some folders (and subfolders). */
async function parentsInFolders(folders: string[]): Promise<Record<string, string>> {
  const parents: Record<string, string> = {};
  const pending = [...folders];
  while (pending.length > 0) {
    const dir = pending.pop()!;
    let entries: fs.Dirent[];
    try {
      entries = await fs.promises.readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) pending.push(full);
      else if (/\.prg$/i.test(e.name)) addParents(await fs.promises.readFile(full, "latin1"), parents);
    }
  }
  return parents;
}

function addParents(text: string, parents: Record<string, string>): void {
  if (!/\bclass\b/i.test(text)) return;
  const re = /^\s*(?:create\s+)?class\s+(\w+)\s+(?:from|inherit)\s+(\w+)/gim;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) parents[m[1].toLowerCase()] = m[2];
}

let workspaceParentsCache: Promise<Record<string, string>> | undefined;

/** Library of a JSON file, with its components generated from `generateFrom`. */
async function readLibrary(
  file: string,
  root: string | undefined,
  problems: string[],
): Promise<DesignerLibrary | undefined> {
  let lib: DesignerLibrary;
  try {
    lib = JSON.parse(readJsonText(file)) as DesignerLibrary;
  } catch (e) {
    problems.push(`${file}: ${(e as Error).message}`);
    return undefined;
  }
  const errors = validateLibrary(lib);
  if (errors.length > 0) {
    problems.push(`${file}: ${errors.join("; ")}`);
    return undefined;
  }
  lib.source = file;
  // images written in the JSON are relative to the library file
  const libDir = path.dirname(file);
  for (const c of lib.components)
    if (c.image && !path.isAbsolute(c.image)) c.image = path.join(libDir, c.image);
  if (!lib.generateFrom || lib.generateFrom.length === 0) return lib;
  const base = path.dirname(file);
  const chFiles = lib.generateFrom.flatMap((p) => expandPattern(resolvePath(p, root ?? base, root)));
  if (chFiles.length === 0) problems.push(`${file}: generateFrom: no .ch found`);
  const parents = lib.classPaths?.length
    ? await parentsInFolders(lib.classPaths.map((p) => resolvePath(p, root ?? base, root)))
    : await (workspaceParentsCache ??= workspaceParents());
  const generated = libraryFromCh(
    lib.name,
    chFiles.map((f) => ({ file: f, text: fs.readFileSync(f, "latin1") })),
    (c) => parents[c],
  );
  lib.components = mergeGenerated(generated.components, lib.components, lib.exclude);
  // the dialog of the screen (dialog: true) and the non-visual components have no Windows class
  for (const c of lib.components)
    if (!c.className && !c.nonVisual && !c.dialog)
      problems.push(`${file}: ${c.name}: "className" is missing`);
  return lib;
}

/** Built-in libraries plus the ones of `harbour.designer.libraries`. */
async function loadLibraries(resource: vscode.Uri): Promise<{
  libraries: DesignerLibrary[];
  problems: string[];
}> {
  const libraries = [...BUILTIN_LIBRARIES];
  const problems: string[] = [];
  const config = vscode.workspace.getConfiguration("harbour", resource);
  const paths = config.get<string[]>("designer.libraries", []);
  const root = workspaceFolderOf(resource);
  for (const p of paths) {
    const lib = await readLibrary(resolvePath(p, root, root), root, problems);
    if (lib) libraries.push(lib);
  }
  return { libraries, problems };
}

/** Open designers, refreshed when a library or a `.ch` changes. */
const openDesigners = new Set<() => void>();

/** Problems of the screens (`.rc` and `.prg`) in the Problems panel. */
let screenDiagnostics: ScreenDiagnostics | undefined;

/** The visual editor of the dialogs of a `.rc` file. */
export class RcDesignerProvider implements vscode.CustomTextEditorProvider {
  constructor(private readonly context: vscode.ExtensionContext) {}

  resolveCustomTextEditor(
    document: vscode.TextDocument,
    panel: vscode.WebviewPanel,
  ): void {
    const media = vscode.Uri.joinPath(this.context.extensionUri, "designer");
    const codicons = vscode.Uri.joinPath(
      this.context.extensionUri,
      "node_modules",
      "@vscode/codicons",
      "dist",
    );
    // images of the components can be anywhere in the workspace
    const roots = [media, codicons, ...(vscode.workspace.workspaceFolders ?? []).map((f) => f.uri)];
    panel.webview.options = {
      enableScripts: true,
      localResourceRoots: roots,
    };
    panel.webview.html = this.html(panel.webview, media, codicons);

    let shownProblems = "";
    const post = async () => {
      const { libraries, problems } = await loadLibraries(document.uri);
      const joined = problems.join("\n");
      if (joined && joined !== shownProblems)
        vscode.window.showWarningMessage(
          localize("harbour.designer.libraryProblem", joined),
        );
      shownProblems = joined;
      // images become webview addresses; missing ones fall back to the universal image
      for (const lib of libraries)
        for (const c of lib.components) {
          const comp = c as typeof c & { imageUri?: string };
          comp.imageUri =
            c.image && fs.existsSync(c.image)
              ? panel.webview.asWebviewUri(vscode.Uri.file(c.image)).toString()
              : undefined;
        }
      const dialogs = parseRc(document.getText());
      // the components of Windows / FiveWin get their names in the language of VS Code
      const shownLibraries = libraries.map((lib) =>
        lib.source === "built-in" ? { ...lib, components: lib.components.map((c) => ({ ...c, label: builtinLabel(c) })) } : lib,
      );
      // errors that would only show up when the program opens the screen
      const screenProblems = checkRc(dialogs, libraries);
      screenDiagnostics?.setRc(document, dialogs, screenProblems);
      panel.webview.postMessage({
        type: "model",
        dialogs,
        problems: controlProblems(screenProblems),
        libraries: shownLibraries,
        universalImage: panel.webview
          .asWebviewUri(vscode.Uri.joinPath(media, "component.svg"))
          .toString(),
        strings: uiStrings(),
        layout: {
          side: vscode.workspace.getConfiguration("harbour.designer").get<string>("panelSide", "right"),
          mode: vscode.workspace.getConfiguration("harbour.designer").get<string>("panelLayout", "stacked"),
        },
        // the first id of each kind of control, and the order of the panels
        idGroups: normalizeIdGroups(vscode.workspace.getConfiguration("harbour.designer").get("idGroups")),
        idNumbering: idNumbering(vscode.workspace.getConfiguration("harbour.designer").get("idNumbering")),
        order: {
          palette: panelOrder(vscode.workspace.getConfiguration("harbour.designer").get("paletteOrder")),
          paletteGroups: vscode.workspace.getConfiguration("harbour.designer").get<boolean>("paletteGroups", true) !== false,
          properties: panelOrder(vscode.workspace.getConfiguration("harbour.designer").get("propertiesOrder")),
        },
        measurements: {
          mode: measurementMode(vscode.workspace.getConfiguration("harbour.designer").get("measurements")),
          unit: measurementUnit(vscode.workspace.getConfiguration("harbour.designer").get("measurementUnit")),
        },
        fileName: path.basename(document.fileName),
      });
    };

    let timer: NodeJS.Timeout | undefined;
    const changes = vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document.uri.toString() !== document.uri.toString()) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(post, 150);
    });
    const config = vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("harbour.designer")) post();
    });
    const refresh = () => post();
    openDesigners.add(refresh);
    // the dialog variable typed in the toolbar, for the update after a save
    let dialogVar = "oDlg";
    const saves = vscode.workspace.onDidSaveTextDocument((saved) => {
      if (saved.uri.toString() === document.uri.toString())
        void updatePrgsAfterSave(document, dialogVar);
    });
    panel.onDidDispose(() => {
      changes.dispose();
      config.dispose();
      saves.dispose();
      openDesigners.delete(refresh);
    });

    panel.webview.onDidReceiveMessage(async (m) => {
      try {
        await handle(m);
      } catch (error) {
        // an error of a button of the designer is shown, never lost
        vscode.window.showErrorMessage(localize("harbour.designer.actionFailed", String((error as Error)?.message ?? error)));
      }
    });
    const handle = async (m: { type: string; [key: string]: any }): Promise<void> => {
      if (typeof m.dialogVar === "string" && /^[A-Za-z_]\w*$/.test(m.dialogVar)) dialogVar = m.dialogVar;
      switch (m.type) {
        case "ready":
          post();
          break;
        case "update":
          await this.updateDialog(document, m.index, m.dialog as RcDialog);
          break;
        case "updateMany":
          await writeDialogsTo(document, m.dialogs as { index: number; dialog: RcDialog }[]);
          break;
        case "copyRedefine":
        case "insertRedefine": {
          const all = parseRc(document.getText());
          const dialog = all[m.index];
          if (!dialog) return;
          const { libraries } = await loadLibraries(document.uri);
          const dialogVar = m.dialogVar || "oDlg";
          // the names of the whole screen, so a selection gets the same ones as the .prg
          const names = new ScreenNames();
          const groups = screenGroups(dialog, all, libraries, localize("harbour.designer.pageComment"), names);
          let code = dialogCode(groups.controls, libraries, dialogVar, groups.pages, names);
          if (Array.isArray(m.selection) && m.selection.length > 0) {
            // only the selected controls, of the dialog or of the page being edited
            const edited = all[m.editIndex ?? m.index] ?? dialog;
            const page = groups.pages.find((g) => (g.source ?? g.controls) === edited.controls);
            const source = edited === dialog ? groups.controls : page?.controls ?? edited.controls;
            const controls = source.filter((_c, i) => m.selection.includes(i));
            code = dialogCode(controls, libraries, page ? page.dialogVar : dialogVar, [], names);
          }
          const lines = codeWithDefines(code);
          if (m.type === "copyRedefine") {
            const all = [...lines];
            for (const f of code.functions) all.push("", ...f);
            await vscode.env.clipboard.writeText(all.join("\n"));
            vscode.window.setStatusBarMessage(
              localize("harbour.designer.copied", all.length),
              3000,
            );
          } else await insertInPrg(dialog.name, lines, code.functions);
          break;
        }
        case "prg":
          await generateOrUpdatePrg(
            document,
            m.index,
            m.dialogVar || "oDlg",
            (i, d) => this.updateDialog(document, i, d),
            { prg: typeof m.prg === "string" ? m.prg : undefined, newFile: m.newFile === true },
            // the toolbar selects the .prg just linked
            (dialogName, prg) => void panel.webview.postMessage({ type: "prgLinked", dialog: dialogName, prg }),
          );
          break;
        case "openPrg": {
          // the .prg chosen in the toolbar, or the first one linked to the dialog
          const dialog = parseRc(document.getText())[m.index];
          const prgs = dialog?.prgs ?? [];
          const prg = prgs.find((p) => samePath(p, m.prg)) ?? prgs[0];
          if (prg)
            vscode.window.showTextDocument(
              vscode.Uri.file(path.resolve(path.dirname(document.fileName), prg)),
              { viewColumn: prgColumn(), preview: false },
            );
          break;
        }
        case "ensurePages":
          await ensurePages(document, m.names as string[], m.width, m.height);
          break;
        case "setLayout": {
          // the place of the panels is a setting of the user, for every screen
          const config = vscode.workspace.getConfiguration("harbour.designer");
          if (m.layout?.side === "left" || m.layout?.side === "right")
            await config.update("panelSide", m.layout.side, vscode.ConfigurationTarget.Global);
          if (m.layout?.mode === "stacked" || m.layout?.mode === "tabs")
            await config.update("panelLayout", m.layout.mode, vscode.ConfigurationTarget.Global);
          break;
        }
        case "setOrder": {
          // the order of the panels is a setting of the user, for every screen
          const config = vscode.workspace.getConfiguration("harbour.designer");
          if (m.order?.palette !== undefined)
            await config.update("paletteOrder", panelOrder(m.order.palette), vscode.ConfigurationTarget.Global);
          if (typeof m.order?.paletteGroups === "boolean")
            await config.update("paletteGroups", m.order.paletteGroups, vscode.ConfigurationTarget.Global);
          if (m.order?.properties !== undefined)
            await config.update("propertiesOrder", panelOrder(m.order.properties), vscode.ConfigurationTarget.Global);
          break;
        }
        case "setMeasurements": {
          // the measurements are a setting of the user, for every screen
          const config = vscode.workspace.getConfiguration("harbour.designer");
          if (m.measurements?.mode !== undefined)
            await config.update("measurements", measurementMode(m.measurements.mode), vscode.ConfigurationTarget.Global);
          if (m.measurements?.unit !== undefined)
            await config.update("measurementUnit", measurementUnit(m.measurements.unit), vscode.ConfigurationTarget.Global);
          break;
        }
        case "removeTab":
          // given up (or nothing to remove): the document does not change and
          // no model follows, so the webview is told
          if (!(await removeTab(document, m.dialogIndex, m.control, m.tab)))
            void panel.webview.postMessage({ type: "removeTabCancelled" });
          break;
        case "openSettings":
          vscode.commands.executeCommand(
            "workbench.action.openSettings",
            "harbour.designer.libraries",
          );
          break;
      }
    };
  }

  async updateDialog(
    document: vscode.TextDocument,
    index: number,
    dialog: RcDialog,
  ): Promise<void> {
    await writeDialogTo(document, index, dialog);
  }

  private html(
    webview: vscode.Webview,
    media: vscode.Uri,
    codicons: vscode.Uri,
  ): string {
    const css = webview.asWebviewUri(vscode.Uri.joinPath(media, "designer.css"));
    const js = webview.asWebviewUri(vscode.Uri.joinPath(media, "designer.js"));
    const icons = webview.asWebviewUri(
      vscode.Uri.joinPath(codicons, "codicon.css"),
    );
    const nonce = Math.random().toString(36).substring(2);
    return `<!DOCTYPE html><html><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; font-src ${webview.cspSource}; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link href="${icons}" rel="stylesheet"><link href="${css}" rel="stylesheet">
</head><body>
<div id="toolbar"></div>
<div id="main"><div id="canvasArea" tabindex="0"><div id="canvas"></div></div>
<div id="side"><div id="palette"></div><div id="properties"></div></div></div>
<script nonce="${nonce}" src="${js}"></script>
</body></html>`;
  }
}

/**
 * Inserts lines at the cursor of the `.prg` editor chosen by the user, and
 * the functions at the end of the file.
 */
async function insertInPrg(
  dialogName: string,
  lines: string[],
  functions: string[][] = [],
): Promise<void> {
  const editors = vscode.window.visibleTextEditors.filter((e) =>
    /\.(prg|ch)$/i.test(e.document.fileName),
  );
  let editor: vscode.TextEditor | undefined;
  const sameName = editors.find(
    (e) =>
      path.parse(e.document.fileName).name.toLowerCase() ===
      dialogName.toLowerCase(),
  );
  if (sameName) editor = sameName;
  else if (editors.length === 1) editor = editors[0];
  else if (editors.length > 1) {
    const pick = await vscode.window.showQuickPick(
      editors.map((e) => ({
        label: path.basename(e.document.fileName),
        editor: e,
      })),
      { placeHolder: localize("harbour.designer.pickPrg") },
    );
    editor = pick?.editor;
  }
  if (!editor) {
    vscode.window.showInformationMessage(localize("harbour.designer.noPrg"));
    return;
  }
  await insertLines(editor, lines, functions);
}

/** Inserts lines at the cursor of an editor and functions at its end. */
async function insertLines(
  editor: vscode.TextEditor,
  lines: string[],
  functions: string[][],
): Promise<void> {
  const position = editor.selection.active;
  const lineText = editor.document.lineAt(position.line).text;
  const indent = /^\s*/.exec(lineText)?.[0] ?? "";
  const eol = editor.document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const text = lines
    .map((l, i) => (i === 0 ? l : l.length > 0 ? indent + l : l))
    .join(eol);
  const doc = editor.document;
  const end = doc.lineAt(doc.lineCount - 1).range.end;
  const functionsText = functions
    .map((f) => eol + f.join(eol) + eol)
    .join("");
  await editor.edit((b) => {
    b.insert(position, text);
    if (functionsText) b.insert(end, eol + functionsText.replace(/^(\r?\n)/, ""));
  });
  vscode.window.showTextDocument(editor.document, editor.viewColumn);
}

/**
 * Name of a built-in component in the palette, in the language of VS Code
 * (`harbour.designer.builtin.GROUP`); the label of the library when there is
 * no translation. The command stays in the name, so the search finds both.
 */
function builtinLabel(c: { name: string; label?: string }): string {
  const key = `harbour.designer.builtin.${c.name}`;
  const text = localize(key);
  return text.startsWith("Error: '") ? c.label ?? c.name : text;
}

/** Writes a dialog changed by the designer back into the `.rc`. */
async function writeDialogTo(
  document: vscode.TextDocument,
  index: number,
  dialog: RcDialog,
): Promise<void> {
  const text = document.getText();
  const current = parseRc(text)[index];
  if (!current || current.name !== dialog.name) return;
  const eol = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const newText = writeDialog({ ...current, ...dialog }, eol);
  if (text.substring(current.start, current.end) === newText) return;
  const edit = new vscode.WorkspaceEdit();
  edit.replace(
    document.uri,
    new vscode.Range(
      document.positionAt(current.start),
      document.positionAt(current.end),
    ),
    newText,
  );
  await vscode.workspace.applyEdit(edit);
}

/**
 * Writes several dialogs in one edit (one undo step): a control moved from
 * the dialog to a tab changes both. The text of each one is computed on the
 * same version of the document, so the ranges do not overlap or move.
 */
async function writeDialogsTo(
  document: vscode.TextDocument,
  dialogs: { index: number; dialog: RcDialog }[],
): Promise<void> {
  if (!Array.isArray(dialogs)) return;
  const text = document.getText();
  const all = parseRc(text);
  const eol = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const edit = new vscode.WorkspaceEdit();
  let changed = false;
  for (const { index, dialog } of dialogs) {
    const current = all[index];
    if (!current || !dialog || current.name !== dialog.name) continue;
    const newText = writeDialog({ ...current, ...dialog }, eol);
    if (text.substring(current.start, current.end) === newText) continue;
    edit.replace(
      document.uri,
      new vscode.Range(document.positionAt(current.start), document.positionAt(current.end)),
      newText,
    );
    changed = true;
  }
  if (changed) await vscode.workspace.applyEdit(edit);
}

/**
 * Pages of a folder that are not in the `.rc` yet: empty child dialogs at
 * the end of the file, with the font of the first dialog.
 */
async function ensurePages(
  document: vscode.TextDocument,
  names: string[],
  width: number,
  height: number,
): Promise<void> {
  const dialogs = parseRc(document.getText());
  const missing = names.filter(
    (n) => /^[A-Za-z_]\w*$/.test(n) && !dialogs.some((d) => d.name.toLowerCase() === n.toLowerCase()),
  );
  if (missing.length === 0) return;
  const eol = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const font = dialogs[0]?.options.find((o) => o.key === "FONT")?.value;
  const text = document.getText();
  const pages = missing.map((n) => newPageText(n, Math.max(40, width), Math.max(30, height), font, eol)).join(eol);
  const edit = new vscode.WorkspaceEdit();
  edit.insert(
    document.uri,
    document.positionAt(text.length),
    (text.endsWith("\n") ? "" : eol) + eol + pages,
  );
  await vscode.workspace.applyEdit(edit);
}

/**
 * Removes a tab of a folder: its text, its page (asking first when the page
 * has controls) and, for pages named after the dialog, renames the next ones.
 * Returns false when nothing was removed (the user gave up).
 */
async function removeTab(
  document: vscode.TextDocument,
  dialogIndex: number,
  controlIndex: number,
  tab: number,
): Promise<boolean> {
  const text = document.getText();
  const eol = document.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const plan = removeFolderTab(text, dialogIndex, controlIndex, tab, eol);
  if (!plan) return false;
  if (plan.pageControls > 0) {
    const yes = localize("harbour.designer.yes");
    const answer = await vscode.window.showWarningMessage(
      localize("harbour.designer.removeTabConfirm", plan.tabName, plan.pageControls),
      { modal: true },
      yes,
    );
    if (answer !== yes) return false;
  }
  const edit = new vscode.WorkspaceEdit();
  edit.replace(document.uri, new vscode.Range(document.positionAt(0), document.positionAt(text.length)), plan.text);
  return vscode.workspace.applyEdit(edit);
}

// ---------- the way back: from the .prg to the .rc ----------

/** Where the regions of the last synchronization are kept (set by activate). */
let memento: vscode.Memento | undefined;

/** Saves done by the extension itself, which must not start a synchronization again. */
const ownSaves = new Map<string, number>();
const markOwnSave = (uri: vscode.Uri) => ownSaves.set(uri.toString(), Date.now() + 5000);
function isOwnSave(uri: vscode.Uri): boolean {
  const until = ownSaves.get(uri.toString());
  ownSaves.delete(uri.toString());
  return until !== undefined && until >= Date.now();
}

const baseKey = (prgFile: string, dialogName: string) =>
  `harbour.designer.base:${path.normalize(prgFile).toLowerCase()}:${dialogName.toLowerCase()}`;

/** The region of the last synchronization of a dialog with its `.prg`. */
function baseOf(prgFile: string, dialogName: string): string[] | undefined {
  const text = memento?.get<string>(baseKey(prgFile, dialogName));
  return text === undefined ? undefined : text.split("\n");
}

/** Keeps the region of a `.prg` as the base of the next synchronization. */
async function setBase(prgText: string, prgFile: string, dialogName: string): Promise<void> {
  const region = regionOf(prgText, dialogName);
  if (region) await memento?.update(baseKey(prgFile, dialogName), region.join("\n"));
}

/**
 * Asks, for each clause changed both in the screen and in the code, which
 * one to keep. Returns the ones that keep the code, or undefined when the
 * user gives up.
 */
async function resolveConflicts(conflicts: ClauseChange[]): Promise<ClauseChange[] | undefined> {
  const fromPrg: ClauseChange[] = [];
  const nothing = localize("harbour.designer.syncNothing");
  for (const c of conflicts) {
    const items = [
      { label: localize("harbour.designer.syncKeepPrg"), description: shownCode(c.prgCode, nothing), keep: "prg" },
      { label: localize("harbour.designer.syncKeepRc"), description: shownCode(c.rcCode, nothing), keep: "rc" },
    ];
    const pick = await vscode.window.showQuickPick(items, {
      placeHolder: localize("harbour.designer.syncConflict", `${c.where} ${c.clause}`),
      ignoreFocusOut: true,
    });
    if (!pick) return undefined;
    if (pick.keep === "prg") fromPrg.push(c);
  }
  return fromPrg;
}

/**
 * Before the region of a `.prg` is written again from the `.rc`: the clauses
 * changed only in the `.prg` go to the `.rc` first (they would be lost), and
 * the user chooses in the conflicts. Returns the text of the `.rc` to use,
 * or undefined when the user gave up.
 */
async function mergeBeforeUpdate(
  rcText: string,
  index: number,
  libraries: DesignerLibrary[],
  prgText: string,
  prgFile: string,
  eol: string,
): Promise<string | undefined> {
  const dialog = parseRc(rcText)[index];
  const region = dialog ? regionOf(prgText, dialog.name) : undefined;
  if (!dialog || !region) return rcText;
  const cmp = compareRegion(rcText, index, libraries, region, baseOf(prgFile, dialog.name));
  if (cmp.toRc.length === 0 && cmp.conflicts.length === 0) return rcText;
  const chosen = await resolveConflicts(cmp.conflicts);
  if (!chosen) return undefined;
  return applyToRc(rcText, index, libraries, dialogVarOf(region), [...cmp.toRc, ...chosen], eol);
}

/** Writes a new text in a document; saves it when it had no unsaved changes. */
async function replaceAndSave(doc: vscode.TextDocument, text: string): Promise<void> {
  if (text === doc.getText()) return;
  const wasDirty = doc.isDirty;
  const edit = new vscode.WorkspaceEdit();
  edit.replace(doc.uri, new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)), text);
  await vscode.workspace.applyEdit(edit);
  if (!wasDirty) {
    markOwnSave(doc.uri);
    await doc.save();
  }
}

/** The `.rc` with a dialog linked (`// designer-prg:`) to this `.prg`. */
async function linkedRc(prg: vscode.TextDocument, dialogName: string): Promise<{ doc: vscode.TextDocument; index: number } | undefined> {
  const target = path.normalize(prg.fileName).toLowerCase();
  for (const uri of await vscode.workspace.findFiles("**/*.{rc,RC}", "**/node_modules/**")) {
    let text: string;
    try {
      text = fs.readFileSync(uri.fsPath, "latin1");
    } catch {
      continue;
    }
    if (!/designer-prg:/i.test(text)) continue;
    const index = parseRc(text).findIndex(
      (d) =>
        d.name.toLowerCase() === dialogName.toLowerCase() &&
        (d.prgs ?? []).some((p) => path.normalize(path.resolve(path.dirname(uri.fsPath), p)).toLowerCase() === target),
    );
    if (index >= 0) return { doc: await vscode.workspace.openTextDocument(uri), index };
  }
  return undefined;
}

/**
 * After a `.prg` with regions of the designer is saved: the clauses changed
 * in a region go to the linked `.rc`. `harbour.designer.updateRcOnSave` says
 * whether to ask first (`ask`), update (`always`) or do nothing (`never`).
 */
async function updateRcAfterPrgSave(prg: vscode.TextDocument): Promise<void> {
  const config = vscode.workspace.getConfiguration("harbour.designer", prg.uri);
  const setting = config.get<string>("updateRcOnSave", "ask");
  if (setting === "never") return;
  const text = prg.getText();
  const names = [...text.matchAll(/^\s*\/\/ designer:begin (\S+)/gm)].map((m) => m[1]);
  for (const name of names) {
    const linked = await linkedRc(prg, name);
    if (!linked) continue;
    const { doc: rc, index } = linked;
    const dialog = parseRc(rc.getText())[index];
    const region = regionOf(text, dialog.name);
    if (!region) continue;
    const { libraries } = await loadLibraries(rc.uri);
    const cmp = compareRegion(rc.getText(), index, libraries, region, baseOf(prg.fileName, dialog.name));
    if (cmp.unknown.length > 0)
      vscode.window.showWarningMessage(
        localize("harbour.designer.syncUnknown", path.basename(rc.fileName), cmp.unknown[0]),
      );
    if (cmp.toRc.length === 0 && cmp.conflicts.length === 0) {
      await setBase(text, prg.fileName, dialog.name);
      continue;
    }
    if (setting !== "always") {
      const update = localize("harbour.designer.updatePrgNow");
      const always = localize("harbour.designer.updatePrgAlways");
      const never = localize("harbour.designer.updatePrgNever");
      const answer = await vscode.window.showInformationMessage(
        localize(
          "harbour.designer.updateRcAsk",
          path.basename(prg.fileName),
          path.basename(rc.fileName),
          cmp.toRc.length + cmp.conflicts.length,
        ),
        update,
        always,
        never,
      );
      const target = vscode.workspace.workspaceFolders
        ? vscode.ConfigurationTarget.Workspace
        : vscode.ConfigurationTarget.Global;
      if (answer === never) {
        await config.update("updateRcOnSave", "never", target);
        vscode.window.setStatusBarMessage(localize("harbour.designer.updateRcNeverSet"), 6000);
        return;
      }
      if (answer === always) await config.update("updateRcOnSave", "always", target);
      else if (answer !== update) continue;
    }
    const chosen = await resolveConflicts(cmp.conflicts);
    if (!chosen) continue;
    const eol = rc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    await replaceAndSave(rc, applyToRc(rc.getText(), index, libraries, dialogVarOf(region), [...cmp.toRc, ...chosen], eol));
    await setBase(text, prg.fileName, dialog.name);
    vscode.window.setStatusBarMessage(localize("harbour.designer.rcUpdated", path.basename(rc.fileName)), 4000);
  }
}

/**
 * After the `.rc` is saved in the designer: updates the `.prg` of each
 * dialog that is already linked to one (`// designer-prg:`) and has the
 * region of the designer. `harbour.designer.updatePrgOnSave` says whether to
 * ask first (`ask`), update (`always`) or do nothing (`never`); the question
 * can change the setting.
 */
async function updatePrgsAfterSave(rc: vscode.TextDocument, dialogVar: string): Promise<void> {
  if (isOwnSave(rc.uri)) return;
  const config = vscode.workspace.getConfiguration("harbour.designer", rc.uri);
  const setting = config.get<string>("updatePrgOnSave", "ask");
  if (setting === "never") return;
  const dialogs = parseRc(rc.getText());
  if (!dialogs.some((d) => d.prgs?.length)) return;
  const { libraries } = await loadLibraries(rc.uri);
  const targets: { doc: vscode.TextDocument; text: string; index: number }[] = [];
  // every .prg linked to each dialog
  const linked = dialogs.flatMap((dialog, index) => (dialog.prgs ?? []).map((prg) => ({ dialog, index, prg })));
  for (const { dialog, index, prg } of linked) {
    const file = path.resolve(path.dirname(rc.fileName), prg);
    if (!fs.existsSync(file)) continue;
    const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
    const eol = doc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    const opts = { functionName: "", comment: [], dialogVar, eol, pageLabel: localize("harbour.designer.pageComment") };
    const updated = updatePrg(doc.getText(), dialog, libraries, opts, dialogs);
    // only an update: a .prg without the region of the designer is left alone
    if (updated !== undefined && updated !== doc.getText()) targets.push({ doc, text: updated, index });
  }
  if (targets.length === 0) return;
  if (setting !== "always") {
    const update = localize("harbour.designer.updatePrgNow");
    const always = localize("harbour.designer.updatePrgAlways");
    const never = localize("harbour.designer.updatePrgNever");
    const names = targets.map((t) => path.basename(t.doc.fileName)).join(", ");
    const answer = await vscode.window.showInformationMessage(
      localize("harbour.designer.updatePrgAsk", names),
      update,
      always,
      never,
    );
    const target = vscode.workspace.workspaceFolders
      ? vscode.ConfigurationTarget.Workspace
      : vscode.ConfigurationTarget.Global;
    if (answer === never) {
      await config.update("updatePrgOnSave", "never", target);
      vscode.window.setStatusBarMessage(localize("harbour.designer.updatePrgNeverSet"), 6000);
      return;
    }
    if (answer === always) await config.update("updatePrgOnSave", "always", target);
    else if (answer !== update) return;
  }
  let rcText = rc.getText();
  const rcEol = rc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  for (const { doc, index } of targets) {
    // what changed only in the .prg goes to the .rc first; the user chooses in the conflicts
    const merged = await mergeBeforeUpdate(rcText, index, libraries, doc.getText(), doc.fileName, rcEol);
    if (merged === undefined) continue;
    rcText = merged;
    const all = parseRc(rcText);
    const eol = doc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    const opts = { functionName: "", comment: [], dialogVar, eol, pageLabel: localize("harbour.designer.pageComment") };
    const text = updatePrg(doc.getText(), all[index], libraries, opts, all);
    if (text === undefined) continue;
    // a .prg with changes not saved by the user stays unsaved
    await replaceAndSave(doc, text);
    await setBase(text, doc.fileName, all[index].name);
    vscode.window.setStatusBarMessage(localize("harbour.designer.prgUpdated", path.basename(doc.fileName)), 4000);
  }
  if (rcText !== rc.getText()) await replaceAndSave(rc, rcText);
}

/**
 * Where the designer opens the .prg of a screen (setting
 * `harbour.designer.openPrgIn`): `tab`, a new tab in the group of the
 * designer (default), or `beside`, in the group next to it.
 */
function prgColumn(): vscode.ViewColumn {
  return vscode.workspace.getConfiguration("harbour.designer").get<string>("openPrgIn", "tab") === "beside"
    ? vscode.ViewColumn.Beside
    : vscode.ViewColumn.Active;
}

type DialogWriter = (index: number, dialog: RcDialog) => Promise<void>;

/**
 * `.prg` linked to a dialog: the one in its `// designer-prg:` comment, or
 * the one that has `DEFINE DIALOG ... RESOURCE "NAME"` (the user chooses
 * when there are more).
 */
async function linkedPrg(rc: vscode.TextDocument, dialog: RcDialog, chosen?: string): Promise<vscode.Uri | undefined> {
  // the one chosen in the toolbar (or in the save dialog); when it was deleted, a new one is created in its place
  const prg = chosen ?? dialog.prgs?.[0];
  if (prg) {
    const file = path.resolve(path.dirname(rc.fileName), prg);
    if (fs.existsSync(file)) return vscode.Uri.file(file);
    if (chosen) return undefined;
  }
  const re = new RegExp(`RESOURCE\\s*["']${dialog.name}["']`, "i");
  const found: vscode.Uri[] = [];
  for (const f of await vscode.workspace.findFiles("**/*.{prg,PRG}", "**/node_modules/**")) {
    let text: string;
    try {
      text = await fs.promises.readFile(f.fsPath, "latin1");
    } catch {
      continue;
    }
    if (re.test(text) && /define\s+dialog/i.test(text)) found.push(f);
  }
  if (found.length <= 1) return found[0];
  const pick = await vscode.window.showQuickPick(
    found.map((f) => ({ label: vscode.workspace.asRelativePath(f), uri: f })),
    { placeHolder: localize("harbour.designer.pickLinkedPrg", dialog.name) },
  );
  return pick?.uri;
}

function prgComment(dialog: RcDialog, rc: vscode.TextDocument): string[] {
  const caption = (dialog.options.find((o) => o.key === "CAPTION")?.value ?? "")
    .replace(/^"|"$/g, "")
    .replace(/""/g, '"');
  return [
    (caption || dialog.name) + ".",
    "",
    localize("harbour.designer.prgComment", dialog.name, path.basename(rc.fileName)),
  ];
}

/** Two paths relative to the `.rc` that name the same file (Windows ignores the case). */
function samePath(a: string | undefined, b: string | undefined): boolean {
  return !!a && !!b && path.normalize(a).toLowerCase() === path.normalize(b).toLowerCase();
}

/** What to do with a `.prg` of the screen that has no region of the designer. */
type PrgAction = "function" | "cursor" | "replace" | "newFile";

/** Which `.prg` "Generate / update .prg" writes: the one chosen in the toolbar, or a new file. */
interface PrgChoice {
  prg?: string;
  newFile?: boolean;
}

/** Asks the name of the function that opens the screen; it cannot repeat one of `text`. */
async function askFunctionName(dialog: RcDialog, text = ""): Promise<string | undefined> {
  let value = defaultFunctionName(dialog.name);
  for (let n = 2; hasRoutine(text, value); n++) value = defaultFunctionName(dialog.name) + "_" + n;
  return vscode.window.showInputBox({
    prompt: localize("harbour.designer.prgFunctionName"),
    value,
    ignoreFocusOut: true,
    validateInput: (v) =>
      !/^[A-Za-z_]\w*$/.test(v)
        ? localize("harbour.designer.badName")
        : hasRoutine(text, v)
        ? localize("harbour.designer.functionExists", v)
        : undefined,
  });
}

/** Name of the function that opens the screen in a new file: the name of the file, as an identifier. */
export function functionNameOfFile(file: string): string {
  const base = file.split(/[\\/]/).pop() ?? file;
  const name = base.replace(/\.[^.]*$/, "").replace(/\W/g, "_").toUpperCase();
  return /^[A-Z_]/.test(name) ? name : "F_" + name;
}

/** A name of `.prg` next to the `.rc` that does not exist yet: DIALOG.prg, DIALOG_2.prg... */
function freePrgPath(rc: vscode.TextDocument, dialog: RcDialog): string {
  const dir = path.dirname(rc.fileName);
  let file = path.join(dir, dialog.name + ".prg");
  for (let n = 2; fs.existsSync(file); n++) file = path.join(dir, `${dialog.name}_${n}.prg`);
  return file;
}

/** Replaces all the text of a document (one undo step in its editor). */
async function replaceAll(doc: vscode.TextDocument, text: string): Promise<void> {
  if (text === doc.getText()) return;
  const edit = new vscode.WorkspaceEdit();
  edit.replace(doc.uri, new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)), text);
  await vscode.workspace.applyEdit(edit);
}

/**
 * "Generate / update .prg": writes the region of the designer and the
 * functions of the datasets in a `.prg` linked to the dialog, or creates one.
 * A screen can be linked to several `.prg` files (all of them are kept in the
 * `.rc`); the toolbar chooses which one is written. A `.prg` with the region
 * is updated; one without it gets a choice: a new function at the end, the
 * region at the cursor, the whole file replaced, or a new file.
 */
export async function generateOrUpdatePrg(
  rc: vscode.TextDocument,
  index: number,
  dialogVar: string,
  writeDialog: DialogWriter,
  choice: PrgChoice = {},
  onLinked?: (dialogName: string, prg: string) => void,
): Promise<void> {
  const dialog = parseRc(rc.getText())[index];
  if (!dialog) return;
  const { libraries } = await loadLibraries(rc.uri);
  if (!(await acceptProblems(parseRc(rc.getText()), index, libraries))) return;
  const pageLabel = localize("harbour.designer.pageComment");
  const link = async (uri: vscode.Uri) => {
    const relative = path.relative(path.dirname(rc.fileName), uri.fsPath);
    // read again: the clauses may have come from the .prg in the meantime
    const current = parseRc(rc.getText())[index] ?? dialog;
    const prgs = current.prgs ?? [];
    if (!prgs.some((p) => samePath(p, relative))) await writeDialog(index, { ...current, prgs: [...prgs, relative] });
    onLinked?.(dialog.name, prgs.find((p) => samePath(p, relative)) ?? relative);
  };
  const show = (doc: vscode.TextDocument) => vscode.window.showTextDocument(doc, { viewColumn: prgColumn(), preview: false });

  /** A new `.prg`; a file that exists is never overwritten without the choice above. */
  const createPrg = async (defaultFile: string): Promise<void> => {
    const file = await vscode.window.showSaveDialog({
      defaultUri: vscode.Uri.file(defaultFile),
      filters: { Harbour: ["prg"] },
    });
    if (!file) return;
    if (fs.existsSync(file.fsPath)) {
      // an existing file: updated when it has the region, otherwise the choice
      return generateOrUpdatePrg(rc, index, dialogVar, writeDialog, { prg: path.relative(path.dirname(rc.fileName), file.fsPath) }, onLinked);
    }
    // the function takes the name of the file (tela_cadastro.prg → TELA_CADASTRO), with no second question
    // after the save dialog: its focus goes back to the designer and a question there goes unseen
    const functionName = functionNameOfFile(file.fsPath);
    const eol = rc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    const all = parseRc(rc.getText());
    const text = newPrg(all[index], libraries, { functionName, comment: prgComment(dialog, rc), dialogVar, eol, pageLabel }, all);
    // an empty file first, so VS Code saves it with the encoding of the workspace
    await vscode.workspace.fs.writeFile(file, new Uint8Array());
    const doc = await vscode.workspace.openTextDocument(file);
    const edit = new vscode.WorkspaceEdit();
    edit.insert(file, new vscode.Position(0, 0), text);
    await vscode.workspace.applyEdit(edit);
    await doc.save();
    await setBase(text, file.fsPath, dialog.name);
    await link(file);
    await show(doc);
  };

  const target = choice.newFile ? undefined : await linkedPrg(rc, dialog, choice.prg);
  if (!target) {
    const chosen = !choice.newFile && choice.prg ? path.resolve(path.dirname(rc.fileName), choice.prg) : undefined;
    return createPrg(chosen ?? freePrgPath(rc, dialog));
  }
  const doc = await vscode.workspace.openTextDocument(target);
  const eol = doc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
  const opts = { functionName: "", comment: [], dialogVar, eol, pageLabel };
  if (updatePrg(doc.getText(), dialog, libraries, opts) !== undefined) {
    // what changed only in the .prg goes to the .rc first; the user chooses in the conflicts
    const rcEol = rc.eol === vscode.EndOfLine.CRLF ? "\r\n" : "\n";
    const merged = await mergeBeforeUpdate(rc.getText(), index, libraries, doc.getText(), target.fsPath, rcEol);
    if (merged === undefined) return;
    if (merged !== rc.getText()) {
      const edit = new vscode.WorkspaceEdit();
      edit.replace(rc.uri, new vscode.Range(rc.positionAt(0), rc.positionAt(rc.getText().length)), merged);
      await vscode.workspace.applyEdit(edit);
    }
    const all = parseRc(rc.getText());
    const updated = updatePrg(doc.getText(), all[index], libraries, opts, all);
    if (updated === undefined) return;
    await replaceAll(doc, updated);
    await setBase(updated, target.fsPath, dialog.name);
    await link(target);
    await show(doc);
    vscode.window.setStatusBarMessage(localize("harbour.designer.prgUpdated", path.basename(target.fsPath)), 4000);
    return;
  }

  // a .prg without the region of this screen (written by hand, or of another screen)
  const name = path.basename(target.fsPath);
  const items: (vscode.QuickPickItem & { action: PrgAction })[] = [
    { label: "$(add) " + localize("harbour.designer.prgAction.function"), detail: localize("harbour.designer.prgAction.functionDetail", name), action: "function" },
    { label: "$(edit) " + localize("harbour.designer.insertRegion"), detail: localize("harbour.designer.prgAction.cursorDetail"), action: "cursor" },
    { label: "$(replace-all) " + localize("harbour.designer.prgAction.replace"), detail: localize("harbour.designer.prgAction.replaceDetail", name), action: "replace" },
    { label: "$(new-file) " + localize("harbour.designer.prgAction.newFile"), detail: localize("harbour.designer.prgAction.newFileDetail"), action: "newFile" },
  ];
  const picked = await vscode.window.showQuickPick(items, {
    placeHolder: localize("harbour.designer.noRegion", name, dialog.name),
    ignoreFocusOut: true,
  });
  if (!picked) return;
  const all = parseRc(rc.getText());
  switch (picked.action) {
    case "function": {
      const functionName = await askFunctionName(dialog, doc.getText());
      if (!functionName) return;
      const text = addScreenFunction(doc.getText(), all[index], libraries, { ...opts, functionName, comment: prgComment(dialog, rc) }, all);
      await replaceAll(doc, text);
      await setBase(text, target.fsPath, dialog.name);
      await link(target);
      await show(doc);
      vscode.window.setStatusBarMessage(localize("harbour.designer.prgFunctionAdded", functionName, name), 4000);
      return;
    }
    case "cursor": {
      // the region goes where the user puts the cursor
      const editor = await show(doc);
      const lines = [beginMark(dialog.name), ...regionLines(dialog, libraries, dialogVar, all, pageLabel), END_MARK];
      await insertLines(editor, lines, functionsOf(dialog, libraries, dialogVar).map((f) => f.lines));
      await setBase(editor.document.getText(), target.fsPath, dialog.name);
      await link(target);
      return;
    }
    case "replace": {
      const replace = localize("harbour.designer.prgAction.replaceButton");
      const sure = await vscode.window.showWarningMessage(localize("harbour.designer.prgReplaceConfirm", name), { modal: true }, replace);
      if (sure !== replace) return;
      const functionName = await askFunctionName(dialog);
      if (!functionName) return;
      const text = newPrg(all[index], libraries, { ...opts, functionName, comment: prgComment(dialog, rc) }, all);
      await replaceAll(doc, text);
      await setBase(text, target.fsPath, dialog.name);
      await link(target);
      await show(doc);
      return;
    }
    case "newFile":
      return createPrg(freePrgPath(rc, dialog));
  }
}

/** "New screen": asks the name and where to save, then opens the designer. */
async function newDialog(folder?: vscode.Uri): Promise<void> {
  const name = await vscode.window.showInputBox({
    prompt: localize("harbour.designer.newName"),
    validateInput: (v) =>
      /^[A-Za-z_]\w*$/.test(v) ? undefined : localize("harbour.designer.badName"),
  });
  if (!name) return;
  const caption =
    (await vscode.window.showInputBox({
      prompt: localize("harbour.designer.newCaption"),
      value: name,
    })) ?? name;
  const active = vscode.window.activeTextEditor?.document.uri;
  const baseDir =
    folder instanceof vscode.Uri && folder.scheme === "file"
      ? folder.fsPath
      : active && active.scheme === "file"
      ? path.dirname(active.fsPath)
      : vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  const target = await vscode.window.showSaveDialog({
    defaultUri: baseDir
      ? vscode.Uri.file(path.join(baseDir, name + ".rc"))
      : undefined,
    filters: { "Resource script": ["rc"] },
  });
  if (!target) return;
  // an empty file first, so that VS Code saves the text with the encoding
  // of the workspace (files.encoding)
  await vscode.workspace.fs.writeFile(target, new Uint8Array());
  const doc = await vscode.workspace.openTextDocument(target);
  const edit = new vscode.WorkspaceEdit();
  const eol = process.platform === "win32" ? "\r\n" : "\n";
  edit.insert(target, new vscode.Position(0, 0), newDialogText(name, caption, eol));
  await vscode.workspace.applyEdit(edit);
  await doc.save();
  await vscode.commands.executeCommand("vscode.openWith", target, VIEW_TYPE);
  const yes = localize("harbour.designer.yes");
  const answer = await vscode.window.showInformationMessage(
    localize("harbour.designer.createPrgToo"),
    yes,
    localize("harbour.designer.no"),
  );
  if (answer === yes)
    await generateOrUpdatePrg(doc, 0, "oDlg", (i, d) => writeDialogTo(doc, i, d));
}

/** Parent class of each class of the workspace (`CLASS X FROM Y`). */
async function workspaceParents(): Promise<Record<string, string>> {
  const parents: Record<string, string> = {};
  const files = await vscode.workspace.findFiles(
    "**/*.{prg,PRG}",
    "**/node_modules/**",
  );
  for (const f of files) {
    try {
      addParents(await fs.promises.readFile(f.fsPath, "latin1"), parents);
    } catch {
      /* unreadable file */
    }
  }
  return parents;
}

/** "Generate designer library from .ch": writes the JSON and opens it. */
async function generateLibrary(): Promise<void> {
  const chFiles = await vscode.window.showOpenDialog({
    canSelectMany: true,
    filters: { "Harbour include": ["ch", "CH"] },
    openLabel: localize("harbour.designer.pickCh"),
  });
  if (!chFiles || chFiles.length === 0) return;
  const name = await vscode.window.showInputBox({
    prompt: localize("harbour.designer.libraryName"),
    value: path.basename(path.dirname(chFiles[0].fsPath)),
  });
  if (!name) return;
  const count = libraryFromCh(
    name,
    chFiles.map((f) => ({ file: f.fsPath, text: fs.readFileSync(f.fsPath, "latin1") })),
    () => undefined,
  ).components.length;
  if (count === 0) {
    vscode.window.showWarningMessage(localize("harbour.designer.noRedefine"));
    return;
  }
  const target = await vscode.window.showSaveDialog({
    defaultUri: vscode.Uri.file(
      path.join(
        path.dirname(chFiles[0].fsPath),
        name.replace(/\W+/g, "-").toLowerCase() + ".harbour-designer.json",
      ),
    ),
    filters: { "Designer library": ["json"] },
  });
  if (!target) return;
  const root = workspaceFolderOf(target);
  const relative = (f: string) =>
    root && f.startsWith(root) ? path.relative(root, f) : f;
  // the .ch of the same folder become a pattern: new .ch are read too
  const dirs = new Set(chFiles.map((f) => path.dirname(f.fsPath)));
  const generateFrom =
    dirs.size === 1 && chFiles.length > 1
      ? [relative(path.join([...dirs][0], "*.ch"))]
      : chFiles.map((f) => relative(f.fsPath));
  // regenerating over a library keeps the changes made by hand
  let library: DesignerLibrary = { name, generateFrom, components: [] };
  if (fs.existsSync(target.fsPath)) {
    try {
      const old = JSON.parse(readJsonText(target.fsPath)) as DesignerLibrary;
      library = { ...old, name, generateFrom };
    } catch {
      /* not a library: replaced */
    }
  }
  fs.writeFileSync(target.fsPath, asciiJson(library), "utf8");
  await vscode.window.showTextDocument(target);
  const add = localize("harbour.designer.addToSettings");
  const answer = await vscode.window.showInformationMessage(
    localize("harbour.designer.generated", count),
    add,
  );
  if (answer !== add) return;
  const config = vscode.workspace.getConfiguration("harbour", target);
  const current = config.get<string[]>("designer.libraries", []);
  const value = relative(target.fsPath);
  if (!current.includes(value))
    await config.update(
      "designer.libraries",
      [...current, value],
      vscode.ConfigurationTarget.Workspace,
    );
}

/**
 * Before generating the `.prg`: when the screen has errors that would stop
 * it when the program opens it, asks whether to generate anyway.
 */
async function acceptProblems(dialogs: RcDialog[], index: number, libraries: DesignerLibrary[]): Promise<boolean> {
  const problems = checkScreen(dialogs, index, libraries);
  if (problems.length === 0) return true;
  // each repeated pair is reported on both controls: show each message once
  const messages = [...new Set(problems.map(problemMessage))];
  const shown = messages.slice(0, 5).map((m) => "\u2022 " + m);
  if (messages.length > 5) shown.push("\u2026");
  const generate = localize("harbour.designer.check.generateAnyway");
  const answer = await vscode.window.showWarningMessage(
    localize("harbour.designer.check.beforeGenerate", messages.length),
    { modal: true, detail: shown.join("\n") },
    generate,
  );
  return answer === generate;
}

export function activate(context: vscode.ExtensionContext): void {
  memento = context.workspaceState;
  screenDiagnostics = new ScreenDiagnostics(loadLibraries);
  context.subscriptions.push(screenDiagnostics);
  // a .prg with regions of the designer: its changes go back to the .rc
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (!/\.prg$/i.test(doc.fileName) || isOwnSave(doc.uri)) return;
      if (!doc.getText().includes("// designer:begin ")) return;
      void updateRcAfterPrgSave(doc);
    }),
  );
  // a change in a .ch or in a library refreshes the open designers
  let timer: NodeJS.Timeout | undefined;
  const refreshAll = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      openDesigners.forEach((r) => r());
      screenDiagnostics?.librariesChanged();
    }, 500);
  };
  const watcher = vscode.workspace.createFileSystemWatcher(
    "**/*.{ch,CH,harbour-designer.json}",
  );
  watcher.onDidChange(refreshAll);
  watcher.onDidCreate(refreshAll);
  watcher.onDidDelete(refreshAll);
  context.subscriptions.push(watcher);
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(
      VIEW_TYPE,
      new RcDesignerProvider(context),
      { webviewOptions: { retainContextWhenHidden: true } },
    ),
    vscode.commands.registerCommand("harbour.designer.open", (uri?: vscode.Uri) => {
      const target = uri ?? vscode.window.activeTextEditor?.document.uri;
      if (target) vscode.commands.executeCommand("vscode.openWith", target, VIEW_TYPE);
    }),
    vscode.commands.registerCommand("harbour.designer.newDialog", newDialog),
    vscode.commands.registerCommand(
      "harbour.designer.generateLibrary",
      generateLibrary,
    ),
  );
}
