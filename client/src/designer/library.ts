/**
 * Libraries of components for the screen designer.
 *
 * A library is a JSON file (`*.harbour-designer.json`) that lists the
 * components shown in the palette: which Windows class goes into the `.rc`,
 * its default style and size, and the REDEFINE written in the `.prg`.
 */
import { effectiveStyle, isVisual, listValues, RcControl } from "./rcModel";

/**
 * A clause of the REDEFINE command of a component (`TYPE <nType>`,
 * `<lFlat: FLAT>`...), edited in the properties panel.
 */
export interface ComponentProperty {
  /** clause as written in the command: `TYPE`, `ON CHANGE`, `FLAT` */
  name: string;
  /**
   * value: any text; expression: code (blocks, calls); logical: .T. / .F.;
   * flag: the word alone, on or off; list: values separated by commas;
   * choice: one of `values`, written alone (`LEFT`); raw: the value written
   * alone, without the clause name (the variable of `REDEFINE CSGET cNome`);
   * text: a string, typed without quotes (`clientes` is written
   * `'clientes'`); textList: strings separated by commas (`id, nome` is
   * written `'id', 'nome'`); textArray: the same in an array
   * (`{ 'id', 'nome' }`). In the text kinds a value that starts with `=` is
   * code, written as it is (`=cTabela`), and so is one that starts with quotes.
   * A value can use `{value}`: the value variable of the control
   */
  kind?:
    | "value"
    | "expression"
    | "logical"
    | "flag"
    | "list"
    | "choice"
    | "raw"
    | "text"
    | "textList"
    | "textArray";
  /**
   * what the clause accepts, shown in the properties panel; generated from
   * the prefix of the marker in the `.ch` (`<cTabela>` text, `<nTop>` number)
   */
  valueType?: "text" | "number" | "date" | "logical" | "object" | "array" | "block" | "any";
  /** suggested values (the field still accepts any text) */
  values?: string[];
  /** the command needs this clause */
  required?: boolean;
  /**
   * value written for a required clause left empty, so the code still
   * compiles: `""`, `{}`, `NIL`
   */
  emptyValue?: string;
  /**
   * the command needs this clause unless all these clauses have a value; left
   * empty, it gets `emptyValue`. `VAR` of a field bound to a dataset:
   * `["DATASET", "FIELD"]` with `emptyValue` `{value}` declares a variable only
   * for a field that is not bound
   */
  notNeededWith?: string[];
  /**
   * the clause is needed while other clauses have these values: `{ "ACTIONS":
   * "ExecutaAcaoRetornoPesquisaF2" }` (a list clause needs the item in its list).
   * Marked with `*` and checked as a problem of the screen while empty
   */
  requiredWhen?: Record<string, string>;
  /** the clause is needed while all these clauses are empty (`TABLE` of a search without `DATASET`) */
  requiredWithout?: string[];
  /** a `list` clause edited as an ordered list: add from `values` or typed, move up/down, remove */
  ordered?: boolean;
  description?: string;
  /** in a library with `generateFrom`: hide this generated clause */
  hidden?: boolean;
  /** in a library with `generateFrom`: generated values to leave out */
  excludeValues?: string[];
}

/** Side of a control where its attached label is drawn. */
export type LabelSide = "top" | "left" | "right" | "bottom";

/** Alignment of the text of an attached label. */
export type LabelAlign = "left" | "center" | "right";

/**
 * A text the component itself creates next to its control (the `LABEL` of a
 * field), drawn by the designer so the screen keeps room for it. Each field
 * names the clause of the component that holds the value; only `text` is
 * required. Sizes are in pixels, as the component uses them at run time.
 */
export interface AttachedLabel {
  /** clause with the text (`LABEL`) */
  text: string;
  /** clause with the side; its values are mapped by `positions` */
  position?: string;
  /** clause with the distance between the label and the control, in pixels */
  spacing?: string;
  /** clause with the alignment of the text of the label; values mapped by `aligns` */
  align?: string;
  /** clause with a fixed width of the label, in pixels */
  width?: string;
  /** flag clause that hides the label (`HIDE_LABEL`) */
  hidden?: string;
  /** clause that makes the field required (`REQUIRED`): `.T.` adds `requiredMark` */
  required?: string;
  /** text added to the label of a required field (default `" *"`) */
  requiredMark?: string;
  /** values of the position clause → side (`{"GET_LABEL_POSITION_LEFT": "left"}`) */
  positions?: Record<string, LabelSide>;
  /** values of the align clause → alignment (`{"GET_LABEL_ALIGN_RIGHT": "right"}`) */
  aligns?: Record<string, LabelAlign>;
  /** side without the position clause (default `top`) */
  defaultPosition?: LabelSide;
  /** distance without the spacing clause (default 2 above/below, 6 at the sides) */
  defaultSpacing?: { vertical?: number; horizontal?: number };
}

/** The attached label of a control, ready to be drawn. */
export interface AttachedLabelLayout {
  text: string;
  side: LabelSide;
  /** pixels between the label and the control */
  spacing: number;
  align: LabelAlign;
  /** fixed width in pixels, when the clause has one */
  width?: number;
}

export interface DesignerComponent {
  /** unique name, written in the `.rc` as `// component: NAME` */
  name: string;
  /** text shown in the palette */
  label?: string;
  /**
   * a label the component creates next to the control from some of its
   * clauses (`LABEL "Name"`); the designer draws it with the control
   */
  attachedLabel?: AttachedLabel;
  /**
   * a non-visual component that can open the screen (a search with buttons
   * that open the record): with `when` matched, the function of the screen
   * gets `parameters`; called without them it activates the component
   * (`activate`) and returns. `fill` and `dialog` fill empty clauses of the
   * component and of the dialog (`{function}` the function of the screen,
   * `{CLAUSE}` a clause of the component)
   */
  entryPoint?: EntryPoint;
  /**
   * the command accepts the control without its variable (`REDEFINE CSBTNBMP
   * [<oBtn>]`): emptying the Variable field of the panel leaves it out
   */
  varOptional?: boolean;
  /**
   * with a variable that is optional, these clauses filled leave it out unless
   * a name is typed: `["DATASET"]` (a button bound to a dataset needs no variable)
   */
  varNotNeededWith?: string[];
  /** `#include` lines the component needs besides those of its library (`dtpicker.ch`) */
  includes?: string[];
  /**
   * lines written once in the function of the screen, before the dialog is
   * created, when the screen has the component (`LoadLibrary( "riched20.dll" )`:
   * the class of the control must exist before the dialog is created)
   */
  setup?: string[];
  /** group of the palette (defaults to the library name) */
  group?: string;
  /**
   * group of ids of the control (a `name` of `harbour.designer.idGroups`):
   * the first id of a new control comes from it
   */
  idGroup?: string;
  /** Windows class written in the `.rc` (Edit, Button, Static, TxBrowse...) */
  className: string;
  /** style written in the `.rc` */
  style?: string;
  exStyle?: string;
  /** default size in dialog units */
  width?: number;
  height?: number;
  /** default text of the control (`{n}` is replaced by a number) */
  text?: string;
  /** codicon shown in the palette (https://microsoft.github.io/vscode-codicons/) */
  icon?: string;
  /**
   * line written in the `.prg`. Placeholders: `{var}` control variable,
   * `{value}` variable of the value (declared with `valueInit`), `{id}`
   * control id, `{dialog}` dialog variable, `{text}` control text,
   * `{clauses}` values of the properties
   */
  redefine?: string;
  /** prefix of the control variable (`oGet`, `oBtn`...) */
  varPrefix?: string;
  /**
   * prefix of the value variable written at `{value}` (`l` → `lAtivo`); the
   * rest comes from the text or the id, like `{var}`
   */
  valuePrefix?: string;
  /** initial value of the `{value}` variable in its LOCAL (`.F.`, `1`...) */
  valueInit?: string;
  /** also write the REDEFINE of this component in the skeleton (default true) */
  skeleton?: boolean;
  /**
   * controls without `// component:` match this component when the class is
   * the same and the style has all these words
   */
  styleMatch?: string[];
  /** clauses of the REDEFINE command shown in the properties panel */
  properties?: ComponentProperty[];
  /**
   * component without a window (a dataset): it goes to the tray under the
   * dialog, and its code is a function with `define`
   */
  nonVisual?: boolean;
  /**
   * command of a non-visual component. Placeholders: `{var}` its variable,
   * `{clauses}` the values of the properties (one per line)
   */
  define?: string;
  /**
   * where the `define` of a non-visual component is written: `inline`
   * (default), in the function that opens the screen, after the LOCAL lines
   * and before the DEFINE of the dialog; `function`, in a STATIC FUNCTION of
   * its own (`functionName`), called from the LOCAL line
   */
  createIn?: "inline" | "function";
  /**
   * with `createIn: "function"`, name of the function that creates the
   * component; `{name}` is the variable without its prefix
   * (`oDsCliente` → `Cliente`). Default: `Create{name}`
   */
  functionName?: string;
  /**
   * image of the component (png, svg...), absolute or relative to the
   * library file; in the `.ch`, a `// designer-image: file` line just above
   * the `#xcommand`. Without image: `icon`, or the universal image
   */
  image?: string;
  /**
   * the component is the dialog itself (DEFINE CSDIALOG): it is chosen in the
   * properties of the dialog, and `define` / `activate` open the screen
   */
  dialog?: boolean;
  /** with `dialog`: the component used by screens that do not choose one */
  default?: boolean;
  /** with `dialog`: how the screen is shown. Default: `ACTIVATE DIALOG {var} CENTERED` */
  activate?: string;
  /**
   * folder: expression of a page in the REDEFINE of its controls; `{var}` is
   * the folder variable and `{n}` the page number. Default: `{var}:aDialogs[ {n} ]`
   */
  pageExpression?: string;
  /**
   * folder: the component finds the pages by the name of the dialog (name + A,
   * B, C...), so the code does not need DIALOGS
   */
  pagesByName?: boolean;
  /** values of the properties of a control just dropped on the screen */
  defaults?: Record<string, string>;
  /**
   * component made of more than one control of the `.rc` (CSPERIODO: the
   * start and the end dates). Dropping it creates one control per part; the
   * REDEFINE is written once, with `{id1}`, `{id2}`... and `{value1}`,
   * `{value2}`... (the value variable of each part: `valuePrefix` + `name`)
   */
  parts?: ComponentPart[];
}

export interface ComponentPart {
  /** name of the part in the value variable: `Inicial` → `dInicial` */
  name: string;
  /** text shown in the designer */
  label?: string;
  width?: number;
  height?: number;
}

/** Internal values kept with the clauses: `_group`, `_part`. */
const isInternal = (key: string) => key.startsWith("_");

export interface DesignerLibrary {
  name: string;
  /** where the library came from (file path or "built-in") */
  source?: string;
  /**
   * `.ch` files (a `*` is allowed in the file name) whose `#xcommand
   * REDEFINE` rules generate the components every time the library is read.
   * `components` then only holds the changes made by hand.
   */
  generateFrom?: string[];
  /**
   * folders with the `.prg` of the classes, to find the Windows class of the
   * generated components through `CLASS ... FROM` (default: the workspace)
   */
  classPaths?: string[];
  /** generated components to leave out of the palette */
  exclude?: string[];
  /**
   * `#include` the `.prg` of a screen needs for these components (e.g.
   * `cs.ch`); when no library used by the screen has one, `fivewin.ch`
   */
  includes?: string[];
  /**
   * values suggested for a clause in every component of the library, by the
   * name of the clause: `nonVisual` suggests the non-visual components of
   * the tray (`DATASET`); `from` + `values` suggest the values of clauses of
   * the non-visual component named in another clause (`FIELD`: the `KEY` and
   * `FIELDS` of the component in `DATASET`)
   */
  clauseSuggestions?: Record<string, ClauseSuggestion>;
  /**
   * groups of clauses whose values cannot repeat in two controls of the same
   * screen (the dialog and the pages of its folders): `[["DATASET", "FIELD"]]`
   * says that two controls cannot use the same column of the same dataset.
   * Checked in the designer, in the Problems of the `.rc` and in the `.prg`.
   */
  uniqueClauses?: string[][];
  components: DesignerComponent[];
}

export interface ClauseSuggestion {
  /** suggest the names of the non-visual components of the tray */
  nonVisual?: boolean;
  /** clause of the control that names a non-visual component */
  from?: string;
  /** clauses of that non-visual component whose values are suggested */
  values?: string[];
}

/**
 * Applies the changes made by hand (`changes`) to the generated components:
 * fields written in a change replace the generated ones; properties are
 * merged by name (the ones listed in the change come first, in its order);
 * components only in `changes` are added.
 */
export function mergeGenerated(
  generated: DesignerComponent[],
  changes: DesignerComponent[],
  exclude: string[] = [],
): DesignerComponent[] {
  const excluded = new Set(exclude.map((e) => e.toUpperCase()));
  const byName = new Map(changes.map((c) => [c.name.toUpperCase(), c]));
  const result: DesignerComponent[] = [];
  for (const g of generated) {
    if (excluded.has(g.name.toUpperCase())) continue;
    const change = byName.get(g.name.toUpperCase());
    byName.delete(g.name.toUpperCase());
    if (!change) {
      result.push(g);
      continue;
    }
    const merged: DesignerComponent = { ...g, ...change };
    // an empty className in the change does not erase the generated one
    if (!change.className) merged.className = g.className;
    merged.properties = mergeProperties(g.properties ?? [], change.properties);
    result.push(merged);
  }
  for (const c of byName.values()) result.push(c);
  return result;
}

function mergeProperties(
  generated: ComponentProperty[],
  changes: ComponentProperty[] | undefined,
): ComponentProperty[] {
  if (!changes) return generated;
  const gen = new Map(generated.map((p) => [p.name.toUpperCase(), p]));
  const result: ComponentProperty[] = [];
  const done = new Set<string>();
  const apply = (base: ComponentProperty | undefined, change?: ComponentProperty) => {
    const p: ComponentProperty = { ...(base ?? { name: change!.name }), ...(change ?? {}) };
    if (p.hidden) return;
    if (p.excludeValues && p.values) {
      const out = new Set(p.excludeValues.map((v) => v.toUpperCase()));
      p.values = p.values.filter((v) => !out.has(v.toUpperCase()));
    }
    delete p.excludeValues;
    result.push(p);
  };
  for (const change of changes) {
    const key = change.name.toUpperCase();
    done.add(key);
    apply(gen.get(key), change);
  }
  for (const p of generated) if (!done.has(p.name.toUpperCase())) apply(p);
  return result;
}

/** Controls of Windows and the usual FiveWin REDEFINE commands. */
export const BUILTIN_LIBRARIES: DesignerLibrary[] = [
  {
    name: "Windows / FiveWin",
    source: "built-in",
    components: [
      {
        name: "SAY",
        label: "Text (SAY)",
        className: "Static",
        style: "WS_CHILD | WS_VISIBLE | SS_LEFT",
        width: 60,
        height: 8,
        text: "Text:",
        icon: "symbol-text",
        redefine: "REDEFINE SAY {var} PROMPT {text} ID {id} OF {dialog}",
        varPrefix: "oSay",
        skeleton: false,
        properties: [{ name: "FONT", valueType: "object" }, { name: "COLOR", valueType: "number" }, { name: "CENTER", kind: "flag" }, { name: "RIGHT", kind: "flag" }, { name: "UPDATE", kind: "flag" }],
      },
      {
        name: "GET",
        label: "Field (GET)",
        className: "Edit",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | ES_AUTOHSCROLL",
        width: 100,
        height: 12,
        icon: "symbol-field",
        redefine: "REDEFINE GET {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oGet",
        valuePrefix: "c",
        valueInit: "Space( 20 )",
        properties: [{ name: "PICTURE", kind: "text" }, { name: "VALID", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "ON CHANGE", kind: "expression" }, { name: "FONT", valueType: "object" }, { name: "COLOR", valueType: "number" }, { name: "MESSAGE", kind: "text" }, { name: "UPDATE", kind: "flag" }, { name: "READONLY", kind: "flag" }],
      },
      {
        name: "MULTIGET",
        label: "Memo (MULTIGET)",
        className: "Edit",
        style:
          "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | ES_MULTILINE | ES_WANTRETURN",
        width: 150,
        height: 48,
        icon: "note",
        redefine: "REDEFINE GET {var} VAR {value} MEMO ID {id} OF {dialog}",
        varPrefix: "oMemo",
        valuePrefix: "c",
        valueInit: '""',
        styleMatch: ["ES_MULTILINE"],
        properties: [{ name: "VALID", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "FONT", valueType: "object" }, { name: "READONLY", kind: "flag" }],
      },
      {
        name: "BUTTON",
        label: "Button",
        className: "Button",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_PUSHBUTTON",
        width: 60,
        height: 16,
        text: "&Button",
        icon: "debug-stop",
        redefine: "REDEFINE BUTTON {var} ID {id} OF {dialog} ACTION NIL",
        varPrefix: "oBtn",
        properties: [{ name: "WHEN", kind: "expression" }, { name: "FONT", valueType: "object" }, { name: "MESSAGE", kind: "text" }, { name: "CANCEL", kind: "flag" }, { name: "DEFAULT", kind: "flag" }],
      },
      {
        name: "CHECKBOX",
        label: "Check box",
        className: "Button",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_AUTOCHECKBOX",
        width: 80,
        height: 10,
        text: "Option",
        icon: "pass",
        redefine: "REDEFINE CHECKBOX {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oChk",
        valuePrefix: "l",
        valueInit: ".F.",
        styleMatch: ["BS_AUTOCHECKBOX"],
        properties: [{ name: "ON CHANGE", kind: "expression" }, { name: "VALID", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "FONT", valueType: "object" }, { name: "MESSAGE", kind: "text" }],
      },
      {
        name: "RADIO",
        label: "Radio button",
        className: "Button",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_AUTORADIOBUTTON",
        width: 80,
        height: 10,
        text: "Option",
        icon: "circle-large-outline",
        redefine: "REDEFINE RADIO {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oRad",
        valuePrefix: "n",
        valueInit: "1",
        styleMatch: ["BS_AUTORADIOBUTTON"],
        properties: [{ name: "ON CHANGE", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "VALID", kind: "expression" }],
      },
      {
        name: "GROUP",
        label: "Group box",
        className: "Button",
        style: "WS_CHILD | WS_VISIBLE | BS_GROUPBOX",
        width: 150,
        height: 60,
        text: "Group",
        icon: "symbol-namespace",
        redefine: "REDEFINE GROUP {var} ID {id} OF {dialog}",
        varPrefix: "oGrp",
        skeleton: false,
        styleMatch: ["BS_GROUPBOX"],
      },
      {
        name: "COMBOBOX",
        label: "Combo box",
        className: "ComboBox",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP | WS_VSCROLL | CBS_DROPDOWNLIST",
        width: 100,
        height: 60,
        icon: "list-selection",
        redefine:
          "REDEFINE COMBOBOX {var} VAR {value} ITEMS {} ID {id} OF {dialog}",
        varPrefix: "oCbx",
        valuePrefix: "n",
        valueInit: "1",
        properties: [{ name: "ON CHANGE", kind: "expression" }, { name: "VALID", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "FONT", valueType: "object" }, { name: "MESSAGE", kind: "text" }, { name: "UPDATE", kind: "flag" }],
      },
      {
        name: "LISTBOX",
        label: "List box",
        className: "ListBox",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | LBS_NOTIFY",
        width: 100,
        height: 60,
        icon: "list-flat",
        redefine: "REDEFINE LISTBOX {var} VAR {value} ITEMS {} ID {id} OF {dialog}",
        varPrefix: "oLbx",
        valuePrefix: "n",
        valueInit: "1",
        properties: [{ name: "ON CHANGE", kind: "expression" }, { name: "ON DBLCLICK", kind: "expression" }, { name: "VALID", kind: "expression" }, { name: "WHEN", kind: "expression" }, { name: "FONT", valueType: "object" }],
      },
      {
        name: "XBROWSE",
        label: "Browse (XBROWSE)",
        className: "TxBrowse",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | WS_HSCROLL",
        width: 200,
        height: 100,
        icon: "table",
        redefine: "REDEFINE XBROWSE {var} ID {id} OF {dialog}",
        varPrefix: "oBrw",
        properties: [{ name: "DATASOURCE", kind: "expression" }, { name: "COLUMNS", kind: "textList" }, { name: "HEADERS", kind: "textList" }, { name: "COLSIZES", kind: "list", valueType: "number" }, { name: "PICTURES", kind: "textList" }, { name: "AUTOSORT", kind: "flag" }, { name: "FASTEDIT", kind: "flag" }, { name: "CELL", kind: "flag" }, { name: "LINES", kind: "flag" }, { name: "ON CHANGE", kind: "expression" }, { name: "ON DBLCLICK", kind: "expression" }],
      },
      {
        name: "FOLDEREX",
        label: "Folder (FOLDEREX)",
        className: "TFolderex",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP",
        width: 220,
        height: 140,
        icon: "files",
        redefine: "REDEFINE FOLDEREX {var} ID {id} OF {dialog} {clauses}",
        varPrefix: "oFld",
        defaults: { PROMPT: "&1-Page 1, &2-Page 2", ROUND: "5", ANIMATE: "true", SPEED: "40" },
        properties: [
          { name: "PROMPT", kind: "textList" },
          { name: "DIALOGS", kind: "textList", description: "Pages in the resource; empty: the dialog name + A, B, C..." },
          { name: "OPTION", valueType: "number" },
          { name: "ROUND", valueType: "number" },
          { name: "ANIMATE", kind: "flag" },
          { name: "SPEED", valueType: "number" },
          { name: "ON CHANGE", kind: "expression" },
        ],
      },
      {
        name: "METER",
        label: "Progress bar",
        className: "msctls_progress32",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER",
        width: 120,
        height: 10,
        icon: "loading",
        redefine: "REDEFINE METER {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oMeter",
        valuePrefix: "n",
        valueInit: "0",
        properties: [{ name: "TOTAL" }, { name: "FONT", valueType: "object" }, { name: "COLOR", valueType: "number" }],
      },
      {
        name: "BTNBMP",
        label: "Button with image (BTNBMP)",
        className: "TBtnBmp",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP",
        width: 60,
        height: 20,
        text: "Button",
        icon: "symbol-color",
        redefine: "REDEFINE BTNBMP {var} ID {id} OF {dialog} PROMPT {text} {clauses}",
        varPrefix: "oBtn",
        varOptional: true,
        properties: [
          { name: "RESOURCE", kind: "textList", description: "Bitmaps of the resource: normal, disabled, pressed" },
          { name: "FILE", kind: "textList", description: "Image files: normal, disabled, pressed" },
          { name: "ACTION", kind: "expression" },
          { name: "TOOLTIP", kind: "text" },
          { name: "MESSAGE", kind: "text" },
          { name: "WHEN", kind: "expression" },
          { name: "FONT", valueType: "object" },
          { name: "LAYOUT", kind: "choice", values: ["CENTER", "TOP", "LEFT", "BOTTOM", "RIGHT"], description: "Where the image goes, around the text" },
          { name: "ADJUST", kind: "flag" },
          { name: "NOBORDER", kind: "flag" },
          { name: "2007", kind: "flag" },
          { name: "TRANSPARENT", kind: "flag" },
          { name: "UPDATE", kind: "flag" },
        ],
      },
      {
        name: "IMAGE",
        label: "Image (IMAGE)",
        className: "TImage",
        style: "WS_CHILD | WS_VISIBLE",
        width: 60,
        height: 60,
        icon: "file-media",
        redefine: "REDEFINE IMAGE {var} ID {id} OF {dialog} {clauses}",
        varPrefix: "oImg",
        varOptional: true,
        properties: [
          { name: "FILE", kind: "text", description: "Image file (BMP, JPG, PNG...)" },
          { name: "RESOURCE", kind: "text", description: "Image of the resource" },
          { name: "ADJUST", kind: "flag", description: "Stretches the image to the size of the control" },
          { name: "TRANSPARENT", kind: "flag" },
          { name: "ON CLICK", kind: "expression" },
          { name: "MESSAGE", kind: "text" },
          { name: "UPDATE", kind: "flag" },
        ],
      },
      {
        name: "BITMAP",
        label: "Bitmap (BITMAP)",
        className: "TBitmap",
        style: "WS_CHILD | WS_VISIBLE",
        width: 60,
        height: 60,
        icon: "file-media",
        redefine: "REDEFINE BITMAP {var} ID {id} OF {dialog} {clauses}",
        varPrefix: "oBmp",
        varOptional: true,
        properties: [
          { name: "RESOURCE", kind: "text", description: "Bitmap of the resource" },
          { name: "FILE", kind: "text", description: "Bitmap file (.bmp)" },
          { name: "ADJUST", kind: "flag", description: "Stretches the bitmap to the size of the control" },
          { name: "TRANSPARENT", kind: "flag" },
          { name: "ON CLICK", kind: "expression" },
          { name: "MESSAGE", kind: "text" },
          { name: "UPDATE", kind: "flag" },
        ],
      },
      {
        name: "DTPICKER",
        label: "Date picker (DTPICKER)",
        className: "SysDateTimePick32",
        style: "WS_CHILD | WS_VISIBLE | WS_TABSTOP",
        width: 70,
        height: 13,
        icon: "calendar",
        redefine: "REDEFINE DTPICKER {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oDtp",
        valuePrefix: "d",
        valueInit: "Date()",
        includes: ["dtpicker.ch"],
        properties: [
          { name: "PICTURE", kind: "text", description: "Format of the date, e.g. dd/MM/yyyy" },
          { name: "ON CHANGE", kind: "expression" },
          { name: "VALID", kind: "expression" },
          { name: "WHEN", kind: "expression" },
          { name: "FONT", valueType: "object" },
          { name: "COLOR", valueType: "number" },
          { name: "MESSAGE", kind: "text" },
          { name: "UPDATE", kind: "flag" },
        ],
      },
      {
        name: "TREEVIEW",
        label: "Tree (TREEVIEW)",
        className: "SysTreeView32",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | TVS_HASBUTTONS | TVS_HASLINES | TVS_LINESATROOT | TVS_SHOWSELALWAYS",
        width: 120,
        height: 100,
        icon: "list-tree",
        redefine: "REDEFINE TREEVIEW {var} ID {id} OF {dialog} {clauses}",
        varPrefix: "oTree",
        properties: [
          { name: "ON CHANGE", kind: "expression" },
          { name: "COLOR", valueType: "number" },
          { name: "MESSAGE", kind: "text" },
        ],
      },
      {
        name: "RICHEDIT",
        label: "Formatted text (RICHEDIT)",
        className: "RichEdit20A",
        style: "WS_CHILD | WS_VISIBLE | WS_BORDER | WS_TABSTOP | WS_VSCROLL | ES_MULTILINE | ES_WANTRETURN",
        width: 200,
        height: 80,
        icon: "file-text",
        redefine: "REDEFINE RICHEDIT {var} VAR {value} ID {id} OF {dialog}",
        varPrefix: "oRtf",
        valuePrefix: "c",
        valueInit: '""',
        includes: ["richedit.ch"],
        setup: ['LoadLibrary( "riched20.dll" )'],
        properties: [
          { name: "FILE", kind: "text", description: "RTF file loaded in the control" },
          { name: "READONLY", kind: "flag" },
          { name: "HIGHLIGHT", kind: "flag" },
          { name: "ON CHANGE", kind: "expression" },
          { name: "VALID", kind: "expression" },
          { name: "WHEN", kind: "expression" },
          { name: "FONT", valueType: "object" },
          { name: "MESSAGE", kind: "text" },
        ],
      },
    ],
  },
];

/** All components with the library they come from. */
export function allComponents(
  libraries: DesignerLibrary[],
): { component: DesignerComponent; library: DesignerLibrary }[] {
  const result: { component: DesignerComponent; library: DesignerLibrary }[] =
    [];
  for (const library of libraries)
    for (const component of library.components)
      result.push({ component, library });
  return result;
}

function styleWords(style: string): Set<string> {
  return new Set(
    style
      .toUpperCase()
      .split(/[^A-Z0-9_]+/)
      .filter((w) => w.length > 0),
  );
}

/**
 * Component of a control: the one named in its `// component:` comment, or
 * the one with the same class whose `styleMatch` words are all in its style
 * (components with `styleMatch` win over the ones without).
 */
export function componentOf(
  control: RcControl,
  libraries: DesignerLibrary[],
): DesignerComponent | undefined {
  const all = allComponents(libraries).map((c) => c.component);
  if (control.component) {
    const named = all.find(
      (c) => c.name.toLowerCase() === control.component!.toLowerCase(),
    );
    if (named) return named;
  }
  const words = styleWords(effectiveStyle(control));
  const sameClass = all.filter(
    (c) => c.className.toLowerCase() === control.className.toLowerCase(),
  );
  const withStyle = sameClass.find(
    (c) =>
      c.styleMatch &&
      c.styleMatch.length > 0 &&
      c.styleMatch.every((w) => words.has(w.toUpperCase())),
  );
  return (
    withStyle ??
    sameClass.find((c) => !c.styleMatch || c.styleMatch.length === 0)
  );
}

/**
 * Variable name for a control: the prefix of the component plus its text
 * (`&Salvar` → `oBtnSalvar`), or plus its id when it has no text.
 */
export function variableName(
  control: RcControl,
  component: DesignerComponent | undefined,
  prefixOverride?: string,
): string {
  const prefix = prefixOverride ?? component?.varPrefix ?? "o";
  const words = control.text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter((w) => w.length > 0)
    .map((w) => w[0].toUpperCase() + w.substring(1).toLowerCase());
  const suffix = words.join("") || control.id.replace(/\W/g, "");
  return prefix + suffix;
}

/**
 * Variable of a control in the code: the name typed in the Variable field
 * (`_var`), none (the variable is optional and was emptied, `_novar`, or
 * `varNotNeededWith` is filled) or the automatic one (`variableName`).
 */
export function controlVarName(control: RcControl, component: DesignerComponent | undefined): string {
  const props = control.props ?? {};
  const typed = (props._var ?? "").trim();
  if (typed) return typed;
  if (component?.varOptional) {
    if (props._novar === "true") return "";
    const bound = component.varNotNeededWith ?? [];
    if (bound.length > 0 && bound.every((name) => propValue(props, name) !== "")) return "";
  }
  return variableName(control, component);
}

/**
 * Names of the variables of one screen, unique in the whole screen: the
 * controls of the pages of the folders may repeat ids and texts of other
 * pages (two `GET` with ID 101, two buttons "Salvar"), and a `LOCAL` declared
 * twice does not compile (E0003). The first control keeps the usual name and
 * the next ones get a number (`c101`, `c101_2`; `oBtnSalvar`, `oBtnSalvar2`).
 * Harbour does not tell upper from lower case, so neither does this.
 */
export class ScreenNames {
  private readonly used = new Set<string>();
  private readonly given = new Map<string, string>();
  private readonly ids = new WeakMap<RcControl, number>();
  private next = 0;

  /** Names already taken by the screen: the dialog variable, the datasets... */
  reserve(...names: string[]): this {
    for (const n of names) this.used.add(n.toLowerCase());
    return this;
  }

  /** A copy of a control (with clauses added for the code) keeps its names. */
  same(copy: RcControl, original: RcControl): void {
    this.ids.set(copy, this.keyOf(original));
  }

  /** Variable of the object of the control (`{var}`). */
  /** Variable of the control (`{var}`); empty when it goes without one. */
  varOf(control: RcControl, component: DesignerComponent | undefined): string {
    const name = controlVarName(control, component);
    return name ? this.unique(control, "var", name) : "";
  }

  /** Variable of the value of the control (`{value}`). */
  valueOf(control: RcControl, component: DesignerComponent | undefined): string {
    return this.unique(control, "value", valueName(control, component));
  }

  /** Variable of the value of a part of a multi-part component (`{value1}`...). */
  partValueOf(control: RcControl, component: DesignerComponent): string {
    return this.unique(control, "part", partValueName(control, component));
  }

  private keyOf(control: RcControl): number {
    let id = this.ids.get(control);
    if (id === undefined) {
      id = this.next++;
      this.ids.set(control, id);
    }
    return id;
  }

  private unique(control: RcControl, kind: string, base: string): string {
    const key = `${this.keyOf(control)}|${kind}`;
    const known = this.given.get(key);
    if (known) return known;
    let name = base;
    const join = /\d$/.test(base) ? "_" : "";
    for (let n = 2; this.used.has(name.toLowerCase()); n++) name = base + join + n;
    this.used.add(name.toLowerCase());
    this.given.set(key, name);
    return name;
  }
}

/** How a non-visual component opens the screen (see `entryPoint`). */
export interface EntryPoint {
  /** clause values that turn it on, as in `requiredWhen` */
  when: Record<string, string>;
  /** parameters of the function of the screen: `nAcao, hDados` */
  parameters: string;
  /** line that activates the component when the first parameter is NIL: `ACTIVATE PESQUISAF2 {var}` */
  activate: string;
  /** empty clauses of the component filled: `{ "FORM": "{function}( nAcao, hDados )" }` */
  fill?: Record<string, string>;
  /** empty clauses of the dialog filled: `{ "MODE": "nAcao", "DATASET": "{DATASET}" }` */
  dialog?: Record<string, string>;
}

/**
 * The clauses of a control have the values of a rule (`requiredWhen`,
 * `entryPoint.when`): a list clause has the item in its list, any other the
 * same value (case and quotes ignored).
 */
export function clausesMatch(rule: Record<string, string> | undefined, values: Record<string, string>): boolean {
  if (!rule) return false;
  const entries = Object.entries(rule);
  if (entries.length === 0) return false;
  const plain = (v: string) => v.trim().replace(/^(['"])(.*)\1$/, "$2").toLowerCase();
  return entries.every(([name, wanted]) => {
    const value = propValue(values, name);
    return value !== "" && listValues(value).some((item) => plain(item) === plain(wanted));
  });
}

/** The clause is needed now: `required`, or `requiredWhen` matched by the other clauses. */
export function requiredNow(p: ComponentProperty, values: Record<string, string>): boolean {
  if (p.required === true || clausesMatch(p.requiredWhen, values)) return true;
  return !!p.requiredWithout?.length && p.requiredWithout.every((name) => propValue(values, name) === "");
}

/** Value of a clause of a control, whatever the case of its name. */
function propValue(values: Record<string, string>, name: string): string {
  const key = Object.keys(values).find((k) => k.toUpperCase() === name.toUpperCase());
  return key === undefined ? "" : (values[key] ?? "").trim();
}

/**
 * An empty clause the command needs: `required`, or `notNeededWith` with one
 * of those clauses empty (a field not bound to a dataset needs its VAR).
 */
export function emptyNeeded(p: ComponentProperty, values: Record<string, string>): boolean {
  if (p.required) return true;
  if (!p.notNeededWith || p.notNeededWith.length === 0) return false;
  return !p.notNeededWith.every((name) => propValue(values, name) !== "");
}

/**
 * Clauses written for the property values of a control, in the order of the
 * component properties: `["TYPE BTN_TYPE_SAVE", "FLAT"]`.
 */
export function clauseList(
  control: RcControl,
  component: DesignerComponent | undefined,
): string[] {
  const values = control.props ?? {};
  const parts: string[] = [];
  const known = new Set<string>();
  for (const p of component?.properties ?? []) {
    known.add(p.name.toUpperCase());
    let value = codeOf(p, (values[p.name] ?? "").trim());
    if (value === "" && p.emptyValue && emptyNeeded(p, values)) value = p.emptyValue;
    if (value === "") continue;
    if (p.kind === "flag") {
      if (value === "true" || value === ".T.") parts.push(p.name);
    } else if (p.kind === "choice" || p.kind === "raw") parts.push(value);
    else parts.push(`${p.name} ${value}`);
  }
  // values of clauses the library no longer lists are still written
  for (const [k, v] of Object.entries(values))
    if (!isInternal(k) && !known.has(k.toUpperCase()) && v.trim() !== "")
      parts.push(`${k} ${v}`);
  return parts;
}

/**
 * A string in Harbour: `clientes` -> `'clientes'`. A text that starts with
 * quotes is already code (`'clientes'`, `'A' + cNome`) and is kept; a text
 * with `'` uses `"`, and one with both uses `[ ]`.
 */
export function textLiteral(text: string): string {
  const t = text.trim();
  if (t[0] === "'" || t[0] === '"') return t;
  if (!t.includes("'")) return `'${t}'`;
  if (!t.includes('"')) return `"${t}"`;
  return `[${t}]`;
}

/**
 * Code of the value typed for a clause: the text kinds get their quotes
 * (and `{ }` for an array); `=` at the start means code, written as it is.
 */
export function codeOf(p: ComponentProperty, value: string): string {
  if (value === "") return value;
  const isText = p.kind === "text" || p.kind === "textList" || p.kind === "textArray";
  if (!isText) return value;
  if (value.startsWith("=")) return value.substring(1).trim();
  if (p.kind === "text") return textLiteral(value);
  if (p.kind === "textArray" && value.startsWith("{")) return value;
  const items = listValues(value).map(textLiteral).join(", ");
  if (p.kind === "textList") return items;
  return items === "" ? "{}" : `{ ${items} }`;
}

/**
 * Value of a text clause as shown in the properties panel, without the
 * quotes: `'clientes'` -> `clientes`, `{ 'id', 'nome' }` -> `id, nome`.
 * Values the panel cannot show without quotes (an item with a comma, code)
 * are shown as they are.
 */
/**
 * The attached label of a control, from the clauses of the control and the
 * `attachedLabel` of its component; undefined when the component has none,
 * the text is empty or the label is hidden. The same rule is in designer.js.
 */
export function attachedLabelOf(
  control: RcControl,
  component: DesignerComponent | undefined,
): AttachedLabelLayout | undefined {
  const rule = component?.attachedLabel;
  if (!rule?.text) return undefined;
  const props = control.props ?? {};
  const valueOf = (clause: string | undefined): string => {
    if (!clause) return "";
    const key = Object.keys(props).find((k) => k.toUpperCase() === clause.toUpperCase());
    return key === undefined ? "" : props[key].trim();
  };
  const isTrue = (v: string) => /^(\.t\.|\.y\.|true)$/i.test(v);
  const text = displayValue({ name: rule.text, kind: "text" }, valueOf(rule.text)).trim();
  if (!text || isTrue(valueOf(rule.hidden))) return undefined;
  const mapped = <T extends string>(map: Record<string, T> | undefined, value: string): T | undefined => {
    if (!map || !value) return undefined;
    const key = Object.keys(map).find((k) => k.toUpperCase() === value.toUpperCase());
    return key === undefined ? undefined : map[key];
  };
  const side = mapped(rule.positions, valueOf(rule.position)) ?? rule.defaultPosition ?? "top";
  const sideways = side === "left" || side === "right";
  const number = (v: string) => (/^\d+$/.test(v) ? Number(v) : undefined);
  const spacing =
    number(valueOf(rule.spacing)) ??
    (sideways ? rule.defaultSpacing?.horizontal ?? 6 : rule.defaultSpacing?.vertical ?? 2);
  // the usual look: a label at the left of a field ends next to it
  const align = mapped(rule.aligns, valueOf(rule.align)) ?? (side === "left" ? "right" : "left");
  const width = number(valueOf(rule.width));
  const mark = isTrue(valueOf(rule.required)) ? rule.requiredMark ?? " *" : "";
  return { text: text + mark, side, spacing, align, ...(width ? { width } : {}) };
}

export function displayValue(p: ComponentProperty, value: string): string {
  const v = value.trim();
  if (v === "" || v.startsWith("=")) return value;
  if (p.kind === "text") {
    const q = v[0];
    const quoted = v.length >= 2 && (q === "'" || q === '"') && v[v.length - 1] === q;
    return quoted && !v.substring(1, v.length - 1).includes(q) ? v.substring(1, v.length - 1) : value;
  }
  if (p.kind !== "textList" && p.kind !== "textArray") return value;
  let inner = v;
  if (p.kind === "textArray") {
    if (!(v.startsWith("{") && v.endsWith("}"))) return value;
    inner = v.substring(1, v.length - 1);
  }
  // only lists of plain strings: 'a', "b"
  if (!/^\s*(?:(['"])[^'"]*\1\s*(?:,\s*(['"])[^'"]*\2\s*)*)?$/.test(inner)) return value;
  const items = listValues(inner);
  return items.some((i) => i.includes(",")) ? value : items.join(", ");
}

/** The clauses of a control in one line: `TYPE BTN_TYPE_SAVE FLAT`. */
export function clauseText(
  control: RcControl,
  component: DesignerComponent | undefined,
): string {
  return clauseList(control, component).join(" ");
}

/**
 * Puts the clauses in the REDEFINE template: at `{clauses}`, or before
 * ` ID {id}`, or at the end.
 */
function withClauses(template: string, clauses: string): string {
  if (template.includes("{clauses}"))
    return template.replace("{clauses}", clauses);
  if (!clauses) return template;
  const at = template.indexOf(" ID {id}");
  return at >= 0
    ? template.substring(0, at) + " " + clauses + template.substring(at)
    : template + " " + clauses;
}

/** Variable of the value of a control (`{value}`): `lAtivo`, `cNome`... */
export function valueName(
  control: RcControl,
  component: DesignerComponent | undefined,
): string {
  return variableName(control, component, component?.valuePrefix ?? "u");
}

/**
 * Controls of the same multi-part component (same `_group`), in the order
 * of the parts.
 */
export function partsOf(control: RcControl, controls: RcControl[]): RcControl[] {
  const group = control.props?._group;
  if (group === undefined) return [control];
  return controls
    .filter((c) => c.component === control.component && c.props?._group === group)
    .sort((a, b) => Number(a.props?._part ?? 0) - Number(b.props?._part ?? 0));
}

/** Value variable of a part: `dInicial`, `dFinal` (and `dInicial2` for a second group). */
export function partValueName(
  control: RcControl,
  component: DesignerComponent,
): string {
  const n = Number(control.props?._part ?? 1);
  const part = component.parts?.[n - 1];
  const group = control.props?._group ?? "1";
  const suffix = group === "1" ? "" : group;
  return (component.valuePrefix ?? "u") + (part?.name ?? String(n)) + suffix;
}

/**
 * REDEFINE line of a multi-part component, written by its first part:
 * `{id1}`, `{id2}`, `{value1}`, `{value2}`... come from the parts.
 */
export function partsLine(
  control: RcControl,
  component: DesignerComponent,
  controls: RcControl[],
  dialogVar: string,
  names: ScreenNames = new ScreenNames(),
): string | undefined {
  const members = partsOf(control, controls);
  let template = component.redefine;
  if (!template) return undefined;
  members.forEach((m, i) => {
    template = template!
      .replace(new RegExp(`\\{id${i + 1}\\}`, "g"), m.id)
      .replace(new RegExp(`\\{value${i + 1}\\}`, "g"), names.partValueOf(m, component));
  });
  const copy = { ...control };
  names.same(copy, control);
  return redefineLine(copy, { ...component, redefine: template }, dialogVar, names);
}

/** REDEFINE line of a control, or undefined when its component has none. */
export function redefineLine(
  control: RcControl,
  component: DesignerComponent | undefined,
  dialogVar: string,
  names: ScreenNames = new ScreenNames(),
): string | undefined {
  if (!component?.redefine) return undefined;
  return withClauses(component.redefine, clauseText(control, component))
    .replace(/\{var\}/g, names.varOf(control, component))
    .replace(/\{value\}/g, names.valueOf(control, component))
    .replace(/\{id\}/g, control.id)
    .replace(/\{dialog\}/g, dialogVar)
    .replace(/\{text\}/g, "'" + control.text.replace(/'/g, "''") + "'")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * REDEFINE lines of a dialog, in tab order: a `LOCAL` line with the control
 * variables and one REDEFINE per control.
 */
export function redefineSkeleton(
  controls: RcControl[],
  libraries: DesignerLibrary[],
  dialogVar: string,
): string[] {
  return skeletonOf([{ controls, dialogVar }], libraries);
}

/** Controls of one window (the dialog or a page of a folder) in the code. */
export interface ControlGroup {
  controls: RcControl[];
  /** expression of the window in the REDEFINE (`oDlg`, `oFld:Aba( 2 )`) */
  dialogVar: string;
  /** comment written before the group (`Aba 2 - Endereço`) */
  title?: string;
  /**
   * controls of the page in the `.rc`, when `controls` is a copy (a folder of
   * the page got its DIALOGS clause in the code)
   */
  source?: RcControl[];
}

/**
 * LOCAL lines of all the groups, then the REDEFINE of each group (with its
 * title as a comment), in tab order.
 */
export function skeletonOf(
  groups: ControlGroup[],
  libraries: DesignerLibrary[],
  names: ScreenNames = new ScreenNames(),
): string[] {
  const vars: string[] = [];
  const values: string[] = [];
  const lines: string[] = [];
  // variables typed in raw clauses (REDEFINE CSGET cNome) are the user's: the
  // generated names do not take them
  for (const group of groups)
    for (const control of group.controls) {
      const component = componentOf(control, libraries);
      for (const p of component?.properties ?? []) {
        const v = (control.props?.[p.name] ?? "").trim();
        if (p.kind === "raw" && /^[A-Za-z_]\w*$/.test(v)) names.reserve(v);
      }
    }
  for (const group of groups) {
    const groupLines: string[] = [];
    for (const control of group.controls) {
      if (!isVisual(control)) continue;
      const component = componentOf(control, libraries);
      if (!component || component.skeleton === false) continue;
      const init = component.valueInit ? ` := ${component.valueInit}` : "";
      if (component.parts && control.props?._group !== undefined) {
        // a multi-part component is written once, by its first part
        if (control.props?._part !== "1") continue;
        const line = partsLine(control, component, group.controls, group.dialogVar, names);
        if (!line) continue;
        if (component.redefine?.includes("{var}") && names.varOf(control, component))
          vars.push(names.varOf(control, component));
        partsOf(control, group.controls).forEach((m, i) => {
          if (component.redefine?.includes(`{value${i + 1}}`))
            values.push(`LOCAL ${names.partValueOf(m, component)}${init}`);
        });
        groupLines.push(line);
        continue;
      }
      const line = redefineLine(control, component, group.dialogVar, names);
      if (!line) continue;
      if (component.redefine?.includes("{var}") && names.varOf(control, component))
        vars.push(names.varOf(control, component));
      // {value} in the REDEFINE, in a clause, or the emptyValue of a clause left empty
      const usesValue =
        component.redefine?.includes("{value}") || clauseList(control, component).some((v) => v.includes("{value}"));
      if (usesValue) values.push(`LOCAL ${names.valueOf(control, component)}${init}`);
      // a variable written in a raw clause (REDEFINE CSGET cNome) is declared too
      for (const p of component.properties ?? []) {
        const v = (control.props?.[p.name] ?? "").trim();
        if (p.kind === "raw" && /^[A-Za-z_]\w*$/.test(v)) {
          const local = `LOCAL ${v}${init}`;
          // the same variable in two controls is declared once (any case)
          if (!values.some((l) => l.split(/\s|:=/)[1]?.toLowerCase() === v.toLowerCase())) values.push(local);
        }
      }
      groupLines.push(line);
    }
    if (groupLines.length === 0) continue;
    if (group.title) {
      if (lines.length > 0) lines.push("");
      lines.push(`// ${group.title}`);
    }
    lines.push(...groupLines);
  }
  const result: string[] = [...values];
  if (vars.length > 0) result.push("LOCAL " + vars.join(", "));
  if (result.length > 0) result.push("");
  return result.concat(lines);
}

/** Variable without the prefix of the component: `oDsCliente` → `Cliente`. */
function nameOf(variable: string, component: DesignerComponent | undefined): string {
  const prefix = component?.varPrefix;
  if (prefix && variable.toLowerCase().startsWith(prefix.toLowerCase()) && variable.length > prefix.length)
    return variable.substring(prefix.length);
  return variable.replace(/^[a-z]+(?=[A-Z0-9_])/, "") || variable;
}

/** Name of the function that creates a non-visual component. */
export function functionNameOf(
  item: RcControl,
  component: DesignerComponent | undefined,
): string {
  return (component?.functionName ?? "Create{name}").replace(/\{name\}/g, nameOf(item.id, component));
}

/**
 * Function that creates a non-visual component, in the style of the project:
 *
 *     STATIC FUNCTION CriaDataSetCliente()
 *
 *         LOCAL oDsCliente
 *
 *         DEFINE CSDATASET oDsCliente ;
 *             TABLE 'clientes' ;
 *             KEY 'id'
 *
 *     RETURN oDsCliente
 */
export function nonVisualFunction(
  item: RcControl,
  component: DesignerComponent | undefined,
): string[] {
  const name = functionNameOf(item, component);
  return [
    `STATIC FUNCTION ${name}()`,
    "",
    `    LOCAL ${item.id}`,
    "",
    ...nonVisualDefine(item, component).map((l) => "    " + l),
    "",
    `RETURN ${item.id}`,
  ];
}

/**
 * The command that creates a non-visual component, one clause per line:
 *
 *     DEFINE CSDATASET oDsCliente ;
 *         TABLE 'clientes' ;
 *         KEY 'id'
 */
export function nonVisualDefine(
  item: RcControl,
  component: DesignerComponent | undefined,
): string[] {
  const template = (component?.define ?? `DEFINE ${item.component ?? ""} {var} {clauses}`).replace(
    /\{var\}/g,
    item.id,
  );
  const clauses = clauseList(item, component);
  const head = template.replace("{clauses}", "").replace(/\s+$/, "");
  if (clauses.length === 0) return [head];
  return [head + " ;", ...clauses.map((c, i) => "    " + c + (i < clauses.length - 1 ? " ;" : ""))];
}

/** True when the component is created in a STATIC FUNCTION of its own. */
export const createdInFunction = (component: DesignerComponent | undefined): boolean =>
  component?.createIn === "function";

/**
 * The code of `dialogCode` in one list, as it goes in a function: the LOCAL
 * lines, the DEFINE of the non-visual components, then the rest.
 */
export function codeWithDefines(code: { lines: string[]; defines: string[][] }): string[] {
  let n = 0;
  while (n < code.lines.length && code.lines[n].startsWith("LOCAL ")) n++;
  if (code.defines.length === 0) return code.lines;
  const defines = code.defines.flatMap((d, i) => (i > 0 ? ["", ...d] : d));
  const rest = code.lines.slice(n).filter((l, i) => !(i === 0 && l === ""));
  return [...code.lines.slice(0, n), "", ...defines, ...(rest.length ? ["", ...rest] : [])];
}

/**
 * Code of a dialog: the lines for the function that opens it (variables
 * and REDEFINE of the controls in tab order), the DEFINE of the non-visual
 * components written in that function (`defines`) and the functions of the
 * ones created in a function of their own (`createIn: "function"`).
 */
export function dialogCode(
  controls: RcControl[],
  libraries: DesignerLibrary[],
  dialogVar: string,
  pages: ControlGroup[] = [],
  names: ScreenNames = new ScreenNames(),
): { lines: string[]; functions: string[][]; defines: string[][] } {
  const all = allComponents(libraries).map((c) => c.component);
  const lines: string[] = [];
  const functions: string[][] = [];
  const defines: string[][] = [];
  for (const item of controls) {
    if (item.kind !== "NONVISUAL") continue;
    const component = all.find(
      (c) => c.name.toLowerCase() === (item.component ?? "").toLowerCase(),
    );
    if (createdInFunction(component)) {
      lines.push(`LOCAL ${item.id} := ${functionNameOf(item, component)}()`);
      functions.push(nonVisualFunction(item, component));
    } else {
      lines.push(`LOCAL ${item.id}`);
      defines.push(nonVisualDefine(item, component));
    }
  }
  // the dialog and the datasets keep their names; the controls do not take them
  names.reserve(dialogVar, ...controls.filter((c) => c.kind === "NONVISUAL").map((c) => c.id));
  const skeleton = skeletonOf([{ controls, dialogVar }, ...pages], libraries, names);
  if (lines.length > 0 && skeleton.length > 0 && !skeleton[0].startsWith("LOCAL"))
    lines.push("");
  return { lines: lines.concat(skeleton), functions, defines };
}

/** Checks a library read from JSON; returns the problems found. */
export function validateLibrary(value: unknown): string[] {
  const problems: string[] = [];
  const lib = value as DesignerLibrary;
  if (!lib || typeof lib !== "object") return ["not an object"];
  if (typeof lib.name !== "string") problems.push('"name" is missing');
  if (!Array.isArray(lib.components)) {
    problems.push('"components" is missing');
    return problems;
  }
  if (
    lib.uniqueClauses !== undefined &&
    (!Array.isArray(lib.uniqueClauses) ||
      lib.uniqueClauses.some((g) => !Array.isArray(g) || g.some((n) => typeof n !== "string")))
  )
    problems.push('"uniqueClauses" must be a list of lists of clause names, e.g. [["DATASET", "FIELD"]]');
  const generated = Array.isArray(lib.generateFrom) && lib.generateFrom.length > 0;
  lib.components.forEach((c, i) => {
    if (!c || typeof c.name !== "string")
      problems.push(`components[${i}]: "name" is missing`);
    // the dialog of the screen and the non-visual components have no Windows class
    else if (!generated && !c.nonVisual && !c.dialog && typeof c.className !== "string")
      problems.push(`components[${i}] (${c.name}): "className" is missing`);
  });
  return problems;
}
